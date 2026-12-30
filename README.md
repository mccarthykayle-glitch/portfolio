# Kayle McCarthy portfolio

A one-page portfolio website in a single file, `index.html`. The styles, font and images are all inside it, so it works offline and has no build step.

## View it

Open `index.html` in a browser, or run `python3 -m http.server 8000` and go to http://localhost:8000.

## Edit it with GitHub Copilot

Open this repository in VS Code with GitHub Copilot turned on, then describe the change in Copilot Chat. For example: "Add a new project after Late Bloom, using the same layout."

Copilot reads `.github/copilot-instructions.md` for how the site is built and what it should not change.

## Payment queue app

`payments.html` is a separate small app at https://mccarthykayle-glitch.github.io/portfolio/payments.html. It starts with pretend payments. With a GitHub key it shows the owner's private payment-queue repository. The key stays in the browser, encrypted with a passcode if it is kept, and must never be added to this repository. The app is not open source: see [LICENSE-payment-app.md](LICENSE-payment-app.md). It can be installed on phones and computers (`payments.webmanifest`, `payments-sw.js` and the `payments-*.png` icons), and `payments-demo.html` shows it in a phone screen with install steps.

## Publish it

Every commit to `main` is checked and published to https://mccarthykayle-glitch.github.io/portfolio/ by GitHub Actions. This needs a public repository, with **Settings > Pages > Source** set to **GitHub Actions**.

## Copyright

© 2026-2027 Kayle McCarthy. All rights reserved. This code is public to view, not open source: see [LICENSE](LICENSE).
