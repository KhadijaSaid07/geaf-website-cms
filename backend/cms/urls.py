from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import (
    AdminEventViewSet,
    AdminMediaAssetViewSet,
    AdminNewsViewSet,
    AdminProgramViewSet,
    AdminProjectViewSet,
    AdminResourceViewSet,
    AdminWebsitePageViewSet,
    AdminWebsiteSettingsView,
    ContentApprovalViewSet,
    PublicEventViewSet,
    PublicNewsViewSet,
    PublicProgramViewSet,
    PublicProjectViewSet,
    PublicResourceViewSet,
    PublicWebsitePageViewSet,
    PublicWebsiteSettingsView,
)

public_router = DefaultRouter()
public_router.register('pages', PublicWebsitePageViewSet, basename='public-page')
public_router.register('programs', PublicProgramViewSet, basename='public-program')
public_router.register('projects', PublicProjectViewSet, basename='public-project')
public_router.register('news', PublicNewsViewSet, basename='public-news')
public_router.register('events', PublicEventViewSet, basename='public-event')
public_router.register('resources', PublicResourceViewSet, basename='public-resource')

admin_router = DefaultRouter()
admin_router.register('pages', AdminWebsitePageViewSet, basename='admin-page')
admin_router.register('programs', AdminProgramViewSet, basename='admin-program')
admin_router.register('projects', AdminProjectViewSet, basename='admin-project')
admin_router.register('news', AdminNewsViewSet, basename='admin-news')
admin_router.register('events', AdminEventViewSet, basename='admin-event')
admin_router.register('resources', AdminResourceViewSet, basename='admin-resource')
admin_router.register('media', AdminMediaAssetViewSet, basename='admin-media')
admin_router.register('approvals', ContentApprovalViewSet, basename='admin-approval')

urlpatterns = [
    path('public/settings/', PublicWebsiteSettingsView.as_view(), name='public-settings'),
    path('public/', include(public_router.urls)),
    path('admin/settings/', AdminWebsiteSettingsView.as_view(), name='admin-settings'),
    path('admin/', include(admin_router.urls)),
]
