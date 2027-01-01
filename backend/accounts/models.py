from django.contrib.auth.models import AbstractUser
from django.db import models


class Role(models.Model):
    SUPER_ADMIN = 'super_admin'
    CONTENT_ADMIN = 'content_admin'
    COMMUNICATION_ADMIN = 'communication_admin'

    ROLE_CODE_CHOICES = [
        (SUPER_ADMIN, 'Super Administrator'),
        (CONTENT_ADMIN, 'Content Administrator'),
        (COMMUNICATION_ADMIN, 'Communication Administrator'),
    ]

    code = models.CharField(max_length=50, unique=True, choices=ROLE_CODE_CHOICES)
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['id']

    def __str__(self):
        return self.name


class Permission(models.Model):
    code = models.CharField(max_length=80, unique=True)
    name = models.CharField(max_length=120)
    module = models.CharField(max_length=60, db_index=True)
    description = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['module', 'code']

    def __str__(self):
        return f'{self.module}:{self.code}'


class RolePermission(models.Model):
    role = models.ForeignKey(Role, on_delete=models.CASCADE, related_name='role_permissions')
    permission = models.ForeignKey(Permission, on_delete=models.CASCADE, related_name='role_links')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('role', 'permission')
        ordering = ['role_id', 'permission_id']

    def __str__(self):
        return f'{self.role.code} -> {self.permission.code}'


class AdminUser(AbstractUser):
    email = models.EmailField(unique=True)
    role = models.ForeignKey(
        Role,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name='users',
    )
    phone = models.CharField(max_length=30, blank=True, default='')
    job_title = models.CharField(max_length=120, blank=True, default='')
    must_change_password = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def is_super_admin(self):
        return bool(
            self.is_superuser
            or (self.role and self.role.code == Role.SUPER_ADMIN)
        )

    def get_effective_permissions(self):
        """Return sorted set of effective permission codes (role + user overrides)."""
        if not self.is_active:
            return []
        if self.is_super_admin():
            return sorted(Permission.objects.values_list('code', flat=True))

        perms = set()
        if self.role_id:
            perms.update(
                RolePermission.objects.filter(role_id=self.role_id).values_list(
                    'permission__code', flat=True
                )
            )
        for up in self.user_permissions_override.select_related('permission').all():
            if up.granted:
                perms.add(up.permission.code)
            else:
                perms.discard(up.permission.code)
        return sorted(perms)

    def has_perm_code(self, code):
        if not self.is_active:
            return False
        if self.is_super_admin():
            return True
        return code in self.get_effective_permissions()

    def __str__(self):
        role_name = self.role.name if self.role else 'No Role'
        return f'{self.username} ({role_name})'


class UserPermission(models.Model):
    user = models.ForeignKey(
        AdminUser,
        on_delete=models.CASCADE,
        related_name='user_permissions_override',
    )
    permission = models.ForeignKey(Permission, on_delete=models.CASCADE, related_name='user_overrides')
    granted = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('user', 'permission')
        ordering = ['user_id', 'permission_id']

    def __str__(self):
        state = 'GRANT' if self.granted else 'REVOKE'
        return f'{self.user.username} {state} {self.permission.code}'
