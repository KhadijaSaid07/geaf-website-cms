import os
import secrets
from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.mail import send_mail
from django.utils import timezone


def get_client_ip(request):
    """Extract the real client IP address across Render, Cloudflare, Nginx, and local proxies."""
    if not request:
        return None
    for header in ('HTTP_CF_CONNECTING_IP', 'HTTP_TRUE_CLIENT_IP', 'HTTP_X_REAL_IP'):
        val = (request.META.get(header) or '').strip()
        if val:
            return val
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        return x_forwarded_for.split(',')[0].strip()
    return request.META.get('REMOTE_ADDR')


def validate_uploaded_file(file_obj, allowed_extensions=None, max_mb=None):
    """Validate file size and extension to prevent malicious uploads."""
    if not file_obj:
        return
    max_size = (max_mb or settings.MAX_UPLOAD_SIZE_MB) * 1024 * 1024
    if file_obj.size > max_size:
        raise ValidationError(
            f'File size exceeds the maximum allowed limit of {max_mb or settings.MAX_UPLOAD_SIZE_MB} MB.'
        )
    ext = os.path.splitext(file_obj.name)[1].lower()
    if allowed_extensions is None:
        allowed_extensions = (
            settings.ALLOWED_IMAGE_EXTENSIONS
            | settings.ALLOWED_DOCUMENT_EXTENSIONS
            | settings.ALLOWED_VIDEO_EXTENSIONS
        )
    if ext not in allowed_extensions:
        raise ValidationError(
            f'Unsupported file type "{ext}". Allowed types: {", ".join(sorted(allowed_extensions))}.'
        )


def validate_image_file(file_obj):
    validate_uploaded_file(
        file_obj,
        allowed_extensions=settings.ALLOWED_IMAGE_EXTENSIONS,
        max_mb=8,
    )


def generate_reference_number(prefix):
    """Generate a unique human-readable reference number, e.g. GEAF-VOL-2027-A1B2C3."""
    year = timezone.now().year
    token = secrets.token_hex(3).upper()
    return f'GEAF-{prefix}-{year}-{token}'


def send_geaf_email(subject, message, recipient_list):
    """
    Send an email ONLY when EMAIL_ENABLED is True and SMTP credentials are configured.
    Returns (sent: bool, detail: str) so the API never fakes email delivery.
    """
    if not settings.EMAIL_ENABLED:
        return False, 'Email integration is not configured on this server.'
    try:
        count = send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=recipient_list,
            fail_silently=False,
        )
        if count > 0:
            return True, 'Email notification sent successfully.'
        return False, 'Email server did not accept the message.'
    except Exception as exc:
        return False, f'Email delivery failed: {exc.__class__.__name__}'
