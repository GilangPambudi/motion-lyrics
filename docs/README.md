# Documentation Index (`motion-lyrics`)

Modular engineering and motion-design handoff documentation for `motion-lyrics`. Structured so any agent (including Claudia in Claude Code) can immediately understand the engine, visual grammar, camera math, UI tokens, hardware constraints, and current project state without re-auditing the codebase.

## Reading Order

Read [`../AGENTS.md`](../AGENTS.md) first for Master's decisions, the render workflow and the current status, then [`PORTRAIT-ENGINE.md`](PORTRAIT-ENGINE.md). It covers the current engine for both formats and replaces the motion and layout notes in the files below, which describe the first engine (`LyricComposition` and `src/engine/scenes/`, no longer registered).

1. [`ARCHITECTURE.md`](ARCHITECTURE.md) — Tech stack, repository map, TypeScript config schema (`LyricProjectConfig`), `CameraRig` CSS transform math, shared prop contracts across World A–D, and Remotion determinism rules.
2. [`MOTION-AND-HIGHLIGHTS.md`](MOTION-AND-HIGHLIGHTS.md) — Complete 30 FPS forensic motion breakdown of `lirik.mp4` (1,059 frames), separation of Virtual 3D Camera vs. independent object motion across 4 unified 3D worlds, all 6 highlight mechanics, and exact transition timings.
3. [`UI-AND-DESIGN-TOKENS.md`](UI-AND-DESIGN-TOKENS.md) — Dual-platform iOS 27 (`9:16`) and macOS 27 (`16:9`) Liquid Glass UI specification, real Chromium Snell's-law SVG refraction (`LiquidGlassSurface`), `Inter` + `Poppins` font hierarchy, status bar icon geometry, `os27`/`neutral` icon toggle, and 2026 YouTube Glass-Pill Video Player spec.
4. [`WORKFLOW-AND-GOTCHAS.md`](WORKFLOW-AND-GOTCHAS.md) — Low-resource rendering protocol (`--concurrency=1`), adding new songs, verification commands, complete log of resolved visual/motion pitfalls, and current repo status.

## Related Canonical Files

1. [`../README.md`](../README.md) — Top-level repository overview and render scripts.
2. [`../skills/os-kinetic-lyric/SKILL.md`](../skills/os-kinetic-lyric/SKILL.md) — Outdated specification of the first engine. New songs follow [`../.agents/skills/lyric-video/SKILL.md`](../.agents/skills/lyric-video/SKILL.md).
3. [`../projects/love-me-not/README.md`](../projects/love-me-not/README.md) — Metadata and registered compositions for the first song project (*Love Me Not* — Ravyn Lenae).
4. [`../projects/love-me-not/storyboard.md`](../projects/love-me-not/storyboard.md) — Frame-accurate (`0–1050`) timeline and beat cues for *Love Me Not*.

## Locked Project Decisions & Guardrails

1. **Mandatory Pre-Build & Pre-Render Platform Gate**: Always ask Master before building or rendering whether the target is Portrait `9:16` (`platform: "ios"`), Landscape `16:9` (`platform: "macos"`), or Both.
2. **Zero Code Comments**: Keep all `.ts`, `.tsx`, `.js`, and `.mjs` files completely free of `//`, `/* */`, and JSDoc comments. Document architecture, math, and license attributions in Markdown (`docs/`, `README.md`, `SKILL.md`, `storyboard.md`).
3. **PC Resource Discipline**: Master's PC (`i3-10105F`, `GTX 1050 2GB`, `16 GB RAM`, Windows 11) must stay responsive — follow Rendering in `AGENTS.md`, use `--scale=0.5` for still audits, never run unasked builds or dev servers, and verify zero orphan Chromium/Remotion processes after rendering.
4. **Honest Visual Audits**: Inspect rendered stills/filmstrips pixel-by-pixel before full renders; never claim UI mockups are "identical" to real Apple OS.
5. **No Watermark**: Keep videos clean (`watermark: undefined`).
6. **Git Hygiene**: Follow Working together in [`../AGENTS.md`](../AGENTS.md); no AI attribution; `public/assets/` (Apple icons and wallpapers) is in git, and the repo is public by decision.
