from django.core.management import call_command
from django.test import TestCase
from rest_framework.test import APIClient
from accounts.models import AdminUser, Role
from activity_logs.models import ActivityLog


class ReportsAndSwaggerTests(TestCase):
    def setUp(self):
        call_command('seed_roles_permissions')
        call_command('seed_initial_content')
        self.client = APIClient()
        self.super_admin = AdminUser.objects.create_user(
            username='super_rep',
            email='super_rep@geaf.test',
            password='StrongPassword!2027',
            role=Role.objects.get(code=Role.SUPER_ADMIN),
            is_staff=True,
            is_superuser=True,
        )
        self.content_admin = AdminUser.objects.create_user(
            username='content_rep',
            email='content_rep@geaf.test',
            password='StrongPassword!2027',
            role=Role.objects.get(code=Role.CONTENT_ADMIN),
            is_staff=True,
        )

    def test_dashboard_stats_and_pdf_generation(self):
        self.client.force_authenticate(user=self.super_admin)
        stats = self.client.get('/api/reports/dashboard-stats/')
        self.assertEqual(stats.status_code, 200)
        self.assertIn('projects', stats.data)
        self.assertIn('communications', stats.data)

        pdf = self.client.get('/api/reports/pdf/?category=overview')
        self.assertEqual(pdf.status_code, 200)
        self.assertEqual(pdf['Content-Type'], 'application/pdf')
        self.assertTrue(pdf.content.startswith(b'%PDF-'))
        self.assertTrue(ActivityLog.objects.filter(action='report_generate', user=self.super_admin).exists())

    def test_role_based_pdf_report_restriction(self):
        self.client.force_authenticate(user=self.content_admin)
        # Allowed category
        ok = self.client.get('/api/reports/pdf/?category=programs_projects')
        self.assertEqual(ok.status_code, 200)
        self.assertEqual(ok['Content-Type'], 'application/pdf')

        # Restricted category
        denied = self.client.get('/api/reports/pdf/?category=applications')
        self.assertEqual(denied.status_code, 403)

    def test_swagger_schema_and_health_check(self):
        self.assertEqual(self.client.get('/api/health/').status_code, 200)
        schema = self.client.get('/api/schema/')
        self.assertEqual(schema.status_code, 200)
