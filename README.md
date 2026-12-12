# Asma Muslumova — Portfolio

This is my static portfolio for SITE 1101 Project 4. It is built with plain HTML, CSS, and JavaScript, with no framework or build step, and is ready to publish on GitHub Pages.

## Pages and features

- `index.html` — Home, with my profile photo, a short introduction, highlights, and links to my projects and story game.
- `about.html` — My background, education, training, Health Passport, awards, and activities. A nine-stop Quest Map links to sections on this page and to my class projects.
- `projects.html` — Three Team 55 class projects and my personal Health Passport project. The team contributions are credited in each project summary. Project photos open in a keyboard-accessible lightbox; Hour of Code photos stay at thumbnail size.
- `play.html` — A side-scrolling resume game with nine stops, a fast-travel map, keyboard and touch controls, saved progress, and a plain-text alternative.

The site also has shared responsive navigation and footer links, an XP counter, visible keyboard focus, and reduced-motion support.

## Project structure

```text
.
├── index.html
├── about.html
├── projects.html
├── play.html
├── README.md
├── .gitignore
├── assets/
│   ├── icons/favicon.svg
│   └── images/
│       ├── profile/
│       └── projects/
│           ├── project-1-logic-gates/
│           ├── project-2-hour-of-code/
│           └── project-3-robotics/
├── css/
│   ├── base.css
│   ├── layout.css
│   ├── components.css
│   └── play.css
├── js/
│   ├── main.js
│   ├── projects.js
│   └── play/
│       ├── character.js
│       ├── world.js
│       ├── map.js
│       └── game.js
└── docs/project-info/
```

`base.css` contains design tokens, the reset, and typography. `layout.css` handles the shared page layout, navigation, and footer. `components.css` contains reusable interface elements, and `play.css` styles the game. Shared behavior is in `main.js`, project photo interactions are in `projects.js`, and the game is split into small modules under `js/play/`.

## Run locally

1. Open this folder in Visual Studio Code.
2. Install the **Live Server** extension if it is not already installed.
3. Right-click `index.html` and choose **Open with Live Server**.

There are no packages to install or build commands to run.

## Publish with GitHub Pages

Push the repository to GitHub, then open the repository's **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select the branch containing the site and the `/(root)` folder, then save. GitHub Pages will show the published URL in the same settings area.

## Team 55 and project reports

Logic Gates, Hour of Code, and Robotics were team projects completed as Team 55 for SITE 1101. My teammates' contributions are credited on the Projects page. The local `docs/project-info/` folder is for reference; source reports there are ignored by Git and are not part of the published site.

## How I built it with AI

I used an AI coding assistant to help write and organize the HTML, CSS, and JavaScript, including the interactive game, and to check the pages while I worked. I supplied the personal and project information, reviewed the wording and code, and kept the project credits tied to the work each person did.
