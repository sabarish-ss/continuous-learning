# continuous-learning

A personal hub for interactive HTML learning guides, visual notes, and ongoing study modules — automatically deployed via **GitHub Pages**.

## Structure

- Drop your HTML files here (e.g., `index.html` as the landing page, plus topic pages).
- Every push to `main` triggers `.github/workflows/deploy-pages.yml` and publishes the repo root directly to GitHub Pages.

## One-Time GitHub Pages Setup

1. Open **Settings → Pages** in the `sabarish-ss/continuous-learning` repo.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Push an `index.html` to `main` — your site deploys automatically.
