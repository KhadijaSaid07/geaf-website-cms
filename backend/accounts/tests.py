from django.core.management import call_command
from django.test import TestCase
from rest_framework.test import APIClient
from accounts.models import AdminUser, Role
from activity_logs.models import ActivityLog


class AccountsAndActivityLogTests(TestCase):
    def setUp(self):
        call_command('seed_roles_permissions')
        self.client = APIClient()
        self.super_role = Role.objects.get(code=Role.SUPER_ADMIN)
        self.content_role = Role.objects.get(code=Role.CONTENT_ADMIN)
        self.comm_role = Role.objects.get(code=Role.COMMUNICATION_ADMIN)

        self.super_admin = AdminUser.objects.create_user(
            username='super_tester',
            email='super@geaf.test',
            password='StrongPassword!2027',
            role=self.super_role,
            is_staff=True,
            is_superuser=True,
        )
        self.content_admin = AdminUser.objects.create_user(
            username='content_tester',
            email='content@geaf.test',
            password='StrongPassword!2027',
            role=self.content_role,
            is_staff=True,
        )

    def test_login_logout_and_failed_login_logging(self):
        # Failed login
        res = self.client.post('/api/auth/login/', {
            'identifier': 'super_tester',
            'password': 'WrongPassword!',
        }, format='json')
        self.assertEqual(res.status_code, 401)
        self.assertTrue(ActivityLog.objects.filter(action='login_failed', username_snapshot='super_tester').exists())

        # Successful login via email
        res = self.client.post('/api/auth/login/', {
            'identifier': 'super@geaf.test',
            'password': 'StrongPassword!2027',
        }, format='json')
        self.assertEqual(res.status_code, 200)
        self.assertIn('access', res.data)
        self.assertIn('refresh', res.data)
        self.assertTrue(ActivityLog.objects.filter(action='login', user=self.super_admin).exists())

        # Logout
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {res.data["access"]}')
        out = self.client.post('/api/auth/logout/', {'refresh': res.data['refresh']}, format='json')
        self.assertEqual(out.status_code, 200)
        self.assertTrue(ActivityLog.objects.filter(action='logout', user=self.super_admin).exists())

    def test_rbac_blocks_non_super_admin_from_user_management_and_logs(self):
        self.client.force_authenticate(user=self.content_admin)
        self.assertEqual(self.client.get('/api/auth/users/').status_code, 403)
        self.assertEqual(self.client.get('/api/activity-logs/').status_code, 403)

    def test_super_admin_can_create_and_toggle_admin_user(self):
        self.client.force_authenticate(user=self.super_admin)
        res = self.client.post('/api/auth/users/', {
            'username': 'comm_new',
            'email': 'comm_new@geaf.test',
            'password': 'StrongPassword!2027',
            'role': self.comm_role.id,
            'first_name': 'Amina',
            'last_name': 'Ali',
        }, format='json')
        self.assertEqual(res.status_code, 201)
        user_id = res.data['id']

        toggle = self.client.post(f'/api/auth/users/{user_id}/toggle-active/')
        self.assertEqual(toggle.status_code, 200)
        self.assertFalse(toggle.data['is_active'])

    def test_activity_logs_are_immutable(self):
        log = ActivityLog.objects.create(
            user=self.super_admin,
            username_snapshot='super_tester',
            action='create',
            module='test',
            description='Test immutable log',
        )
        with self.assertRaises(PermissionError):
            log.description = 'Tampered'
            log.save()
        with self.assertRaises(PermissionError):
            log.delete()
        with self.assertRaises(PermissionError):
            ActivityLog.objects.filter(pk=log.pk).delete()

        # Super Admin authorized bulk clear works and logs the clear action
        self.client.force_authenticate(user=self.super_admin)
        res = self.client.post('/api/activity-logs/clear/', {'ids': [log.id]}, format='json')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data['cleared_count'], 1)
        self.assertFalse(ActivityLog.objects.filter(pk=log.pk).exists())
