from django.utils import timezone
from rest_framework import serializers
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


class WebsiteSettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = WebsiteSetting
        fields = [
            'id',
            'organization_name',
            'slogan',
            'location',
            'email',
            'whatsapp',
            'instagram',
            'google_maps_embed_url',
            'google_maps_confirmed',
            'impact_verified',
            'impact_summary',
            'impact_metrics',
            'updated_at',
        ]
        read_only_fields = ['id', 'updated_at']


class WebsitePageSerializer(serializers.ModelSerializer):
    resolved_hero_image = serializers.SerializerMethodField()

    class Meta:
        model = WebsitePage
        fields = [
            'id',
            'slug',
            'title',
            'subtitle',
            'hero_image',
            'hero_image_url',
            'resolved_hero_image',
            'summary',
            'sections',
            'approval_status',
            'is_published',
            'is_important',
            'rejection_reason',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'approval_status', 'rejection_reason', 'created_at', 'updated_at']

    def get_resolved_hero_image(self, obj):
        if obj.hero_image:
            request = self.context.get('request')
            return request.build_absolute_uri(obj.hero_image.url) if request else obj.hero_image.url
        return obj.hero_image_url


class ProgramSerializer(serializers.ModelSerializer):
    resolved_image = serializers.SerializerMethodField()
    projects_count = serializers.SerializerMethodField()

    class Meta:
        model = Program
        fields = [
            'id',
            'title',
            'slug',
            'summary',
            'description',
            'objectives',
            'activities',
            'image',
            'image_url',
            'resolved_image',
            'display_order',
            'is_featured',
            'projects_count',
            'approval_status',
            'is_published',
            'is_important',
            'rejection_reason',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'approval_status', 'rejection_reason', 'created_at', 'updated_at']

    def get_resolved_image(self, obj):
        if obj.image:
            request = self.context.get('request')
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return obj.image_url

    def get_projects_count(self, obj):
        if self.context.get('public_only'):
            return obj.projects.filter(is_published=True).count()
        return obj.projects.count()


class ProjectSerializer(serializers.ModelSerializer):
    program_title = serializers.CharField(source='program.title', read_only=True)
    program_slug = serializers.CharField(source='program.slug', read_only=True)
    project_status_display = serializers.CharField(source='get_project_status_display', read_only=True)
    resolved_image = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            'id',
            'title',
            'slug',
            'program',
            'program_title',
            'program_slug',
            'image',
            'image_url',
            'resolved_image',
            'description',
            'location',
            'start_date',
            'expected_completion_date',
            'project_status',
            'project_status_display',
            'progress_percentage',
            'progress_notes',
            'achievements',
            'is_featured',
            'approval_status',
            'is_published',
            'is_important',
            'rejection_reason',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'approval_status', 'rejection_reason', 'created_at', 'updated_at']

    def get_resolved_image(self, obj):
        if obj.image:
            request = self.context.get('request')
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return obj.image_url

    def validate(self, attrs):
        start = attrs.get('start_date', getattr(self.instance, 'start_date', None))
        end = attrs.get('expected_completion_date', getattr(self.instance, 'expected_completion_date', None))
        if start and end and end < start:
            raise serializers.ValidationError({
                'expected_completion_date': 'Expected completion date cannot be earlier than start date.'
            })
        return attrs


class NewsArticleSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    author_name = serializers.SerializerMethodField()
    resolved_image = serializers.SerializerMethodField()

    class Meta:
        model = NewsArticle
        fields = [
            'id',
            'title',
            'slug',
            'category',
            'category_display',
            'image',
            'image_url',
            'resolved_image',
            'excerpt',
            'content',
            'publication_date',
            'is_featured',
            'author_name',
            'approval_status',
            'is_published',
            'is_important',
            'rejection_reason',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'approval_status', 'rejection_reason', 'created_at', 'updated_at']

    def get_author_name(self, obj):
        if obj.created_by:
            return obj.created_by.get_full_name() or obj.created_by.username
        return 'GEAF Editorial Team'

    def get_resolved_image(self, obj):
        if obj.image:
            request = self.context.get('request')
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return obj.image_url


class EventSerializer(serializers.ModelSerializer):
    is_upcoming = serializers.SerializerMethodField()
    resolved_image = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = [
            'id',
            'title',
            'slug',
            'image',
            'image_url',
            'resolved_image',
            'description',
            'location',
            'start_datetime',
            'end_datetime',
            'registration_info',
            'is_upcoming',
            'is_featured',
            'approval_status',
            'is_published',
            'is_important',
            'rejection_reason',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'approval_status', 'rejection_reason', 'created_at', 'updated_at']

    def get_is_upcoming(self, obj):
        return obj.start_datetime >= timezone.now()

    def get_resolved_image(self, obj):
        if obj.image:
            request = self.context.get('request')
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return obj.image_url


class ResourceSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    file_url = serializers.SerializerMethodField()
    resolved_thumbnail = serializers.SerializerMethodField()

    class Meta:
        model = Resource
        fields = [
            'id',
            'title',
            'slug',
            'category',
            'category_display',
            'description',
            'file',
            'file_url',
            'external_url',
            'thumbnail',
            'thumbnail_url',
            'resolved_thumbnail',
            'is_public',
            'allow_download',
            'download_count',
            'approval_status',
            'is_published',
            'is_important',
            'rejection_reason',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'download_count', 'approval_status', 'rejection_reason', 'created_at', 'updated_at']

    def get_file_url(self, obj):
        if obj.file:
            request = self.context.get('request')
            return request.build_absolute_uri(obj.file.url) if request else obj.file.url
        return obj.external_url

    def get_resolved_thumbnail(self, obj):
        if obj.thumbnail:
            request = self.context.get('request')
            return request.build_absolute_uri(obj.thumbnail.url) if request else obj.thumbnail.url
        return obj.thumbnail_url


class MediaAssetSerializer(serializers.ModelSerializer):
    file_url = serializers.SerializerMethodField()
    uploaded_by_name = serializers.SerializerMethodField()

    class Meta:
        model = MediaAsset
        fields = [
            'id',
            'title',
            'media_type',
            'file',
            'file_url',
            'alt_text',
            'caption',
            'uploaded_by',
            'uploaded_by_name',
            'created_at',
        ]
        read_only_fields = ['id', 'uploaded_by', 'created_at']

    def get_file_url(self, obj):
        if obj.file:
            request = self.context.get('request')
            return request.build_absolute_uri(obj.file.url) if request else obj.file.url
        return ''

    def get_uploaded_by_name(self, obj):
        if obj.uploaded_by:
            return obj.uploaded_by.get_full_name() or obj.uploaded_by.username
        return ''


class ContentApprovalSerializer(serializers.ModelSerializer):
    content_type_display = serializers.CharField(source='get_content_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    submitted_by_name = serializers.SerializerMethodField()
    reviewed_by_name = serializers.SerializerMethodField()

    class Meta:
        model = ContentApproval
        fields = [
            'id',
            'content_type',
            'content_type_display',
            'object_id',
            'content_title',
            'submitted_by',
            'submitted_by_name',
            'reviewed_by',
            'reviewed_by_name',
            'status',
            'status_display',
            'submission_note',
            'review_reason',
            'submitted_at',
            'reviewed_at',
        ]
        read_only_fields = fields

    def get_submitted_by_name(self, obj):
        return (obj.submitted_by.get_full_name() or obj.submitted_by.username) if obj.submitted_by else ''

    def get_reviewed_by_name(self, obj):
        return (obj.reviewed_by.get_full_name() or obj.reviewed_by.username) if obj.reviewed_by else ''
