---
name: kitten-chaos
description: Create short 9:16 3D comedy videos with two recurring kitten characters: a hardworking orange kitten and a mischievous white kitten. Uses the Remotion + React Three Fiber engine in this repository.
---

# Kitten Chaos Studio

Use this workflow when the user asks for funny cat videos, kitten comedy Shorts, or recurring Orange Kitten / White Kitten stories.

## Character canon

- **Orange Kitten:** the hardworking lead. Earnest, expressive and focused on doing a human job correctly.
- **White Kitten:** the troublemaker. Sneaky, playful and quick to pretend that nothing happened.
- Use the same Kitten component and profile values for every episode. Do not redesign either kitten in a scene file.
- The Orange Kitten is normally the visual centre of the job. The White Kitten creates the complication.
- Keep the gag physical and instantly readable. Do not use food or objects landing on a kitten's head as the standard payoff.

## First milestone assets

- Reusable rig: engine/src/kit/cats/Kitten.tsx
- Look-development example: engine/src/shorts/kitten-chaos-pilot/Short.tsx
- Composition ID: KittenChaos-Pilot
- Production and quality requirements: CAT-COMEDY.md

The current rig is a procedural geometry prototype with generated coat textures. It is not a photoreal scanned cat. Do not describe it as photoreal. For the final photoreal direction, use properly licensed, rigged GLB cat assets with facial controls and a fur-capable material workflow, preserving the profile/action interface.

## Episode workflow

1. Pick one human job and one clear comic premise.
2. Write a 10–20 second visual script: hook, setup, sabotage, escalation, payoff, final reaction.
3. Keep each action possible to read on a phone screen without narration. Voiceover is optional; sound effects and music can carry a silent gag.
4. Write engine/src/shorts/<slug>/storyboard.md before writing scene code. Include shot start/end frames, camera angle, kitten action/mood, prop interactions and continuity notes.
5. Reuse the two character profiles. Add reusable props and sets to engine/src/kit/ only when the short needs them in more than one place.
6. Use deterministic frame-driven animation. No Math.random() during render, wall-clock time, CSS animation or external real-time state.
7. Register the composition in engine/src/Root.tsx.
8. Run npm ci and npm run typecheck from engine/. Render stills/contact sheets for the start, key gesture frames and payoff before a full render.
9. Render 1080 × 1920 at 30 FPS, inspect the MP4 and verify character continuity, paw/prop contact, camera framing, no mesh clipping, and a clean punchline.

## Visual direction

- Target a cinematic, semi-realistic 3D comedy look: expressive kitten anatomy, textured fur, physically based materials, soft contact shadows and purposeful camera coverage.
- Use RealStage and RealPost where their cost is justified; keep render settings deterministic.
- Prefer three-quarter and close reaction shots, but establish the workplace clearly first.
- Keep eyes and key actions above the lower caption-safe area.
- Never let captions cover the kittens' eyes or the important prop interaction.

## Story rules

- One main problem per short.
- The troublemaker's action must be visible or inferable.
- Escalation should change the situation, not just repeat the same movement.
- The payoff must be a visual consequence, followed by a readable reaction.
- End with a frame that can cut back to the opening or create a clean loop.
- Prefer believable cause-and-effect comedy over random chaos.

For the first story ideas and shot template, read CAT-COMEDY.md.
