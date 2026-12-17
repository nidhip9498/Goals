# Nutri SiNi

A private meal-planning and goals app for phones (installable web app / PWA).
Plain HTML, CSS and JavaScript: no build step. Open `index.html` through any static host.

- `data.js` – ICMR-NIN 2020 targets, food library (approximate values, to check against IFCT 2017), day templates, activities.
- `app.js` – screens: Today, Plan (home and personal menus), Log, Goals, Groceries, Me.
- `styles.css` – the boho theme (clay, sage, mustard on sand).
- `config.js` – Supabase URL and anon key (empty = preview mode).
- `supabase/setup.sql` – database tables and privacy rules.
- `sw.js`, `manifest.webmanifest`, icons – make it installable and work offline.

Status: Phase 1. Runs in preview mode (data on the device) until `config.js` has the Supabase URL and key. See SETUP.md.
