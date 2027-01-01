from django.core.management import call_command
from django.test import TestCase
from rest_framework.test import APIClient
from accounts.models import AdminUser, Role
from cms.models import ContentApproval, Program, Project


class CMSAndApprovalWorkflowTests(TestCase):
    def setUp(self):
        call_command('seed_roles_permissions')
        call_command('seed_initial_content')
        self.client = APIClient()
        self.super_admin = AdminUser.objects.create_user(
            username='super_cms',
            email='super_cms@geaf.test',
            password='StrongPassword!2027',
            role=Role.objects.get(code=Role.SUPER_ADMIN),
            is_staff=True,
            is_superuser=True,
        )
        self.content_admin = AdminUser.objects.create_user(
            username='content_cms',
            email='content_cms@geaf.test',
            password='StrongPassword!2027',
            role=Role.objects.get(code=Role.CONTENT_ADMIN),
            is_staff=True,
        )
        self.comm_admin = AdminUser.objects.create_user(
            username='comm_cms',
            email='comm_cms@geaf.test',
            password='StrongPassword!2027',
            role=Role.objects.get(code=Role.COMMUNICATION_ADMIN),
            is_staff=True,
        )
        self.program = Program.objects.get(slug='green-energy')

    def test_public_endpoints_accessible_without_auth(self):
        self.assertEqual(self.client.get('/api/cms/public/settings/').status_code, 200)
        res = self.client.get('/api/cms/public/programs/')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(res.data), 4)

    def test_important_content_requires_super_admin_approval(self):
        self.client.force_authenticate(user=self.content_admin)
        # Create important project
        res = self.client.post('/api/cms/admin/projects/', {
            'title': 'Bububu Solar Microgrid Initiative',
            'program': self.program.id,
            'description': 'Community solar planning initiative.',
            'location': 'Bububu, Zanzibar',
            'project_status': 'planned',
            'progress_percentage': 15,
            'is_important': True,
            'is_published': True,  # Should be forced to False until approved
        }, format='json')
        self.assertEqual(res.status_code, 201)
        project_id = res.data['id']
        self.assertFalse(res.data['is_published'])

        # Direct publish must be blocked
        pub_attempt = self.client.post(f'/api/cms/admin/projects/{project_id}/publish/')
        self.assertEqual(pub_attempt.status_code, 403)

        # Submit for approval
        submit = self.client.post(
            f'/api/cms/admin/projects/{project_id}/submit-approval/',
            {'submission_note': 'Ready for leadership review.'},
            format='json',
        )
        self.assertEqual(submit.status_code, 200)
        approval_id = submit.data['approval']['id']

        # Super Admin approves & auto-publishes
        self.client.force_authenticate(user=self.super_admin)
        approve = self.client.post(
            f'/api/cms/admin/approvals/{approval_id}/approve/',
            {'auto_publish': True, 'review_reason': 'Verified and approved.'},
            format='json',
        )
        self.assertEqual(approve.status_code, 200)
        project = Project.objects.get(pk=project_id)
        self.assertTrue(project.is_published)
        self.assertEqual(project.approval_status, 'approved')

    def test_comm_admin_cannot_manage_projects(self):
        self.client.force_authenticate(user=self.comm_admin)
        res = self.client.get('/api/cms/admin/projects/')
        self.assertEqual(res.status_code, 403)
