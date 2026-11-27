# Bio Factory — Clear Biology with Rekha (`@BioFactory01`)

A fast, zero-maintenance, 6-page static website for **Rekha Chaturvedi's** Biology YouTube channel ([youtube.com/@biofactory01](https://www.youtube.com/@biofactory01)), designed to host for **₹0/month** on **Vercel**, **Netlify**, or **Cloudflare Pages**, with a visual no-code CMS for her social media team and **daily automatic YouTube video sync**.

---

## How the Social Media Team Edits the Site (3-Step One-Time Setup)

### Step 1: Push this folder to GitHub
Create a free GitHub repository (e.g. `bio-factory-website`) and push the contents of `bio-factory/`.

### Step 2: Connect to Vercel or Netlify (₹0/month)
- Go to **Vercel** (`vercel.com`) or **Netlify** (`app.netlify.com`) → **Add New Project / Import from Git** → select your GitHub repo.
- Leave build command blank and output directory as `.` (root).
- Attach your custom domain (e.g. `biofactory.in`). Every save from here on auto-deploys in ~15 seconds.

### Step 3: Give the Social Media Team Visual Editing via Pages CMS (₹0/month)
1. Invite the social media team member(s) as collaborators on your GitHub repo (or have them log in with a free GitHub account).
2. Open **[app.pagescms.org](https://app.pagescms.org)** and select your GitHub repository.
3. Pages CMS automatically reads [`.pages.yml`](.pages.yml) and gives them a clean visual dashboard with 7 sections:
   - **Site Settings & Banner** (`content/site.json`) — Top announcement ribbon, hero headline, portrait photo, channel stats, WhatsApp/phone, Instagram/Telegram links.
   - **Videos & Daily Shorts** (`content/videos.json`) — Add/edit/feature videos (new YouTube uploads also sync here automatically every day!).
   - **NCERT Playlists** (`content/playlists.json`) — Manage chapter playlists.
   - **Courses & Batches** (`content/courses.json`) — Update batch timings, programmes, and highlights.
   - **NCERT Notes & PDFs** (`content/resources.json`) — Edit revision cheat sheets and upload downloadable PDFs directly into `assets/pdfs/`.
   - **NEET Practice Quiz** (`content/mcqs.json`) — Add or edit NEET MCQ practice questions.
   - **Testimonials & FAQs** (`content/community.json`) — Update student quotes and FAQs.

Every time they click **Save**, Pages CMS commits the change to GitHub and Vercel/Netlify publishes it live automatically.

---

## Automatic Daily YouTube Sync
[`.github/workflows/sync-youtube.yml`](.github/workflows/sync-youtube.yml) runs [`scripts/sync_youtube.py`](scripts/sync_youtube.py) automatically every day at **1:30 PM IST (08:00 UTC)** (and can also be triggered manually anytime from the **Actions** tab on GitHub). Whenever Rekha Ma'am uploads a new video or Short to `@BioFactory01`, it is added to `content/videos.json` and deployed automatically — no manual copy-pasting needed.

You can also run it locally anytime:
```bash
python3 scripts/sync_youtube.py --write
```

---

## Optional: Email Inbox Submissions on Contact Form
By default, the Contact form prepares a clean WhatsApp message straight to `+91 75060 55907`. If you also want submissions emailed to an inbox, create a free [Formspree](https://formspree.io) or [Web3Forms](https://web3forms.com) endpoint and paste the URL into **Site Settings & Banner → Optional Formspree / Web3Forms Endpoint URL** inside Pages CMS.

## Preview Locally
```bash
python3 -m http.server 8080
```
Open `http://localhost:8080`.
