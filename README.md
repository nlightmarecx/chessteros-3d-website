# Chessteros 3D Website

A scroll-driven 3D story website for **Chessteros**, a startup that gives smart
toys a soul. Chessteros makes toy molds so children can cast their own toys from
plaster powder and water, and place an NFC tag inside so the toy becomes smart.

The site opens zoomed in on the Chessteros logo. As you scroll, the camera pulls
back: the logo turns out to be printed on a cube, the cube floats in space inside
a slowly turning ring, and finally a moon comes into view. At the end, a link
leads on to the 3D island.

Built with React 18, [react-three-fiber](https://github.com/pmndrs/react-three-fiber),
[drei](https://github.com/pmndrs/drei), three.js, Tailwind CSS and Vite.

## Credits

This project is built on the work of others. Thank you to both authors.

- **[adrianhajdin/3D_portfolio](https://github.com/adrianhajdin/3D_portfolio)**
  by Adrian Hajdin ([JS Mastery](https://www.youtube.com/@javascriptmastery)
  tutorial). The whole React, react-three-fiber and Tailwind app is his code. It
  was imported unchanged at commit `057380c` (see the first commit in this repo)
  and still runs on the `/island`, `/about`, `/projects` and `/contact` routes.
  His 3D models (island, fox, bird, plane, sky) come from
  [Sketchfab](https://sketchfab.com), under their authors' terms.
- **[fireship-io/threejs-scroll-animation-demo](https://github.com/fireship-io/threejs-scroll-animation-demo)**
  by Jeff Delaney ([Fireship](https://www.youtube.com/@Fireship) tutorial). The
  scroll-driven idea (a textured cube, a torus, 200 stars, a space background
  and a moon) comes from this demo, rebuilt here in react-three-fiber.
  `public/moon.jpg`, `public/normal.jpg` and `public/space.jpg` are his files.

**License note:** neither upstream repository has a license. Their code and
assets remain the property of their authors. They are used here for learning and
for a personal portfolio, with credit. Before using this site commercially,
replace the borrowed assets or get the authors' permission.

## What is new in this repo

| Path                         | What it is                                                  |
| ---------------------------- | ----------------------------------------------------------- |
| `src/pages/Cosmos.jsx`       | The landing page (`/`): scroll track, captions, scroll hint |
| `src/scenes/CosmosIntro.jsx` | The 3D scene: logo cube, torus, stars, moon, camera path    |
| `public/logo.png`            | **Placeholder logo** (see below)                            |
| `eslint.config.js` etc.      | Tooling: ESLint 9, Prettier, EditorConfig, CI               |

### The logo is a placeholder

`public/logo.png` is a generated placeholder (a gold knight and "CHESSTEROS" on
a dark chessboard). To use the real logo, save a square PNG (1024 × 1024 works
well) over `public/logo.png`. It is printed on all six faces of the cube.

### How the scroll works

The page is five screens tall. Scroll progress (0 to 1) moves the camera along
these keyframes, eased and damped so it feels smooth in both directions:

| Progress   | What you see                                      |
| ---------- | ------------------------------------------------- |
| 0          | The logo face fills the screen, like a flat image |
| 0 to 0.3   | The camera pulls back; the cube's edges appear    |
| 0.3 to 0.7 | Space, stars and the large torus come into view   |
| 0.7 to 1   | The camera turns and the moon appears             |

The keyframes are at the top of `src/scenes/CosmosIntro.jsx`. If the visitor
has turned on "reduce motion" in their system settings, the idle spinning is
reduced.

## Setup (Windows, Git Bash)

You need [Git for Windows](https://git-scm.com/download/win) (it includes Git
Bash) and [Node.js](https://nodejs.org) 22 or newer (24 LTS recommended; see
`.nvmrc`).

```bash
git clone https://github.com/nlightmarecx/chessteros-3d-website.git
cd chessteros-3d-website
git config core.autocrlf false   # the repo uses LF line endings
npm install
npm run dev                      # open the URL it prints, usually http://localhost:5173
```

The contact form on `/contact` uses [EmailJS](https://www.emailjs.com). To make
it send mail, copy `.env.example` to `.env` and fill in your own keys. Never
commit `.env`.

### Scripts

| Command           | What it does                         |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the dev server                 |
| `npm run build`   | Build the production site to `dist/` |
| `npm run preview` | Serve the built site locally         |
| `npm run lint`    | Run ESLint                           |
| `npm run format`  | Format everything with Prettier      |

CI (GitHub Actions) runs `npm ci`, `npm run lint` and `npm run build` on every
pull request and every push to `main`.

## Roadmap

1. **Cosmic zoom-out** (this step): logo, cube, space and torus, then the moon.
2. **Little Prince planet**: replace the moon with a small planet, with the
   Little Prince and his rose standing on it.
3. **Alice falling**: the camera stops zooming out and moves down, following
   Alice as she falls.
4. **Arrive at the island**: the fall ends at the 3D island (today on `/island`).

### Replacing borrowed work

Because neither upstream repository has a license, the plan is to replace the
borrowed code and assets with our own before this becomes the public Chessteros
business site:

- [ ] Own 3D models in place of Adrian's Sketchfab models (island, fox, bird, plane, sky)
- [ ] Own island, about, projects and contact pages in place of Adrian's code
- [ ] Own space, moon and normal-map textures in place of Fireship's
- [ ] Own music in place of `src/assets/sakura.mp3`, and own images in place of `src/assets/images`
