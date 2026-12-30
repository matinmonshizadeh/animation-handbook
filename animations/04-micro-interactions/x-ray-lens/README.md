# X-Ray Lens

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/04-micro-interactions/x-ray-lens/)

## What it is
An x-ray lens lets people look inside a picture: a window follows the pointer and shows a second picture of the same thing, such as its inner parts, exactly where the first one hides them. The two pictures have the same size and outline, so an edge that starts on the outside goes on in the window. Only the window moves; the picture in it stands still.

## When to use it
- Product pages that show what is under the cover: electronics, shoes, bags, engines
- Repair and tech sites that point at a part inside a closed case
- Teaching: a body and its bones, a building and its frame, a painting and the sketch under it
- Before-and-after pictures, when people want to check one spot at a time

## How it works
It looks like a hole with the inside behind it, which is how See inside draws it. It is built the other way around: the inside picture lies on top of the outside one, cut to a round window. Two transforms do all the work: the window moves to the pointer, and the picture in it moves back by the same amount, so it seems to stand still on the case:

```js
glass.style.transform  = `translate(${x - R}px, ${y - R}px) scale(${s})`;            // x, y: the pointer; R: the window's radius
behind.style.transform = `translate(${R - x / s}px, ${R - y / s}px) scale(${1 / s})`; // s: how open it is, 0 to 1
```

The same pair opens and closes the window: the window grows from nothing to its size while the picture in it shrinks back by the same factor, so what you look at never changes size. Holding the button down lets the window grow on until it reaches the farthest corner. The rim is a disc a little larger than the window, drawn behind it, so it stays equally thin while the window grows.

One frame loop moves the window by the time that has passed, with a spring that never swings past its goal, and stops when all is at rest. "Right with you" puts the window on the pointer at once; "Softly behind" lets the same spring bring it there. When the window is already open somewhere else as the pointer comes in, it catches up quickly instead of leaping across. A finger shows the window just above itself, so it does not cover what it points at, and opens it wide when it stays still; near the top the window stops at the edge instead of changing sides. A tap opens the window on that spot for a second and a half. From the keyboard the picture takes focus, which shows the window in the middle; the arrow keys move it (Shift for bigger steps), Enter held down opens it wide and Escape puts it away. Under reduced motion the window appears, moves and opens without growing or gliding.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| Window size | Medium | How wide the window is: small is about a fifth of the suitcase's width, medium about a third and large a little over two fifths |
| Edge | Clear ring | Clear ring has a thin, pale rim; soft has no rim and fades out over its outer half, like a flashlight |
| How it follows | Right with you | Right with you stays on the pointer; softly behind glides after it and arrives about half a second later |
| Opens wide while you press | on | While the button, Enter or a still finger is held, the window grows until the whole inside shows; off, a press does nothing |

## Production notes
- **Line the pictures up first.** The effect lives on the edges that go on through the window. Export both pictures from one file, at one size, and give them the same box and the same fit; a shift of a few pixels already looks wrong.
- **Do not fix the inside picture to the window.** A background that travels with the window shows the same patch everywhere, as the first half of Compare does. Move it back by the window's own offset in the same frame.
- **A clipped copy works too.** `clip-path: circle(80px at 50% 40%)` on a full-size inside picture gives the same view with one property; it is repainted when it changes, so measure it on a phone with large photos. A mask with a radial gradient gives the soft edge.
- **Load both pictures.** Fetch the inside picture before the pointer arrives, or the first look is an empty hole.
- **Touch and keyboard.** Put `touch-action: none` on the picture only, so a drag moves the window and the page still scrolls around it. Give the picture focus, arrow keys and a name that says what is hidden.
- **Libraries.** GSAP's `quickTo` and Motion's `useSpring` (Framer Motion) give the soft follow; the window itself needs neither.
- **Reduced motion.** Show the window at once and let it jump, without growing or gliding.

## See also
- [Magnifier Lens](../magnifier-lens/) — a lens shows the same picture, only bigger
- [Before/After Slider](../before-after-slider/) — a line dragged across two pictures uncovers one over the other
- [Spotlight Hover Glow](../spotlight-hover/) — a light follows the pointer across cards
- [Cursor Follower](../cursor-follower/) — a shape trails the pointer, from the keyboard too
