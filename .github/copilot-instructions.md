# Copilot instructions

This repository is Kayle McCarthy's personal portfolio website: one static page.

## Layout

- `index.html`: the whole site. The CSS is in the `<style>` block and a short script at the end draws the town in the hero illustration.
- `fifteen-minute-fix.jpg`, `late-bloom.jpg`: project screenshots, 1200 x 750.

There is no framework, package manager, build step or test suite. Do not add one unless asked.

## Running and checking

- Preview with `python3 -m http.server 8000`, then open http://localhost:8000.
- After a change, check the page at desktop width and at about 375px wide, in light and dark mode, and check that the navigation links still work.

## Code conventions

- Use the CSS variables defined in `:root` for colours. Colours use `light-dark(light, dark)`, so give both values.
- Reuse the existing classes: `.w` (page width), `.btn` and `.btn.alt` (buttons), `.app` (project), `.sk` (skills), `.cred` (training).
- Layout breakpoints are 760px and 520px.
- Keep semantic HTML, `alt` text on images, visible keyboard focus and the reduced-motion rule.
- Keep image and page links relative, so the site works from any folder.

## Content rules

- Do not invent or change jobs, dates, results, qualifications or links. Ask for the facts instead.
- The Cisco entries are completed courses, not the CCNA certification. The AWS entries are training badges, not AWS certifications.
- Do not add a phone number, home address, ID number or date of birth.
- Write in plain British/South African English, in the first person.
