# Melina Saaid University Portfolio
<!-- This heading names the project. -->

A five-page university portfolio made with HTML, CSS, and JavaScript.
<!-- This sentence explains the project in one line. -->

## Pages
<!-- This section lists every public page file. -->

- `index.html` — home and introduction
- `projects.html` — project filters and project previews
- `skills.html` — skills and tools
- `learning.html` — university learning timeline
- `contact.html` — email-copy and mail-app actions

## Shared files
<!-- This section explains files reused across pages. -->

- `navbar.html` contains the shared navigation fragment.
- `footer.html` contains the shared footer fragment.
- `style.css` contains the warm alabaster/plum palette, responsive layouts,
  horizontal ticker, alternating side reveals, reduced-motion support, and
  continuous ambient animations.
- `script.js` loads the shared fragments, marks the active navigation link,
  handles project filter transitions, throttled scroll progress, reveals, and
  email copying.
- `social-preview.png` is a 1200×630 crop from a browser screenshot of the
  homepage hero.
- `favicon.png` is a cropped screenshot of the homepage's MS planet.

The shared fragments are loaded with `fetch`, so use a local web server rather
than opening the files directly:
<!-- fetch requires a web server for reliable local fragment loading. -->

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.
<!-- This URL opens the local server. -->

## GitHub Pages
<!-- This section explains the recommended static hosting workflow. -->

This project is intentionally static. Edit the HTML files directly, commit the
changes, and GitHub Pages publishes them.
<!-- GitHub Pages serves static files without a custom server. -->
