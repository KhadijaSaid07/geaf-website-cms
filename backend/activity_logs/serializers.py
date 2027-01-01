from rest_framework import serializers
from .models import ActivityLog


class ActivityLogSerializer(serializers.ModelSerializer):
    action_display = serializers.CharField(source='get_action_display', read_only=True)
    user_full_name = serializers.SerializerMethodField()

    class Meta:
        model = ActivityLog
        fields = [
            'id',
            'user',
            'username_snapshot',
            'user_full_name',
            'role_snapshot',
            'action',
            'action_display',
            'module',
            'description',
            'record_reference',
            'ip_address',
            'created_at',
            'metadata',
        ]
        read_only_fields = fields

    def get_user_full_name(self, obj):
        if obj.user:
            return obj.user.get_full_name() or obj.user.username
        return obj.username_snapshot
