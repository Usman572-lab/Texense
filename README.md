# Texense · System in Motion

A responsive digital engineering studio website based on the supplied Texense blueprint. The homepage includes an original procedural 3D System Core, a single scroll timeline, pointer rotation, motion controls and a rendered static fallback. Work, services, company, insights and contact pages are included.

## GitHub Pages

The included workflow builds and deploys on pushes to `main`. In the repository settings, open **Pages** and set **Source** to **GitHub Actions**. The workflow sets the repository base path automatically.

To configure the contact recipient, add the repository Actions variable `TEXENSE_CONTACT_EMAIL` with the verified company inbox. The contact form opens an email draft and does not send messages automatically.

## Run locally

Install Node.js 20.9 or newer, then run

```sh
npm ci
npm run dev
```

Open http://localhost:3000. To check types and produce a static site, run

```sh
npm run typecheck
npm run build
```

The static site is written to `out/`. Serve it with `python3 -m http.server 3000 --directory out` for a local production preview. The generated site does not need Node.js on the hosting server.

## Publish

For a root domain, upload the contents of `out/` to a static host. For GitHub Pages at a repository subpath, build with the repository name as the base path.

```sh
NEXT_PUBLIC_BASE_PATH=/YOUR-REPOSITORY npm run build
```

Publish the contents of `out/` to the Pages publishing branch or a Pages deployment workflow. Include a `.nojekyll` file at the published root. For a custom domain at the root, leave the base path empty.

## Content and contact

The services, company positioning, concept studies and engineering notes are draft material. Replace them with approved company information in `src/lib/content.ts` and the company page before launch. No client outcomes or metrics are asserted. The technology list is intentionally omitted until the company stack is confirmed.

Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_CONTACT_EMAIL` to the verified company inbox before building. The contact form opens an email draft in the visitor's email app. It does not submit to a server. Without a configured inbox, the visitor must add a recipient. The copy-brief action requires a secure context or localhost.

## Design and implementation

- Next.js, React and TypeScript provide static HTML for all content and routes.
- Three.js and React Three Fiber render the original model. GSAP ScrollTrigger supplies one normalized timeline.
- WebGL failure and reduced motion use the local rendered poster. Motion can be paused with the stage control. The scene stops rendering while outside the viewport.
- Fonts are bundled locally. No external model, image or font service is required.
- Design methodology adapted from [Damir Sokolovsky / Unslop](https://github.com/heydamir/unslop), licensed under CC BY 4.0. The visual model and project illustrations were created for this site.
- Dependency licenses are recorded in their respective packages. Review the lockfile and third-party licenses before distribution.

## Standalone preview

The separate `Texense-Preview.html` can be opened directly in Chrome, including on a Chromebook. It contains its fonts, images, interactive 3D scene and all pages in one file. It works offline and uses hash navigation. WebGL is optional because the preview includes a static fallback.

To regenerate it after changing the site, build with an empty base path, then run

```sh
npm run build
npm run verify
npm run preview
```

The preview is written to `artifacts/Texense-Preview.html`. Set `NEXT_PUBLIC_CONTACT_EMAIL` in the shell when generating a preview that should include a verified recipient.

## Package contents

- `src/`, `public/`, `tools/` and configuration files contain the editable source.
- `out/` contains the ready-to-host root-domain static build, including `.nojekyll`.
- `Texense-Preview.html` is for viewing the site directly. Use the contents of `out/` for a normal static deployment.

The standalone preview and static export are separate builds of the same content. Rebuild both after editing the source.
