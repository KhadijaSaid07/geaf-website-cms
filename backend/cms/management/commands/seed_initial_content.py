from django.core.management.base import BaseCommand
from cms.models import Program, WebsitePage, WebsiteSetting


DEFAULT_PROGRAMS = [
    {
        'title': 'Green Energy',
        'slug': 'green-energy',
        'display_order': 1,
        'image_url': 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80',
        'summary': 'Expanding clean, affordable, and reliable renewable energy solutions for communities.',
        'description': (
            'The Green Energy program focuses on promoting renewable energy access, solar adoption, '
            'and clean energy awareness in Zanzibar and surrounding communities.'
        ),
        'objectives': [
            'Promote community access to clean and renewable energy technologies.',
            'Raise awareness on sustainable energy practices and energy efficiency.',
            'Support community-level renewable energy initiatives.',
        ],
        'activities': [
            'Community renewable energy awareness sessions.',
            'Solar and clean energy demonstration initiatives.',
            'Stakeholder engagement on sustainable energy access.',
        ],
    },
    {
        'title': 'Climate Change',
        'slug': 'climate-change',
        'display_order': 2,
        'image_url': 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80',
        'summary': 'Building community resilience, climate awareness, and practical adaptation actions.',
        'description': (
            'The Climate Change program addresses climate resilience, community education, and practical '
            'adaptation and mitigation efforts suited to coastal and island communities.'
        ),
        'objectives': [
            'Increase public understanding of climate change impacts and adaptation strategies.',
            'Support climate-resilient community practices.',
            'Encourage collaborative climate action at the grassroots level.',
        ],
        'activities': [
            'Climate literacy workshops and community dialogues.',
            'Local climate adaptation and resilience planning.',
            'Advocacy for environmentally responsible policies and practices.',
        ],
    },
    {
        'title': 'Environmental Conservation',
        'slug': 'environmental-conservation',
        'display_order': 3,
        'image_url': 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80',
        'summary': 'Protecting forests, ecosystems, and natural habitats for present and future generations.',
        'description': (
            'The Environmental Conservation program promotes ecosystem stewardship, tree planting, '
            'waste reduction, and protection of natural resources in Zanzibar.'
        ),
        'objectives': [
            'Promote conservation of forests, coastal ecosystems, and biodiversity.',
            'Encourage responsible waste management and environmental cleanliness.',
            'Mobilize communities to protect local natural habitats.',
        ],
        'activities': [
            'Community tree planting and greening campaigns.',
            'Environmental clean-up and conservation awareness drives.',
            'Collaboration with local groups on ecosystem protection.',
        ],
    },
    {
        'title': 'Youth Empowerment',
        'slug': 'youth-empowerment',
        'display_order': 4,
        'image_url': 'https://images.pexels.com/photos/6281986/pexels-photo-6281986.jpeg?auto=compress&cs=tinysrgb&w=1400',
        'summary': 'Equipping young people with green skills, leadership, and opportunities in sustainability.',
        'description': (
            'The Youth Empowerment program engages young people as leaders and innovators in renewable '
            'energy, environmental stewardship, and sustainable community development.'
        ),
        'objectives': [
            'Build youth capacity and practical skills in green energy and conservation.',
            'Encourage youth participation in community environmental leadership.',
            'Create platforms for youth volunteering, mentorship, and innovation.',
        ],
        'activities': [
            'Youth training sessions on sustainability and clean energy.',
            'Volunteer leadership and community service initiatives.',
            'Youth forums and environmental action clubs.',
        ],
    },
]


class Command(BaseCommand):
    help = 'Seed initial GEAF website settings, editable core pages, and the four official program areas.'

    def handle(self, *args, **options):
        WebsiteSetting.objects.get_or_create(
            pk=1,
            defaults={
                'organization_name': 'Green Energy Access Foundation (GEAF)',
                'slogan': 'Powering Communities, Protecting Nature.',
                'location': 'Bububu, Zanzibar, Tanzania',
                'email': 'greenenergyaccessfoundation@gmail.com',
                'whatsapp': '+255 622 303 897',
                'instagram': '@greenenergyaccessfoundation',
                'google_maps_confirmed': False,
                'impact_verified': False,
                'impact_summary': (
                    'Verified community impact figures will be published here once officially '
                    'confirmed and updated by GEAF administrators.'
                ),
                'impact_metrics': [],
            },
        )

        WebsitePage.objects.get_or_create(
            slug='home',
            defaults={
                'title': 'Green Energy Access Foundation (GEAF)',
                'subtitle': 'Powering Communities, Protecting Nature.',
                'hero_image_url': 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=1600&q=80',
                'summary': (
                    'Green Energy Access Foundation (GEAF), based in Bububu, Zanzibar, Tanzania, '
                    'works across Green Energy, Climate Change, Environmental Conservation, and Youth Empowerment.'
                ),
                'sections': {
                    'intro_heading': 'Advancing Sustainable Communities in Zanzibar',
                    'intro_body': (
                        'Green Energy Access Foundation (GEAF) is dedicated to connecting communities with '
                        'clean energy awareness, environmental protection, climate resilience, and youth leadership.'
                    ),
                    'cta_heading': 'Join Us in Powering Communities and Protecting Nature',
                    'cta_body': (
                        'Whether you want to volunteer, become a member, or explore a partnership with GEAF, '
                        'we welcome your participation.'
                    ),
                },
                'approval_status': 'approved',
                'is_published': True,
            },
        )

        WebsitePage.objects.get_or_create(
            slug='about',
            defaults={
                'title': 'About Green Energy Access Foundation',
                'subtitle': 'Powering Communities, Protecting Nature.',
                'hero_image_url': 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1600&q=80',
                'summary': (
                    'Learn about GEAF, our purpose, core values, objectives, and our commitment to '
                    'sustainable development from Bububu, Zanzibar, Tanzania.'
                ),
                'sections': {
                    'background': (
                        'Green Energy Access Foundation (GEAF) was established to support community-driven '
                        'clean energy access, environmental conservation, climate awareness, and youth empowerment in Zanzibar.'
                    ),
                    'introduction': (
                        'Green Energy Access Foundation (GEAF) is an organization based in Bububu, Zanzibar, Tanzania, '
                        'focused on four core program areas: Green Energy, Climate Change, Environmental Conservation, '
                        'and Youth Empowerment.'
                    ),
                    'mission': (
                        'To empower communities with sustainable clean energy knowledge, environmental stewardship, '
                        'and youth-led climate action.'
                    ),
                    'vision': (
                        'Resilient communities thriving with clean energy access and protected natural ecosystems.'
                    ),
                    'core_values': [
                        'Sustainability & Environmental Stewardship',
                        'Community Empowerment',
                        'Integrity & Transparency',
                        'Youth Inclusion & Innovation',
                        'Collaboration & Partnership',
                    ],
                    'objectives': [
                        'Expand awareness and access to clean, renewable energy solutions.',
                        'Strengthen community resilience and informed action on climate change.',
                        'Promote active environmental conservation and ecosystem protection.',
                        'Empower young people with skills and opportunities in sustainability.',
                    ],
                    'leadership_note': (
                        'Official leadership profiles will be displayed here once verified and added by '
                        'GEAF administrators through the Content Management System.'
                    ),
                    'leadership': [],
                },
                'approval_status': 'approved',
                'is_published': True,
            },
        )

        for prog in DEFAULT_PROGRAMS:
            obj, created = Program.objects.get_or_create(
                slug=prog['slug'],
                defaults={
                    **prog,
                    'approval_status': 'approved',
                    'is_published': True,
                    'is_featured': True,
                },
            )
            if not created and '[Editable in Admin Dashboard:' in (obj.description or ''):
                obj.description = prog['description']
                obj.save(update_fields=['description'])

        self.stdout.write(
            self.style.SUCCESS(
                'Seeded initial GEAF website settings, Home/About pages, and the 4 official program areas.'
            )
        )
