# Dhairya Dev Singh · Personal Portfolio

A six-page engineering portfolio combining a cinematic, scroll-driven 3D landscape with an interactive project directory. Built with static HTML, CSS and JavaScript; no build step required.

## Pages

| Page | Content |
| --- | --- |
| [Home](index.html) | Four chapters through a procedural landscape: mechanical research, robotics, flight and AI. Scroll, use chapter buttons or skip directly to the directory. |
| [Hardware](hardware.html) | UAMC Autonomous Car, Project VAYU and Zenith. Interactive visualizations, scroll-powered copper routing and an inspectable system diagram. |
| [Software](software.html) | LLM tools, Patels B2B Android application, client websites and certificate automation. |
| [Research](research.html) | CAD and CFD experience, human bionic arm, vision-guided hexapod arm and startup initiative. |
| [About](about.html) | Education, awards, leadership and technical skills. |
| [Contact](contact.html) | Professional contact links and Web3Forms inquiry form. |

### Live AI projects

- [LLM Pipeline Explorer](https://llm-pipeline-explorer-red-phi.vercel.app/) · [GitHub](https://github.com/Dhairya-Dev-Singh/llm-pipeline-explorer)
- [LLM Playground](https://llm-playground-omega-ruddy.vercel.app/) · [GitHub](https://github.com/Dhairya-Dev-Singh/LLM-Playground)

## Design and motion

The original homepage landscape, mechanical arm, rover, VTOL aircraft and AI workstation are all generated from Three.js primitives. They illustrate the engineering domains; they are not precise CAD reproductions or measured CFD results. The camera follows scroll depth, with subtle pointer parallax, a pause control, native sticky positioning and a CSS fallback. Motion-sensitive preferences disable continuous animation.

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

- `styles/style.css` — base typography, navigation and responsive styles
- `styles/journey.css` — cinematic theme, sticky homepage, directory and page layout
- `styles/hardware.css`, `styles/sections.css` — project and section styles
- `scripts/journey.js` — procedural 3D landscape, scroll chapters and motion controls
- `scripts/main.js` — shared navigation, CAD diagram, scroll progress, Lenis and ScrollTrigger
- `scripts/hardware.js`, `scripts/project-scenes.js` — hardware trace and interactive visualizations
- `scripts/interfaces.js` — software mockups, data bus and inquiry form

The contact form uses the public Web3Forms access key in `contact.html`. Do not add private API credentials to this repository.

## Review

Check mobile, desktop, keyboard navigation, reduced motion, the project controls, contact form and résumé. Confirm real form delivery separately.

## Project links and interactive CAD

The [VTOL project](https://coral-beaver-986507.hostingersite.com/), [Morbido Infratech](http://morbidoinfratech.com/) and [Patels repository](https://github.com/Dhairya-Dev-Singh/Patels) are linked directly from their project cards.

The Research page renders a simplified ACCBI-2 wireframe using scripts/arm.js and assets/arm.bin. Drag or use arrow keys to rotate, select Hand detail for a closer view, and use + or − to zoom. The binary contains quantized XYZ polylines for 13,072 edges. Circles and ellipses are sampled, and spline curves are approximated. This visualization is unsuitable for measurement or fabrication. The original STEP file is excluded. Serve over HTTP so the browser can fetch the model.
