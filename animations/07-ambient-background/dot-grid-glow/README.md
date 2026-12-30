# Dot Grid Glow

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/07-ambient-background/dot-grid-glow/)

## What it is
A dot grid glow covers a background with an even grid of small, dim dots that wake up around the pointer. Every dot takes its strength from how close the pointer is: full right under it, falling softly to nothing a little way out. The strength sinks back over a moment, so a moving pointer pulls a short trail of light through the grid, and a press can send a ring outward.

## When to use it
- The top of a developer tool's or a tech product's page, where a grid already fits the look
- A sign-up or waiting-list page with a few words and one button on a plain dark ground
- A pricing section that needs some life between the cards without a picture
- An empty state or a 404 page, where playing with the background is a small reward

## How it works
The dots live in flat typed arrays: their homes, which never change, and their strength. Each frame, every dot measures its distance to the light and turns it into a target between 0 and 1. A soft curve does the falling, so there is no visible edge:

```js
const fall = u => u >= 1 ? 0 : (1 - u) * (1 - u) * (1 + 2 * u);   // u: distance as a share of the reach

for (let i = 0; i < n; i++) {
  const u = Math.hypot(hx[i] - x, hy[i] - y) / reach;
  const target = fall(u);
  if (target > s[i]) s[i] += (target - s[i]) * take;                        // lights up in a few frames
  else s[i] = Math.max(target, (s[i] + 0.12) * Math.exp(-dt / calm) - 0.12); // sinks back slowly
}
```

Taking the light on fast and letting it go slowly is what makes the trail. The extra 0.12 lets the last faint bit end in a fixed time instead of fading forever, so the loop can stop.

The strength then drives everything that is drawn: the dot's size, its color (from the resting gray through the chosen color to nearly white) and a soft glow behind it. The resting grid is drawn once on a hidden canvas; a frame copies it and draws only the dots with some strength on top. A ring is one more source of strength: a narrow band whose distance from the press grows with time.

The light counts along the whole line it traveled since the last frame, not only at its new place, so a fast pointer leaves an unbroken trail. Dots near the page's words get only a fifth of their strength, so the words stay easy to read.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| How far the light reaches | Medium | How many dots around the pointer react: small is 84px, medium 136px and large 204px from the pointer, a fifth less on phones |
| What the dots do | Swell | Swell grows a dot to almost four times its size, step aside also pushes the dots away from the pointer by about a quarter of the reach, and only light up changes nothing but brightness and color |
| How fast it calms down | Softly | How long the trail lasts: quickly is about a third of a second, softly about a second and slowly nearly three seconds |
| Color | Amber | The color of the lit dots: amber, mint or white; the closest ones turn almost white |
| A press sends a ring | on | A press, a tap or Enter sends a ring of light that crosses the box in under two seconds |

## Production notes
- **Stop the loop.** A background that redraws all day drains batteries. Ask for a frame only while a strength, the light or a ring changes, and start again on the next pointer move.
- **Move by elapsed time.** The fading uses the milliseconds since the last frame, or the trail is half as long on a 120 Hz screen.
- **Sharp dots.** Size the canvas by the screen's pixel ratio, but at most 2: a third pixel per point costs a lot and nobody sees it. On phones a slightly wider grid keeps the number of dots down.
- **Do not animate elements.** Hundreds of separate elements with their own size and shadow are far slower than one canvas. A glow drawn once and stamped behind each dot is also much cheaper than a canvas shadow.
- **Touch.** Use `touch-action: pan-y`, so a finger lights the dots and an up-and-down swipe still scrolls. The browser cancels the pointer once it scrolls; a passive `touchmove` listener keeps the light under the finger.
- **Reduced motion.** Light the dots near the pointer at once, with no growing, trail or ring.
- **Libraries.** None is needed. GSAP's `quickTo()` can ease the light toward the pointer, and Motion (Framer Motion) offers the same with `useSpring`; the grid itself stays a canvas. In plain CSS, a dot pattern with a round mask that follows the pointer gives the light, but not the swelling or the trail.

## See also
- [Grid / Dot Pattern Parallax](../grid-dot-pattern-parallax/) — the whole grid shifts against the pointer instead
- [Spotlight Hover Glow](../../04-micro-interactions/spotlight-hover/) — one soft glow that lights the edges of cards
- [Text Particles](../../05-text-typography/text-particles/) — a word made of dots that scatter from the pointer
- [Ambient Ripple Effect](../ambient-ripple/) — rings that spread by themselves
