from django.conf import settings
from django.utils import timezone
from rest_framework import generics, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from accounts.permissions import HasGEAFPermission
from activity_logs.services import create_notification, log_activity
from geaf_backend.utils import send_geaf_email
from .models import (
    ApplicationStatusHistory,
    ContactMessage,
    MembershipApplication,
    NewsletterSubscriber,
    PartnershipInquiry,
    VolunteerApplication,
)
from .serializers import (
    AdminContactMessageSerializer,
    AdminMembershipApplicationSerializer,
    AdminPartnershipInquirySerializer,
    AdminVolunteerApplicationSerializer,
    NewsletterSubscribeSerializer,
    NewsletterSubscriberAdminSerializer,
    PublicContactMessageSerializer,
    PublicMembershipApplicationSerializer,
    PublicPartnershipInquirySerializer,
    PublicVolunteerApplicationSerializer,
    StatusUpdateSerializer,
)


def _send_submission_confirmation(recipient_email, recipient_name, app_label, reference_number):
    subject = f'GEAF {app_label} Received - Ref: {reference_number}'
    message = (
        f'Dear {recipient_name},\n\n'
        f'Thank you for submitting your {app_label.lower()} to Green Energy Access Foundation (GEAF).\n'
        f'Your unique reference number is: {reference_number}\n\n'
        f'Our team will review your submission and follow up as appropriate.\n\n'
        f'Green Energy Access Foundation (GEAF)\n'
        f'Powering Communities, Protecting Nature.\n'
        f'Bububu, Zanzibar, Tanzania'
    )
    return send_geaf_email(subject, message, [recipient_email])


# ===================== PUBLIC SUBMISSION VIEWS =====================

class PublicSubmissionBaseView(generics.CreateAPIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'public_forms'
    application_type = ''
    application_label = ''

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        instance = serializer.save()

        ApplicationStatusHistory.objects.create(
            application_type=self.application_type,
            reference_number=instance.reference_number,
            previous_status='',
            new_status=instance.status,
            comment='Initial public submission received.',
        )

        recipient_name = getattr(instance, 'full_name', None) or getattr(instance, 'contact_person', 'Applicant')
        is_contact = self.application_type == 'contact'
        create_notification(
            category='message' if is_contact else 'application',
            title=f'New {self.application_label}',
            message=f'{recipient_name} submitted {self.application_label.lower()} ({instance.reference_number}).',
            route='/admin/messages' if is_contact else '/admin/applications',
            target_permission='manage_messages' if is_contact else 'manage_applications',
        )
        email_sent, email_note = _send_submission_confirmation(
            instance.email,
            recipient_name,
            self.application_label,
            instance.reference_number,
        )

        data = dict(serializer.data)
        data['email_sent'] = email_sent
        data['email_notice'] = email_note
        return Response(data, status=status.HTTP_201_CREATED)


class PublicVolunteerSubmitView(PublicSubmissionBaseView):
    queryset = VolunteerApplication.objects.all()
    serializer_class = PublicVolunteerApplicationSerializer
    application_type = 'volunteer'
    application_label = 'Volunteer Application'


class PublicMembershipSubmitView(PublicSubmissionBaseView):
    queryset = MembershipApplication.objects.all()
    serializer_class = PublicMembershipApplicationSerializer
    application_type = 'membership'
    application_label = 'Membership Application'


class PublicPartnershipSubmitView(PublicSubmissionBaseView):
    queryset = PartnershipInquiry.objects.all()
    serializer_class = PublicPartnershipInquirySerializer
    application_type = 'partnership'
    application_label = 'Partnership Inquiry'


class PublicContactSubmitView(PublicSubmissionBaseView):
    queryset = ContactMessage.objects.all()
    serializer_class = PublicContactMessageSerializer
    application_type = 'contact'
    application_label = 'Contact Message'


class PublicApplicationTrackView(APIView):
    """
    Allows visitors to check the status of their submission using their reference number.
    Strictly NEVER returns internal_comments or sensitive personal data.
    """
    permission_classes = [AllowAny]

    def get(self, request, reference_number):
        ref = reference_number.strip().upper()
        lookups = [
            ('Volunteer Application', VolunteerApplication),
            ('Membership Application', MembershipApplication),
            ('Partnership Inquiry', PartnershipInquiry),
            ('Contact Message', ContactMessage),
        ]
        for label, model_cls in lookups:
            obj = model_cls.objects.filter(reference_number__iexact=ref).first()
            if obj:
                return Response({
                    'reference_number': obj.reference_number,
                    'application_type': label,
                    'status': obj.status,
                    'status_display': obj.get_status_display(),
                    'submitted_at': obj.submitted_at,
                })
        return Response(
            {'detail': 'No application or inquiry found with that reference number.'},
            status=status.HTTP_404_NOT_FOUND,
        )


# ===================== PUBLIC NEWSLETTER VIEWS =====================

class PublicNewsletterSubscribeView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'public_forms'

    def post(self, request):
        serializer = NewsletterSubscribeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email'].strip().lower()
        full_name = serializer.validated_data.get('full_name', '').strip()

        existing = NewsletterSubscriber.objects.filter(email=email).first()
        if existing and existing.is_active:
            return Response(
                {'detail': 'This email address is already subscribed to the GEAF newsletter.'},
                status=status.HTTP_409_CONFLICT,
            )

        if existing:
            existing.is_active = True
            existing.unsubscribed_at = None
            if full_name:
                existing.full_name = full_name
            subscriber = existing
        else:
            subscriber = NewsletterSubscriber(email=email, full_name=full_name)

        if settings.EMAIL_ENABLED:
            subscriber.is_confirmed = False
            subscriber.save()
            confirm_url = f'{settings.FRONTEND_URL}/newsletter/confirm?token={subscriber.confirmation_token}'
            unsub_url = f'{settings.FRONTEND_URL}/newsletter/unsubscribe?token={subscriber.unsubscribe_token}'
            sent, info = send_geaf_email(
                subject='Confirm your GEAF Newsletter Subscription',
                message=(
                    f'Hello {full_name or "Subscriber"},\n\n'
                    f'Thank you for subscribing to updates from Green Energy Access Foundation (GEAF).\n'
                    f'Please confirm your subscription by visiting:\n{confirm_url}\n\n'
                    f'You may unsubscribe at any time here:\n{unsub_url}'
                ),
                recipient_list=[subscriber.email],
            )
            return Response({
                'detail': (
                    'Subscription recorded. Please check your inbox to confirm.'
                    if sent
                    else 'Subscription recorded, but the confirmation email could not be delivered.'
                ),
                'email_sent': sent,
                'email_notice': info,
                'is_confirmed': subscriber.is_confirmed,
            }, status=status.HTTP_201_CREATED)

        subscriber.is_confirmed = True
        subscriber.confirmed_at = timezone.now()
        subscriber.save()
        return Response({
            'detail': 'Thank you for subscribing to the Green Energy Access Foundation newsletter! Your subscription is now active.',
            'email_sent': False,
            'is_confirmed': True,
        }, status=status.HTTP_201_CREATED)


class PublicNewsletterConfirmView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        token = (request.data.get('token') or '').strip()
        if not token:
            return Response({'detail': 'Confirmation token is required.'}, status=status.HTTP_400_BAD_REQUEST)
        sub = NewsletterSubscriber.objects.filter(confirmation_token=token, is_active=True).first()
        if not sub:
            return Response({'detail': 'Invalid or expired confirmation token.'}, status=status.HTTP_404_NOT_FOUND)
        sub.is_confirmed = True
        sub.confirmed_at = timezone.now()
        sub.save(update_fields=['is_confirmed', 'confirmed_at'])
        return Response({'detail': 'Your newsletter subscription has been confirmed.'})


class PublicNewsletterUnsubscribeView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        token = (request.data.get('token') or '').strip()
        email = (request.data.get('email') or '').strip().lower()
        if not token and not email:
            return Response(
                {'detail': 'Provide an unsubscribe token or email address.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        sub = (
            NewsletterSubscriber.objects.filter(unsubscribe_token=token).first()
            if token
            else NewsletterSubscriber.objects.filter(email=email).first()
        )
        if not sub or not sub.is_active:
            return Response(
                {'detail': 'No active subscription found for the provided details.'},
                status=status.HTTP_404_NOT_FOUND,
            )
        sub.is_active = False
        sub.unsubscribed_at = timezone.now()
        sub.save(update_fields=['is_active', 'unsubscribed_at'])
        return Response({'detail': 'You have been unsubscribed from the GEAF newsletter.'})


# ===================== ADMIN MANAGEMENT VIEWSETS =====================

class BaseAdminApplicationViewSet(viewsets.ModelViewSet):
    http_method_names = ['get', 'patch', 'put', 'delete', 'post', 'head', 'options']
    permission_classes = [HasGEAFPermission]
    required_permission = 'manage_applications'
    application_type = ''
    module_name = 'applications'
    filterset_fields = ['status']

    @action(detail=True, methods=['post'], url_path='update-status')
    def update_status(self, request, pk=None):
        instance = self.get_object()
        serializer = StatusUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        prev_status = instance.status
        new_status = serializer.validated_data['status']
        comment = serializer.validated_data.get('comment', '').strip()
        notify = serializer.validated_data.get('notify_applicant', False)

        instance.status = new_status
        if 'internal_comments' in serializer.validated_data:
            instance.internal_comments = serializer.validated_data['internal_comments']
        if hasattr(instance, 'is_read'):
            instance.is_read = True
        instance.save()

        ApplicationStatusHistory.objects.create(
            application_type=self.application_type,
            reference_number=instance.reference_number,
            previous_status=prev_status,
            new_status=new_status,
            comment=comment,
            changed_by=request.user,
        )

        log_activity(
            user=request.user,
            action='status_change',
            module=self.module_name,
            description=(
                f'Updated {self.application_type} {instance.reference_number} '
                f'status from "{prev_status}" to "{new_status}".'
            ),
            record_reference=instance.reference_number,
            request=request,
        )

        email_sent = False
        email_notice = 'Notification email was not requested.'
        if notify:
            recipient_name = getattr(instance, 'full_name', None) or getattr(instance, 'contact_person', 'Applicant')
            email_sent, email_notice = send_geaf_email(
                subject=f'GEAF Application Update - Ref: {instance.reference_number}',
                message=(
                    f'Dear {recipient_name},\n\n'
                    f'The status of your submission ({instance.reference_number}) has been updated to: '
                    f'{instance.get_status_display()}.\n\n'
                    f'Green Energy Access Foundation (GEAF)\nBububu, Zanzibar, Tanzania'
                ),
                recipient_list=[instance.email],
            )

        return Response({
            'item': self.get_serializer(instance).data,
            'email_sent': email_sent,
            'email_notice': email_notice,
        })

    def perform_create(self, serializer):
        instance = serializer.save()
        ApplicationStatusHistory.objects.create(
            application_type=self.application_type,
            reference_number=instance.reference_number,
            previous_status='',
            new_status=instance.status,
            comment='Record created directly by administrator.',
            changed_by=self.request.user,
        )
        log_activity(
            user=self.request.user,
            action='create',
            module=self.module_name,
            description=f'Created {self.application_type} record {instance.reference_number}.',
            record_reference=instance.reference_number,
            request=self.request,
        )

    def perform_update(self, serializer):
        instance = serializer.save()
        log_activity(
            user=self.request.user,
            action='update',
            module=self.module_name,
            description=f'Updated internal notes/details for {self.application_type} {instance.reference_number}.',
            record_reference=instance.reference_number,
            request=self.request,
        )

    def perform_destroy(self, instance):
        ref = instance.reference_number
        instance.delete()
        log_activity(
            user=self.request.user,
            action='delete',
            module=self.module_name,
            description=f'Deleted {self.application_type} record {ref}.',
            record_reference=ref,
            request=self.request,
        )


class AdminVolunteerApplicationViewSet(BaseAdminApplicationViewSet):
    queryset = VolunteerApplication.objects.all()
    serializer_class = AdminVolunteerApplicationSerializer
    application_type = 'volunteer'
    module_name = 'volunteer_applications'
    search_fields = ['reference_number', 'full_name', 'email', 'phone', 'location', 'area_of_interest']


class AdminMembershipApplicationViewSet(BaseAdminApplicationViewSet):
    queryset = MembershipApplication.objects.all()
    serializer_class = AdminMembershipApplicationSerializer
    application_type = 'membership'
    module_name = 'membership_applications'
    filterset_fields = ['status', 'membership_type']
    search_fields = ['reference_number', 'full_name', 'email', 'phone', 'occupation_or_organization']


class AdminPartnershipInquiryViewSet(BaseAdminApplicationViewSet):
    queryset = PartnershipInquiry.objects.all()
    serializer_class = AdminPartnershipInquirySerializer
    application_type = 'partnership'
    module_name = 'partnership_inquiries'
    search_fields = ['reference_number', 'organization_name', 'contact_person', 'email', 'partnership_area']


class AdminContactMessageViewSet(BaseAdminApplicationViewSet):
    queryset = ContactMessage.objects.all()
    serializer_class = AdminContactMessageSerializer
    required_permission = 'manage_messages'
    application_type = 'contact'
    module_name = 'contact_messages'
    filterset_fields = ['status', 'category', 'is_read']
    search_fields = ['reference_number', 'full_name', 'email', 'subject', 'message']

    @action(detail=True, methods=['post'], url_path='mark-read')
    def mark_read(self, request, pk=None):
        msg = self.get_object()
        msg.is_read = True
        msg.save(update_fields=['is_read', 'updated_at'])
        log_activity(
            user=request.user,
            action='update',
            module='contact_messages',
            description=f'Marked contact message {msg.reference_number} as read.',
            record_reference=msg.reference_number,
            request=request,
        )
        return Response(self.get_serializer(msg).data)


class AdminNewsletterSubscriberViewSet(viewsets.ModelViewSet):
    queryset = NewsletterSubscriber.objects.all()
    serializer_class = NewsletterSubscriberAdminSerializer
    permission_classes = [HasGEAFPermission]
    required_permission = 'manage_newsletter'
    filterset_fields = ['is_active', 'is_confirmed']
    search_fields = ['email', 'full_name']

    @action(detail=True, methods=['post'], url_path='unsubscribe')
    def admin_unsubscribe(self, request, pk=None):
        sub = self.get_object()
        sub.is_active = False
        sub.unsubscribed_at = timezone.now()
        sub.save(update_fields=['is_active', 'unsubscribed_at'])
        log_activity(
            user=request.user,
            action='update',
            module='newsletter',
            description=f'Processed unsubscribe for subscriber "{sub.email}".',
            record_reference=str(sub.id),
            request=request,
        )
        return Response(self.get_serializer(sub).data)

    @action(detail=True, methods=['post'], url_path='reactivate')
    def admin_reactivate(self, request, pk=None):
        sub = self.get_object()
        sub.is_active = True
        sub.unsubscribed_at = None
        sub.save(update_fields=['is_active', 'unsubscribed_at'])
        log_activity(
            user=request.user,
            action='update',
            module='newsletter',
            description=f'Reactivated newsletter subscriber "{sub.email}".',
            record_reference=str(sub.id),
            request=request,
        )
        return Response(self.get_serializer(sub).data)

    def perform_destroy(self, instance):
        email = instance.email
        sub_id = instance.id
        instance.delete()
        log_activity(
            user=self.request.user,
            action='delete',
            module='newsletter',
            description=f'Removed newsletter subscriber "{email}".',
            record_reference=str(sub_id),
            request=self.request,
        )
