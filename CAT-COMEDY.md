# Kitten Chaos Studio

Kitten Chaos Studio adapts the existing RamonTale-Clips Remotion + React Three Fiber pipeline for recurring-character 3D comedy Shorts.

## Creative identity

- **Orange Kitten:** hardworking, earnest lead. Usually takes a human job seriously.
- **White Kitten:** smaller, mischievous troublemaker. Creates the complication, then acts innocent.
- Keep each kitten's proportions, coat pattern, eye colour, muzzle, ear colour and signature accessory stable across episodes.
- The visual hook is a real-world job performed by a kitten, followed by escalating physical comedy and a clear final reaction.
- Avoid repetitive gags where food or objects land on a character's head.

## Rendering contract

- Remotion remains responsible for composition and final MP4 rendering.
- React Three Fiber / Three.js remains responsible for all 3D scene content.
- Keep 9:16 portrait framing at 1080 × 1920 and 30 FPS using the shared theme constants.
- Every animated value must be a deterministic function of the Remotion frame. Do not use wall-clock timers or random values during rendering.
- Prefer PBR materials, soft shadows, deliberate depth of field and cinematic camera movement.
- Keep each episode's scene files under engine/src/shorts/<slug>/; reusable characters, actions and props belong in engine/src/kit/.

## Current first milestone

The first implementation adds a procedural kitten look-development rig and a registered pilot composition:

- engine/src/kit/cats/Kitten.tsx
- engine/src/shorts/kitten-chaos-pilot/Short.tsx
- Composition ID: KittenChaos-Pilot

The current kittens are procedural 3D geometry with a generated coat texture. This is a **look-development prototype**, not a photoreal scanned/rigged cat asset. The next visual-quality milestone is to replace or augment the procedural geometry with properly licensed rigged GLB cat models while retaining the same stable profile/action API.

## Production workflow

1. Choose a job and a single visual premise.
2. Write a 10–20 second script with a visible setup, complication, escalation, payoff and reaction.
3. Break the story into shots with a readable action in every shot.
4. Reuse the two locked kitten profiles. Do not redesign characters episode-to-episode.
5. Add reusable workplace sets and props only when the story requires them.
6. Preview a contact sheet, inspect framing and continuity, then render.
7. Check the final MP4 for character consistency, clipping, prop intersections, caption safe areas, audio levels and a clear punchline.

## Comedy beat template

| Beat | Typical timing | Requirement |
|---|---:|---|
| Hook | 0–2 s | Show the job and an immediately readable problem |
| Setup | 2–5 s | Orange Kitten performs the task correctly |
| Sabotage | 5–9 s | White Kitten secretly changes the situation |
| Escalation | 9–13 s | The problem becomes visually obvious |
| Payoff | 13–17 s | A surprising but understandable consequence |
| Button | 17–20 s | Strong reaction or loop-friendly final frame |

## Build and validation

From engine/:

~~~bash
npm ci
npm run typecheck
npm run studio
npx remotion still KittenChaos-Pilot out/kitten-chaos-pilot.png --frame=220
npx remotion render KittenChaos-Pilot out/kitten-chaos-pilot.mp4
~~~

The new GitHub Actions workflow runs npm ci and the TypeScript typecheck for changes under engine/.
