# DIYB Website

**Live site:** https://doorinsideyourbrain.com

A scroll-driven 3D story website for **DIYB** (Door Inside Your Brain Studio). (Chessteros will be a separate
web app later; this repo does not cover it.)

The site opens zoomed in on a logo. As you scroll, the camera pulls
back: the logo turns out to be printed on a cube, the cube floats in space inside
a slowly turning ring, and finally a small grassy planet with a single rose comes into view. At the end, a link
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
  and a moon) comes from this demo, rebuilt here in react-three-fiber. No
  files from the demo are used any more: the moon became our own grassy
  planet, built in code.
- **Icons:** the social icons come from [react-icons](https://react-icons.github.io/react-icons/)
  (MIT). They are [Font Awesome Free](https://fontawesome.com/license/free)
  icons, licensed CC BY 4.0.
- **Own assets:** `public/cube-face.jpg` (the DIYB "Door Inside Your Brain"
  artwork) and `public/space-background.jpg` (generated with Google Gemini) are
  DIYB's own.

**License note:** neither upstream repository has a license. Their code and
assets remain the property of their authors. They are used here for learning and
for a personal portfolio, with credit. Before using this site commercially,
replace the borrowed assets or get the authors' permission.

## What is new in this repo

| Path                         | What it is                                                        |
| ---------------------------- | ----------------------------------------------------------------- |
| `src/pages/Cosmos.jsx`       | The landing page (`/`): overlay, scroll track, "who are you" gate |
| `src/scenes/CosmosIntro.jsx` | The 3D scene: logo box, torus, stars, camera path                 |
| `src/scenes/GrassPlanet.jsx` | The grassy planet: grass with wind, and the rose                  |
| `src/scenes/cosmosConfig.js` | **All the tunable settings** for the scene (see below)            |
| `src/constants/social.js`    | Social media links on the landing page                            |
| `src/constants/index.js`     | Content of the About and Projects pages                           |
| `eslint.config.js` etc.      | Tooling: ESLint 9, Prettier, EditorConfig, CI                     |

### Tuning the scene

Open `src/scenes/cosmosConfig.js`. Every setting has a comment. The most useful:

| Setting               | What it changes                                           |
| --------------------- | --------------------------------------------------------- |
| `TORUS_SPIN_SPEED`    | How fast the donut tumbles, per axis (radians per second) |
| `DONUT_DOUGH_COLOR`   | Dough colour; `ICING_COLOR` for the icing                 |
| `SPRINKLE_COLORS`     | Sprinkle colours; `SPRINKLE_COUNT` for how many           |
| `CUBE_SPIN_SPEED`     | How fast the logo box spins once you scroll               |
| `PLANET_POSITION`     | Where the planet is: `[x, y, z]`, negative x = left       |
| `PLANET_RADIUS`       | Planet size                                               |
| `PLANET_SPIN_SPEED`   | Planet rotation (around the rose)                         |
| `GRASS_COUNT`         | Number of grass blades (`GRASS_COUNT_LOW` on phones)      |
| `GRASS_COLOR_ROOT`    | Grass colour at the bottom; `GRASS_COLOR_TIP` at the tip  |
| `ROSE_COLOR`          | Colour of the rose                                        |
| `ROSE_SCALE`          | Size of the rose                                          |
| `BACKGROUND_DARKNESS` | 0 = bright space, 1 = black                               |
| `SCROLL_PAGES`        | Page length in screens: more = slower trip                |
| `CAMERA_KEYFRAMES`    | Where the camera is at each point of the scroll           |

Save the file while `npm run dev` is running and the browser updates by itself.

### How the scroll works

Scroll progress (0 to 1) moves the camera along `CAMERA_KEYFRAMES`, eased and
damped so it feels smooth in both directions:

| Progress    | What you see                                                    |
| ----------- | --------------------------------------------------------------- |
| 0           | The logo picture fills the screen, like a flat image            |
| 0 to 0.1    | The camera pulls back; the box's edges appear                   |
| 0.1 to 0.3  | Space, stars and the torus come into view                       |
| 0.3 to 0.48 | The camera travels out into space                               |
| 0.48 to 1   | It turns toward the planet: planet big on the left, torus small |
| 1           | "Type Who Are You and Proceed" gate to the island               |

The name a visitor types is kept for that browser tab only (sessionStorage) and
shown on the island's first box. If the visitor has turned on "reduce motion"
in their system settings, the idle spinning is reduced.

## Setup (Windows, Git Bash)

You need [Git for Windows](https://git-scm.com/download/win) (it includes Git
Bash) and [Node.js](https://nodejs.org) 22 or newer (24 LTS recommended; see
`.nvmrc`).

```bash
git clone https://github.com/nlightmarecx/diym-website.git
cd diym-website
git config core.autocrlf false   # the repo uses LF line endings
npm install
npm run dev                      # open the URL it prints, usually http://localhost:5173
```

The contact form on `/contact` sends through [Web3Forms](https://web3forms.com).
Create a free access key there with the inbox that should receive the
messages. Locally, put it in `.env` as `VITE_WEB3FORMS_KEY` (see
`.env.example`). For the live site, add it on GitHub as the repository
**variable** `WEB3FORMS_KEY` (Settings → Secrets and variables → Actions →
Variables) and re-run the deploy. Until a key is set, the page shows a
"being set up" note with a LinkedIn link.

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

1. **Cosmic zoom-out** (this step): logo, cube, space and torus, then the grassy planet.
2. **Grassy planet** (done): a small grassy planet with a single rose, in place
   of the moon. No prince on it for now.
3. **Alice falling**: the camera stops zooming out and moves down, following
   Alice as she falls.
4. **Arrive at the island**: the fall ends at the 3D island (today on `/island`).

### Replacing borrowed work

Because neither upstream repository has a license, the plan is to replace the
borrowed code and assets with our own before this becomes the public DIYB
site:

- [ ] Own 3D models in place of Adrian's Sketchfab models (island, fox, bird, plane, sky)
- [ ] Own island, about, projects and contact pages in place of Adrian's code
- [x] Own space background and planet in place of Fireship's textures
- [ ] Own music in place of `src/assets/sakura.mp3`, and own images in place of `src/assets/images`
