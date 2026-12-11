# Asceluem

An Astro site for the UEM Jaipur campus tour. It includes an interactive WebGL flight, illustrated views when WebGL is unavailable, and the campus film.

## Local development

Requires Node.js 22.23.4 or later.

```sh
npm ci
npm run dev
```

Open the local URL printed by Astro. Run `npm run build` for a static build in `dist/`, `npm run preview` to serve that build, or `npm run format:check` to check source formatting.

## Project structure

| Path | Contents |
| --- | --- |
| `src/pages/` | Astro routes |
| `src/components/` | Tour menu and film dialogs |
| `src/styles/` | Tour styles |
| `src/scripts/` | Chapter navigation, WebGL rendering, and model worker |
| `public/` | Media, fonts, and icon |

The site was reconstructed from the December 10 `asceluem-scroll.tar.gz` build. The initial checkout linked to a separate source repository without a published submodule URL. The upstream commit still contains the original review archives and tools.

## Deploy via GitHub and Cloudflare Workers

In Cloudflare, create a Worker by importing the GitHub repository `ASCEL6251/asceluem`. Name the Worker `asceluem` to match `wrangler.jsonc`. Use these Workers Builds settings.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Root directory | Repository root |
| Build command | `npm run build` |
| Deploy command | `npm run deploy` |

Workers Builds deploys changes pushed to `main`. The Wrangler config serves the pre-rendered `dist/` directory with Workers Static Assets.

For a local deployment preview, run `npm run build` followed by `npm run preview:worker`.
