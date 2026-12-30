# Dot Wave

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/07-ambient-background/dot-wave/)

## What it is
A dot wave is a wide field of small dots, drawn in rows that shrink toward a horizon, with waves rolling through it like the swell of a sea. No dot ever travels: each one only goes up and down, a little later than its neighbor, and the eye reads that delay as a wave on the move. Pale crests and dark valleys do the rest.

## When to use it
- The background of a hero section on a tech, data or music site
- Behind a sign-up form, where the page needs life but the form needs calm
- Section backgrounds between two quiet blocks of a long landing page
- Waiting or coming-soon pages with very little on them

## How it works
Everything is drawn on one canvas. The resting field is worked out once: rows of dots on a flat floor, each with its distance from the camera. In every frame a dot's height comes from its place on the floor and the time, as the sum of two long waves and a little chop, each with its own direction and pace:

```js
function wave(x, z, t) {
  // each swell also has a starting offset, left out here
  const a = -.42 * x + 1.12 * z + .78 * t;   // a long swell, almost straight at you
  const b = -1.5 * x + .62 * z + 1.126 * t;  // a second one, more from the side
  return .56 * Math.sin(a) + .33 * Math.sin(b) + .11 * Math.sin(-1.9 * x + 3.1 * z + 1.73 * t);
}
```

The paces are not simple multiples of each other, so the picture does not come back to where it was. The height is then put into perspective by dividing by the distance, which is why near dots are large and wide apart and far ones tiny and close:

```js
const deep = (eye - y) * sin + z * cos;        // how far away the dot is; sin and cos tilt the camera
const sx = cx + f * (x - cam) / deep;
const sy = mid - f * ((y - eye) * cos + z * sin) / deep;
```

Three things turn the dots into water. Rows are drawn from near to far while a small array remembers the highest point drawn so far in every narrow strip of the screen; a dot that lies lower than that is behind a crest and is left out. A dot's brightness follows its height, and the side of a wave that leans toward the viewer is darker than its top. And every second dot of a row fades out as the dots get too close together, again and again toward the horizon, so the distance stays a fine mesh instead of a gray band.

Three habits keep thousands of dots cheap. Along a row each wave turns by the same angle from one dot to the next, so its sine and cosine are turned along with a few multiplications instead of being worked out for every dot. Every dot is sorted into one of a few groups, sixteen brightness steps in five tones from cold to warm, so the color changes only once for each group. And a dot of up to about three pixels is drawn as a small square, which nobody can tell from a circle. Only the brightest dots get a soft light around them, a small ready-made picture. A change of height or viewpoint glides there while the sea runs and shows at once while it is paused.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| How high the waves are | Medium | How far each dot goes up and down, as a share of the low camera's height over the water: calm is 13%, medium 30% and stormy 52% |
| How fast they roll | Normal | At normal a swell passes about every 8 seconds; slowly takes a little over twice as long and fast a little under half as long |
| Where you look from | Low over the water | Low over the water puts the horizon about a third from the top with a warm glow behind it; from above tilts the camera down, so dots fill the whole box |
| Color | Sea glass | The color of the dots: sea glass green, sand or white; the dots under the glow turn a little warmer in each |
| The crests shine | on | On, the top of each wave is almost white with a soft light around its dots; off, crests are only a little brighter than valleys |

## Production notes
- **Pixels**: the canvas has at most two pixels for each pixel of the page in each direction. A sharper one costs a lot on a phone and cannot be seen on dots this small.
- **Fewer dots on phones**: a smaller box needs fewer dots anyway: the demo draws about 1,600 on a phone and 3,800 on a computer. Its valleys are a little lighter on a phone, because less of a wave fits in the box there. If a page is still slow, make the grid coarser before you make the dots smaller.
- **Stop when nobody looks**: an `IntersectionObserver` stops the loop when the box leaves the screen, and the browser stops it in a hidden tab. Anything that moves for more than five seconds beside text also needs a pause button.
- **Elapsed time**: the clock of the waves adds the real time since the last frame, with a cap of 50ms, so the sea rolls at one pace on 60 Hz and 120 Hz screens and does not leap after a pause.
- **Text on top**: a soft dark shade between the canvas and the words keeps them readable when a bright crest passes behind them. Let it reach past the end of the longest line, not only to the middle of it.
- **Libraries**: Three.js draws the same field with `Points` and a short vertex shader, which moves the work to the graphics chip and allows hundreds of thousands of dots; that pays off for a full-screen scene. GSAP and Motion (Framer Motion) animate single elements and do not help with the field itself, only with a glide between two settings.

## See also
- [Wave Layers](../wave-layers/) — the sea as a few flat strips that slide sideways
- [Synthwave Grid](../synthwave-grid/) — another floor that runs to a horizon, drawn with lines
- [Dot Grid Glow](../dot-grid-glow/) — a flat field of dots that answers your pointer
- [Topographic Lines](../topographic-lines/) — hills and valleys that drift, seen as lines from above
