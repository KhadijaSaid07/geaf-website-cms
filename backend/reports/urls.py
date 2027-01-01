from django.urls import path
from .views import DashboardStatsView, PDFReportDownloadView, ReportPreviewView

urlpatterns = [
    path('dashboard-stats/', DashboardStatsView.as_view(), name='dashboard-stats'),
    path('preview/', ReportPreviewView.as_view(), name='report-preview'),
    path('pdf/', PDFReportDownloadView.as_view(), name='pdf-report'),
]
