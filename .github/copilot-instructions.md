# Copilot instructions

This repository is Kayle McCarthy's personal portfolio website: one static page, plus a demo page.

## Layout

- `index.html`: the whole site in one self-contained file. The CSS is in the `<style>` block and a short script at the end draws the town in the hero illustration.
- The two project screenshots (JPEG, 1200 x 750) and the font (WOFF2) are embedded as long base64 `data:` strings. Never edit, shorten or reformat those strings. To replace an image, encode the new file with a script.
- `late-bloom.html`: a built demo of the Late Bloom lessons. It is generated, so do not edit it by hand.
- `payments.html` and `payments.js`: the payment queue app, a separate page that talks only to api.github.com. Keep its issue text in step with the form in the payment-queue repository, and never put a key in it.
- `kayle-mccarthy-cv.pdf`: the CV that the site links to. Keep its facts in step with the page.
- `.github/workflows/publish.yml`: checks links, then publishes to GitHub Pages on every commit to `main`.
- `.github/check_site.py`: stops the publish if a section link or linked file is missing.
- `.github/check_links.py`: reports broken links on every page, including links to other sites. `.github/workflows/links.yml` runs it on pull requests and every Monday.

There is no framework, package manager, build step or test suite. Do not add one unless asked.

## Running and checking

- Preview with `python3 -m http.server 8000`, then open http://localhost:8000.
- Check links with `python3 .github/check_site.py .`
- After a change, check the page at desktop width and at about 375px wide, in light and dark mode, and check that the navigation links still work.

## Code conventions

- Use the CSS variables defined in `:root` for colours. Colours use `light-dark(light, dark)`, so give both values.
- Reuse the existing classes: `.w` (page width), `.btn` and `.btn.alt` (buttons), `.app` (project), `.sk` (skills), `.cred` (training).
- Layout breakpoints are 760px and 520px.
- Keep semantic HTML, `alt` text on images, visible keyboard focus and the reduced-motion rule.
- Keep the site in one file: embed new images as `data:` URIs and do not load external fonts, styles or scripts.

## Content rules

- Do not invent or change jobs, dates, results, qualifications or links. Ask for the facts instead.
- The Cisco entries are completed courses, not the CCNA certification. The AWS entries are training badges, not AWS certifications.
- Do not add a phone number, home address, ID number or date of birth.
- Write in plain British/South African English, in the first person.
