from django.db.models import F
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import HasGEAFPermission, IsSuperAdmin
from activity_logs.services import create_notification, log_activity
from .models import (
    ContentApproval,
    Event,
    MediaAsset,
    NewsArticle,
    Program,
    Project,
    Resource,
    WebsitePage,
    WebsiteSetting,
)
from .serializers import (
    ContentApprovalSerializer,
    EventSerializer,
    MediaAssetSerializer,
    NewsArticleSerializer,
    ProgramSerializer,
    ProjectSerializer,
    ResourceSerializer,
    WebsitePageSerializer,
    WebsiteSettingSerializer,
)

CONTENT_MODEL_MAP = {
    'page': WebsitePage,
    'program': Program,
    'project': Project,
    'news': NewsArticle,
    'event': Event,
    'resource': Resource,
}


class PublishableAdminViewSetMixin:
    """
    Shared CRUD + Content Approval + Publish/Unpublish workflow for all CMS entities.
    """
    content_type_key = ''
    module_name = 'cms'

    def _can_direct_publish(self, user, instance):
        if user.is_super_admin():
            return True
        if instance.is_important and instance.approval_status != 'approved':
            return False
        return user.has_perm_code('publish_routine_content')

    def perform_create(self, serializer):
        is_important = serializer.validated_data.get('is_important', False)
        requested_publish = serializer.validated_data.get('is_published', False)
        can_pub = self.request.user.is_super_admin() or (
            not is_important and self.request.user.has_perm_code('publish_routine_content')
        )
        effective_publish = bool(requested_publish and can_pub)
        approval_status = 'approved' if (effective_publish and self.request.user.is_super_admin()) else 'draft'

        instance = serializer.save(
            created_by=self.request.user,
            updated_by=self.request.user,
            is_published=effective_publish,
            approval_status=approval_status,
        )
        log_activity(
            user=self.request.user,
            action='create',
            module=self.module_name,
            description=f'Created {self.content_type_key} "{instance.title}".',
            record_reference=str(instance.id),
            request=self.request,
        )

    def perform_update(self, serializer):
        instance = self.get_object()
        requested_publish = serializer.validated_data.get('is_published', instance.is_published)
        is_important = serializer.validated_data.get('is_important', instance.is_important)

        # Enforce approval gate if non-Super Admin tries to publish important unapproved content
        if requested_publish and not self.request.user.is_super_admin():
            if is_important and instance.approval_status != 'approved':
                requested_publish = False
            elif not self.request.user.has_perm_code('publish_routine_content'):
                requested_publish = False

        updated = serializer.save(
            updated_by=self.request.user,
            is_published=requested_publish,
        )
        log_activity(
            user=self.request.user,
            action='update',
            module=self.module_name,
            description=f'Updated {self.content_type_key} "{updated.title}".',
            record_reference=str(updated.id),
            request=self.request,
        )

    def perform_destroy(self, instance):
        title = instance.title
        obj_id = instance.id
        instance.delete()
        log_activity(
            user=self.request.user,
            action='delete',
            module=self.module_name,
            description=f'Deleted {self.content_type_key} "{title}".',
            record_reference=str(obj_id),
            request=self.request,
        )

    @action(detail=True, methods=['post'], url_path='submit-approval')
    def submit_approval(self, request, pk=None):
        instance = self.get_object()
        note = (request.data.get('submission_note') or '').strip()
        instance.approval_status = 'pending_approval'
        instance.rejection_reason = ''
        instance.updated_by = request.user
        instance.save(update_fields=['approval_status', 'rejection_reason', 'updated_by', 'updated_at'])

        approval = ContentApproval.objects.create(
            content_type=self.content_type_key,
            object_id=instance.id,
            content_title=instance.title,
            submitted_by=request.user,
            status='pending',
            submission_note=note,
        )
        log_activity(
            user=request.user,
            action='submit_approval',
            module=self.module_name,
            description=f'Submitted {self.content_type_key} "{instance.title}" for Super Administrator approval.',
            record_reference=str(instance.id),
            request=request,
        )
        create_notification(
            category='approval',
            title='Content Awaiting Approval',
            message=f'{request.user.username} submitted {self.content_type_key} "{instance.title}" for review.',
            route='/admin/approvals',
            target_permission='approve_content',
        )
        return Response({
            'detail': 'Submitted for Super Administrator approval.',
            'approval': ContentApprovalSerializer(approval).data,
            'item': self.get_serializer(instance).data,
        })

    @action(detail=True, methods=['post'], url_path='publish')
    def publish(self, request, pk=None):
        instance = self.get_object()
        if not self._can_direct_publish(request.user, instance):
            return Response(
                {
                    'detail': (
                        'This content requires Super Administrator approval before publishing. '
                        'Please submit it for approval first.'
                    )
                },
                status=status.HTTP_403_FORBIDDEN,
            )
        instance.is_published = True
        if request.user.is_super_admin():
            instance.approval_status = 'approved'
        instance.updated_by = request.user
        instance.save(update_fields=['is_published', 'approval_status', 'updated_by', 'updated_at'])
        log_activity(
            user=request.user,
            action='publish',
            module=self.module_name,
            description=f'Published {self.content_type_key} "{instance.title}".',
            record_reference=str(instance.id),
            request=request,
        )
        return Response(self.get_serializer(instance).data)

    @action(detail=True, methods=['post'], url_path='unpublish')
    def unpublish(self, request, pk=None):
        instance = self.get_object()
        instance.is_published = False
        instance.updated_by = request.user
        instance.save(update_fields=['is_published', 'updated_by', 'updated_at'])
        log_activity(
            user=request.user,
            action='unpublish',
            module=self.module_name,
            description=f'Unpublished {self.content_type_key} "{instance.title}".',
            record_reference=str(instance.id),
            request=request,
        )
        return Response(self.get_serializer(instance).data)


# ===================== PUBLIC ENDPOINTS (NO AUTH) =====================

class PublicWebsiteSettingsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        setting, _ = WebsiteSetting.objects.get_or_create(pk=1)
        return Response(WebsiteSettingSerializer(setting).data)


class PublicWebsitePageViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = WebsitePage.objects.filter(is_published=True)
    serializer_class = WebsitePageSerializer
    permission_classes = [AllowAny]
    lookup_field = 'slug'
    pagination_class = None


class PublicProgramViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Program.objects.filter(is_published=True)
    serializer_class = ProgramSerializer
    permission_classes = [AllowAny]
    lookup_field = 'slug'
    pagination_class = None

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx['public_only'] = True
        return ctx


class PublicProjectViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Project.objects.select_related('program').filter(is_published=True)
    serializer_class = ProjectSerializer
    permission_classes = [AllowAny]
    lookup_field = 'slug'
    filterset_fields = ['project_status', 'program__slug', 'is_featured']
    search_fields = ['title', 'description', 'location', 'program__title']


class PublicNewsViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = NewsArticle.objects.select_related('created_by').filter(is_published=True)
    serializer_class = NewsArticleSerializer
    permission_classes = [AllowAny]
    lookup_field = 'slug'
    filterset_fields = ['category', 'is_featured']
    search_fields = ['title', 'excerpt', 'content']


class PublicEventViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Event.objects.filter(is_published=True)
    serializer_class = EventSerializer
    permission_classes = [AllowAny]
    lookup_field = 'slug'
    search_fields = ['title', 'description', 'location']

    def get_queryset(self):
        qs = super().get_queryset()
        timing = self.request.query_params.get('timing')
        now = timezone.now()
        if timing == 'upcoming':
            return qs.filter(start_datetime__gte=now).order_by('start_datetime')
        if timing == 'past':
            return qs.filter(start_datetime__lt=now).order_by('-start_datetime')
        return qs


class PublicResourceViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Resource.objects.filter(is_published=True, is_public=True)
    serializer_class = ResourceSerializer
    permission_classes = [AllowAny]
    lookup_field = 'slug'
    filterset_fields = ['category']
    search_fields = ['title', 'description']

    @action(detail=True, methods=['post'], url_path='track-download')
    def track_download(self, request, slug=None):
        resource = self.get_object()
        if not resource.allow_download:
            return Response(
                {'detail': 'Downloads are not permitted for this resource.'},
                status=status.HTTP_403_FORBIDDEN,
            )
        Resource.objects.filter(pk=resource.pk).update(download_count=F('download_count') + 1)
        resource.refresh_from_db()
        return Response({'download_count': resource.download_count})


# ===================== ADMIN ENDPOINTS (RBAC) =====================

class AdminWebsiteSettingsView(APIView):
    permission_classes = [HasGEAFPermission]
    required_permission = 'manage_settings'

    def get(self, request):
        setting, _ = WebsiteSetting.objects.get_or_create(pk=1)
        return Response(WebsiteSettingSerializer(setting).data)

    def put(self, request):
        setting, _ = WebsiteSetting.objects.get_or_create(pk=1)
        serializer = WebsiteSettingSerializer(setting, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save(updated_by=request.user)
        log_activity(
            user=request.user,
            action='settings_change',
            module='settings',
            description='Updated global GEAF website settings.',
            record_reference='1',
            request=request,
        )
        return Response(serializer.data)

    patch = put


class AdminWebsitePageViewSet(PublishableAdminViewSetMixin, viewsets.ModelViewSet):
    queryset = WebsitePage.objects.all()
    serializer_class = WebsitePageSerializer
    permission_classes = [HasGEAFPermission]
    required_permission = 'manage_pages'
    content_type_key = 'page'
    module_name = 'pages'
    search_fields = ['slug', 'title', 'summary']
    filterset_fields = ['approval_status', 'is_published']


class AdminProgramViewSet(PublishableAdminViewSetMixin, viewsets.ModelViewSet):
    queryset = Program.objects.all()
    serializer_class = ProgramSerializer
    permission_classes = [HasGEAFPermission]
    required_permission = 'manage_programs'
    content_type_key = 'program'
    module_name = 'programs'
    search_fields = ['title', 'summary', 'description']
    filterset_fields = ['approval_status', 'is_published', 'is_featured']


class AdminProjectViewSet(PublishableAdminViewSetMixin, viewsets.ModelViewSet):
    queryset = Project.objects.select_related('program').all()
    serializer_class = ProjectSerializer
    permission_classes = [HasGEAFPermission]
    required_permission = 'manage_projects'
    content_type_key = 'project'
    module_name = 'projects'
    search_fields = ['title', 'description', 'location']
    filterset_fields = ['program', 'project_status', 'approval_status', 'is_published', 'is_featured']


class AdminNewsViewSet(PublishableAdminViewSetMixin, viewsets.ModelViewSet):
    queryset = NewsArticle.objects.select_related('created_by').all()
    serializer_class = NewsArticleSerializer
    permission_classes = [HasGEAFPermission]
    required_permission = 'manage_news'
    content_type_key = 'news'
    module_name = 'news'
    search_fields = ['title', 'excerpt', 'content']
    filterset_fields = ['category', 'approval_status', 'is_published', 'is_featured']


class AdminEventViewSet(PublishableAdminViewSetMixin, viewsets.ModelViewSet):
    queryset = Event.objects.all()
    serializer_class = EventSerializer
    permission_classes = [HasGEAFPermission]
    required_permission = 'manage_events'
    content_type_key = 'event'
    module_name = 'events'
    search_fields = ['title', 'description', 'location']
    filterset_fields = ['approval_status', 'is_published', 'is_featured']


class AdminResourceViewSet(PublishableAdminViewSetMixin, viewsets.ModelViewSet):
    queryset = Resource.objects.all()
    serializer_class = ResourceSerializer
    permission_classes = [HasGEAFPermission]
    required_permission = 'manage_resources'
    content_type_key = 'resource'
    module_name = 'resources'
    search_fields = ['title', 'description']
    filterset_fields = ['category', 'is_public', 'approval_status', 'is_published']

    def perform_create(self, serializer):
        super().perform_create(serializer)
        if serializer.instance.file:
            log_activity(
                user=self.request.user,
                action='file_upload',
                module='resources',
                description=f'Uploaded file for resource "{serializer.instance.title}".',
                record_reference=str(serializer.instance.id),
                request=self.request,
            )


class AdminMediaAssetViewSet(viewsets.ModelViewSet):
    queryset = MediaAsset.objects.select_related('uploaded_by').all()
    serializer_class = MediaAssetSerializer
    permission_classes = [HasGEAFPermission]
    required_permission = 'manage_resources'
    search_fields = ['title', 'alt_text', 'caption']
    filterset_fields = ['media_type']

    def perform_create(self, serializer):
        asset = serializer.save(uploaded_by=self.request.user)
        log_activity(
            user=self.request.user,
            action='file_upload',
            module='media',
            description=f'Uploaded media asset "{asset.title}" ({asset.media_type}).',
            record_reference=str(asset.id),
            request=self.request,
        )

    def perform_destroy(self, instance):
        title = instance.title
        asset_id = instance.id
        if instance.file:
            instance.file.delete(save=False)
        instance.delete()
        log_activity(
            user=self.request.user,
            action='file_delete',
            module='media',
            description=f'Removed media asset "{title}".',
            record_reference=str(asset_id),
            request=self.request,
        )


class ContentApprovalViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ContentApproval.objects.select_related('submitted_by', 'reviewed_by').all()
    serializer_class = ContentApprovalSerializer
    permission_classes = [HasGEAFPermission]
    required_permissions = ['approve_content', 'manage_pages', 'manage_programs', 'manage_projects', 'manage_news', 'manage_events', 'manage_resources']
    filterset_fields = ['content_type', 'status']
    search_fields = ['content_title', 'submission_note', 'review_reason']

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if user.is_super_admin() or user.has_perm_code('approve_content'):
            return qs
        return qs.filter(submitted_by=user)

    @action(detail=True, methods=['post'], permission_classes=[IsSuperAdmin])
    def approve(self, request, pk=None):
        approval = self.get_object()
        if approval.status != 'pending':
            return Response(
                {'detail': f'This approval request is already {approval.status}.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        auto_publish = bool(request.data.get('auto_publish', True))
        note = (request.data.get('review_reason') or '').strip()

        model_cls = CONTENT_MODEL_MAP.get(approval.content_type)
        if model_cls:
            target = model_cls.objects.filter(pk=approval.object_id).first()
            if target:
                target.approval_status = 'approved'
                target.rejection_reason = ''
                if auto_publish:
                    target.is_published = True
                target.updated_by = request.user
                target.save(update_fields=['approval_status', 'rejection_reason', 'is_published', 'updated_by', 'updated_at'])

        approval.status = 'approved'
        approval.reviewed_by = request.user
        approval.review_reason = note
        approval.reviewed_at = timezone.now()
        approval.save(update_fields=['status', 'reviewed_by', 'review_reason', 'reviewed_at'])

        log_activity(
            user=request.user,
            action='approve',
            module='approvals',
            description=f'Approved {approval.content_type} "{approval.content_title}" (auto_publish={auto_publish}).',
            record_reference=str(approval.object_id),
            request=request,
        )
        return Response(ContentApprovalSerializer(approval).data)

    @action(detail=True, methods=['post'], permission_classes=[IsSuperAdmin])
    def reject(self, request, pk=None):
        approval = self.get_object()
        if approval.status != 'pending':
            return Response(
                {'detail': f'This approval request is already {approval.status}.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        reason = (request.data.get('review_reason') or '').strip()
        if not reason:
            return Response(
                {'review_reason': ['Please provide a reason for rejecting this content.']},
                status=status.HTTP_400_BAD_REQUEST,
            )

        model_cls = CONTENT_MODEL_MAP.get(approval.content_type)
        if model_cls:
            target = model_cls.objects.filter(pk=approval.object_id).first()
            if target:
                target.approval_status = 'rejected'
                target.is_published = False
                target.rejection_reason = reason
                target.updated_by = request.user
                target.save(update_fields=['approval_status', 'is_published', 'rejection_reason', 'updated_by', 'updated_at'])

        approval.status = 'rejected'
        approval.reviewed_by = request.user
        approval.review_reason = reason
        approval.reviewed_at = timezone.now()
        approval.save(update_fields=['status', 'reviewed_by', 'review_reason', 'reviewed_at'])

        log_activity(
            user=request.user,
            action='reject',
            module='approvals',
            description=f'Rejected {approval.content_type} "{approval.content_title}": {reason}',
            record_reference=str(approval.object_id),
            request=request,
        )
        return Response(ContentApprovalSerializer(approval).data)
