import getpass
import os
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.management import call_command
from django.core.management.base import BaseCommand, CommandError
from accounts.models import AdminUser, Role
from activity_logs.services import log_activity


class Command(BaseCommand):
    help = (
        'Securely create the initial GEAF Super Administrator account. '
        'Prompts interactively or reads GEAF_SUPERADMIN_USERNAME, '
        'GEAF_SUPERADMIN_EMAIL, and GEAF_SUPERADMIN_PASSWORD from environment variables.'
    )

    def add_arguments(self, parser):
        parser.add_argument(
            '--noinput',
            action='store_true',
            help='Read Super Administrator details from environment variables without prompting.',
        )

    def handle(self, *args, **options):
        # Ensure roles and permissions exist first
        if not Role.objects.filter(code=Role.SUPER_ADMIN).exists():
            call_command('seed_roles_permissions')

        super_role = Role.objects.get(code=Role.SUPER_ADMIN)

        if options['noinput']:
            username = os.getenv('GEAF_SUPERADMIN_USERNAME', '').strip()
            email = os.getenv('GEAF_SUPERADMIN_EMAIL', '').strip()
            password = os.getenv('GEAF_SUPERADMIN_PASSWORD', '')
            first_name = os.getenv('GEAF_SUPERADMIN_FIRST_NAME', '').strip()
            last_name = os.getenv('GEAF_SUPERADMIN_LAST_NAME', '').strip()
            if not (username and email and password):
                raise CommandError(
                    'When using --noinput, set GEAF_SUPERADMIN_USERNAME, '
                    'GEAF_SUPERADMIN_EMAIL, and GEAF_SUPERADMIN_PASSWORD.'
                )
        else:
            self.stdout.write(self.style.MIGRATE_HEADING('GEAF Initial Super Administrator Setup'))
            username = input('Username: ').strip()
            email = input('Email address: ').strip()
            first_name = input('First name (optional): ').strip()
            last_name = input('Last name (optional): ').strip()
            while True:
                password = getpass.getpass('Password (min 8 characters): ')
                confirm = getpass.getpass('Confirm password: ')
                if password != confirm:
                    self.stderr.write(self.style.ERROR('Passwords do not match. Please try again.'))
                    continue
                try:
                    validate_password(password)
                    break
                except ValidationError as exc:
                    for msg in exc.messages:
                        self.stderr.write(self.style.ERROR(msg))

        if AdminUser.objects.filter(username__iexact=username).exists():
            raise CommandError(f'An account with username "{username}" already exists.')
        if AdminUser.objects.filter(email__iexact=email).exists():
            raise CommandError(f'An account with email "{email}" already exists.')

        try:
            validate_password(password)
        except ValidationError as exc:
            raise CommandError(' '.join(exc.messages))

        user = AdminUser.objects.create_user(
            username=username,
            email=email,
            password=password,
            first_name=first_name,
            last_name=last_name,
            role=super_role,
            is_staff=True,
            is_superuser=True,
            is_active=True,
        )

        log_activity(
            user=user,
            action='user_manage',
            module='security',
            description=f'Initial Super Administrator "{user.username}" created via secure CLI setup.',
            record_reference=str(user.id),
        )

        self.stdout.write(
            self.style.SUCCESS(
                f'Super Administrator "{user.username}" ({user.email}) created successfully.'
            )
        )
