from rest_framework import serializers
from .models import (
    APPLICATION_STATUS_CHOICES,
    ApplicationStatusHistory,
    ContactMessage,
    MembershipApplication,
    NewsletterSubscriber,
    PartnershipInquiry,
    VolunteerApplication,
)


class HoneypotMixin(serializers.Serializer):
    """Hidden anti-spam honeypot field. Bots filling it are rejected."""
    website_url = serializers.CharField(required=False, allow_blank=True, write_only=True)

    def validate_website_url(self, value):
        if value and value.strip():
            raise serializers.ValidationError('Spam submission detected.')
        return ''

    def create(self, validated_data):
        validated_data.pop('website_url', None)
        return super().create(validated_data)


class ApplicationStatusHistorySerializer(serializers.ModelSerializer):
    changed_by_name = serializers.SerializerMethodField()
    new_status_display = serializers.CharField(source='get_new_status_display', read_only=True)

    class Meta:
        model = ApplicationStatusHistory
        fields = [
            'id',
            'application_type',
            'reference_number',
            'previous_status',
            'new_status',
            'new_status_display',
            'comment',
            'changed_by',
            'changed_by_name',
            'changed_at',
        ]

    def get_changed_by_name(self, obj):
        if obj.changed_by:
            return obj.changed_by.get_full_name() or obj.changed_by.username
        return 'System'


# ---------------- Public Submission Serializers (NO internal_comments) ----------------

class PublicVolunteerApplicationSerializer(HoneypotMixin, serializers.ModelSerializer):
    class Meta:
        model = VolunteerApplication
        fields = [
            'reference_number',
            'full_name',
            'email',
            'phone',
            'location',
            'age_group',
            'area_of_interest',
            'skills',
            'availability',
            'motivation',
            'status',
            'submitted_at',
            'website_url',
        ]
        read_only_fields = ['reference_number', 'status', 'submitted_at']


class PublicMembershipApplicationSerializer(HoneypotMixin, serializers.ModelSerializer):
    class Meta:
        model = MembershipApplication
        fields = [
            'reference_number',
            'full_name',
            'email',
            'phone',
            'location',
            'occupation_or_organization',
            'membership_type',
            'motivation',
            'status',
            'submitted_at',
            'website_url',
        ]
        read_only_fields = ['reference_number', 'status', 'submitted_at']


class PublicPartnershipInquirySerializer(HoneypotMixin, serializers.ModelSerializer):
    class Meta:
        model = PartnershipInquiry
        fields = [
            'reference_number',
            'organization_name',
            'contact_person',
            'email',
            'phone',
            'organization_type',
            'partnership_area',
            'proposal_summary',
            'status',
            'submitted_at',
            'website_url',
        ]
        read_only_fields = ['reference_number', 'status', 'submitted_at']


class PublicContactMessageSerializer(HoneypotMixin, serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = [
            'reference_number',
            'full_name',
            'email',
            'phone',
            'category',
            'subject',
            'message',
            'status',
            'submitted_at',
            'website_url',
        ]
        read_only_fields = ['reference_number', 'status', 'submitted_at']


# ---------------- Admin Serializers (include internal_comments & history) ----------------

class StatusHistoryFieldMixin(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    status_history = serializers.SerializerMethodField()

    def get_status_history(self, obj):
        qs = ApplicationStatusHistory.objects.select_related('changed_by').filter(
            reference_number=obj.reference_number
        )
        return ApplicationStatusHistorySerializer(qs, many=True).data


class AdminVolunteerApplicationSerializer(StatusHistoryFieldMixin):
    class Meta:
        model = VolunteerApplication
        fields = '__all__'
        read_only_fields = ['id', 'reference_number', 'submitted_at', 'updated_at']


class AdminMembershipApplicationSerializer(StatusHistoryFieldMixin):
    membership_type_display = serializers.CharField(source='get_membership_type_display', read_only=True)

    class Meta:
        model = MembershipApplication
        fields = '__all__'
        read_only_fields = ['id', 'reference_number', 'submitted_at', 'updated_at']


class AdminPartnershipInquirySerializer(StatusHistoryFieldMixin):
    class Meta:
        model = PartnershipInquiry
        fields = '__all__'
        read_only_fields = ['id', 'reference_number', 'submitted_at', 'updated_at']


class AdminContactMessageSerializer(StatusHistoryFieldMixin):
    category_display = serializers.CharField(source='get_category_display', read_only=True)

    class Meta:
        model = ContactMessage
        fields = '__all__'
        read_only_fields = ['id', 'reference_number', 'submitted_at', 'updated_at']


class StatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=APPLICATION_STATUS_CHOICES)
    comment = serializers.CharField(required=False, allow_blank=True, default='')
    internal_comments = serializers.CharField(required=False, allow_blank=True)
    notify_applicant = serializers.BooleanField(required=False, default=False)


class NewsletterSubscribeSerializer(HoneypotMixin, serializers.Serializer):
    email = serializers.EmailField()
    full_name = serializers.CharField(required=False, allow_blank=True, max_length=150, default='')


class NewsletterSubscriberAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = NewsletterSubscriber
        fields = [
            'id',
            'email',
            'full_name',
            'is_confirmed',
            'is_active',
            'subscribed_at',
            'confirmed_at',
            'unsubscribed_at',
        ]
        read_only_fields = ['id', 'subscribed_at', 'confirmed_at', 'unsubscribed_at']
