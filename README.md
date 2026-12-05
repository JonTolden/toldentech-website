# Tolden Technologies

An immersive hardware project archive for Jon Tolden. DAQ Lite opens first; STM32WLE / LoRa is the second project. The entire experience stays within one continuous 3D environment, with project details and schematics available in overlays.

## Add a project with an AI agent

Open this repository in your AI coding agent and provide the new project's hardware files, images and a description of its actual development status. Ask it to add an entry to `src/projects.js`, create appropriate assets under `assets/<project>/`, then build and verify the site.

Each project entry supplies its model, poster, metadata, schematic, verified specifications and four narrative chapters. A final collection chapter is shared. The first entry is the landing project. The project index, detail panels and navigation are generated automatically. Use distinct IDs and keep asset paths relative, so GitHub Pages project URLs and custom domains both work.

Please distinguish design provisions, source-code behavior and measurements actually obtained on hardware. Do not present simulated or unverified performance as measured results.

## Development

```sh
npm ci
npm run build
npm run check
npm run dev
```

The preview defaults to `http://127.0.0.1:18076`. Set `PORT` to choose a different port. Use Node.js 24, matching the deployment workflow. The build uses pinned Three.js and esbuild versions and writes browser bundles to `assets/`. GitHub Actions rebuilds those bundles from the committed source before every deployment, so source edits do not depend on a manually updated bundle. No runtime package service or third-party analytics is required.

## Project sources

- **DAQ Lite:** the current native KiCad board and schematic. The older bundled `daq sch.pdf` does not match the native design and is deliberately excluded. The published schematic is exported from the current native schematic. Status: hardware design; no firmware or measured accuracy is claimed.
- **STM32WLE / LoRa:** the supplied KiCad project, schematic PDF and digital bring-up source. The firmware uses the internal 4 MHz MSI clock and an SWD-visible 250 ms heartbeat. Radio/TCXO operation and measured RF performance are not claimed.

The board visuals are derived from actual KiCad layouts. Some unavailable manufacturer component models are represented by dimensioned package bodies; details are recorded with the model assets. The scene moves whole rigid board objects. Model positions use metres and Y-up; front PCB surfaces face +Y. Metadata hotspots use the original model coordinates. Bounds-based centering and sizing happen in `src/scene.js`.

## Interaction and access

Use normal scrolling, the chapter controls or the continue button to explore. The project index switches both content and the actual board model; unselected models are loaded only when needed. Dialogs support Escape and restore focus. Detail tabs support arrow keys. Reduced-motion preferences disable idle animation and parallax. If WebGL is unavailable, the actual CAD poster remains visible and all project content and controls remain usable. A JavaScript-disabled page exposes the first project's summary and schematic link.

## Publishing

The **Build and deploy Tolden** workflow in `.github/workflows/pages.yml` publishes every push to `main`. It installs the lockfile with `npm ci`, builds the frontend, runs the project and navigation checks, and deploys only `index.html`, `style.css` and `assets/`. Development source, tests, `node_modules`, repository metadata and other root files are excluded from the public artifact. A failed build or check prevents deployment.

One-time repository setup: under **Settings → Pages → Build and deployment**, select **GitHub Actions** as the source. Keep the custom domain and HTTPS settings configured in that same Pages settings screen. The existing `CNAME` file can remain in the repository, but a custom-workflow deployment gets its domain configuration from Pages settings.

For future updates, commit the source and new project assets to `main`, then check **Actions → Build and deploy Tolden** for the build and deployment result. To redeploy the current source without a new commit, use **Run workflow** and select `main`. Manual runs on other branches can build, but cannot deploy the production site.

Official GitHub actions are pinned to verified commit SHAs. The build job has read-only repository/Pages permissions; only the deployment job receives Pages write and OpenID Connect token permissions. Concurrent deployments are serialized so an in-progress release is not interrupted. The repository's collaborator list controls who can push and publish updates.
