# diwakar-gupta.github.io

Personal portfolio of **Diwakar Gupta**, a software engineer who designs and builds backends.
Live at **https://diwakar-gupta.github.io/**

## What's on the page

The site has two views with the same content and a button to switch between them.

| Path | View |
|---|---|
| `/` | Classic: live pipeline simulation, case studies, system design, open source, experience |
| `/particles/` | New: a WebGL particle field that changes shape for each project as you scroll |

The system design section is shared: an architecture explorer and a failure demo, both based on a made-up online shop.
All demos are simplified illustrations with made-up data. They contain no code or customer data from work.

## Stack

Handwritten HTML, CSS, vanilla JS and raw WebGL. No build step and no dependencies (only Google Fonts).

```
index.html, style.css, main.js      classic view
particles/                          new view
system-design.js, system-design.css shared by both views
images/                             screenshots and social preview
```

When you change a fact, change it in both `index.html` files. The system design text lives only in `system-design.js`.

## Run locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Deploying changes

GitHub Pages lets browsers cache files for ~10 minutes. After editing a CSS or JS file, bump its
`?v=` value in both `index.html` files so visitors never get new HTML with an old stylesheet.
