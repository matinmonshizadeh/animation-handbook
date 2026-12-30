# Spotlight Tour

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/04-micro-interactions/spotlight-tour/)

## What it is
A spotlight tour introduces a new page one button at a time. The page goes dark except for a lit spot over one part, and a short tip beside that spot says what the part does. A press of Next moves the light and the tip to the next part, until the last press lights the whole page again.

## When to use it
- The first visit to an app, to point out the three or four things people need to begin
- A new feature that landed in a page people already know
- Dense tools such as editors and dashboards, where a new visitor cannot tell which button comes first
- A "Show me around" button on a help page, so people can take the tour again

## How it works
The dark sheet is one plain element that covers the page. Its `clip-path` is a path with two shapes in it, the whole sheet and the hole, and the `evenodd` rule leaves out the part they share. The page under the sheet never changes. The demo lays two thin sheets on each other, the second with a slightly wider hole, which gives the light a soft rim.

```js
function draw() {
  // outline() is a rounded box as a path; a circle is a box as wide as it is high, with a radius of half its width
  sheet.style.clipPath = `path(evenodd, "M0 0H${W}V${H}H0Z ${outline(hole, 0)}")`;
}
```

The hole is five numbers: a center, half a width, half a height and a corner radius. Each is on its own spring that has no bounce, solved for the time since the last frame, so a press of Next in the middle of a move bends the way instead of starting over. The size follows a little slower than the place.

```js
for (const n of ['x', 'y', 'w', 'h', 'r']) {
  const f = n === 'x' || n === 'y' ? 10.5 : 8.5;
  const d = hole[n] - goal[n], q = speed[n] + f * d, e = Math.exp(-f * t);
  hole[n] = goal[n] + (d + q * t) * e;
  speed[n] = (speed[n] - f * q * t) * e;
}
```

To start, the hole is larger than the page and closes in on the first button while the sheet fades in. To end, it opens wide again. The tip fades out as soon as the hole leaves, is placed on the first side of the next part that has room for it, and fades in as the hole arrives.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| Light shape | Circle | A circle reaches 8 pixels past the longer side of the part; a rounded box follows the part's own shape at the same distance, so a wide menu does not light up half the page |
| How it moves on | Glides | Glides carries the light across the page in about half a second; closes and opens shuts it on one part and opens it on the next, in a little more time |
| How dark the page gets | Medium | How much of the page's light the sheet takes away: a little is about half, medium two thirds and very about five sixths |
| A ring pulses | on | A soft ring grows 12 pixels out of the edge of the light and fades, once every 1.6 seconds |

## Production notes
- **Show it once.** Keep a note in the visitor's browser that the tour has been seen, offer Skip on every step, and leave a way to start it again.
- **Measure at each step.** The part may have moved since the last one: read its box when its step begins, and again when the window changes size. If the part is off the screen, scroll to it first and move the light after that.
- **Focus and keys**: the tip is a dialog. Move the focus into it when the visitor starts the tour, keep Tab inside it, make the page behind it inert, let Escape end it, and put the focus back on the button that started it. A press on the dark sheet takes the focus out of the tip (and Safari does not focus a button that is pressed), so put it back after each press, or the arrow keys stop working.
- **Give the page under the sheet a layer of its own** (`will-change: opacity` on its wrapper). Without it the browser draws the page again for every frame of the moving hole; in this demo the layer more than halves the work.
- **Reduced motion**: when the sheet with the old hole fades into the sheet with the new one, two straight fades together are too light in the middle and the page flashes. Bend both, so that the two are always as dark as one, as the demo does.
- **Do not animate a huge box-shadow** for the dark part, a common shortcut: the browser paints the whole screen again for every frame.
- **A part that is missing** (a feature the visitor cannot use) should make the tour skip its step, not light up an empty corner.
- **CSS**: where the browser supports anchor positioning, it can place the tip beside a part and flip it when there is no room. The hole can also move with a plain transition on `clip-path`, as long as every path has the same commands.
- **GSAP**: `gsap.to(hole, { x, y, w, h, r, duration: 0.6, ease: "power3.out", onUpdate: draw })`. **Motion** (Framer Motion): one `useSpring` for each number, and `useMotionTemplate` for the path.

## See also
- [Tooltip Reveal](../tooltip-reveal/) — a small label for one button, with the page left bright
- [Modal Expand](../modal-expand/) — a window over a dark page that grows out of its button
- [Spotlight Hover Glow](../spotlight-hover/) — a soft light that follows the pointer over a card
- [Circle Reveal](../../03-page-transitions/circle-reveal/) — the same growing circle, used to change the whole page
