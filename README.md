# Asma Muslumova — Portfolio

A static portfolio for SITE 1101 Project 4. It uses plain HTML, CSS, and JavaScript and is designed to deploy directly to GitHub Pages; there is no framework, build step, or package installation.

## Pages

- `index.html` — Home
- `about.html` — About
- `projects.html` — Projects
- `play.html` — Play my story

The shared design system is split across `css/base.css`, `css/layout.css`, and `css/components.css`. The side-scrolling resume game uses `css/play.css` and the small modules in `js/play/`; it draws its character and world directly on a canvas. The project photo lightbox is in `js/projects.js`. Shared navigation and XP display behavior lives in `js/main.js`.

## Preview locally

Open `index.html` in a browser, then use the navigation to move between pages. No local server is required.

## Add your content

- Put your profile image in `assets/images/profile/`.
- Put project images in their matching folders under `assets/images/projects/`.
- Put project notes in `docs/project-info/`.
- The GitHub icon links to Asma's GitHub profile.

The Hour of Code photos are displayed as small gallery thumbnails. The source project-report `.docx` files are kept out of Git with `.gitignore`; do not publish them because they contain student names.

The LinkedIn contact link is already set. Personal contact information such as a phone number, date of birth, and plain-text email is intentionally not included.

## GitHub Pages

In the repository's GitHub settings, choose **Pages**, select the branch containing these files and the repository root as the publishing source, and save. The site can then be reached at the URL GitHub Pages provides.
