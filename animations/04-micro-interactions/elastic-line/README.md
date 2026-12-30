# Elastic Line

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/04-micro-interactions/elastic-line/)

## What it is
An elastic line is a thin dividing line that behaves like a guitar string. When the pointer crosses it, the line catches, bends into one smooth curve and slips off once it is pulled far enough; then it swings up and down, each swing smaller, until it lies straight again. The text around it never moves, so a plain divider becomes something to play with and the page stays easy to read.

## When to use it
- Dividers between headings, list items or sections that would otherwise be plain lines
- Music, festival and portfolio sites, where a playful detail fits the subject
- The line above a footer or under a big headline, as a small surprise at the end of a page
- Menus with a few large entries, as long as the entries themselves stay still

## How it works
Every line is one curve with two fixed ends and one pull point in between. At rest the pull point lies on the line, so the curve is straight. Two quadratic curves meet at the pull point with a level tangent, which makes one smooth bend with its deepest place exactly at the pointer:

```js
ctx.moveTo(x0, y0);                                        // a fixed end
ctx.quadraticCurveTo(x0 + (p - x0) * q, y0 + y, p, y0 + y);   // p: the pointer, y: how far it is pulled
ctx.quadraticCurveTo(x1 - (x1 - p) * q, y0 + y, x1, y0);      // the other fixed end
```

A line is caught when the pointer goes from one side of it to the other. The script never asks where the pointer is now, but which lines lie between its last place and this one, so a flick that jumps over all five lines in one frame plucks all five. A caught line follows the pointer until it is pulled as far as the setting allows, or until the pointer leaves. Near a fixed end it gives less, as on a real string.

Once let go, the pull point is on a spring. The spring is worked out in fixed steps of a 240th of a second, so it swings the same on every screen:

```js
v += (-w * w * y - (2 / last) * v) * STEP;   // w: the tightness; last: how long the swing takes to fade
y += v * STEP;
```

A line that is let go does not jump to its widest bend: it gets just the speed that carries it from where it is to the top of its first swing. A quick pass gets up to 45% more. A line that is caught or plucked again while it still swings goes on from its present shape, and its bend slides over to the new place in a few frames. While it swings, the bend wanders to the middle and gets rounder, and four faint copies of its last places trail behind it. When the swing is smaller than a third of a pixel the line lies straight, and when every line is calm the frame loop stops.

A finger that swipes takes the page along, so it stays over the same spot of the list. The demo counts the finger's path from where the list was when it came down: the page scrolls and the lines still ring one after the other. A tap plucks the nearest line. From the keyboard the list takes focus once, the up and down arrows choose a line and Enter or Space plucks it. Under reduced motion the line nearest the pointer only gets bright (and still plays its note when the notes are on).

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| How far it bends | Medium | How far a line can be pulled before it slips off, as a share of the room between two lines: a little is 34%, medium 66% and far 95% |
| How long it swings | Medium | The time in which a swing falls to about a third of its size: short is 0.2 seconds, medium 0.6 seconds and long 1.15 seconds. The line is calm after about five times that |
| How tight it is | Tight | How fast it swings: loose is about two swings in a second (2.3), tight between four and five (4.6) |
| Every line plays a note | off | On, every plucked line plays a soft string note, the top line the highest, a small drawn note rises from it and the lines' ends turn gold; off, the page is silent |

## Production notes
- **Give the line room.** The bend passes over the text beside it. Keep the pull below the distance to the next line, leave as much room under the last line as between two of them, and draw the lines behind the text, so every word stays whole while a line swings across it.
- **Do not make the thin line itself the target.** A line one pixel high is easy to miss and flickers as it moves away from the pointer. Compare the pointer's path with the line's resting place instead, on the whole list or page.
- **Draw all lines on one canvas or in one SVG** that lets the pointer through, and redraw only while something swings. An SVG path works just as well for a few lines: set its `d` in every frame.
- **Sound only when asked.** Browsers keep a page silent until the visitor presses something, and a site that plays notes by surprise annoys people. A switch solves both.
- **Leave the text alone.** Moving the words with the line looks fun once and makes the list hard to read.
- **Libraries.** In GSAP, tween a plain object with `ease: 'elastic.out(1, 0.2)'` and write the path in `onUpdate`. In Motion (Framer Motion), let `useSpring` hold the pull and build the path with `useTransform`; `stiffness` is the tightness and `damping` how soon it is calm. CSS alone cannot do it: it can change a path's shape on hover, but it does not know where the pointer crossed.

## See also
- [Magnetic Button](../magnetic-button/) — a button that leans toward the pointer and springs back
- [Dot Grid Glow](../../07-ambient-background/dot-grid-glow/) — a grid of dots that lights up along the pointer's path
- [Hover Image Preview](../hover-image-preview/) — a list of names that shows a picture by the pointer
- [Border Draw](../border-draw/) — a line that draws itself around a button or a card
