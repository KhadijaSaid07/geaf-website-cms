from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import (
    AdminContactMessageViewSet,
    AdminMembershipApplicationViewSet,
    AdminNewsletterSubscriberViewSet,
    AdminPartnershipInquiryViewSet,
    AdminVolunteerApplicationViewSet,
    PublicApplicationTrackView,
    PublicContactSubmitView,
    PublicMembershipSubmitView,
    PublicNewsletterConfirmView,
    PublicNewsletterSubscribeView,
    PublicNewsletterUnsubscribeView,
    PublicPartnershipSubmitView,
    PublicVolunteerSubmitView,
)

admin_router = DefaultRouter()
admin_router.register('volunteers', AdminVolunteerApplicationViewSet, basename='admin-volunteer')
admin_router.register('memberships', AdminMembershipApplicationViewSet, basename='admin-membership')
admin_router.register('partnerships', AdminPartnershipInquiryViewSet, basename='admin-partnership')
admin_router.register('messages', AdminContactMessageViewSet, basename='admin-contact-message')
admin_router.register('newsletter', AdminNewsletterSubscriberViewSet, basename='admin-newsletter')

urlpatterns = [
    # Public submission & tracking endpoints
    path('public/volunteers/', PublicVolunteerSubmitView.as_view(), name='public-volunteer-submit'),
    path('public/memberships/', PublicMembershipSubmitView.as_view(), name='public-membership-submit'),
    path('public/partnerships/', PublicPartnershipSubmitView.as_view(), name='public-partnership-submit'),
    path('public/contact/', PublicContactSubmitView.as_view(), name='public-contact-submit'),
    path('public/track/<str:reference_number>/', PublicApplicationTrackView.as_view(), name='public-track'),
    # Public newsletter endpoints
    path('public/newsletter/subscribe/', PublicNewsletterSubscribeView.as_view(), name='public-newsletter-subscribe'),
    path('public/newsletter/confirm/', PublicNewsletterConfirmView.as_view(), name='public-newsletter-confirm'),
    path('public/newsletter/unsubscribe/', PublicNewsletterUnsubscribeView.as_view(), name='public-newsletter-unsubscribe'),
    # Admin management endpoints
    path('admin/', include(admin_router.urls)),
]
