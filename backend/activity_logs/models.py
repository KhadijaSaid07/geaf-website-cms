from django.conf import settings
from django.db import models


class ActivityLogQuerySet(models.QuerySet):
    def delete(self):
        raise PermissionError('Activity logs are immutable and cannot be deleted.')

    def update(self, **kwargs):
        raise PermissionError('Activity logs are immutable and cannot be modified.')


class ActivityLog(models.Model):
    ACTION_CHOICES = [
        ('login', 'Login'),
        ('logout', 'Logout'),
        ('login_failed', 'Failed Login'),
        ('create', 'Create Record'),
        ('update', 'Update Record'),
        ('delete', 'Delete Record'),
        ('publish', 'Publish Content'),
        ('unpublish', 'Unpublish Content'),
        ('submit_approval', 'Submit for Approval'),
        ('approve', 'Approve Content'),
        ('reject', 'Reject Content'),
        ('status_change', 'Change Status'),
        ('user_manage', 'Manage User'),
        ('permission_change', 'Change Permissions'),
        ('file_upload', 'Upload File'),
        ('file_delete', 'Remove File'),
        ('settings_change', 'Change Settings'),
        ('report_generate', 'Generate Report'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='activity_logs',
    )
    username_snapshot = models.CharField(max_length=150, db_index=True)
    role_snapshot = models.CharField(max_length=100, blank=True, default='')
    action = models.CharField(max_length=32, choices=ACTION_CHOICES, db_index=True)
    module = models.CharField(max_length=64, db_index=True)
    description = models.TextField()
    record_reference = models.CharField(max_length=120, blank=True, default='', db_index=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.CharField(max_length=255, blank=True, default='')
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    objects = ActivityLogQuerySet.as_manager()

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['module', 'action']),
            models.Index(fields=['created_at']),
        ]

    def save(self, *args, **kwargs):
        if self.pk is not None:
            raise PermissionError('Activity logs are immutable and cannot be modified.')
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        raise PermissionError('Activity logs are protected and cannot be deleted directly.')

    @classmethod
    def clear_by_superadmin(cls, ids):
        """Authorized Super Administrator bulk clear of selected log IDs."""
        qs = cls.objects.filter(id__in=ids)
        count = qs.count()
        if count > 0:
            super(ActivityLogQuerySet, qs).delete()
        return count

    def __str__(self):
        return f'[{self.created_at}] {self.username_snapshot} - {self.action} ({self.module})'


class AdminNotification(models.Model):
    CATEGORY_CHOICES = [
        ('approval', 'Content Approval'),
        ('application', 'Application / Partnership'),
        ('message', 'Contact Message'),
        ('security', 'Security Alert'),
        ('system', 'System Update'),
    ]

    category = models.CharField(max_length=24, choices=CATEGORY_CHOICES, default='system', db_index=True)
    title = models.CharField(max_length=200)
    message = models.TextField()
    route = models.CharField(max_length=160, default='/admin')
    target_permission = models.CharField(max_length=80, blank=True, default='')
    is_read = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'[{self.category}] {self.title} ({"read" if self.is_read else "unread"})'
