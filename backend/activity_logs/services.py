from geaf_backend.utils import get_client_ip
from .models import ActivityLog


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
