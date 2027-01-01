from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from .models import AdminUser, Permission, Role, RolePermission, UserPermission


class PermissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Permission
        fields = ['id', 'code', 'name', 'module', 'description']


class RoleSerializer(serializers.ModelSerializer):
    permissions = serializers.SerializerMethodField()

    class Meta:
        model = Role
        fields = ['id', 'code', 'name', 'description', 'permissions']

    def get_permissions(self, obj):
        return list(
            obj.role_permissions.select_related('permission').values_list(
                'permission__code', flat=True
            )
        )


class UserPermissionOverrideSerializer(serializers.ModelSerializer):
    permission_code = serializers.CharField(source='permission.code', read_only=True)
    permission_name = serializers.CharField(source='permission.name', read_only=True)

    class Meta:
        model = UserPermission
        fields = ['id', 'permission', 'permission_code', 'permission_name', 'granted']


class AdminUserProfileSerializer(serializers.ModelSerializer):
    role_code = serializers.CharField(source='role.code', read_only=True, default=None)
    role_name = serializers.CharField(source='role.name', read_only=True, default=None)
    permissions = serializers.SerializerMethodField()
    is_super_admin = serializers.SerializerMethodField()

    class Meta:
        model = AdminUser
        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'phone',
            'job_title',
            'role',
            'role_code',
            'role_name',
            'is_active',
            'is_super_admin',
            'must_change_password',
            'permissions',
            'last_login',
            'created_at',
        ]
        read_only_fields = [
            'id',
            'username',
            'role',
            'role_code',
            'role_name',
            'is_active',
            'is_super_admin',
            'permissions',
            'last_login',
            'created_at',
        ]

    def get_permissions(self, obj):
        return obj.get_effective_permissions()

    def get_is_super_admin(self, obj):
        return obj.is_super_admin()


class AdminUserManageSerializer(serializers.ModelSerializer):
    role_code = serializers.CharField(source='role.code', read_only=True, default=None)
    role_name = serializers.CharField(source='role.name', read_only=True, default=None)
    permissions = serializers.SerializerMethodField()
    permission_overrides = UserPermissionOverrideSerializer(
        source='user_permissions_override', many=True, read_only=True
    )
    password = serializers.CharField(write_only=True, required=False, min_length=8)

    class Meta:
        model = AdminUser
        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'phone',
            'job_title',
            'role',
            'role_code',
            'role_name',
            'is_active',
            'must_change_password',
            'password',
            'permissions',
            'permission_overrides',
            'last_login',
            'created_at',
        ]
        read_only_fields = ['id', 'last_login', 'created_at']

    def get_permissions(self, obj):
        return obj.get_effective_permissions()

    def validate_password(self, value):
        validate_password(value)
        return value

    def validate(self, attrs):
        if self.instance is None and not attrs.get('password'):
            raise serializers.ValidationError({'password': 'Password is required when creating a new admin account.'})
        if self.instance is None and not attrs.get('role'):
            raise serializers.ValidationError({'role': 'A role must be assigned to the administrative account.'})
        return attrs

    def create(self, validated_data):
        password = validated_data.pop('password')
        role = validated_data.get('role')
        user = AdminUser(**validated_data)
        user.is_staff = True
        if role and role.code == Role.SUPER_ADMIN:
            user.is_superuser = True
        user.set_password(password)
        user.save()
        return user

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        role = validated_data.get('role', instance.role)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        if role:
            instance.is_superuser = role.code == Role.SUPER_ADMIN
        if password:
            instance.set_password(password)
        instance.save()
        return instance


class LoginSerializer(serializers.Serializer):
    identifier = serializers.CharField(help_text='Username or email address')
    password = serializers.CharField(write_only=True)
    remember_me = serializers.BooleanField(default=False, required=False)


class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8)

    def validate_new_password(self, value):
        validate_password(value)
        return value


class AdminResetPasswordSerializer(serializers.Serializer):
    new_password = serializers.CharField(write_only=True, min_length=8)
    must_change_password = serializers.BooleanField(default=True, required=False)

    def validate_new_password(self, value):
        validate_password(value)
        return value


class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()


class PasswordResetConfirmSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()
    new_password = serializers.CharField(write_only=True, min_length=8)

    def validate_new_password(self, value):
        validate_password(value)
        return value
