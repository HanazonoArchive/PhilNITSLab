# PhilNITS Lab — Exam Reviewer & OMR Grading Portal

> A preparation platform for the **Philippine National Information Technology Standards (PhilNITS / ITPEC)** FE and IP examinations. Features Optical Mark Reader (OMR) paper grading, interactive mock answer sheets, topic breakdown, and score tracking.

---

## Key Features

* **Interactive Mock Exam Viewer**: Practice past-year examination answer keys under timed exam conditions with a split viewer (load your own downloaded official ITPEC PDF locally), question navigation, confidence marking, and immediate scoring.
* **OMR Paper Grading**: Upload a photo of your printed A4 answer sheet. The answer sheet scanner is written in TypeScript: it finds the corner marks, straightens the photo, and reads the filled bubbles, using Sharp for image loading — grading paper sheets in seconds (under 1 second per sheet across our 20-sheet test suite).
* **Score Tracking & History**: Track completed exam attempts, topic-wise accuracy, weak areas, and confidence calibration.
* **Authentication & Guest Offline Mode**: GitHub OAuth authentication backed by Supabase with an offline/guest mode so you can evaluate the app without logging in.
* **Serverless Deployment**: Configured for Nitro serverless deployment (Vercel preset in `nuxt.config.ts`) using an in-memory exam registry and environment-variable configuration for Supabase.

---

## Technology Stack

* **Framework**: [Nuxt 4](https://nuxt.com/) (Vue 3 Composition API + TypeScript)
* **Server Engine**: [Nitro](https://nitro.unjs.io/) (Vercel Preset)
* **Styling & UI**: [Tailwind CSS v4](https://tailwindcss.com/) + [Nuxt UI](https://ui.nuxt.com/)
* **Image Processing**: TypeScript OMR scanner (`server/utils/image-processor.ts`) using [Sharp](https://sharp.pixelplumbing.com/) for image loading and normalization
* **Database & Auth**: [Supabase](https://supabase.com/) (PostgreSQL + Row-Level Security)
* **State Management**: [Pinia](https://pinia.vuejs.org/) + [@vueuse/core](https://vueuse.org/)

---

## Official Past Exam Sources & Copyright

PhilNITS / ITPEC past examination booklets remain the copyrighted property of the **Information Technology Professionals Examination Council (ITPEC)** (*copyrights are not waived*; see the ITPEC past-exam guidelines). Accordingly, this repository does **not** republish or bundle ITPEC PDF booklets.

Instead, each exam entry links directly to the official source so you can download the authentic question papers yourself and optionally open your local PDF inside the app's split viewer:

* **ITPEC IP Past Exams**: https://itpec.org/pastexamqa/ip.html
* **ITPEC FE Past Exams**: https://itpec.org/pastexamqa/fe.html
* **PhilNITS Official Review Links**: https://philnits.org/review

---

## How to Add New Exam Answer Keys

Follow these steps to add answer keys for additional official papers to PhilNITS Lab:

### Step 1: Create the Exam JSON Answer Key (`data/exams/`)

Create a new `.json` file inside `data/exams/` matching your exam ID (e.g., `data/exams/IP-2026A-October.json`):

```json
{
  "exam_title": "ITPEC IP Exam, October 2026",
  "type": "IP",
  "year": "2026",
  "month": "October",
  "questions": 100,
  "time_limit": 120,
  "answers": {
    "1": "C",
    "2": "D",
    "3": "A",
    "4": "B"
  }
}
```

### Step 2: Register the Exam & Official Source URL

1. Add the import and entry in `server/utils/exam-registry.ts`:

```ts
import ip2026a from '~~/data/exams/IP-2026A-October.json'

const RAW_EXAMS: Record<string, any> = {
  // ...
  'IP-2026A-October': ip2026a
}
```

2. Add the official ITPEC archive link in `ITPEC_OFFICIAL_ARCHIVE_URLS` inside `server/utils/exam-helper.ts` (or let it default to the official ITPEC IP/FE past-exams index page).

---

## Environment Setup & Local Development

### Prerequisites

* **Node.js**: `v22.0.0` or higher (Node 22.18+ / 24+ / 26+ recommended for native TypeScript test execution)
* **npm**: `v10.0.0` or higher

### Local Installation

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/HanazonoArchive/PhilNITSLab.git
   cd PhilNITSLab
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Copy `.env.example` to `.env` in the root directory and fill in your Supabase project URL and public anon key (or leave them blank to use offline/guest mode):
   ```env
   NUXT_PUBLIC_SITE_URL="http://localhost:3000"
   NUXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
   NUXT_PUBLIC_SUPABASE_ANON_KEY="your-supabase-anon-key"
   SUPABASE_URL="https://your-project.supabase.co"
   SUPABASE_KEY="your-supabase-anon-key"
   ```

4. **Start Development Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

5. **Run Tests**:
   ```bash
   npm test
   ```

---

## Deployment

This project is configured with Nitro's `vercel` preset (`nuxt.config.ts` and `vercel.json`).

1. **Build Command**: `npm run build`
2. **Environment Variables** (set in your hosting provider's dashboard):
   * `NUXT_PUBLIC_SITE_URL`: your deployed site URL (e.g., `https://philnitslab.vercel.app`)
   * `NUXT_PUBLIC_SUPABASE_URL` / `SUPABASE_URL`: `https://your-project.supabase.co`
   * `NUXT_PUBLIC_SUPABASE_ANON_KEY` / `SUPABASE_KEY`: `your-supabase-anon-key`
3. **Supabase & GitHub OAuth Configuration**:
   * Add `https://<your-domain>/auth/callback` and `http://localhost:3000/auth/callback` to **Redirect URLs** under **Supabase Dashboard > Authentication > URL Configuration**.
   * Apply the SQL migrations in `supabase/migrations/` (including `20261218_harden_rls_policies.sql`) so Row Level Security policies are active on `public.profiles` and `public.submissions`.

---

## License

Application source code is intended for open educational use under the MIT License. All official ITPEC / PhilNITS past examination materials remain copyrighted by ITPEC (`https://itpec.org`).
