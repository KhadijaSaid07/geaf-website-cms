from django.core.management import call_command
from django.test import TestCase
from rest_framework.test import APIClient
from accounts.models import AdminUser, Role
from communications.models import ApplicationStatusHistory, VolunteerApplication


class CommunicationsAndNewsletterTests(TestCase):
    def setUp(self):
        call_command('seed_roles_permissions')
        self.client = APIClient()
        self.comm_admin = AdminUser.objects.create_user(
            username='comm_tester',
            email='comm@geaf.test',
            password='StrongPassword!2027',
            role=Role.objects.get(code=Role.COMMUNICATION_ADMIN),
            is_staff=True,
        )
        self.content_admin = AdminUser.objects.create_user(
            username='content_tester2',
            email='content2@geaf.test',
            password='StrongPassword!2027',
            role=Role.objects.get(code=Role.CONTENT_ADMIN),
            is_staff=True,
        )

    def test_public_volunteer_submission_tracking_and_status_history(self):
        # Honeypot spam rejection
        spam = self.client.post('/api/communications/public/volunteers/', {
            'full_name': 'Spam Bot',
            'email': 'bot@spam.test',
            'phone': '+255000000',
            'location': 'Nowhere',
            'area_of_interest': 'Green Energy',
            'motivation': 'Spam',
            'website_url': 'http://spam.example',
        }, format='json')
        self.assertEqual(spam.status_code, 400)

        # Valid submission
        res = self.client.post('/api/communications/public/volunteers/', {
            'full_name': 'Khadija Said',
            'email': 'khadija@example.com',
            'phone': '+255622000111',
            'location': 'Bububu, Zanzibar',
            'area_of_interest': 'Green Energy',
            'motivation': 'Passionate about community renewable energy.',
        }, format='json')
        self.assertEqual(res.status_code, 201)
        ref = res.data['reference_number']
        self.assertTrue(ref.startswith('GEAF-VOL-'))
        self.assertFalse(res.data['email_sent'])  # Honest when SMTP disabled

        # Communication Admin updates status & adds internal comment
        app = VolunteerApplication.objects.get(reference_number=ref)
        self.client.force_authenticate(user=self.comm_admin)
        upd = self.client.post(f'/api/communications/admin/volunteers/{app.id}/update-status/', {
            'status': 'under_review',
            'comment': 'Initial screening started.',
            'internal_comments': 'CONFIDENTIAL: Strong solar background.',
        }, format='json')
        self.assertEqual(upd.status_code, 200)
        self.assertEqual(ApplicationStatusHistory.objects.filter(reference_number=ref).count(), 2)

        # Public tracking MUST NOT expose internal_comments
        self.client.force_authenticate(user=None)
        track = self.client.get(f'/api/communications/public/track/{ref}/')
        self.assertEqual(track.status_code, 200)
        self.assertEqual(track.data['status'], 'under_review')
        self.assertNotIn('internal_comments', track.data)

    def test_newsletter_subscribe_duplicate_and_unsubscribe(self):
        sub1 = self.client.post('/api/communications/public/newsletter/subscribe/', {
            'email': 'visitor@zanzibar.org',
            'full_name': 'Zanzibar Visitor',
        }, format='json')
        self.assertEqual(sub1.status_code, 201)

        # Duplicate prevented
        sub2 = self.client.post('/api/communications/public/newsletter/subscribe/', {
            'email': 'VISITOR@zanzibar.org',
        }, format='json')
        self.assertEqual(sub2.status_code, 409)

        # Unsubscribe
        unsub = self.client.post('/api/communications/public/newsletter/unsubscribe/', {
            'email': 'visitor@zanzibar.org',
        }, format='json')
        self.assertEqual(unsub.status_code, 200)

    def test_content_admin_cannot_access_applications(self):
        self.client.force_authenticate(user=self.content_admin)
        self.assertEqual(self.client.get('/api/communications/admin/volunteers/').status_code, 403)
