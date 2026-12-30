# Cinemagraph

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/07-ambient-background/cinemagraph/)

## What it is
A cinemagraph is a still picture in which one small thing keeps moving: the steam over a cup, a curtain in the breeze, rain on a window. Everything else holds perfectly still, so the eye goes straight to the part that lives. The movement is a short film that repeats without a visible cut, and that quiet surprise is what makes people look twice.

## When to use it
- The large picture at the top of a page, where a full video would be too loud
- Cafés, hotels and restaurants, where one moving detail sets a mood
- Album and music pages that stay open for a long time
- Slow stories and interviews that open with one strong picture

## How it works
Two things lie on top of each other. The still picture is drawn once into a bitmap and never painted again. Over it lies a small canvas that covers only the part that lives, and only that canvas is drawn while the film runs:

```js
function frame(ts) {
  const dt = last === null ? 0 : Math.min(ts - last, 50), step = dt / 1000 * fast * (slow ? 1/3 : 1);
  U[part] = (U[part] + step) % LOOP;
  // draws the one living canvas; the picture below is never touched. A slow device skips every second drawing
  if (++tick % 2 || cost < 4) show(main, part, U[part], amt);
  raf = requestAnimationFrame(frame);
}
```

The edge of the living part has to be soft. Here the steam's strength falls to nothing before its canvas ends, the curtain hangs still at its top and moves more toward its foot, and the rain is cut to the four panes of glass, so no straight edge ever shows.

The loop has no seam because its end fades into its start. The film is ten seconds long. During its last 2.2 seconds the moment one loop earlier is mixed in, a little more in every frame, until only that moment is left, and that moment is exactly how the film begins:

```js
const LOOP = 10, FADE = 2.2, share = u => sm(LOOP - FADE, LOOP, u);
// the steam at the time u: the film itself, and more and more of the seconds before its start
if (a < 1) wisps(Z, j*w, w, v, u, k, 1 - a);
if (a > 0) wisps(Z, j*w, w, v, u - LOOP, k, a);
```

The three films are made of smooth noise and drawn by the page itself. In a real project the living part is usually a short video or a few frames, and the same two rules hold: a soft edge, and an end that dissolves into the start. The movement begins only when the still picture is ready, and it stops when the box is out of view.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| What moves | The steam | The steam curls up from the cup; the curtain sways beside the window; rain on the window sends drops down the glass, turns the garden gray and makes the light on the wall softer |
| How much it moves | Softly | Barely is a little under half as strong, with low, thin steam, a slight sway and few drops; softly is the picture's own strength; clearly is one and three quarter times as strong, with full steam, a wide sway and many drops |
| How fast | Normal | Slowly plays the ten-second film in twenty seconds; normal plays it in ten |

## Production notes
- **Keep the camera still.** Film on a tripod, with the focus and the brightness locked. The still picture should be a frame of the same film, or the living part will not match what lies around it.
- **One thing only.** A second movement gives the eye a choice, and the effect turns into an ordinary video.
- **Hide the edge.** Place the soft edge over a calm, plain area, never across a sharp line that the moving part could shift.
- **Mind the weight.** A short, silent video of only the small part, laid over a still picture, is far lighter than a video of the whole scene, and much lighter than a GIF. Give the video the attributes for silent, inline playback, or phones will not start it.
- **Load the picture first.** The page looks finished from the first moment, and the movement joins in when it is ready.
- **Stop it when nobody looks.** Pause it when it leaves the view or the tab is hidden, and offer a pause button: movement that runs longer than five seconds needs one.
- **Reduced motion.** Show the still picture alone, and let the visitor start it by hand.
- **Library equivalents.** None is needed for a video under a CSS `mask-image`. GSAP can blend two copies of the video for a seamless loop with a repeating timeline on their `opacity`; in Motion (Framer Motion) `useInView` starts and stops the loop.

## See also
- [Ken Burns Effect](../ken-burns/) — the whole photo drifts and zooms instead of one small part
- [Volumetric Smoke / 3D Noise](../../06-3d-advanced/volumetric-smoke/) — drifting smoke that fills the whole box
- [Light Rays](../light-rays/) — soft beams that sway across a scene
- [Snow / Rain](../snow-rain/) — weather that falls over the whole background
