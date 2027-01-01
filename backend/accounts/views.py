from datetime import timedelta
from django.conf import settings
from django.contrib.auth.tokens import default_token_generator
from django.db.models import Q
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from activity_logs.services import create_notification, log_activity
from geaf_backend.utils import send_geaf_email
from .models import AdminUser, Permission, Role, RolePermission, UserPermission
from .permissions import IsSuperAdmin
from .serializers import (
    AdminResetPasswordSerializer,
    AdminUserManageSerializer,
    AdminUserProfileSerializer,
    ChangePasswordSerializer,
    LoginSerializer,
    PasswordResetConfirmSerializer,
    PasswordResetRequestSerializer,
    PermissionSerializer,
    RoleSerializer,
)


class LoginView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'login'

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        identifier = serializer.validated_data['identifier'].strip()
        password = serializer.validated_data['password']
        remember_me = serializer.validated_data.get('remember_me', False)

        user = AdminUser.objects.select_related('role').filter(
            Q(username__iexact=identifier) | Q(email__iexact=identifier)
        ).first()

        if not user or not user.check_password(password):
            log_activity(
                username=identifier,
                action='login_failed',
                module='authentication',
                description=f'Failed login attempt for identifier "{identifier}".',
                request=request,
            )
            create_notification(
                category='security',
                title='Failed Login Attempt',
                message=f'An unsuccessful login attempt was made for "{identifier}".',
                route='/admin/activity-logs',
                target_permission='view_activity_logs',
            )
            return Response(
                {'detail': 'Invalid username/email or password.'},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        if not user.is_active:
            log_activity(
                user=user,
                action='login_failed',
                module='authentication',
                description=f'Deactivated account "{user.username}" attempted to log in.',
                request=request,
            )
            return Response(
                {'detail': 'This administrative account has been deactivated. Contact the Super Administrator.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        refresh = RefreshToken.for_user(user)
        if remember_me:
            refresh.set_exp(lifetime=timedelta(days=30))

        log_activity(
            user=user,
            action='login',
            module='authentication',
            description=f'Administrator "{user.username}" logged in successfully.',
            record_reference=str(user.id),
            request=request,
        )

        return Response({
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': AdminUserProfileSerializer(user).data,
        })


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        refresh_token = request.data.get('refresh')
        if refresh_token:
            try:
                token = RefreshToken(refresh_token)
                token.blacklist()
            except TokenError:
                pass

        log_activity(
            user=request.user,
            action='logout',
            module='authentication',
            description=f'Administrator "{request.user.username}" logged out.',
            record_reference=str(request.user.id),
            request=request,
        )
        return Response({'detail': 'Logged out successfully.'})


class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(AdminUserProfileSerializer(request.user).data)

    def patch(self, request):
        serializer = AdminUserProfileSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        log_activity(
            user=request.user,
            action='update',
            module='profile',
            description=f'Administrator "{request.user.username}" updated their profile.',
            record_reference=str(request.user.id),
            request=request,
        )
        return Response(serializer.data)


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if not request.user.check_password(serializer.validated_data['current_password']):
            return Response(
                {'current_password': ['Current password is incorrect.']},
                status=status.HTTP_400_BAD_REQUEST,
            )
        request.user.set_password(serializer.validated_data['new_password'])
        request.user.must_change_password = False
        request.user.save(update_fields=['password', 'must_change_password'])
        log_activity(
            user=request.user,
            action='update',
            module='authentication',
            description=f'Administrator "{request.user.username}" changed their password.',
            record_reference=str(request.user.id),
            request=request,
        )
        return Response({'detail': 'Password changed successfully.'})


class PasswordResetRequestView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'login'

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email'].strip().lower()
        user = AdminUser.objects.filter(email__iexact=email, is_active=True).first()

        if not settings.EMAIL_ENABLED:
            return Response({
                'email_sent': False,
                'detail': (
                    'Email delivery is not configured on this server. '
                    'Please contact your GEAF Super Administrator to reset your password.'
                ),
            })

        if user:
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)
            reset_link = f'{settings.FRONTEND_URL}/admin/reset-password?uid={uid}&token={token}'
            sent, info = send_geaf_email(
                subject='GEAF Admin Password Reset Request',
                message=(
                    f'Hello {user.get_full_name() or user.username},\n\n'
                    f'A password reset was requested for your GEAF administrative account.\n'
                    f'Use the link below to set a new password:\n{reset_link}\n\n'
                    f'If you did not request this, please ignore this email.'
                ),
                recipient_list=[user.email],
            )
            if not sent:
                return Response(
                    {'email_sent': False, 'detail': info},
                    status=status.HTTP_503_SERVICE_UNAVAILABLE,
                )

        return Response({
            'email_sent': True,
            'detail': 'If an active administrative account matches that email, a password reset link has been sent.',
        })


class PasswordResetConfirmView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            uid = force_str(urlsafe_base64_decode(serializer.validated_data['uid']))
            user = AdminUser.objects.get(pk=uid, is_active=True)
        except (TypeError, ValueError, OverflowError, AdminUser.DoesNotExist):
            return Response({'detail': 'Invalid or expired password reset link.'}, status=status.HTTP_400_BAD_REQUEST)

        if not default_token_generator.check_token(user, serializer.validated_data['token']):
            return Response({'detail': 'Invalid or expired password reset token.'}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(serializer.validated_data['new_password'])
        user.must_change_password = False
        user.save(update_fields=['password', 'must_change_password'])
        log_activity(
            user=user,
            action='update',
            module='authentication',
            description=f'Administrator "{user.username}" completed password reset.',
            record_reference=str(user.id),
            request=request,
        )
        return Response({'detail': 'Password has been reset successfully. You may now log in.'})


class AdminUserViewSet(viewsets.ModelViewSet):
    """Super Administrator endpoint for managing administrative users."""
    queryset = AdminUser.objects.select_related('role').prefetch_related(
        'user_permissions_override__permission'
    ).all()
    serializer_class = AdminUserManageSerializer
    permission_classes = [IsSuperAdmin]
    search_fields = ['username', 'email', 'first_name', 'last_name', 'job_title']
    filterset_fields = ['role', 'is_active']

    def perform_create(self, serializer):
        user = serializer.save()
        log_activity(
            user=self.request.user,
            action='user_manage',
            module='users',
            description=f'Created admin user "{user.username}" with role "{user.role.name if user.role else "None"}".',
            record_reference=str(user.id),
            request=self.request,
        )

    def perform_update(self, serializer):
        user = serializer.save()
        log_activity(
            user=self.request.user,
            action='user_manage',
            module='users',
            description=f'Updated admin user "{user.username}".',
            record_reference=str(user.id),
            request=self.request,
        )

    def destroy(self, request, *args, **kwargs):
        target = self.get_object()
        if target.is_super_admin():
            return Response(
                {'detail': 'Super Administrator accounts are protected and cannot be deleted.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        username = target.username
        target_id = target.id
        target.delete()
        log_activity(
            user=request.user,
            action='delete',
            module='users',
            description=f'Deleted admin user "{username}".',
            record_reference=str(target_id),
            request=request,
        )
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=['post'], url_path='toggle-active')
    def toggle_active(self, request, pk=None):
        target = self.get_object()
        if target.is_super_admin():
            return Response(
                {'detail': 'Super Administrator accounts cannot be deactivated.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        target.is_active = not target.is_active
        target.save(update_fields=['is_active'])
        state = 'activated' if target.is_active else 'deactivated'
        log_activity(
            user=request.user,
            action='user_manage',
            module='users',
            description=f'Account "{target.username}" was {state}.',
            record_reference=str(target.id),
            request=request,
        )
        return Response(AdminUserManageSerializer(target).data)

    @action(detail=True, methods=['post'], url_path='reset-password')
    def reset_password(self, request, pk=None):
        target = self.get_object()
        serializer = AdminResetPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        target.set_password(serializer.validated_data['new_password'])
        target.must_change_password = serializer.validated_data.get('must_change_password', True)
        target.save(update_fields=['password', 'must_change_password'])
        log_activity(
            user=request.user,
            action='user_manage',
            module='users',
            description=f'Reset password for admin user "{target.username}".',
            record_reference=str(target.id),
            request=request,
        )
        return Response({'detail': f'Password reset for {target.username}.'})

    @action(detail=True, methods=['put'], url_path='permissions')
    def update_user_permissions(self, request, pk=None):
        """
        Accepts {"overrides": [{"permission_code": "publish_routine_content", "granted": true}, ...]}
        """
        target = self.get_object()
        overrides = request.data.get('overrides', [])
        if not isinstance(overrides, list):
            return Response({'detail': 'overrides must be a list.'}, status=status.HTTP_400_BAD_REQUEST)

        UserPermission.objects.filter(user=target).delete()
        created_codes = []
        for item in overrides:
            code = item.get('permission_code')
            granted = bool(item.get('granted', True))
            perm = Permission.objects.filter(code=code).first()
            if perm:
                UserPermission.objects.create(user=target, permission=perm, granted=granted)
                created_codes.append(f'{code}={"grant" if granted else "revoke"}')

        log_activity(
            user=request.user,
            action='permission_change',
            module='users',
            description=f'Updated custom permission overrides for "{target.username}": {", ".join(created_codes) or "cleared"}.',
            record_reference=str(target.id),
            request=request,
        )
        return Response(AdminUserManageSerializer(target).data)


class RoleViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Role.objects.prefetch_related('role_permissions__permission').all()
    serializer_class = RoleSerializer
    permission_classes = [IsSuperAdmin]
    pagination_class = None

    @action(detail=True, methods=['put'], url_path='permissions')
    def update_permissions(self, request, pk=None):
        role = self.get_object()
        if role.code == Role.SUPER_ADMIN:
            return Response(
                {'detail': 'Super Administrator always has full system permissions.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        codes = request.data.get('permission_codes', [])
        if not isinstance(codes, list):
            return Response({'detail': 'permission_codes must be a list.'}, status=status.HTTP_400_BAD_REQUEST)

        perms = Permission.objects.filter(code__in=codes)
        RolePermission.objects.filter(role=role).delete()
        RolePermission.objects.bulk_create([
            RolePermission(role=role, permission=p) for p in perms
        ])
        log_activity(
            user=request.user,
            action='permission_change',
            module='roles',
            description=f'Updated permissions for role "{role.name}": {", ".join(sorted(p.code for p in perms))}.',
            record_reference=role.code,
            request=request,
        )
        return Response(RoleSerializer(role).data)


class PermissionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Permission.objects.all()
    serializer_class = PermissionSerializer
    permission_classes = [IsSuperAdmin]
    pagination_class = None
