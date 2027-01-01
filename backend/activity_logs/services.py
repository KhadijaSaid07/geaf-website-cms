from geaf_backend.utils import get_client_ip
from .models import ActivityLog, AdminNotification


def create_notification(*, category='system', title, message, route='/admin', target_permission=''):
    """Persist an admin notification for important system events."""
    return AdminNotification.objects.create(
        category=category,
        title=str(title)[:200],
        message=str(message),
        route=route,
        target_permission=target_permission,
    )


def log_activity(
    *,
    user=None,
    username='',
    action,
    module,
    description,
    record_reference='',
    request=None,
    metadata=None,
):
    """Create an immutable ActivityLog entry."""
    if user and getattr(user, 'is_authenticated', False):
        username_snapshot = user.username
        role_snapshot = user.role.name if getattr(user, 'role', None) else ''
        user_obj = user
    else:
        username_snapshot = username or 'anonymous'
        role_snapshot = ''
        user_obj = None

    ip_address = get_client_ip(request)
    user_agent = ''
    if request:
        user_agent = (request.META.get('HTTP_USER_AGENT') or '')[:255]

    return ActivityLog.objects.create(
        user=user_obj,
        username_snapshot=username_snapshot,
        role_snapshot=role_snapshot,
        action=action,
        module=module,
        description=description,
        record_reference=str(record_reference or '')[:120],
        ip_address=ip_address,
        user_agent=user_agent,
        metadata=metadata or {},
    )
