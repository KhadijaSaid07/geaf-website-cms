from django.urls import path
from .views import (
    DashboardStatsView,
    NotificationsDeleteView,
    NotificationsMarkReadView,
    NotificationsView,
    PDFReportDownloadView,
    ReportPreviewView,
)

urlpatterns = [
    path('dashboard-stats/', DashboardStatsView.as_view(), name='dashboard-stats'),
    path('notifications/', NotificationsView.as_view(), name='dashboard-notifications'),
    path('notifications/mark-read/', NotificationsMarkReadView.as_view(), name='dashboard-notifications-mark-read'),
    path('notifications/delete/', NotificationsDeleteView.as_view(), name='dashboard-notifications-delete'),
    path('preview/', ReportPreviewView.as_view(), name='report-preview'),
    path('pdf/', PDFReportDownloadView.as_view(), name='pdf-report'),
]
