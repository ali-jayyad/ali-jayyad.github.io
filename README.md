# Muhammad Ali Jayyad — Embedded Systems & IoT Engineering Portfolio

Minimalist dark-mode engineering portfolio showcasing 24 hardware, firmware, PCB design, and IoT projects by Muhammad Ali Jayyad, along with career experience, skills matrix, downloadable resume PDF, and a static-friendly contact form.

## Quick Start (Local Development)

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deploying to GitHub Pages

This project is pre-configured with `base: './'` in `vite.config.ts` and a GitHub Actions workflow in `.github/workflows/deploy.yml`, so it deploys seamlessly to both root (`https://<username>.github.io/`) and project subpaths (`https://<username>.github.io/<repo-name>/`).

### Option A: Automatic Deployment via GitHub Actions (Recommended)

1. Create a new GitHub repository and push this entire project folder:
   ```bash
   git init
   git add .
   git commit -m "Initial portfolio release"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. In your GitHub repository, open **Settings -> Pages**.
3. Under **Build and deployment -> Source**, select **GitHub Actions**.
4. GitHub Actions will build and publish `dist/` automatically on every push.

### Option B: Manual Static Upload (`dist/`)

```bash
npm run build
```

Upload the generated `dist/` folder directly to any static host (GitHub Pages `gh-pages` branch, Netlify, Cloudflare Pages, or Vercel).

## Optional Direct Contact Form Endpoint

By default, the contact form validates inputs and opens a pre-formatted email draft (`mailto:Jayyad.mehmood@gmail.com`) plus a one-click copy option so it works without a backend server on GitHub Pages. To send submissions directly via Formspree or Web3Forms, set `VITE_CONTACT_ENDPOINT` in `.env` or your GitHub repository variables.
