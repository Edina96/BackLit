<img width="2400" height="1500" alt="backlit-mockup-v3" src="https://github.com/user-attachments/assets/e197c294-a495-450a-b819-c2d1b1e7d9f0" />

# BackLit

Interactive background and animated scene studio with a full-screen live canvas, category and search filtering, and HiDPI-aware WebGL fragment rendering.

**Live Demo:** https://edina96.github.io/BackLit/

## Features
- **Animated scenes** across waves, nature, space, light, glass, digital and art, with search and category filters
- **Studio controls** for palette, density, loop duration, direction, flip and mirror, opacity, vignette and grain
- **Overlays** for text, imported fonts and a logo
- **Canvas shapes** of 16:9, 1:1, 9:16, 4:1 or a custom size
- **Exports** to PNG, GIF, video, standalone .js or a .jsx React component
- **Code tab** to edit the generated code and run it in the main preview
- **Share links** that keep your design in the address
- **Undo**, shuffle, reset and freeze as a still image

## Run It Locally
Clone repository

```
git clone https://github.com/Icegreeen/backseasy
```

Install dependencies and run the development server

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Built with
Next.js, React, TypeScript, Canvas 2D and WebGL shaders.

## Key Files
- `src/pages/HomePage.tsx` — Landing page, category/search filtering, scroll glide helper, and `AmbientCanvas` mount.
- `src/components/AmbientCanvas.tsx` — Resize/DPR tracking, `requestAnimationFrame` loop, and `STYLES[styleName]` dispatch.
- `src/lib/engine/shader.ts` — Cached WebGL context, shader compilation, uniform upload, and `ctx.drawImage` blit.
- `src/styles/globals.css` — Design tokens, dark-mode media query, `.ambient` layer, and base `.hero` / `.card` styles.
- `src/pages/home.css` — Full-bleed hero framing, gradient shade, gallery spacing, and studio/home overrides.

## Key Files
| Path | What It Holds |
| :--- | :--- |
| `app/` | Page, layout, global styles and the link preview image |
| `components/` | Home page, scene cards, background and studio |
| `components/inspector/` | Style, Text, Export and Code panels, and the color picker |
| `hooks/` | Style, Text, Export and Code panels, and the color picker |
| `lib/engine` | Scene drawing, shaders, overlays and rendering |
| `lib/export` | Image, GIF, video and code export |

## Adding a scene
1. Add a drawing function to lib/engine/extraStyles.ts. Scenes there are registered automatically.
2. Add its name to StyleName in lib/types.
3. Add its colors and label to lib/constants.
4. Add a card to lib/presets.ts.
5. Optionally, add it to a category in components/HomePage.tsx.

To loop without a jump, make every motion complete a whole number of cycles as t goes from 0 to 1.

## Notes
- lib/export/overlaySource.ts and the shader copy in lib/export/codegen.ts mirror overlays.ts and shader.ts. Update them together.
- Share links don't include uploaded logos or imported fonts.
