# 11. Three.js and Lenis on the home page

Status: accepted, 2026-12-27

## Context

The owner rejected a flat redesign and asked for Three.js and Lenis. The home tells one story: messages,
appointments and invoices in disorder go through the agent and come out in order. The site is prerendered, its
audience reads it on a phone, and its CSP allows no outside requests.

## Decision

`three` 0.180.0 and `lenis` 1.3.11, exact versions, from npm and bundled by us. `@types/three` is a development
dependency. Both libraries are in one lazy chunk, `features/home/scene/`, that only the home imports.

- Loading: the page is complete HTML. After the first render, in idle periods, the home downloads the chunk and
  builds the scene. Nothing waits for it.
- Cost: about 143 kB gzip (559 kB minified). The initial bundle
  grew from 383 to 392 kB with the first version of the redesign, although the scene is lazy: the header over
  the story, its state and the new texts of every page load with every page. One header for the whole site,
  without the router's active-link directive and the unused styles, brought it to 385 kB. The setup adds long tasks after
  the text is on screen.
- Screen changes: on a screen that turns short the scene stops and the page is static; it starts again, with
  the same context, when the screen fits. Turning on reduced motion stops Lenis and the drift. A lost context
  or a failed build releases the renderer and leaves the static page. Leaving the page releases the context.
- Start: after the load event, in small idle tasks. Phones get smaller textures, simpler shapes and no
  shadows.
- Fallback: a picture of the opening scene from our own render stands in for the canvas. Without WebGL, with a lost context, with a failed download, without scripts or on a screen under
  36rem tall, the story is a static page with the same texts, prices and links.
- Motion: with reduced motion there is no Lenis and each section has a still picture. A button pauses the
  motion for the visit. Lenis smooths the wheel only; touch, keyboard and anchors are the browser's.

## Alternatives

- CSS and SVG animation: no download, but it cannot do the depth and the sphere that the owner asked for.
- A video made in Blender: heavier than the code, not translatable and tied to one screen shape.
- A CDN: needs a CSP exception and tells a third party who visits.
