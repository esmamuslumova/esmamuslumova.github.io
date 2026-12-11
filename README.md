# Asma Muslumova — Portfolio

A static portfolio for SITE 1101 Project 4. It uses plain HTML, CSS, and JavaScript and is designed to deploy directly to GitHub Pages; there is no framework, build step, or package installation.

## Pages

- `index.html` — Home
- `about.html` — About
- `projects.html` — Projects

The shared design system is split across `css/base.css`, `css/layout.css`, `css/components.css`, and `css/game.css`. Shared navigation, the GitHub link constant, and XP display behavior live in `js/main.js`. The About page's side-scrolling story game is handled by `js/game.js`; chapter progress and XP are saved in local storage, and the same chapters remain available as a plain list.

## Preview locally

Open `index.html` in a browser, then use the navigation to move between pages. No local server is required.

## Add your content

- Put your profile image in `assets/images/profile/`.
- Put project images in their matching folders under `assets/images/projects/`.
- Put project notes in `docs/project-info/`.
- Replace the example GitHub URL in each page's header and footer with the repository URL.
- Replace any `[TODO: ...]` text after confirming the corresponding project details.

The Hour of Code photos are displayed as small gallery thumbnails. The source project-report `.docx` files are kept out of Git with `.gitignore`; do not publish them because they contain student names.

The LinkedIn contact link is already set. Personal contact information such as a phone number, date of birth, and plain-text email is intentionally not included.

## GitHub Pages

In the repository's GitHub settings, choose **Pages**, select the branch containing these files and the repository root as the publishing source, and save. The site can then be reached at the URL GitHub Pages provides.
