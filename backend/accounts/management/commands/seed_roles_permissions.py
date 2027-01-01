from django.core.management.base import BaseCommand
from accounts.models import Permission, Role, RolePermission


PERMISSIONS = [
    # Content Management
    ('manage_pages', 'Manage Website Pages', 'content', 'Create and edit public website pages (Home, About Us, etc.).'),
    ('manage_programs', 'Manage Programs', 'content', 'Create, update, and manage GEAF programs.'),
    ('manage_projects', 'Manage Projects', 'content', 'Create, update, and manage GEAF projects and progress.'),
    ('manage_news', 'Manage News & Announcements', 'content', 'Create and manage news articles and announcements.'),
    ('manage_events', 'Manage Events', 'content', 'Create and manage upcoming and past events.'),
    ('manage_resources', 'Manage Resources & Media', 'content', 'Upload, organize, and manage public resources and media files.'),
    ('publish_routine_content', 'Publish Routine Content', 'content', 'Publish routine content directly without waiting for Super Admin approval.'),
    ('approve_content', 'Approve or Reject Content', 'content', 'Review, approve, or reject submitted content in the approval queue.'),
    # Applications & Communication
    ('manage_applications', 'Manage Applications & Partnerships', 'communications', 'Review volunteer/membership applications and partnership inquiries, update statuses, and add internal comments.'),
    ('manage_messages', 'Manage Contact Messages', 'communications', 'Read, respond to, and manage contact form messages.'),
    ('manage_newsletter', 'Manage Newsletter Subscribers', 'communications', 'View, search, and process newsletter subscribers and unsubscribe requests.'),
    # Reports
    ('view_content_reports', 'View Content Reports', 'reports', 'View and download PDF reports for programs, projects, news, and events.'),
    ('view_communication_reports', 'View Communication Reports', 'reports', 'View and download PDF reports for applications, inquiries, messages, and subscribers.'),
    ('view_all_reports', 'View All System Reports', 'reports', 'View and download all system-wide PDF reports.'),
    # System & Security
    ('manage_users', 'Manage Administrative Users', 'security', 'Create, edit, activate/deactivate admin accounts and assign roles/permissions.'),
    ('manage_settings', 'Manage Website Settings', 'security', 'Manage global organization details and website configuration.'),
    ('view_activity_logs', 'View Activity Logs', 'security', 'View and search immutable administrative activity logs.'),
]

ROLE_DEFAULTS = {
    Role.SUPER_ADMIN: {
        'name': 'Super Administrator',
        'description': 'Full system access including user management, content approvals, system settings, all reports, and activity logs.',
        'permissions': [p[0] for p in PERMISSIONS],
    },
    Role.CONTENT_ADMIN: {
        'name': 'Content Administrator',
        'description': 'Manages website pages, programs, projects, news, events, resources, media, and content reports.',
        'permissions': [
            'manage_pages',
            'manage_programs',
            'manage_projects',
            'manage_news',
            'manage_events',
            'manage_resources',
            'publish_routine_content',
            'view_content_reports',
        ],
    },
    Role.COMMUNICATION_ADMIN: {
        'name': 'Communication Administrator',
        'description': 'Manages volunteer and membership applications, partnership inquiries, contact messages, newsletter subscribers, and communication reports.',
        'permissions': [
            'manage_applications',
            'manage_messages',
            'manage_newsletter',
            'view_communication_reports',
        ],
    },
}


class Command(BaseCommand):
    help = 'Seed default GEAF administrative roles and permissions.'

    def handle(self, *args, **options):
        perm_map = {}
        for code, name, module, desc in PERMISSIONS:
            perm, _ = Permission.objects.update_or_create(
                code=code,
                defaults={'name': name, 'module': module, 'description': desc},
            )
            perm_map[code] = perm

        for role_code, cfg in ROLE_DEFAULTS.items():
            role, _ = Role.objects.update_or_create(
                code=role_code,
                defaults={'name': cfg['name'], 'description': cfg['description']},
            )
            for perm_code in cfg['permissions']:
                RolePermission.objects.get_or_create(role=role, permission=perm_map[perm_code])

        self.stdout.write(
            self.style.SUCCESS(
                f'Successfully seeded {len(ROLE_DEFAULTS)} roles and {len(PERMISSIONS)} permissions.'
            )
        )
