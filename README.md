# diwakar-gupta.github.io

Personal portfolio of **Diwakar Gupta**, a backend and integrations engineer.
Live at **https://diwakar-gupta.github.io/**

## What's on the page

One field of up to 18,000 particles runs behind the whole page. As you scroll, it reshapes itself for each project:

| Section | Shape |
|---|---|
| Intro | A cube and a sphere passing data to each other |
| Integration studio | Fields being mapped, plus a mapper you can try |
| How I design backends | One hub and its connected services, plus a failure demo |
| Sync pipeline | A funnel |
| Pepper | A chilli |
| Smaller projects | A chess pawn |
| Experience | A landscape |
| Contact | Two linked rings |

Press <kbd>/</kbd> or <kbd>Ctrl/⌘ K</kbd> for the jump menu. The demos are simplified illustrations with made-up data. They contain no code or customer data from work.

## Stack

Handwritten HTML, CSS, vanilla JS and raw WebGL. No build step and no dependencies (only Google Fonts).
Without WebGL the page still reads normally, and `prefers-reduced-motion` stops the idle movement.

```
index.html   page content
style.css    all styles
main.js      field mapper, request demo, jump menu, particle field
images/      og.png social preview
favicon.svg
```

To add a scene, add a shape and its colours in `main.js`, then put `data-shape="name"` on a section.

## Run locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Deploying changes

GitHub Pages lets browsers cache files for ~10 minutes. After editing `style.css` or `main.js`, bump the
`?v=` value on both tags in `index.html` so visitors never get new HTML with an old stylesheet.
