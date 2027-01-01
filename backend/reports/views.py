from datetime import timedelta
from django.http import HttpResponse
from django.utils import timezone
from django.utils.dateparse import parse_date
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import AdminUser
from activity_logs.models import ActivityLog, AdminNotification
from activity_logs.services import log_activity
from cms.models import ContentApproval, Event, NewsArticle, Program, Project, Resource
from communications.models import (
    ContactMessage,
    MembershipApplication,
    NewsletterSubscriber,
    PartnershipInquiry,
    VolunteerApplication,
)
from .pdf_generator import build_geaf_pdf_report


def _resolve_period_dates(request):
    """
    Resolves period preset (day, week, month, year, custom, all) into (date_from, date_to, label).
    """
    period = (request.query_params.get('period') or 'all').strip().lower()
    today = timezone.localdate()

    if period == 'day':
        return today, today, f'Today ({today.isoformat()})'
    if period == 'week':
        start = today - timedelta(days=6)
        return start, today, f'Last 7 Days ({start.isoformat()} to {today.isoformat()})'
    if period == 'month':
        start = today.replace(day=1)
        return start, today, f'This Month ({start.isoformat()} to {today.isoformat()})'
    if period == 'year':
        start = today.replace(month=1, day=1)
        return start, today, f'This Year ({start.isoformat()} to {today.isoformat()})'

    date_from_raw = request.query_params.get('date_from')
    date_to_raw = request.query_params.get('date_to')
    date_from = parse_date(date_from_raw) if date_from_raw else None
    date_to = parse_date(date_to_raw) if date_to_raw else None

    if date_from_raw and not date_from:
        raise ValueError('Invalid date_from format. Use YYYY-MM-DD.')
    if date_to_raw and not date_to:
        raise ValueError('Invalid date_to format. Use YYYY-MM-DD.')

    if date_from and date_to:
        return date_from, date_to, f'{date_from.isoformat()} to {date_to.isoformat()}'
    if date_from:
        return date_from, None, f'From {date_from.isoformat()}'
    if date_to:
        return None, date_to, f'Up to {date_to.isoformat()}'
    return None, None, 'All Time'


def _apply_date_filter(qs, field_name, date_from, date_to):
    if date_from:
        qs = qs.filter(**{f'{field_name}__date__gte': date_from})
    if date_to:
        qs = qs.filter(**{f'{field_name}__date__lte': date_to})
    return qs


CATEGORY_PERMISSIONS = {
    'all': ['view_all_reports'],
    'overview': ['view_all_reports'],
    'programs_projects': ['view_all_reports', 'view_content_reports'],
    'news_events': ['view_all_reports', 'view_content_reports'],
    'applications': ['view_all_reports', 'view_communication_reports'],
    'communications': ['view_all_reports', 'view_communication_reports'],
    'newsletter': ['view_all_reports', 'view_communication_reports'],
    'activity_logs': ['view_all_reports', 'view_activity_logs'],
}


def _build_report_dataset(category, date_from, date_to):
    summary_rows = []
    sections = []

    if category in ('all', 'overview'):
        title = 'All Systems Comprehensive Report'
        projects = _apply_date_filter(Project.objects.select_related('program'), 'created_at', date_from, date_to)
        vols = _apply_date_filter(VolunteerApplication.objects.all(), 'submitted_at', date_from, date_to)
        mems = _apply_date_filter(MembershipApplication.objects.all(), 'submitted_at', date_from, date_to)
        prts = _apply_date_filter(PartnershipInquiry.objects.all(), 'submitted_at', date_from, date_to)
        msgs = _apply_date_filter(ContactMessage.objects.all(), 'submitted_at', date_from, date_to)
        subs = _apply_date_filter(NewsletterSubscriber.objects.filter(is_active=True), 'subscribed_at', date_from, date_to)

        summary_rows = [
            ('Total Users', AdminUser.objects.count()),
            ('Total Programs', Program.objects.count()),
            ('Total Projects', projects.count()),
            ('Ongoing Projects', projects.filter(project_status='ongoing').count()),
            ('Completed Projects', projects.filter(project_status='completed').count()),
            ('Planned Projects', projects.filter(project_status='planned').count()),
            ('Volunteer Applications', vols.count()),
            ('Membership Applications', mems.count()),
            ('Partnership Inquiries', prts.count()),
            ('Contact Messages', msgs.count()),
            ('Active Newsletter Subscribers', subs.count()),
            ('Pending Content Approvals', ContentApproval.objects.filter(status='pending').count()),
        ]
        sections.append({
            'heading': 'Projects Summary',
            'headers': ['Title', 'Program', 'Location', 'Status', 'Progress'],
            'rows': [
                [p.title, p.program.title, p.location, p.get_project_status_display(), f'{p.progress_percentage}%']
                for p in projects[:50]
            ],
        })
        sections.append({
            'heading': 'Recent Applications & Messages',
            'headers': ['Ref #', 'Name / Org', 'Type', 'Status'],
            'rows': (
                [[v.reference_number, v.full_name, 'Volunteer', v.get_status_display()] for v in vols[:15]]
                + [[m.reference_number, m.full_name, 'Membership', m.get_status_display()] for m in mems[:15]]
                + [[p.reference_number, p.organization_name, 'Partnership', p.get_status_display()] for p in prts[:15]]
                + [[c.reference_number, c.full_name, 'Contact Message', c.get_status_display()] for c in msgs[:15]]
            ),
        })

    elif category == 'programs_projects':
        title = 'Programs and Projects Report'
        programs = Program.objects.all()
        projects = _apply_date_filter(Project.objects.select_related('program'), 'created_at', date_from, date_to)
        summary_rows = [
            ('Total Programs', programs.count()),
            ('Total Projects', projects.count()),
            ('Planned Projects', projects.filter(project_status='planned').count()),
            ('Ongoing Projects', projects.filter(project_status='ongoing').count()),
            ('Completed Projects', projects.filter(project_status='completed').count()),
        ]
        sections.append({
            'heading': 'GEAF Programs',
            'headers': ['Program', 'Published', 'Projects Count'],
            'rows': [[pr.title, 'Yes' if pr.is_published else 'No', pr.projects.count()] for pr in programs],
        })
        sections.append({
            'heading': 'GEAF Projects',
            'headers': ['Title', 'Program', 'Location', 'Status', 'Progress'],
            'rows': [
                [p.title, p.program.title, p.location, p.get_project_status_display(), f'{p.progress_percentage}%']
                for p in projects[:100]
            ],
        })

    elif category == 'news_events':
        title = 'News, Announcements and Events Report'
        news = _apply_date_filter(NewsArticle.objects.all(), 'created_at', date_from, date_to)
        events = _apply_date_filter(Event.objects.all(), 'created_at', date_from, date_to)
        summary_rows = [
            ('Total News & Announcements', news.count()),
            ('Published News', news.filter(is_published=True).count()),
            ('Total Events', events.count()),
            ('Upcoming Events', events.filter(start_datetime__gte=timezone.now()).count()),
        ]
        sections.append({
            'heading': 'News & Announcements',
            'headers': ['Title', 'Category', 'Pub. Date', 'Published'],
            'rows': [
                [n.title, n.get_category_display(), str(n.publication_date or '-'), 'Yes' if n.is_published else 'No']
                for n in news[:100]
            ],
        })
        sections.append({
            'heading': 'Events',
            'headers': ['Title', 'Location', 'Start Date', 'Published'],
            'rows': [
                [e.title, e.location, e.start_datetime.strftime('%Y-%m-%d %H:%M'), 'Yes' if e.is_published else 'No']
                for e in events[:100]
            ],
        })

    elif category == 'applications':
        title = 'Applications and Partnership Inquiries Report'
        vols = _apply_date_filter(VolunteerApplication.objects.all(), 'submitted_at', date_from, date_to)
        mems = _apply_date_filter(MembershipApplication.objects.all(), 'submitted_at', date_from, date_to)
        prts = _apply_date_filter(PartnershipInquiry.objects.all(), 'submitted_at', date_from, date_to)
        summary_rows = [
            ('Volunteer Applications', vols.count()),
            ('Membership Applications', mems.count()),
            ('Partnership Inquiries', prts.count()),
            ('Pending Total', vols.filter(status='pending').count() + mems.filter(status='pending').count() + prts.filter(status='pending').count()),
            ('Approved Total', vols.filter(status='approved').count() + mems.filter(status='approved').count() + prts.filter(status='approved').count()),
        ]
        sections.append({
            'heading': 'Volunteer Applications',
            'headers': ['Ref #', 'Applicant', 'Email', 'Area of Interest', 'Status'],
            'rows': [[v.reference_number, v.full_name, v.email, v.area_of_interest, v.get_status_display()] for v in vols[:100]],
        })
        sections.append({
            'heading': 'Membership Applications',
            'headers': ['Ref #', 'Applicant', 'Email', 'Type', 'Status'],
            'rows': [[m.reference_number, m.full_name, m.email, m.get_membership_type_display(), m.get_status_display()] for m in mems[:100]],
        })
        sections.append({
            'heading': 'Partnership Inquiries',
            'headers': ['Ref #', 'Organization', 'Contact', 'Area', 'Status'],
            'rows': [[p.reference_number, p.organization_name, p.contact_person, p.partnership_area, p.get_status_display()] for p in prts[:100]],
        })

    elif category == 'communications':
        title = 'Contact Messages and Inquiries Report'
        msgs = _apply_date_filter(ContactMessage.objects.all(), 'submitted_at', date_from, date_to)
        summary_rows = [
            ('Total Messages', msgs.count()),
            ('Unread Messages', msgs.filter(is_read=False).count()),
            ('Pending Messages', msgs.filter(status='pending').count()),
        ]
        sections.append({
            'heading': 'Contact Messages',
            'headers': ['Ref #', 'Sender', 'Category', 'Subject', 'Status'],
            'rows': [
                [m.reference_number, m.full_name, m.get_category_display(), m.subject, m.get_status_display()]
                for m in msgs[:120]
            ],
        })

    elif category == 'newsletter':
        title = 'Newsletter Subscribers Report'
        subs = _apply_date_filter(NewsletterSubscriber.objects.all(), 'subscribed_at', date_from, date_to)
        summary_rows = [
            ('Total Records', subs.count()),
            ('Active Subscribers', subs.filter(is_active=True).count()),
            ('Confirmed Subscribers', subs.filter(is_active=True, is_confirmed=True).count()),
            ('Unsubscribed', subs.filter(is_active=False).count()),
        ]
        sections.append({
            'heading': 'Subscriber Directory',
            'headers': ['Email', 'Name', 'Status', 'Confirmed', 'Subscribed Date'],
            'rows': [
                [
                    s.email,
                    s.full_name or '-',
                    'Active' if s.is_active else 'Unsubscribed',
                    'Yes' if s.is_confirmed else 'Pending',
                    s.subscribed_at.strftime('%Y-%m-%d'),
                ]
                for s in subs[:200]
            ],
        })

    elif category == 'activity_logs':
        title = 'Administrative Activity Logs Report'
        logs = _apply_date_filter(ActivityLog.objects.all(), 'created_at', date_from, date_to)
        summary_rows = [
            ('Total Activity Records', logs.count()),
            ('Login Events', logs.filter(action='login').count()),
            ('Failed Login Attempts', logs.filter(action='login_failed').count()),
        ]
        sections.append({
            'heading': 'Recent Administrative Activities',
            'headers': ['Date/Time', 'User', 'Action', 'Module', 'Description'],
            'rows': [
                [
                    item.created_at.strftime('%Y-%m-%d %H:%M'),
                    item.username_snapshot,
                    item.get_action_display(),
                    item.module,
                    item.description[:140],
                ]
                for item in logs[:150]
            ],
        })

    return title, summary_rows, sections


class DashboardStatsView(APIView):
    """Real-time role-aware statistics for the GEAF Administrative Dashboard."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        now = timezone.now()

        can_content = (
            user.is_super_admin()
            or user.has_perm_code('view_content_reports')
            or user.has_perm_code('manage_projects')
        )
        can_comm = (
            user.is_super_admin()
            or user.has_perm_code('view_communication_reports')
            or user.has_perm_code('manage_applications')
        )

        data = {
            'role': user.role.code if user.role else None,
            'projects': None,
            'content': None,
            'communications': None,
            'total_users': AdminUser.objects.count() if user.is_super_admin() else None,
            'recent_activities': [],
        }

        if can_content:
            data['projects'] = {
                'total': Project.objects.count(),
                'ongoing': Project.objects.filter(project_status='ongoing').count(),
                'completed': Project.objects.filter(project_status='completed').count(),
                'planned': Project.objects.filter(project_status='planned').count(),
                'published': Project.objects.filter(is_published=True).count(),
            }
            data['content'] = {
                'programs': Program.objects.count(),
                'news_articles': NewsArticle.objects.count(),
                'upcoming_events': Event.objects.filter(start_datetime__gte=now).count(),
                'total_events': Event.objects.count(),
                'resources': Resource.objects.count(),
                'pending_approvals': ContentApproval.objects.filter(status='pending').count(),
            }

        if can_comm:
            vol_pending = VolunteerApplication.objects.filter(status='pending').count()
            mem_pending = MembershipApplication.objects.filter(status='pending').count()
            prt_pending = PartnershipInquiry.objects.filter(status='pending').count()
            data['communications'] = {
                'pending_applications': vol_pending + mem_pending + prt_pending,
                'volunteer_applications': VolunteerApplication.objects.count(),
                'volunteer_pending': vol_pending,
                'membership_applications': MembershipApplication.objects.count(),
                'membership_pending': mem_pending,
                'partnership_inquiries': PartnershipInquiry.objects.count(),
                'partnership_pending': prt_pending,
                'unread_messages': ContactMessage.objects.filter(is_read=False).count(),
                'total_messages': ContactMessage.objects.count(),
                'active_subscribers': NewsletterSubscriber.objects.filter(is_active=True).count(),
            }

        if user.is_super_admin() or user.has_perm_code('view_activity_logs'):
            logs = ActivityLog.objects.all()[:8]
            data['recent_activities'] = [
                {
                    'id': item.id,
                    'username': item.username_snapshot,
                    'action': item.action,
                    'module': item.module,
                    'description': item.description,
                    'created_at': item.created_at,
                }
                for item in logs
            ]

        return Response(data)


class NotificationsView(APIView):
    """Persistent role-scoped notifications with mark-as-read and bulk delete."""
    permission_classes = [IsAuthenticated]

    def _get_visible_qs(self, user):
        qs = AdminNotification.objects.all()
        if user.is_super_admin():
            return qs
        perms = set(user.get_effective_permissions())
        allowed_ids = [
            n.id for n in qs
            if not n.target_permission or n.target_permission in perms
        ]
        return qs.filter(id__in=allowed_ids)

    def get(self, request):
        qs = self._get_visible_qs(request.user)
        is_read_param = request.query_params.get('is_read')
        category_param = request.query_params.get('category')
        if is_read_param == 'true':
            qs = qs.filter(is_read=True)
        elif is_read_param == 'false':
            qs = qs.filter(is_read=False)
        if category_param:
            qs = qs.filter(category=category_param)

        unread_count = self._get_visible_qs(request.user).filter(is_read=False).count()
        items = [
            {
                'id': n.id,
                'category': n.category,
                'category_display': n.get_category_display(),
                'title': n.title,
                'message': n.message,
                'route': n.route,
                'is_read': n.is_read,
                'created_at': n.created_at,
            }
            for n in qs[:100]
        ]
        return Response({
            'count': unread_count,
            'total': qs.count(),
            'items': items,
        })


class NotificationsMarkReadView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        mark_all = bool(request.data.get('all', False))
        ids = request.data.get('ids', [])
        qs = NotificationsView()._get_visible_qs(request.user)
        if mark_all:
            updated = qs.filter(is_read=False).update(is_read=True)
        elif isinstance(ids, list) and len(ids) > 0:
            updated = qs.filter(id__in=ids).update(is_read=True)
        else:
            return Response(
                {'detail': 'Provide ids or set all=true to mark notifications as read.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return Response({'updated_count': updated, 'detail': f'Marked {updated} notification(s) as read.'})


class NotificationsDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        ids = request.data.get('ids', [])
        if not isinstance(ids, list) or len(ids) == 0:
            return Response(
                {'detail': 'Provide a non-empty list of notification IDs to delete.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        qs = NotificationsView()._get_visible_qs(request.user).filter(id__in=ids)
        deleted_count, _ = qs.delete()
        return Response({'deleted_count': deleted_count, 'detail': f'Deleted {deleted_count} notification(s).'})


class ReportPreviewView(APIView):
    """Returns JSON summary & records for on-screen report viewing before PDF download."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        category = (request.query_params.get('category') or 'all').strip().lower()
        if category not in CATEGORY_PERMISSIONS:
            return Response(
                {'detail': f'Invalid report category "{category}".'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = request.user
        allowed_perms = CATEGORY_PERMISSIONS[category]
        if not (user.is_super_admin() or any(user.has_perm_code(p) for p in allowed_perms)):
            return Response(
                {'detail': 'You do not have permission to view this report category.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        try:
            date_from, date_to, period_label = _resolve_period_dates(request)
        except ValueError as exc:
            return Response({'detail': str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        title, summary_rows, sections = _build_report_dataset(category, date_from, date_to)
        return Response({
            'title': title,
            'category': category,
            'period_label': period_label,
            'summary': [{'label': k, 'value': v} for k, v in summary_rows],
            'sections': sections,
        })


class PDFReportDownloadView(APIView):
    """Generates downloadable PDF reports ONLY (no CSV or Excel exports)."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        category = (request.query_params.get('category') or 'all').strip().lower()
        if category not in CATEGORY_PERMISSIONS:
            return Response(
                {'detail': f'Invalid report category "{category}".'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = request.user
        allowed_perms = CATEGORY_PERMISSIONS[category]
        if not (user.is_super_admin() or any(user.has_perm_code(p) for p in allowed_perms)):
            return Response(
                {'detail': 'You do not have permission to generate this report category.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        try:
            date_from, date_to, period_label = _resolve_period_dates(request)
        except ValueError as exc:
            return Response({'detail': str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        date_from_raw = date_from.isoformat() if date_from else None
        date_to_raw = date_to.isoformat() if date_to else None
        generated_by = user.get_full_name() or user.username

        title, summary_rows, sections = _build_report_dataset(category, date_from, date_to)

        pdf_bytes = build_geaf_pdf_report(
            title=title,
            generated_by=generated_by,
            date_from=date_from_raw,
            date_to=date_to_raw,
            summary_rows=summary_rows,
            sections=sections,
        )

        log_activity(
            user=user,
            action='report_generate',
            module='reports',
            description=f'Generated PDF report "{title}" ({period_label}).',
            record_reference=category,
            request=request,
        )

        filename = f'GEAF_{category}_report_{timezone.now().strftime("%Y%m%d_%H%M")}.pdf'
        response = HttpResponse(pdf_bytes, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="{filename}"'
        return response
