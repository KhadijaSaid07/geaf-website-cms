import secrets
from django.conf import settings
from django.db import models
from geaf_backend.utils import generate_reference_number

APPLICATION_STATUS_CHOICES = [
    ('pending', 'Pending'),
    ('under_review', 'Under Review'),
    ('approved', 'Approved'),
    ('rejected', 'Rejected'),
    ('more_info_required', 'More Information Required'),
]


class BaseApplication(models.Model):
    reference_number = models.CharField(max_length=40, unique=True, editable=False, db_index=True)
    status = models.CharField(
        max_length=24,
        choices=APPLICATION_STATUS_CHOICES,
        default='pending',
        db_index=True,
    )
    internal_comments = models.TextField(
        blank=True,
        default='',
        help_text='Internal administrative notes. Never exposed to public visitors.',
    )
    submitted_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    ref_prefix = 'APP'

    class Meta:
        abstract = True

    def save(self, *args, **kwargs):
        if not self.reference_number:
            candidate = generate_reference_number(self.ref_prefix)
            while self.__class__.objects.filter(reference_number=candidate).exists():
                candidate = generate_reference_number(self.ref_prefix)
            self.reference_number = candidate
        super().save(*args, **kwargs)


class VolunteerApplication(BaseApplication):
    ref_prefix = 'VOL'

    full_name = models.CharField(max_length=180)
    email = models.EmailField()
    phone = models.CharField(max_length=40)
    location = models.CharField(max_length=180)
    age_group = models.CharField(max_length=60, blank=True, default='')
    area_of_interest = models.CharField(max_length=120)
    skills = models.TextField(blank=True, default='')
    availability = models.CharField(max_length=120, blank=True, default='')
    motivation = models.TextField()

    class Meta:
        ordering = ['-submitted_at']

    def __str__(self):
        return f'{self.reference_number} - {self.full_name}'


class MembershipApplication(BaseApplication):
    ref_prefix = 'MEM'

    MEMBERSHIP_TYPE_CHOICES = [
        ('individual', 'Individual Member'),
        ('youth', 'Youth Member'),
        ('student', 'Student Member'),
        ('organizational', 'Organizational Member'),
    ]

    full_name = models.CharField(max_length=180)
    email = models.EmailField()
    phone = models.CharField(max_length=40)
    location = models.CharField(max_length=180)
    occupation_or_organization = models.CharField(max_length=200, blank=True, default='')
    membership_type = models.CharField(
        max_length=32,
        choices=MEMBERSHIP_TYPE_CHOICES,
        default='individual',
    )
    motivation = models.TextField()

    class Meta:
        ordering = ['-submitted_at']

    def __str__(self):
        return f'{self.reference_number} - {self.full_name}'


class PartnershipInquiry(BaseApplication):
    ref_prefix = 'PRT'

    organization_name = models.CharField(max_length=220)
    contact_person = models.CharField(max_length=180)
    email = models.EmailField()
    phone = models.CharField(max_length=40)
    organization_type = models.CharField(max_length=120, blank=True, default='')
    partnership_area = models.CharField(max_length=160)
    proposal_summary = models.TextField()

    class Meta:
        ordering = ['-submitted_at']

    def __str__(self):
        return f'{self.reference_number} - {self.organization_name}'


class ContactMessage(BaseApplication):
    ref_prefix = 'MSG'

    CATEGORY_CHOICES = [
        ('general_inquiry', 'General Inquiry'),
        ('partnership_opportunities', 'Partnership Opportunities'),
        ('volunteering', 'Volunteering'),
        ('membership', 'Membership'),
        ('project_support', 'Project Support'),
        ('donations', 'Donations'),
        ('other', 'Other'),
    ]

    full_name = models.CharField(max_length=180)
    email = models.EmailField()
    phone = models.CharField(max_length=40, blank=True, default='')
    category = models.CharField(
        max_length=40,
        choices=CATEGORY_CHOICES,
        default='general_inquiry',
        db_index=True,
    )
    subject = models.CharField(max_length=240)
    message = models.TextField()
    is_read = models.BooleanField(default=False, db_index=True)

    class Meta:
        ordering = ['-submitted_at']

    def __str__(self):
        return f'{self.reference_number} - {self.subject}'


class ApplicationStatusHistory(models.Model):
    APP_TYPE_CHOICES = [
        ('volunteer', 'Volunteer Application'),
        ('membership', 'Membership Application'),
        ('partnership', 'Partnership Inquiry'),
        ('contact', 'Contact Message'),
    ]

    application_type = models.CharField(max_length=24, choices=APP_TYPE_CHOICES, db_index=True)
    reference_number = models.CharField(max_length=40, db_index=True)
    previous_status = models.CharField(max_length=24, blank=True, default='')
    new_status = models.CharField(max_length=24, choices=APPLICATION_STATUS_CHOICES)
    comment = models.TextField(blank=True, default='')
    changed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='status_changes',
    )
    changed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-changed_at']
        indexes = [
            models.Index(fields=['application_type', 'reference_number']),
        ]

    def __str__(self):
        return f'{self.reference_number}: {self.previous_status} -> {self.new_status}'


class NewsletterSubscriber(models.Model):
    email = models.EmailField(unique=True, db_index=True)
    full_name = models.CharField(max_length=150, blank=True, default='')
    is_confirmed = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True, db_index=True)
    confirmation_token = models.CharField(max_length=64, blank=True, default='')
    unsubscribe_token = models.CharField(max_length=64, unique=True, editable=False)
    subscribed_at = models.DateTimeField(auto_now_add=True)
    confirmed_at = models.DateTimeField(null=True, blank=True)
    unsubscribed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-subscribed_at']

    def save(self, *args, **kwargs):
        self.email = self.email.strip().lower()
        if not self.confirmation_token:
            self.confirmation_token = secrets.token_urlsafe(32)
        if not self.unsubscribe_token:
            self.unsubscribe_token = secrets.token_urlsafe(32)
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.email} ({"active" if self.is_active else "unsubscribed"})'
