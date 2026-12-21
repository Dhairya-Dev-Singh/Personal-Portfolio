# Dhairya Dev Singh · Personal Portfolio

A six-page engineering portfolio combining a moonlit observatory and selectable 3D workshop with an interactive project directory. Built with static HTML, CSS and JavaScript; no build step required.

## Pages

| Page | Content |
| --- | --- |
| [Home](index.html) | Select a model to open its project, or use the text links below the workbench. |
| [Hardware](hardware.html) | UAMC Autonomous Car, Project VAYU and Zenith. Interactive visualizations, scroll-powered copper routing and an inspectable system diagram. |
| [Software](software.html) | LLM tools, Patels B2B Android application, client websites and certificate automation. |
| [Research](research.html) | CAD and CFD experience, human bionic arm, vision-guided hexapod arm and startup initiative. |
| [About](about.html) | Education, awards, leadership and technical skills. |
| [Contact](contact.html) | Professional contact links and Web3Forms inquiry form. |

### Live AI projects

- [LLM Pipeline Explorer](https://llm-pipeline-explorer-red-phi.vercel.app/) · [GitHub](https://github.com/Dhairya-Dev-Singh/llm-pipeline-explorer)
- [LLM Playground](https://llm-playground-omega-ruddy.vercel.app/) · [GitHub](https://github.com/Dhairya-Dev-Singh/LLM-Playground)

## Design and motion

The original observatory illustration is in `assets/observatory.webp`. The 3D workbench uses procedural Three.js models, pointer picking and keyboard-accessible links. The owl opens Contact. Select a gold star or its revealed label to follow a link. Two banks of mist cover the screen before internal navigation and part as the destination appears. A scroll-driven zoom reveals project shortcuts in the observatory. Reduced motion disables the fog transition and scroll sequence. Page transitions depend on browser support.

- Search with Ctrl/Command + K or the magnifying glass. Type a project, skill or achievement, then use the arrow keys and Enter.
- The grid button switches between candlelight and blueprint palettes. The equalizer opens independent music and wand controls. The visible YouTube player attempts to play “Hedwig’s Theme” after the mist clears and fades up over five seconds. If autoplay is blocked, open the equalizer and press Play. Closing the player pauses playback. Internal page loads restore the last position when possible. Volume, mute and loop settings are saved locally. No soundtrack recording is distributed with this project.
- The desktop cursor is an SVG wand. Click sounds use Web Audio synthesis. Reduced motion disables the particle effects. For a hidden interaction, try typing a spell in portfolio search and pressing Enter.
- On Hardware, switch the VAYU airflow display between hover, transition and forward flight. The visualization is qualitative and links to the [original simulator](https://coral-beaver-986507.hostingersite.com/Simulator/Simulator.html).
- On Research, scroll or drag the slider to separate the illustrated bearing components. The ACCBI-2 wireframe remains a separate model.
- On About, explore milestones by event year. Records without a confirmed date have a separate group.

Lenis uses the GSAP ticker as its single clock, and ScrollTrigger manages the hardware and software signals. The layout recalculates after viewport and font changes. Mobile cards stack with the hardware trace on the left. Navbar links work independently of animation and JavaScript.

## Preview / deploy

Run from this directory:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000. Deploy as a static site on Vercel (framework: Other; no build command). Include all six HTML files, styles, scripts and assets. Internet access is needed for CDN libraries and fonts. The standalone LLM apps are linked externally.

## Optional project assets

Place these files in `assets/` to replace the existing project visual placeholders:

| Filename | Content |
| --- | --- |
| `uamc.glb` | Car assembly |
| `vayu.glb` | VTOL drone assembly |
| `patels-inventory.webp` | Inventory screenshot |
| `patels-orders.webp` | Orders screenshot |
| `morbido.webp` | Solar website screenshot |
| `car-detailing.webp` | Detailing website screenshot |
| `certificate.webp` | Sample certificate with no personal data |

The optional GLB files should be uncompressed, self-contained glTF 2.0 binary exports, Y up, nose toward +X. The hero remains completely procedural. Existing visualizations and CSS previews remain available if optional assets are absent. The public résumé is located in `assets/Dhairya-Dev-Singh-Resume.pdf`.

## Source structure

- `scripts/veil.js`, `styles/veil.css`, `assets/clouds.svg` — cloud transitions and room exploration
- `scripts/magic.js`, `styles/magic.css`, `assets/wand.svg` — YouTube playback, sound controls, wand and spells

- `scripts/atelier.js` and `styles/atelier.css` — visual themes, transitions, search, timeline and CAD controls

- `styles/style.css` — base typography, navigation and responsive styles
- `styles/journey.css` — directory, responsive sections and arm viewer
- `styles/hardware.css`, `styles/sections.css` — project and section styles
- `scripts/journey.js` — 3D workbench, picking and motion controls
- `scripts/main.js` — shared navigation, CAD diagram, scroll progress, Lenis and ScrollTrigger
- `scripts/hardware.js`, `scripts/project-scenes.js` — hardware trace and interactive visualizations
- `scripts/interfaces.js` — software mockups, data bus and inquiry form

The contact form uses the public Web3Forms access key in `contact.html`. Do not add private API credentials to this repository.

## Review

Check mobile, desktop, keyboard navigation, reduced motion, the project controls, contact form and résumé. Confirm real form delivery separately.

## Project links and interactive CAD

The [VTOL project](https://coral-beaver-986507.hostingersite.com/), [Morbido Infratech](http://morbidoinfratech.com/) and [Patels repository](https://github.com/Dhairya-Dev-Singh/Patels) are linked directly from their project cards.

The Research page renders a simplified ACCBI-2 wireframe using scripts/arm.js and assets/arm.bin. Drag or use arrow keys to rotate, select Hand detail for a closer view, and use + or − to zoom. The binary contains quantized XYZ polylines for 13,072 edges. Circles and ellipses are sampled, and spline curves are approximated. This visualization is unsuitable for measurement or fabrication. The original STEP file is excluded. Serve over HTTP so the browser can fetch the model.
