from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils.text import slugify
from geaf_backend.utils import validate_image_file, validate_uploaded_file


class PublishableModel(models.Model):
    APPROVAL_STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('pending_approval', 'Pending Approval'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]

    approval_status = models.CharField(
        max_length=24,
        choices=APPROVAL_STATUS_CHOICES,
        default='draft',
        db_index=True,
    )
    is_published = models.BooleanField(default=False, db_index=True)
    is_important = models.BooleanField(
        default=False,
        help_text='Important content requires Super Administrator approval before publishing.',
    )
    rejection_reason = models.TextField(blank=True, default='')
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='created_%(class)s_items',
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='updated_%(class)s_items',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class WebsiteSetting(models.Model):
    organization_name = models.CharField(
        max_length=200,
        default='Green Energy Access Foundation (GEAF)',
    )
    slogan = models.CharField(
        max_length=255,
        default='Powering Communities, Protecting Nature.',
    )
    location = models.CharField(
        max_length=255,
        default='Bububu, Zanzibar, Tanzania',
    )
    email = models.EmailField(default='greenenergyaccessfoundation@gmail.com')
    whatsapp = models.CharField(max_length=40, default='+255 622 303 897')
    instagram = models.CharField(max_length=100, default='@greenenergyaccessfoundation')
    google_maps_embed_url = models.URLField(blank=True, default='')
    google_maps_confirmed = models.BooleanField(
        default=False,
        help_text='Enable map display only once the exact Bububu, Zanzibar coordinates are confirmed.',
    )
    impact_verified = models.BooleanField(
        default=False,
        help_text='Enable verified community impact metrics only when officially verified.',
    )
    impact_summary = models.TextField(
        blank=True,
        default='Verified community impact metrics will be published here once confirmed by GEAF.',
    )
    impact_metrics = models.JSONField(
        default=list,
        blank=True,
        help_text='List of verified {"label": "...", "value": "..."} objects.',
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Website Setting'

    def __str__(self):
        return self.organization_name


class WebsitePage(PublishableModel):
    slug = models.SlugField(max_length=100, unique=True)
    title = models.CharField(max_length=200)
    subtitle = models.CharField(max_length=300, blank=True, default='')
    hero_image = models.ImageField(
        upload_to='uploads/pages/',
        null=True,
        blank=True,
        validators=[validate_image_file],
    )
    hero_image_url = models.URLField(blank=True, default='')
    summary = models.TextField(blank=True, default='')
    sections = models.JSONField(
        default=dict,
        blank=True,
        help_text='Structured editable content sections for the page.',
    )

    class Meta:
        ordering = ['slug']

    def __str__(self):
        return f'{self.title} ({self.slug})'


class Program(PublishableModel):
    title = models.CharField(max_length=200, unique=True)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    summary = models.TextField(blank=True, default='')
    description = models.TextField()
    objectives = models.JSONField(default=list, blank=True)
    activities = models.JSONField(default=list, blank=True)
    image = models.ImageField(
        upload_to='uploads/programs/',
        null=True,
        blank=True,
        validators=[validate_image_file],
    )
    image_url = models.URLField(blank=True, default='')
    display_order = models.PositiveIntegerField(default=0)
    is_featured = models.BooleanField(default=True)

    class Meta:
        ordering = ['display_order', 'title']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class Project(PublishableModel):
    STATUS_PLANNED = 'planned'
    STATUS_ONGOING = 'ongoing'
    STATUS_COMPLETED = 'completed'

    PROJECT_STATUS_CHOICES = [
        (STATUS_PLANNED, 'Planned'),
        (STATUS_ONGOING, 'Ongoing'),
        (STATUS_COMPLETED, 'Completed'),
    ]

    title = models.CharField(max_length=220)
    slug = models.SlugField(max_length=240, unique=True, blank=True)
    program = models.ForeignKey(
        Program,
        on_delete=models.PROTECT,
        related_name='projects',
    )
    image = models.ImageField(
        upload_to='uploads/projects/',
        null=True,
        blank=True,
        validators=[validate_image_file],
    )
    image_url = models.URLField(blank=True, default='')
    description = models.TextField()
    location = models.CharField(max_length=200, default='Zanzibar, Tanzania')
    start_date = models.DateField(null=True, blank=True)
    expected_completion_date = models.DateField(null=True, blank=True)
    project_status = models.CharField(
        max_length=20,
        choices=PROJECT_STATUS_CHOICES,
        default=STATUS_PLANNED,
        db_index=True,
    )
    progress_percentage = models.PositiveSmallIntegerField(
        default=0,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
    )
    progress_notes = models.TextField(blank=True, default='')
    achievements = models.TextField(
        blank=True,
        default='',
        help_text='Include only verified achievements.',
    )
    is_featured = models.BooleanField(default=False)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['project_status', 'is_published']),
        ]

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.title)[:200]
            candidate = base
            counter = 1
            while Project.objects.filter(slug=candidate).exclude(pk=self.pk).exists():
                candidate = f'{base}-{counter}'
                counter += 1
            self.slug = candidate
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.title} ({self.get_project_status_display()})'


class NewsArticle(PublishableModel):
    CATEGORY_CHOICES = [
        ('news', 'News'),
        ('announcement', 'Announcement'),
        ('update', 'Community Update'),
    ]

    title = models.CharField(max_length=240)
    slug = models.SlugField(max_length=260, unique=True, blank=True)
    category = models.CharField(max_length=24, choices=CATEGORY_CHOICES, default='news', db_index=True)
    image = models.ImageField(
        upload_to='uploads/news/',
        null=True,
        blank=True,
        validators=[validate_image_file],
    )
    image_url = models.URLField(blank=True, default='')
    excerpt = models.TextField(max_length=500, blank=True, default='')
    content = models.TextField()
    publication_date = models.DateField(null=True, blank=True, db_index=True)
    is_featured = models.BooleanField(default=False)

    class Meta:
        ordering = ['-publication_date', '-created_at']

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.title)[:220]
            candidate = base
            counter = 1
            while NewsArticle.objects.filter(slug=candidate).exclude(pk=self.pk).exists():
                candidate = f'{base}-{counter}'
                counter += 1
            self.slug = candidate
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class Event(PublishableModel):
    title = models.CharField(max_length=240)
    slug = models.SlugField(max_length=260, unique=True, blank=True)
    image = models.ImageField(
        upload_to='uploads/events/',
        null=True,
        blank=True,
        validators=[validate_image_file],
    )
    image_url = models.URLField(blank=True, default='')
    description = models.TextField()
    location = models.CharField(max_length=240, default='Bububu, Zanzibar, Tanzania')
    start_datetime = models.DateTimeField(db_index=True)
    end_datetime = models.DateTimeField(null=True, blank=True)
    registration_info = models.TextField(blank=True, default='')
    is_featured = models.BooleanField(default=False)

    class Meta:
        ordering = ['-start_datetime']

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.title)[:220]
            candidate = base
            counter = 1
            while Event.objects.filter(slug=candidate).exclude(pk=self.pk).exists():
                candidate = f'{base}-{counter}'
                counter += 1
            self.slug = candidate
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class Resource(PublishableModel):
    CATEGORY_CHOICES = [
        ('report', 'Report'),
        ('publication', 'Publication'),
        ('document', 'Document'),
        ('photo', 'Photo'),
        ('video', 'Video'),
        ('other', 'Other'),
    ]

    title = models.CharField(max_length=240)
    slug = models.SlugField(max_length=260, unique=True, blank=True)
    category = models.CharField(max_length=24, choices=CATEGORY_CHOICES, default='document', db_index=True)
    description = models.TextField(blank=True, default='')
    file = models.FileField(
        upload_to='uploads/resources/',
        null=True,
        blank=True,
        validators=[validate_uploaded_file],
    )
    external_url = models.URLField(blank=True, default='')
    thumbnail = models.ImageField(
        upload_to='uploads/resources/thumbnails/',
        null=True,
        blank=True,
        validators=[validate_image_file],
    )
    thumbnail_url = models.URLField(blank=True, default='')
    is_public = models.BooleanField(default=True)
    allow_download = models.BooleanField(default=True)
    download_count = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.title)[:220]
            candidate = base
            counter = 1
            while Resource.objects.filter(slug=candidate).exclude(pk=self.pk).exists():
                candidate = f'{base}-{counter}'
                counter += 1
            self.slug = candidate
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.title} ({self.get_category_display()})'


class MediaAsset(models.Model):
    MEDIA_TYPE_CHOICES = [
        ('image', 'Image'),
        ('video', 'Video'),
        ('document', 'Document'),
    ]

    title = models.CharField(max_length=200)
    media_type = models.CharField(max_length=20, choices=MEDIA_TYPE_CHOICES, default='image', db_index=True)
    file = models.FileField(upload_to='uploads/media/', validators=[validate_uploaded_file])
    alt_text = models.CharField(max_length=255, blank=True, default='')
    caption = models.TextField(blank=True, default='')
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='uploaded_media',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class ContentApproval(models.Model):
    CONTENT_TYPE_CHOICES = [
        ('page', 'Website Page'),
        ('program', 'Program'),
        ('project', 'Project'),
        ('news', 'News / Announcement'),
        ('event', 'Event'),
        ('resource', 'Resource'),
    ]
    STATUS_CHOICES = [
        ('pending', 'Pending Review'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]

    content_type = models.CharField(max_length=32, choices=CONTENT_TYPE_CHOICES, db_index=True)
    object_id = models.PositiveBigIntegerField()
    content_title = models.CharField(max_length=255)
    submitted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='submitted_approvals',
    )
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reviewed_approvals',
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending', db_index=True)
    submission_note = models.TextField(blank=True, default='')
    review_reason = models.TextField(blank=True, default='')
    submitted_at = models.DateTimeField(auto_now_add=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-submitted_at']
        indexes = [
            models.Index(fields=['content_type', 'object_id']),
            models.Index(fields=['status']),
        ]

    def __str__(self):
        return f'{self.content_type} #{self.object_id}: {self.content_title} [{self.status}]'
