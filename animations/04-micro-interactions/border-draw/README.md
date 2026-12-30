# Border Draw

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/04-micro-interactions/border-draw/)

## What it is
A border draw is a hover effect in which a line runs around the edge of a box until it closes the loop. At rest the box has only a faint outline. When the pointer comes in, a brighter line starts on that outline and grows along it, and when the pointer leaves, the line runs on until it is gone.

## When to use it
- A main button or an outlined button that should answer the pointer without filling with color
- Menu, price and invitation cards, where a fine line suits the look
- Picture links in a small gallery, so the picture itself stays untouched
- The one card in a small set that should feel chosen when it is pointed at

## How it works
Each box carries an SVG that covers it, with the same rounded outline drawn twice: once as a faint hairline and once in gold. The gold copy is a dashed line whose dash and gap together are exactly as long as the whole outline (`L`). Making the dash longer uncovers the line, and shifting the pattern moves the place where it starts, so the line can begin anywhere and run across the corners at an even speed:

```js
// head and tail are counted in trips around the box: 0 is the start, 1 is once around
const from = start + tail * L, to = start + head * L;
line.style.strokeDasharray  = `${to - from} ${L - (to - from)}`;   // one dash, one gap
line.style.strokeDashoffset = L - (from % L);                      // where the dash begins
```

On the way in only the head moves, from 0 to 1. On the way out the tail sets off after it and the line runs into its own end. A pointer that comes back in time sends the tail home again, so the loop always closes where it began. Both start each move from where they are and at the speed they have, so a pointer that changes its mind halfway never makes the line leap. Two lines that meet and four sides at once use the same pattern with more dashes in it.

The start comes from the pointer: the script takes the spot where the pointer crossed the edge and looks for the nearest point on the outline. When the line closes, two olive leaves open on that spot with a soft spring.

## Key parameters
| Parameter | Default | Effect |
|---|---|---|
| How the line runs | One line all around | One line goes around the whole box; two lines start together, go opposite ways and meet on the far side; all four sides at once gives each quarter of the edge a line of its own |
| Where it starts | Where you come in | The corner is always the top left one; where you come in is the spot on the edge the pointer crossed |
| Speed | Normal | The time the line needs to close around the menu card: slow is a little under two seconds, normal about one second and fast half a second; smaller boxes take a little less |
| It runs on when you leave | on | on: the end of the line follows its front around until nothing is left; off: the line goes back the way it came |

## Production notes
- With a plain CSS version, set `pathLength="1"` on a `rect` or `path`, give it `stroke-dasharray: 1` and move `stroke-dashoffset` from 1 to 0 in a transition. That covers one line from a fixed corner, and leaving halfway simply turns it around. A start under the pointer needs a script.
- Changing a dash repaints the line. Keep the SVG on a layer of its own and leave out filters such as blur, so only a thin line is painted and never the card and its text.
- An SVG that is stretched to fit its box squeezes the round corners. Draw the path from the measured width, height and corner radius, and again when the box changes size (`ResizeObserver`).
- Four pseudo-elements that grow with `scaleX` and `scaleY` need no SVG, but they only work with square corners, and the line changes speed where the sides differ in length.
- The line is an extra. Keep a real focus ring for the keyboard, and start the line on focus as well. On a touch screen there is no hover, so draw it on the tap and let it go after a moment.
- GSAP offers this as DrawSVGPlugin (`drawSVG: "0% 100%"`), and Motion (Framer Motion) animates `pathLength` and `pathOffset` on `motion.path` and `motion.rect`.
- Under reduced motion, fade the finished border in as a whole.

## See also
- [Animated Gradient Border](../gradient-border/) — a band of colors that keeps running around the edge
- [Focus Ring Animation](../focus-ring/) — a ring that shows where the keyboard is
- [Checkmark Draw](../checkmark-draw/) — another line drawn along its length
- [Spotlight Hover Glow](../spotlight-hover/) — card edges that light up near the pointer
