---
name: 3d-literal-scenes
description: Build one solid, recognisable 3D object or action in code (three.js) and place it in the light paper-desk video. Use only when a beat needs volume, such as a part that opens, turns, fits into another or pours, and when a 3D object looks flat, unclear, toy-like or changes between renders.
---

# 3D scenes that show the thing itself

One job: a 3D object that a stranger names within one second. 3D is a tool for a few shots, not the style of the whole video.

## 1. Is 3D needed?

Use it when the viewer understands more because the object has a back, an inside or weight: a lid opens, a card slides into a slot, water fills a glass, two layers come apart. If a flat paper cut-out says the same, use the cut-out. A flat thing with thickness added is not a better picture.

Write the shot as one sentence with a verb before you model it: "The SIM tray slides out, a new card drops in, the tray closes." One object, one action, 2 to 6 s.

## 2. Make it recognisable

- List the three features by which people know the object. A laptop: lid, screen, base with keys. A router: box, antennas, small lights. Build those first, larger than in life if needed.
- Use rounded edges and visible thickness. Raw boxes and planes look like placeholders.
- Look from the angle people know it from. Slightly above and from the side works for most things. Never show a flat object edge-on.
- Set real proportions beside each other: a coin next to a phone.
- **Test:** render one still, shrink it to 270 px wide, and describe it as if you had never seen it. If you are not sure, change shape or angle before you touch light or material.

## 3. Place it on the desk

- The background stays the light paper desk (H4). Render the object on a transparent canvas above the desk, or give the 3D scene the same paper colour as its ground.
- It fills 60 to 75% of the frame width and stays inside the main area of [paper-desk-look](../paper-desk-look/SKILL.md) during the whole camera move. Fit the camera to the object's bounding box with a margin; do not place it by eye.
- Its shadow falls the same way as the paper shadows, and it touches the desk with a darker contact shadow. Without one it floats.
- Text stays flat, on paper, beside the object. Text on a 3D surface only when the object really carries it.

## 4. Light and material

- One large soft light from the top left, a weak fill, and a soft environment for reflections. No coloured rim lights, no bloom.
- Mostly matt materials. Shiny only where the real thing is: glass, metal, a drop of water.
- Two or three clear colours from the video's palette. The part that matters has the accent colour, and the rest is quiet.
- No area is pure white or pure black over a large surface: the form disappears.
- **Colour check:** current three.js versions treat CSS colours as sRGB and need one output conversion, at the end. Tone mapping changes paper colours. Read the rendered pixels at several points and compare them with the colours you wanted. The code is not proof.

## 5. Movement

- The object acts, the camera watches. Keep the camera calm until the action has ended. After that a small move is fine.
- Give the action a cause, contact and rest. At the moment of contact something answers: the tray stops, the glass trembles a little, the shadow tightens.
- The moment of contact is a whole frame, and its sound sits on the same frame.
- One count is real: if the voice says "paanch boond", five separate drops fall, one after another.

## 6. The same picture every time

The whole scene is a function of the time `t`; the contract is in [code-video-render](../code-video-render/SKILL.md). For 3D this means:

- Do not use a clock, a delta time, an animation loop or a physics engine that steps forward. Calculate each position from `t`.
- Take random values from a seeded list that is made once.
- Wait until models, textures and fonts are loaded before the first frame.
- Render at double size and scale down if edges look stepped.
- Free nothing and create nothing inside the draw function.

If you load a model that somebody else made, use only a licence that allows it (CC0 is simplest), keep the file in the project, and write name, author, link and licence into the notes.

## 7. When it goes wrong

| You see | Usual cause | Repair |
|---|---|---|
| A grey or tan slab | edge-on camera, no bevel, one flat light | turn it, round the edges, make the light larger and move it to the side |
| Toy blocks | made only of boxes in bright colours | add the three features, reduce to two colours |
| It floats | no contact shadow | dark, small, soft shadow exactly where it touches |
| Background is not the colour you set | double conversion, or tone mapping | convert once at the end; measure pixels |
| Letters merge into a blob | extruded type with a thick bevel | flat type on paper, or no bevel |
| Object leaves the frame during the move | camera placed by eye | fit the bounding box at the start, middle and end of the move |
| Two renders differ | something depends on real time or on the frame before | find it and calculate it from `t` |
| You add glow to make it "premium" | shape and light are weak | remove the glow and repair these |

## Check

- [ ] Stills from the start, middle and end of the action: object whole, inside the zone, nameable.
- [ ] The action can be told without words: what caused it, what happened, what is different now.
- [ ] Four frames rendered twice, the second time in reverse order, are identical.
- [ ] The frame around the object is light paper, measured in the corners and the middle.
- [ ] It carries "Illustration" if it stands for a real product (H10), and shows no brand marks (H6).

If you cannot reach this quality in two rounds, go back to a paper cut-out and say so.
