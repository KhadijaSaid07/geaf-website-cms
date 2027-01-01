# Green Energy Access Foundation (GEAF) - Official Website & Content Management System

**Live Website:** [https://greenenergyaccessfoundation.vercel.app/](https://greenenergyaccessfoundation.vercel.app/)  
**Live Backend API:** [https://greanenergyaccess.onrender.com/api/](https://greanenergyaccess.onrender.com/api/)  
**Live Swagger Docs:** [https://greanenergyaccess.onrender.com/api/docs/](https://greanenergyaccess.onrender.com/api/docs/)  

**Slogan:** Powering Communities, Protecting Nature.  
**Location:** Bububu, Zanzibar, Tanzania  
**Email:** greenenergyaccessfoundation@gmail.com  
**WhatsApp:** +255 622 303 897  
**Instagram:** @greenenergyaccessfoundation  

---

## Overview

This repository contains the complete Official Website and Content Management System (CMS) for **Green Energy Access Foundation (GEAF)**, built with a separated React + Tailwind CSS + Framer Motion frontend and Python Django + Django REST Framework + PostgreSQL backend.

### Core Program Areas
1. **Green Energy**
2. **Climate Change**
3. **Environmental Conservation**
4. **Youth Empowerment**

---

## Technology Stack

- **Frontend:** React.js (Vite), Tailwind CSS, Framer Motion, Axios, React Router, Lucide Icons, Vitest + React Testing Library
- **Backend:** Python Django 5, Django REST Framework, SimpleJWT (with token blacklisting), `django-filter`, `django-cors-headers`, ReportLab (PDF reports only)
- **API Documentation:** Swagger UI & ReDoc via `drf-spectacular`
- **Database:** PostgreSQL

---

## Complete Application Routes

### Frontend Public Website Routes (`http://localhost:5173`)
| Route | Description |
| :--- | :--- |
| `/` | Home Page (Hero, Who We Are, Programs, Projects, Impact, News & Events, CTA) |
| `/about` | About Us (Background, Introduction, Mission, Vision, Core Values, Objectives, Leadership) |
| `/programs` | All GEAF Programs |
| `/programs/:slug` | Individual Program Detail & Related Projects |
| `/projects` | All Projects (with Search, Program & Status Filters) |
| `/projects/:slug` | Individual Project Detail, Progress & Verified Achievements |
| `/news-events` | News, Announcements, Upcoming Events & Past Events |
| `/news/:slug` | News Article Detail |
| `/events/:slug` | Event Detail |
| `/get-involved` | Volunteer Application, Membership Application, Partnership Inquiry & Reference Status Tracker |
| `/resources` | Public Reports, Publications, Documents, Photos & Videos |
| `/contact` | Contact Form (7 Categories), Official Contact Info & Confirmed Location Map |
| `/terms-of-service` | GEAF Terms of Service |
| `/privacy-policy` | GEAF Privacy Policy |
| `/newsletter/confirm` | Confirm Newsletter Subscription |
| `/newsletter/unsubscribe` | Unsubscribe from Newsletter |

### Authentication Routes (Role-Based Redirect After Sign-In)
| Route | Description |
| :--- | :--- |
| `/login` | Unified Login Page (redirects automatically based on user role) |
| `/forgot-password` | Request Password Reset |
| `/reset-password` | Confirm Password Reset with Token |

### Protected Dashboard Routes (Role-Based Access Control)
| Route | Access Role / Permission |
| :--- | :--- |
| `/admin` | Dashboard Overview & Real-Time Statistics (All Authenticated Roles) |
| `/admin/notifications` | Notifications Center (Mark as Read & Delete One or More) |
| `/admin/pages` | Website Pages Manager (`manage_pages`) |
| `/admin/programs` | Programs Manager (`manage_programs`) |
| `/admin/projects` | Projects Manager (`manage_projects`) |
| `/admin/news` | News & Announcements Manager (`manage_news`) |
| `/admin/events` | Events Manager (`manage_events`) |
| `/admin/resources` | Resources & Media Manager (`manage_resources`) |
| `/admin/approvals` | Content Approval Queue (Super Admin approves/rejects; Content Admin tracks status) |
| `/admin/applications` | Volunteer, Membership & Partnership Applications (`manage_applications`) |
| `/admin/messages` | Contact Messages Inbox (`manage_messages`) |
| `/admin/newsletter` | Newsletter Subscribers Management (`manage_newsletter`) |
| `/admin/reports` | Branded PDF-Only Reports Generator (Role-Scoped) |
| `/admin/users` | Admin Users, Roles & Permissions Management (Super Administrator Only) |
| `/admin/activity-logs` | Immutable System Activity Logs (Super Administrator Only) |
| `/admin/settings` | Global Website Settings (Super Admin) & Own Password Change (All Admins) |

### Backend REST API & Swagger Routes (`http://localhost:8000`)
| Endpoint | Description |
| :--- | :--- |
| `/api/health/` | API Health Check |
| `/api/docs/` | Swagger UI Interactive API Documentation |
| `/api/redoc/` | ReDoc API Documentation |
| `/api/schema/` | OpenAPI 3 Schema |
| `/api/auth/login/` | JWT Login (Email or Username + Password) |
| `/api/auth/logout/` | JWT Logout (Token Blacklist) |
| `/api/auth/token/refresh/` | Refresh JWT Access Token |
| `/api/auth/me/` | Current Authenticated User Profile & Effective Permissions |
| `/api/auth/users/`, `/api/auth/roles/`, `/api/auth/permissions/` | Super Admin RBAC Management |
| `/api/cms/public/...` | Public Read-Only Settings, Pages, Programs, Projects, News, Events, Resources |
| `/api/cms/admin/...` | Protected CMS CRUD, Publish/Unpublish, Submit Approval & Approvals Queue |
| `/api/communications/public/...` | Public Volunteer, Membership, Partnership, Contact, Reference Tracker & Newsletter |
| `/api/communications/admin/...` | Protected Applications, Status History, Messages & Newsletter Management |
| `/api/reports/dashboard-stats/` | Role-Scoped Real-Time Dashboard Statistics |
| `/api/reports/pdf/?category=...` | Downloadable Branded PDF-Only Reports |
| `/api/activity-logs/` | Read-Only Immutable Audit Logs (Super Admin Only) |

---

## Step-by-Step Local Setup Guide

### 1. PostgreSQL Database Setup (Required Before Running Migrations)

If you see `FATAL: password authentication failed for user "geaf_user"`, it means either the PostgreSQL user/database has not been created yet OR the password in `backend/.env` does not match the password set in PostgreSQL.

1. Ensure PostgreSQL is running:
   ```bash
   sudo systemctl start postgresql
   ```

2. Open `psql` as the `postgres` superuser:
   ```bash
   sudo -u postgres psql
   ```

3. Run these SQL commands (replace `YOUR_PRIVATE_PASSWORD` with your own password):
   ```sql
   CREATE USER geaf_user WITH PASSWORD 'YOUR_PRIVATE_PASSWORD';
   CREATE DATABASE geaf_db OWNER geaf_user;
   ALTER ROLE geaf_user SET client_encoding TO 'utf8';
   ALTER ROLE geaf_user SET default_transaction_isolation TO 'read committed';
   ALTER ROLE geaf_user SET timezone TO 'Africa/Dar_es_Salaam';
   GRANT ALL PRIVILEGES ON DATABASE geaf_db TO geaf_user;
   \c geaf_db
   GRANT ALL ON SCHEMA public TO geaf_user;
   \q
   ```
   *(If `geaf_user` already exists and you want to reset its password, run `ALTER USER geaf_user WITH PASSWORD 'YOUR_PRIVATE_PASSWORD';` inside `psql`.)*

### 2. Backend Setup (Django + DRF)

1. Create `backend/.env` from the example template:
   ```bash
   cp backend/.env.example backend/.env
   ```
2. Open `backend/.env` and set `DB_PASSWORD` to the exact password you created in Step 1, and set a strong random `DJANGO_SECRET_KEY`.
   > **Never commit `backend/.env` to GitHub.** It is already ignored in `.gitignore`.
3. Run migrations, seed roles/content, create your initial Super Administrator, and start the backend:
   ```bash
   cd backend
   .venv/bin/python manage.py migrate
   .venv/bin/python manage.py seed_roles_permissions
   .venv/bin/python manage.py seed_initial_content
   .venv/bin/python manage.py create_superadmin
   .venv/bin/python manage.py runserver 0.0.0.0:8000
   ```

### 3. Frontend Setup (React + Vite)

In a second terminal:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Visit:
- **Public Website:** `http://localhost:5173/`
- **Login:** `http://localhost:5173/login`
- **Swagger UI:** `http://localhost:8000/api/docs/`

---

## Running Tests

### Backend Tests
```bash
cd backend
.venv/bin/python manage.py test accounts cms communications reports -v 2
```

### Frontend Tests & Production Build
```bash
cd frontend
npm run test
npm run build
```

---

## Cloud Deployment Guide (Neon + Render + Vercel)

This project is pre-configured for zero-friction cloud hosting across **Neon (PostgreSQL)**, **Render (Django Backend)**, and **Vercel (React Frontend)**.

### 1. Database on Neon (PostgreSQL)
1. Create a free project at [neon.tech](https://neon.tech).
2. Copy your PostgreSQL connection string (`DATABASE_URL`, e.g., `postgresql://USER:PASSWORD@ep-xxxx.aws.neon.tech/neondb?sslmode=require`).
3. Keep this URL private - paste it directly into Render's `DATABASE_URL` environment variable.

### 2. Backend on Render (Django + DRF)
1. Connect your GitHub repository to [render.com](https://render.com) using the included `render.yaml` Blueprint (or create a Web Service with Root Directory `backend`, Build Command `./build.sh`, Start Command `gunicorn geaf_backend.wsgi:application --bind 0.0.0.0:$PORT`).
2. Set these Environment Variables in Render:
   - `DJANGO_DEBUG=False`
   - `DJANGO_SECRET_KEY=<generate strong random key>`
   - `DATABASE_URL=<your Neon connection string>`
   - `DJANGO_ALLOWED_HOSTS=<your-render-service>.onrender.com`
   - `FRONTEND_URL=https://<your-vercel-app>.vercel.app`
   - `CORS_ALLOWED_ORIGINS=https://<your-vercel-app>.vercel.app`
3. After the first deploy finishes, open the Render Shell and create your initial Super Administrator:
   ```bash
   python manage.py create_superadmin
   ```

### 3. Frontend on Vercel (React + Vite)
1. Import your GitHub repository in [vercel.com](https://vercel.com).
2. Set **Root Directory** to `frontend` (`frontend/vercel.json` is already included for React Router SPA rewrites).
3. Add Environment Variable:
   - `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api`
4. Deploy!
