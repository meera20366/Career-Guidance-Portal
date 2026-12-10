# PathFinder — Career Guidance Portal (HTML + SQL)

A complete Career Guidance Portal built with **HTML5, CSS3, Vanilla JavaScript**, and a **10-table Relational SQL Schema**.

## Project Structure

- `index.html` — Single-page portal layout covering Home, Assessment Quiz, Careers & Skills, Colleges & Courses, 1-on-1 Counseling, and Admin & SQL Explorer.
- `css/styles.css` — Responsive light UI theme, grid cards, modal, toast notifications, and trait progress charts.
- `js/db.js` — Client-side relational store mirroring the SQL tables in `localStorage` (works offline via `file://` with zero server setup) plus live `.sql` export.
- `js/app.js` — Navigation, authentication/registration, quiz scoring engine, filtering, booking workflow, counselor desk, and admin CRUD.
- `sql/schema.sql` — Relational DDL (`CREATE TABLE` with primary keys, foreign keys, `CHECK` constraints, and indexes) compatible with MySQL 8+ / SQLite 3+.
- `sql/seed.sql` — Sample users, counselor profiles, 8 career paths, 12 skills, 5 colleges, 8 courses, and sample counseling sessions.
- `sql/queries.sql` — Common `JOIN` and reporting SQL queries.

## Quick Start

1. Double-click `index.html` (or open it in Chrome/Edge/Firefox).
2. Click **Sign In** and use any of the 1-click demo accounts (or register a new Student / Counselor account):
   - **Student:** `student@careerguide.edu` / `student123`
   - **Counselor:** `counselor@careerguide.edu` / `counselor123`
   - **Admin:** `admin@careerguide.edu` / `admin123`
3. When signed in as **Admin**, open **Admin & SQL** to add/remove careers, colleges, courses, manage users/bookings, inspect SQL tables live, or click **Export Live .SQL**.
