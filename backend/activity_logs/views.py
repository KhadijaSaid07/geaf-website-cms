import django_filters
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from accounts.permissions import HasGEAFPermission, IsSuperAdmin
from .models import ActivityLog
from .serializers import ActivityLogSerializer
from .services import log_activity


class ActivityLogFilter(django_filters.FilterSet):
    date_from = django_filters.DateFilter(field_name='created_at', lookup_expr='date__gte')
    date_to = django_filters.DateFilter(field_name='created_at', lookup_expr='date__lte')

    class Meta:
        model = ActivityLog
        fields = ['user', 'action', 'module', 'date_from', 'date_to']


class ActivityLogViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Viewing and Super Admin bulk clearing of administrative activity logs.
    Strictly restricted to Super Administrators. Ordinary administrators cannot view or clear logs.
    """
    queryset = ActivityLog.objects.select_related('user').all()
    serializer_class = ActivityLogSerializer
    permission_classes = [HasGEAFPermission]
    required_permission = 'view_activity_logs'
    filterset_class = ActivityLogFilter
    search_fields = ['username_snapshot', 'description', 'record_reference', 'module']
    ordering_fields = ['created_at', 'action', 'module']

    @action(detail=False, methods=['post'], url_path='clear', permission_classes=[IsSuperAdmin])
    def clear_selected(self, request):
        """Super Administrator only: clear one or more selected activity logs by ID."""
        ids = request.data.get('ids', [])
        if not isinstance(ids, list) or len(ids) == 0:
            return Response(
                {'detail': 'Provide a non-empty list of activity log IDs to clear.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        deleted_count = ActivityLog.clear_by_superadmin(ids)
        log_activity(
            user=request.user,
            action='delete',
            module='activity_logs',
            description=f'Super Administrator cleared {deleted_count} selected activity log record(s).',
            record_reference=f'cleared:{deleted_count}',
            request=request,
        )
        return Response({
            'cleared_count': deleted_count,
            'detail': f'Cleared {deleted_count} activity log record(s).',
        })
