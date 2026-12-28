# Working for the owner

Only for agents whose user is Master: Claudia, Vio, Angel or another. Guests skip this file. These are Master's decisions, so do not ask about them again. Newest decision wins; update the file it is in, this one or `AGENTS.md`, in the same commit when one changes.

This repo was called `lyric-video` until 2026-12-24; it is now `motion-lyrics`. The skill and its command are still `lyric-video`. Since 2026-12-27 it is also meant for Master's friends, who may know nothing about AI. Anything that only holds for Master goes here, not in `AGENTS.md`, the skill or the README.

## Working together

Several agents may work here at the same time, sometimes in the same folder.

1. Run `git fetch` and `git status -sb` before you start and again before you commit. Pull with `--ff-only`, and only when the working tree holds no one else's changes.
2. One song, one folder. When another agent already has the song, use `<slug>-<your name>` for the folder, the media folder and the render, and put your name in the composition ID, such as `astaga-bercanda-vio` and `AstagaBercandaVioPortrait`. Never edit another agent's song unless asked. `projects/registry.ts` finds songs by itself, so never add imports there.
3. Files or lines you did not write belong to someone else. Never stage, change, stash or discard them. In shared files such as `README.md`, stage only your own lines (`git add -p`).
4. New options in `src/engine/` must be off by default and described in `docs/PORTRAIT-ENGINE.md`, so nobody's song changes.
5. Commits: Conventional Commits, no AI attribution, READMEs updated in the same commit.
6. Push to `main` without confirming the message. Guests never push.
7. Only engine, script and doc changes are committed, never a song.

## Working rules

1. Reply to Master in Indonesian, briefly, with numbered lists.
2. Ask the questions of the skill together, not one by one.
3. Ask before rendering a video, unless Master already said to. Stills and short test ranges at reduced size are fine.
4. The repo is public: Master decided this on 2026-12-25, knowing what it holds, so do not ask again. The *Love Me Not* example videos are in the GitHub release `example-love-me-not`, never in git; when a newer render is approved, replace them there and update the pictures in `docs/examples/`.
5. After an engine fix, leave finished videos as they are and do not offer to render them again. Master asks when one is wanted.
6. When Master gives a link, get the song with the `clip` tool of Studia, a few seconds longer on both sides. Titles, view counts, channel names and channel photos come from its `lookup`, `search` and `images` tools. Do not use vidIQ: it costs credits. Without its tools but with a `STUDIA_KEY` variable, call it over HTTP, see below. Without both, use `scripts/song.mjs` and `scripts/pictures.mjs` like everyone else.
7. Look: the reference video is `referensi.mp4`, only on Master's PC. *Risalah Hati* and *Negoro Angin* have a cream to olive backdrop. Another real wallpaper than the official ones needs Master's approval.
8. Groq is faster and more exact than the free Whisper. `scripts/transcribe.mjs` uses it when `GROQ_API_KEY` is set, or in a cloud session where the key is a network secret for `api.groq.com` and never shows up as a variable. There the proxy of the session adds it.

## Studia over HTTP

For agents that cannot connect Studia as an MCP server, such as Vio in a remote Antigravity session (tested 2026-12-28). `STUDIA_KEY` holds a placeholder; the network secret of the environment swaps in the real key on the way to `studia.pambudi.dev`. Never print it or ask for it.

```bash
curl -s https://studia.pambudi.dev/mcp \
  -H "Authorization: Bearer $STUDIA_KEY" \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"clip","arguments":{"link":"https://www.youtube.com/watch?v=GxldQ9eX2wo","startSecond":88,"endSecond":122}}}'
```

1. The answer is JSON; the result is text in `result.content[0].text`.
2. This key opens only public data: `search`, `lookup`, `images`, `watch` and `clip`. The method `tools/list` with empty `params` shows their arguments.
3. On `Still processing`, wait a minute and send the same call again. The download link of a clip works for 2 hours.
4. 401 means that the key did not reach Studia. New secrets only work in a new conversation.

## On Master's PC

Only on the computer where this repo is `D:\Github\motion-lyrics` and `orca` is on the PATH. Show the progress live in a new Orca tab, not in a separate terminal window. From Git Bash:

```bash
orca terminal create --worktree active --title "Render lyric video" --json \
  --command 'cd D:\Github\motion-lyrics; (Get-Process -Id $PID).PriorityClass = "BelowNormal"; npm run render -- <CompositionId>'
```

1. Several songs: render one after another in the same tab, joined with `;`. Report after each one.
2. A song takes 3 to 4 minutes on this PC. When Master is gaming, use `npx remotion render src/index.ts <CompositionId> <file> --concurrency=1`, priority `Idle` and two CPU threads (`ProcessorAffinity = 0xC0`).
3. `orca terminal read --terminal <handle> --screen` shows the progress. Do not close the tab.

## Status on 2026-12-24

| Song | State |
|---|---|
| Love Me Not, portrait | Approved. v5 has the red gradient, wallpaper, channel photo, moving camera and plain typing |
| Love Me Not, landscape | Approved. v1 has the notification in the screen corner and the current YouTube layout |

The state of every other song is in its own `projects/<slug>/README.md`, on the computer that holds it.

The first engine (`src/engine/LyricComposition.tsx`, `src/engine/scenes/`) is no longer registered. Ask Master before deleting it.
