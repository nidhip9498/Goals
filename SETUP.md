# Putting Nutri SiNi online (free)

Three free accounts, about 30 minutes in total. You only do this once.

## 1. Supabase: logins and shared data

1. Go to supabase.com, click **Start your project**, and sign in with GitHub.
2. Click **New project**. Name: `goals`. Pick a strong database password and save it somewhere safe. Region: **Mumbai** (closest to you). Plan: **Free**.
3. When the project is ready, open **SQL Editor**, click **New query**, and paste everything from `supabase/setup.sql`.
4. On the last line, replace `YOUR-EMAIL@example.com` with the email you will sign in with. Click **Run**. It should say "Success".
5. (Skipped: the app now signs in with email and password, so no email changes are needed.)
6. Open **Project Settings → API** (or **Data API / API Keys**). Copy the **Project URL** and the **anon / publishable key**. Send both to Claude. These two are safe to share: the database rules keep everyone's data private.

## 2. Cloudflare Pages: the web address

1. Go to dash.cloudflare.com and sign up (free).
2. Open **Workers & Pages → Create → Pages → Connect to Git**, and allow access to the `Goals` repository.
3. Settings: Framework preset **None**, Build command **empty**, Output directory **/** . Click **Save and Deploy**.
4. You get an address like `goals.pages.dev`. Every change Claude pushes goes live there within a minute.
5. Back in Supabase, open **Authentication → URL Configuration** and set **Site URL** to that address.

## 3. Install on your phones

- **iPhone:** open the address in **Safari**, tap Share, then **Add to Home Screen**.
- **Android:** open it in **Chrome**, tap the three dots, then **Install app** (or Add to Home screen).

## Adding the other user

Sign in as admin, tap the round profile icon (top right), and under **Users** add their name and email. They then open the same address, tap "First time? Create your password", confirm the email Supabase sends once, and sign in.

Note: Supabase's free email service sends only a few login emails per hour. You stay signed in, so this rarely matters.
