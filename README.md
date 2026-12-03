# diwakar-gupta.github.io

Personal portfolio of **Diwakar Gupta**, a backend & distributed-systems engineer.
Live at **https://diwakar-gupta.github.io/**

## What's on the page

- **Hero with a live pipeline simulation:** an animated event-driven sync (Azure Functions → Service Bus → SuccessFactors / Darwinbox) with retries and a dead-letter queue, modelled on the systems I build at TurboHire.
- **Impact strip:** 30× faster onboarding, 62% faster sync, 90% less manual effort, 685 problems served free.
- **Case studies:** problem → what I built → outcome, each with a before/after visual.
- **Open source:** Pepper (a DSA platform with a local judge, $0 hosting) and Kaelix (a Rust terminal editor on crates.io), plus smaller projects.
- **Command palette:** press <kbd>Ctrl/⌘ K</kbd> or <kbd>/</kbd> to jump anywhere.

## Stack

Handwritten HTML, CSS and vanilla JS with no build step and no dependencies (only Google Fonts).
Responsive down to 320px, keyboard-accessible, and respects `prefers-reduced-motion`.

```
index.html   page content
style.css    all styles
main.js      simulation, command palette, scroll effects
images/      project screenshots (webp) + og.png social preview
favicon.svg
```

## Run locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Deploying changes

GitHub Pages lets browsers cache files for ~10 minutes. After editing `style.css` or `main.js`, bump the
`?v=` value on both tags in `index.html` so visitors never get new HTML with an old stylesheet.
