-- ============================================================================
-- Green Energy Access Foundation (GEAF) - PostgreSQL Database Backup & Schema
-- Organization: Green Energy Access Foundation (GEAF)
-- Slogan: Powering Communities, Protecting Nature.
-- Location: Bububu, Zanzibar, Tanzania
--
-- Security Note:
--   This backup contains schema definitions and default public/role seed data.
--   It contains NO database passwords, NO secret keys, and NO admin passwords.
--   After restoring or migrating, create your Super Administrator securely via:
--     python manage.py create_superadmin
--
-- How to create a live backup from your running PostgreSQL or Neon database:
--   pg_dump "$DATABASE_URL" --no-owner --no-privileges -f geaf_db.sql
--
-- How to restore into PostgreSQL or Neon:
--   psql "$DATABASE_URL" -f geaf_db.sql
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. Administrative Roles & Permissions (accounts)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS accounts_role (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS accounts_permission (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(80) NOT NULL UNIQUE,
    name VARCHAR(120) NOT NULL,
    module VARCHAR(60) NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS accounts_rolepermission (
    id BIGSERIAL PRIMARY KEY,
    role_id BIGINT NOT NULL REFERENCES accounts_role(id) ON DELETE CASCADE,
    permission_id BIGINT NOT NULL REFERENCES accounts_permission(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (role_id, permission_id)
);

CREATE TABLE IF NOT EXISTS accounts_adminuser (
    id BIGSERIAL PRIMARY KEY,
    password VARCHAR(128) NOT NULL,
    last_login TIMESTAMPTZ NULL,
    is_superuser BOOLEAN NOT NULL DEFAULT FALSE,
    username VARCHAR(150) NOT NULL UNIQUE,
    first_name VARCHAR(150) NOT NULL DEFAULT '',
    last_name VARCHAR(150) NOT NULL DEFAULT '',
    is_staff BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    date_joined TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    email VARCHAR(254) NOT NULL UNIQUE,
    phone VARCHAR(30) NOT NULL DEFAULT '',
    job_title VARCHAR(120) NOT NULL DEFAULT '',
    must_change_password BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    role_id BIGINT NULL REFERENCES accounts_role(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS accounts_userpermission (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES accounts_adminuser(id) ON DELETE CASCADE,
    permission_id BIGINT NOT NULL REFERENCES accounts_permission(id) ON DELETE CASCADE,
    granted BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, permission_id)
);

-- ----------------------------------------------------------------------------
-- 2. Activity Logs (activity_logs)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS activity_logs_activitylog (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NULL REFERENCES accounts_adminuser(id) ON DELETE SET NULL,
    username_snapshot VARCHAR(150) NOT NULL,
    role_snapshot VARCHAR(100) NOT NULL DEFAULT '',
    action VARCHAR(32) NOT NULL,
    module VARCHAR(64) NOT NULL,
    description TEXT NOT NULL,
    record_reference VARCHAR(120) NOT NULL DEFAULT '',
    ip_address INET NULL,
    user_agent VARCHAR(255) NOT NULL DEFAULT '',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 3. Website Content, Programs, Projects, News, Events, Resources & Approvals (cms)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cms_websitesetting (
    id BIGSERIAL PRIMARY KEY,
    organization_name VARCHAR(200) NOT NULL DEFAULT 'Green Energy Access Foundation (GEAF)',
    slogan VARCHAR(255) NOT NULL DEFAULT 'Powering Communities, Protecting Nature.',
    location VARCHAR(255) NOT NULL DEFAULT 'Bububu, Zanzibar, Tanzania',
    email VARCHAR(254) NOT NULL DEFAULT 'greenenergyaccessfoundation@gmail.com',
    whatsapp VARCHAR(40) NOT NULL DEFAULT '+255 622 303 897',
    instagram VARCHAR(100) NOT NULL DEFAULT '@greenenergyaccessfoundation',
    google_maps_embed_url VARCHAR(200) NOT NULL DEFAULT '',
    google_maps_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
    impact_verified BOOLEAN NOT NULL DEFAULT FALSE,
    impact_summary TEXT NOT NULL DEFAULT '',
    impact_metrics JSONB NOT NULL DEFAULT '[]'::jsonb,
    updated_by_id BIGINT NULL REFERENCES accounts_adminuser(id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cms_websitepage (
    id BIGSERIAL PRIMARY KEY,
    slug VARCHAR(100) NOT NULL UNIQUE,
    title VARCHAR(200) NOT NULL,
    subtitle VARCHAR(300) NOT NULL DEFAULT '',
    hero_image VARCHAR(100) NULL,
    hero_image_url VARCHAR(200) NOT NULL DEFAULT '',
    summary TEXT NOT NULL DEFAULT '',
    sections JSONB NOT NULL DEFAULT '{}'::jsonb,
    approval_status VARCHAR(24) NOT NULL DEFAULT 'draft',
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    is_important BOOLEAN NOT NULL DEFAULT FALSE,
    rejection_reason TEXT NOT NULL DEFAULT '',
    created_by_id BIGINT NULL REFERENCES accounts_adminuser(id) ON DELETE SET NULL,
    updated_by_id BIGINT NULL REFERENCES accounts_adminuser(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cms_program (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL UNIQUE,
    slug VARCHAR(220) NOT NULL UNIQUE,
    summary TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL,
    objectives JSONB NOT NULL DEFAULT '[]'::jsonb,
    activities JSONB NOT NULL DEFAULT '[]'::jsonb,
    image VARCHAR(100) NULL,
    image_url VARCHAR(200) NOT NULL DEFAULT '',
    display_order INTEGER NOT NULL DEFAULT 0,
    is_featured BOOLEAN NOT NULL DEFAULT TRUE,
    approval_status VARCHAR(24) NOT NULL DEFAULT 'draft',
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    is_important BOOLEAN NOT NULL DEFAULT FALSE,
    rejection_reason TEXT NOT NULL DEFAULT '',
    created_by_id BIGINT NULL REFERENCES accounts_adminuser(id) ON DELETE SET NULL,
    updated_by_id BIGINT NULL REFERENCES accounts_adminuser(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cms_project (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(220) NOT NULL,
    slug VARCHAR(240) NOT NULL UNIQUE,
    program_id BIGINT NOT NULL REFERENCES cms_program(id) ON DELETE RESTRICT,
    image VARCHAR(100) NULL,
    image_url VARCHAR(200) NOT NULL DEFAULT '',
    description TEXT NOT NULL,
    location VARCHAR(200) NOT NULL DEFAULT 'Zanzibar, Tanzania',
    start_date DATE NULL,
    expected_completion_date DATE NULL,
    project_status VARCHAR(20) NOT NULL DEFAULT 'planned',
    progress_percentage SMALLINT NOT NULL DEFAULT 0,
    progress_notes TEXT NOT NULL DEFAULT '',
    achievements TEXT NOT NULL DEFAULT '',
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    approval_status VARCHAR(24) NOT NULL DEFAULT 'draft',
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    is_important BOOLEAN NOT NULL DEFAULT FALSE,
    rejection_reason TEXT NOT NULL DEFAULT '',
    created_by_id BIGINT NULL REFERENCES accounts_adminuser(id) ON DELETE SET NULL,
    updated_by_id BIGINT NULL REFERENCES accounts_adminuser(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cms_newsarticle (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(240) NOT NULL,
    slug VARCHAR(260) NOT NULL UNIQUE,
    category VARCHAR(24) NOT NULL DEFAULT 'news',
    image VARCHAR(100) NULL,
    image_url VARCHAR(200) NOT NULL DEFAULT '',
    excerpt TEXT NOT NULL DEFAULT '',
    content TEXT NOT NULL,
    publication_date DATE NULL,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    approval_status VARCHAR(24) NOT NULL DEFAULT 'draft',
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    is_important BOOLEAN NOT NULL DEFAULT FALSE,
    rejection_reason TEXT NOT NULL DEFAULT '',
    created_by_id BIGINT NULL REFERENCES accounts_adminuser(id) ON DELETE SET NULL,
    updated_by_id BIGINT NULL REFERENCES accounts_adminuser(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cms_event (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(240) NOT NULL,
    slug VARCHAR(260) NOT NULL UNIQUE,
    image VARCHAR(100) NULL,
    image_url VARCHAR(200) NOT NULL DEFAULT '',
    description TEXT NOT NULL,
    location VARCHAR(240) NOT NULL DEFAULT 'Bububu, Zanzibar, Tanzania',
    start_datetime TIMESTAMPTZ NOT NULL,
    end_datetime TIMESTAMPTZ NULL,
    registration_info TEXT NOT NULL DEFAULT '',
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    approval_status VARCHAR(24) NOT NULL DEFAULT 'draft',
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    is_important BOOLEAN NOT NULL DEFAULT FALSE,
    rejection_reason TEXT NOT NULL DEFAULT '',
    created_by_id BIGINT NULL REFERENCES accounts_adminuser(id) ON DELETE SET NULL,
    updated_by_id BIGINT NULL REFERENCES accounts_adminuser(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cms_resource (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(240) NOT NULL,
    slug VARCHAR(260) NOT NULL UNIQUE,
    category VARCHAR(24) NOT NULL DEFAULT 'document',
    description TEXT NOT NULL DEFAULT '',
    file VARCHAR(100) NULL,
    external_url VARCHAR(200) NOT NULL DEFAULT '',
    thumbnail VARCHAR(100) NULL,
    thumbnail_url VARCHAR(200) NOT NULL DEFAULT '',
    is_public BOOLEAN NOT NULL DEFAULT TRUE,
    allow_download BOOLEAN NOT NULL DEFAULT TRUE,
    download_count INTEGER NOT NULL DEFAULT 0,
    approval_status VARCHAR(24) NOT NULL DEFAULT 'draft',
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    is_important BOOLEAN NOT NULL DEFAULT FALSE,
    rejection_reason TEXT NOT NULL DEFAULT '',
    created_by_id BIGINT NULL REFERENCES accounts_adminuser(id) ON DELETE SET NULL,
    updated_by_id BIGINT NULL REFERENCES accounts_adminuser(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cms_mediaasset (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    media_type VARCHAR(20) NOT NULL DEFAULT 'image',
    file VARCHAR(100) NOT NULL,
    alt_text VARCHAR(255) NOT NULL DEFAULT '',
    caption TEXT NOT NULL DEFAULT '',
    uploaded_by_id BIGINT NULL REFERENCES accounts_adminuser(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cms_contentapproval (
    id BIGSERIAL PRIMARY KEY,
    content_type VARCHAR(32) NOT NULL,
    object_id BIGINT NOT NULL,
    content_title VARCHAR(255) NOT NULL,
    submitted_by_id BIGINT NULL REFERENCES accounts_adminuser(id) ON DELETE SET NULL,
    reviewed_by_id BIGINT NULL REFERENCES accounts_adminuser(id) ON DELETE SET NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    submission_note TEXT NOT NULL DEFAULT '',
    review_reason TEXT NOT NULL DEFAULT '',
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ NULL
);

-- ----------------------------------------------------------------------------
-- 4. Applications, Inquiries, Messages & Newsletter (communications)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS communications_volunteerapplication (
    id BIGSERIAL PRIMARY KEY,
    reference_number VARCHAR(40) NOT NULL UNIQUE,
    full_name VARCHAR(180) NOT NULL,
    email VARCHAR(254) NOT NULL,
    phone VARCHAR(40) NOT NULL,
    location VARCHAR(180) NOT NULL,
    age_group VARCHAR(60) NOT NULL DEFAULT '',
    area_of_interest VARCHAR(120) NOT NULL,
    skills TEXT NOT NULL DEFAULT '',
    availability VARCHAR(120) NOT NULL DEFAULT '',
    motivation TEXT NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'pending',
    internal_comments TEXT NOT NULL DEFAULT '',
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS communications_membershipapplication (
    id BIGSERIAL PRIMARY KEY,
    reference_number VARCHAR(40) NOT NULL UNIQUE,
    full_name VARCHAR(180) NOT NULL,
    email VARCHAR(254) NOT NULL,
    phone VARCHAR(40) NOT NULL,
    location VARCHAR(180) NOT NULL,
    occupation_or_organization VARCHAR(200) NOT NULL DEFAULT '',
    membership_type VARCHAR(32) NOT NULL DEFAULT 'individual',
    motivation TEXT NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'pending',
    internal_comments TEXT NOT NULL DEFAULT '',
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS communications_partnershipinquiry (
    id BIGSERIAL PRIMARY KEY,
    reference_number VARCHAR(40) NOT NULL UNIQUE,
    organization_name VARCHAR(220) NOT NULL,
    contact_person VARCHAR(180) NOT NULL,
    email VARCHAR(254) NOT NULL,
    phone VARCHAR(40) NOT NULL,
    organization_type VARCHAR(120) NOT NULL DEFAULT '',
    partnership_area VARCHAR(160) NOT NULL,
    proposal_summary TEXT NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'pending',
    internal_comments TEXT NOT NULL DEFAULT '',
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS communications_contactmessage (
    id BIGSERIAL PRIMARY KEY,
    reference_number VARCHAR(40) NOT NULL UNIQUE,
    full_name VARCHAR(180) NOT NULL,
    email VARCHAR(254) NOT NULL,
    phone VARCHAR(40) NOT NULL DEFAULT '',
    category VARCHAR(40) NOT NULL DEFAULT 'general_inquiry',
    subject VARCHAR(240) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(24) NOT NULL DEFAULT 'pending',
    internal_comments TEXT NOT NULL DEFAULT '',
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS communications_applicationstatushistory (
    id BIGSERIAL PRIMARY KEY,
    application_type VARCHAR(24) NOT NULL,
    reference_number VARCHAR(40) NOT NULL,
    previous_status VARCHAR(24) NOT NULL DEFAULT '',
    new_status VARCHAR(24) NOT NULL,
    comment TEXT NOT NULL DEFAULT '',
    changed_by_id BIGINT NULL REFERENCES accounts_adminuser(id) ON DELETE SET NULL,
    changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS communications_newslettersubscriber (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(254) NOT NULL UNIQUE,
    full_name VARCHAR(150) NOT NULL DEFAULT '',
    is_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    confirmation_token VARCHAR(64) NOT NULL DEFAULT '',
    unsubscribe_token VARCHAR(64) NOT NULL UNIQUE,
    subscribed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    confirmed_at TIMESTAMPTZ NULL,
    unsubscribed_at TIMESTAMPTZ NULL
);

-- ----------------------------------------------------------------------------
-- 5. Seed Default GEAF Roles, Settings & Four Official Program Areas
-- ----------------------------------------------------------------------------
INSERT INTO accounts_role (code, name, description) VALUES
    ('super_admin', 'Super Administrator', 'Full system access including user management, approvals, settings, reports, and activity logs.'),
    ('content_admin', 'Content Administrator', 'Manages website pages, programs, projects, news, events, resources, media, and content reports.'),
    ('communication_admin', 'Communication Administrator', 'Manages volunteer/membership applications, partnership inquiries, contact messages, newsletter subscribers, and communication reports.')
ON CONFLICT (code) DO NOTHING;

INSERT INTO cms_websitesetting (id, organization_name, slogan, location, email, whatsapp, instagram, google_maps_confirmed, impact_verified, impact_summary) VALUES
    (1, 'Green Energy Access Foundation (GEAF)', 'Powering Communities, Protecting Nature.', 'Bububu, Zanzibar, Tanzania', 'greenenergyaccessfoundation@gmail.com', '+255 622 303 897', '@greenenergyaccessfoundation', FALSE, FALSE, 'Verified community impact figures will be published here once officially confirmed by GEAF.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO cms_program (title, slug, summary, description, display_order, is_featured, approval_status, is_published) VALUES
    ('Green Energy', 'green-energy', 'Expanding clean, affordable, and reliable renewable energy solutions for communities.', 'The Green Energy program focuses on promoting renewable energy access, solar adoption, and clean energy awareness in Zanzibar and surrounding communities.', 1, TRUE, 'approved', TRUE),
    ('Climate Change', 'climate-change', 'Building community resilience, climate awareness, and practical adaptation actions.', 'The Climate Change program addresses climate resilience, community education, and practical adaptation and mitigation efforts suited to coastal and island communities.', 2, TRUE, 'approved', TRUE),
    ('Environmental Conservation', 'environmental-conservation', 'Protecting forests, ecosystems, and natural habitats for present and future generations.', 'The Environmental Conservation program promotes ecosystem stewardship, tree planting, waste reduction, and protection of natural resources in Zanzibar.', 3, TRUE, 'approved', TRUE),
    ('Youth Empowerment', 'youth-empowerment', 'Equipping young people with green skills, leadership, and opportunities in sustainability.', 'The Youth Empowerment program engages young people as leaders and innovators in renewable energy, environmental stewardship, and sustainable community development.', 4, TRUE, 'approved', TRUE)
ON CONFLICT (slug) DO NOTHING;

COMMIT;
