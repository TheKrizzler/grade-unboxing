# Grade Unboxing

Browser extension (Chrome and Firefox, built with WXT) that hides grades on https://fsweb.no/studentweb/resultater.jsf and replaces each one with an "Open case" button. Opening the case plays a case-opening animation and reveals the grade.

> [!NOTE]
> **[AI:X](https://0rwx.com/)** AI is used to write and edit this extension. Most of it is adapted from existing defaults in WXT and the tooling, and everything is tested by use.

## Commands

| Command                 | Purpose                                     |
| ----------------------- | ------------------------------------------- |
| `bun install`           | Install dependencies and generate WXT types |
| `bun run dev`           | Run in development mode (Chrome)            |
| `bun run dev:firefox`   | Run in development mode (Firefox)           |
| `bun run build`         | Build Chrome MV3 to `.output/chrome-mv3`    |
| `bun run build:firefox` | Build Firefox MV2 to `.output/firefox-mv2`  |
| `bun run zip`           | Package Chrome build                        |
| `bun run zip:firefox`   | Package Firefox build and sources           |
| `bun run compile`       | Type check                                  |

## Layout

- `entrypoints/content/` content script entry and stylesheet
- `lib/` grade detection, card sequencing, overlay animation, sound and confetti
- `public/assets/grades/` grade card artwork
- `public/icon/` extension icons
- `wxt.config.ts` manifest settings

## Notes

- Gecko ID is a placeholder (`grade-unboxing@example.com`). Replace it before signing for addons.mozilla.org.
