# Dhairya Dev Singh · Personal Portfolio

A responsive portfolio for robotics, computer vision, mechanical design and software development. The visual design takes its 24 px grid, copper traces and cyan signals from a printed circuit board.

## Step 1 · Profile and CAD

- Fixed navigation with live page progress and a downloadable public résumé.
- A procedural DDS processor with 512 instanced pin segments, etched surfaces, pointer tilt, moving signals, solid and wireframe modes, and a motion toggle.
- A CAD overview with an animated exploded bearing diagram.
- On small screens, the menu opens a two-column list of section links.

## Step 2 · Hardware & Robotics

The Hardware link jumps to four projects. The R&D link goes directly to the lab. A copper trace follows the scroll position and powers each via as it reaches the matching card. The path is remeasured after layout changes and moves to the left on small screens.

| Project | Interaction |
| --- | --- |
| UAMC Autonomous Car | Move over the lane grid to tilt the wireframe car and its scanning sensor. |
| Project VAYU | Move over the VTOL model to vary the viewing angle and airflow. The streamlines are illustrative, not measured CFD data. |
| Zenith | Select GNSS, CubePilot, NVIDIA Jetson or YOLO to inspect its role in the proposed rescue system. |
| R&D Lab | A dashed footprint lists the bionic arm, vision-guided hexapod arm and startup initiative. |

The two WebGL views use procedural line and point buffers. They load near the viewport, pause when hidden and share their geometry with a Canvas 2D fallback. Each moving panel can be paused independently. Reduced motion starts the panels paused with the trace already drawn.

### Featured projects

- [LLM Pipeline Explorer](https://llm-pipeline-explorer-red-phi.vercel.app/) — [GitHub source](https://github.com/Dhairya-Dev-Singh/llm-pipeline-explorer)
- [LLM Playground](https://llm-playground-omega-ruddy.vercel.app/) — [GitHub source](https://github.com/Dhairya-Dev-Singh/LLM-Playground)

## Step 3 · Software, recognition, skills and contact

The copper trace changes to a cyan data bus at the software section. The Patels phone preview switches between inventory and orders. The browser preview switches between solar, detailing and certificate designs. These are CSS mockups with illustrative data. Each tab can display a screenshot from the assets folder while keeping the switcher controls.

Awards and community work share a two-column layout that stacks on phones. The five-row technical skills matrix groups technologies and leadership skills by domain. Neither section pins the page.

### Contact form

The contact form in `index.html` uses a public Web3Forms access key and posts to the Web3Forms submission endpoint. To change the recipient, replace the hidden `access_key` value with the new form’s public key. Do not put private credentials in this static site.

The form validates required fields, checks a honeypot and blocks duplicate sends. Failed submissions retain the text. Email and telephone links remain available without JavaScript. The response handling was tested with simulated submissions. Inbox delivery has not been verified.

## Step 4 · Scrolling and responsive layout

The GSAP ticker drives Lenis in milliseconds. ScrollTrigger updates the hero, CAD card, copper trace and software bus. Resize bursts and font changes are batched before a full refresh. Native touch scrolling stays enabled. Reduced motion skips automated scrolling and pinning.

Below 768 px the project cards stack along a 36 px gutter. The trace and data bus share a centerline 12 px from the left edge of their sections. From 768 px the hardware cards alternate. The hero only pins when the viewport is also at least 720 px tall. Hover and keyboard focus add a copper glow without moving cards.

### Optional assets

Place files directly in `assets/` and reload the HTTP preview. Filenames are case-sensitive. Missing files leave the procedural drawings and CSS previews in place. A static server may log a 404 for each optional file until it is supplied.

| Filename | Content |
| --- | --- |
| `uamc.glb` | Car assembly |
| `vayu.glb` | VTOL drone assembly |
| `patels-inventory.webp` | Patels inventory view |
| `patels-orders.webp` | Patels orders view |
| `morbido.webp` | Morbido Infratech website |
| `car-detailing.webp` | Car-detailing website |
| `certificate.webp` | Example certificate without personal data |

Use self-contained, uncompressed glTF 2.0 binary exports, Y up and nose toward +X. The renderer centers and scales each assembly. Scan and airflow effects stay procedural. GLB files require WebGL, HTTP serving and the Three.js loader. For the phone slots, crop to the app content below the tabs, approximately square. For browser slots use wide screenshots, ideally 2:1, without browser chrome. Images are scaled to fit.

## Preview

Run from the repository root with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://127.0.0.1:8000/). No build process or model download is required. Internet access is needed for the web fonts and animation libraries.

## Source

| File | Purpose |
| --- | --- |
| [index.html](index.html) | Page content, navigation, social links and SVG symbols |
| [styles/style.css](styles/style.css) | Theme, typography, layout and responsive styles |
| [styles/hardware.css](styles/hardware.css) | Project cards, trace, signal diagram and mobile layout |
| [scripts/hardware.js](scripts/hardware.js) | Trace geometry, Anime.js reveals, ScrollTrigger progress and interactive signal paths |
| [scripts/project-scenes.js](scripts/project-scenes.js) | Lane scan, drone model, streamlines and viewport rendering |
| [scripts/assembly.js](scripts/assembly.js) | Three.js meshes, canvas textures, circuit board, particles and fallback |
| [styles/sections.css](styles/sections.css) | Responsive software mockups, awards, skills matrix and contact layout |
| [scripts/interfaces.js](scripts/interfaces.js) | Scroll-driven data bus, preview switchers and Web3Forms submission |
| [scripts/main.js](scripts/main.js) | UI, motion, CAD drawing, scrolling and CDN imports |
| [assets/Dhairya-Dev-Singh-Resume.pdf](assets/Dhairya-Dev-Singh-Resume.pdf) | Public one-page résumé with email and phone contact, omitting the street address |

Three.js renders the processor. Anime.js 5 and its Three.js adapter handle the entrance, text scramble, hover effects and drawing. GSAP ScrollTrigger coordinates the camera and desktop pin with Lenis. Reduced motion disables automatic movement and smooth scrolling. A canvas renderer uses the same geometry dimensions and texture artwork if WebGL is unavailable.

## Step 6 · LLM Playground

[Open the playground](https://llm-playground-omega-ruddy.vercel.app/) from the Software section. The entire lab lives in [llm-playground/index.html](llm-playground/index.html). It runs as a static page without a build step or external scripts. Prompt classification runs locally. Entering a key requests models from Groq. Submit sends the conversation directly to Groq. The optional tab storage setting uses sessionStorage. Clear the key after class.

Try removing one answered pair from the starter prompt. The badge should change from few-shot to one-shot. Compare the request with View code, then test Stop during a longer reply. A dash indicates an unavailable measurement.

## Review checklist

Check the menu at phone and desktop widths, keyboard focus, Escape in the menu, both mockup switchers, the contact form, scroll progress at both ends, the résumé link and the model controls. Test with reduced motion and with the CDN blocked. Use a WebGL 2 browser to evaluate lighting and frame rate.

The hero, contact section and downloadable résumé link to [Dhairya Dev Singh on LinkedIn](https://www.linkedin.com/in/dhairya-dev-singh-0a46973a4/).
