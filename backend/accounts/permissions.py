from rest_framework.permissions import BasePermission


class IsSuperAdmin(BasePermission):
    message = 'Only Super Administrators can perform this action.'

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and user.is_active and user.is_super_admin())


class HasGEAFPermission(BasePermission):
    """
    Checks `view.required_permission` (string) or `view.required_permissions` (list/tuple; any match).
    Also supports per-action mapping via `view.permission_map = {'list': '...', 'create': '...'}`.
    """
    message = 'You do not have permission to perform this action.'

    def has_permission(self, request, view):
        user = request.user
        if not (user and user.is_authenticated and user.is_active):
            return False
        if user.is_super_admin():
            return True

        action = getattr(view, 'action', None)
        perm_map = getattr(view, 'permission_map', None)
        if perm_map and action in perm_map:
            required = perm_map[action]
            if required is None:
                return True
            if isinstance(required, (list, tuple, set)):
                return any(user.has_perm_code(code) for code in required)
            return user.has_perm_code(required)

        required_single = getattr(view, 'required_permission', None)
        if required_single:
            return user.has_perm_code(required_single)

        required_any = getattr(view, 'required_permissions', None)
        if required_any:
            return any(user.has_perm_code(code) for code in required_any)

        return True
