# Swirl to Clear

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/01-scroll-based/swirl-to-clear/)

## What it is

A picture arrives twisted into a whirl, as if somebody had just stirred it, and
the scroll turns it back until it lies clear. The middle is turned the most and
the edge not at all, with a smooth change between, so the picture winds up like
water going down a drain and nothing in it tears.

## When to use it

- Photo stories, where each large picture should be an event of its own
- Food, drink and perfume sites: anything that is stirred, poured or mixed
- Album, book and film pages that open with one strong picture
- The start of a new section on a long page

## How it works

The picture's box stays in place (`position: sticky`) while a taller track
scrolls behind it, so the visitor's scroll turns the picture and does not carry
it away.

The picture itself never changes. Each point of the screen only looks up its
color in a different place: the place it would have if it were turned around the
middle by an angle. The angle is full in the middle and falls to zero at the
edge of the swirl:

```glsl
vec2 p = (gl_FragCoord.xy - uMid) * vec2(1., -1.) / uBowl;  // the middle is 0 0
float r = length(p), near = max(0., 1. - r / uReach);
float a = uTurn.x * near * near;                            // most in the middle, nothing at uReach
mat2 turn = mat2(cos(a), sin(a), -sin(a), cos(a));
color = texture(uA, turn * p / (2. * uSize) + .5);
```

Because `near` is squared, the turn ends softly at the edge, and no line shows
where the swirl stops. A point keeps its distance from the middle, so round
things around the middle, such as the rim of the bowl, stay round.

The scroll position gives one number from 1 (swirled) to 0 (clear), and that
number is all that changes:

```js
const a = (1 - clamp(s / .55)) ** 1.6;  // s: how far the box is scrolled, 0 to 1
```

The power makes it start turning at once and come to rest softly. From 55
percent of the scroll on, `a` stays 0 and the picture lies still. For the next
picture the number goes up to 1 again and back, and near the top the second
picture opens from the middle outward while both are twisted alike.

The bowl of soup is drawn once by the page itself into a canvas and sent to the
graphics chip as a texture. After that a frame is a single triangle, and one is
drawn only when the scroll has moved. Without WebGL 2 the page draws the same
canvas as about a hundred thin rings, from the outside in, each turned by its own
angle, and once more with finer rings when the scroll rests.

## Key parameters

| Parameter | Default | Effect |
|-----------|---------|--------|
| How strong the swirl is | One turn | How far the middle is turned at the top of the scroll: half a turn is 210 degrees, one turn is 410 and two turns is 760. Each is a little more than its name, so that the middle never starts upright |
| How far it reaches | The whole picture | Where the turning ends: only the middle stops just inside the rim of the bowl, the whole picture reaches almost to the corners |
| After it is clear | It stays clear | It stays clear lies still for the last 45 percent of the scroll; swirls into the next picture clears a little sooner, winds up again and unwinds into the empty bowl |
| Comes closer as it clears | on | The swirled picture starts at 84 percent of its size and grows to full size while it turns back; off keeps one size |

## Production notes

- **Give the picture some spare room.** A turned point near the top edge reads
  the picture far to the side, or above it. The demo draws more table than the
  box ever shows. With a photo, keep the swirl inside the shorter side or let
  the picture repeat as a mirror image past its edge.
- **Tight whirls need good filtering.** Where the picture is wound up, many of
  its points fall on one point of the screen and fine lines flicker. Mipmaps
  with anisotropic filtering (`EXT_texture_filter_anisotropic`) keep them sharp;
  mipmaps alone turn them soft.
- **Do not swirl text or faces.** Headlines stay as page text over the canvas:
  always readable, selectable and there for screen readers. A twisted face is
  rarely what a brand wants.
- **A lost context.** Phones can take the graphics chip away from a page in the
  background. Listen for `webglcontextlost`, prevent its default, show the
  picture another way until it is back (the demo draws its rings), and send it
  again on `webglcontextrestored`.
- **Photos from another address** need CORS headers, or the browser refuses to
  use them as a texture.
- **Library equivalents.** GSAP ScrollTrigger with `scrub` can drive the one
  number, and so can `useScroll` in Motion (Framer Motion). The bending itself
  needs a small shader, by hand or in Three.js, PixiJS (its Twist filter) or
  OGL. CSS alone cannot bend a picture like this; an SVG displacement filter
  comes near, but is slow at this size.
- **Reduced motion.** Nothing turns and nothing grows: the swirled picture
  stands still and fades into the clear one at about a third of the scroll.

## See also

- [Water Ripple](../../06-3d-advanced/water-ripple/) — ripples bend the picture where you touch it
- [Image Distortion on Hover](../../06-3d-advanced/image-distortion-hover/) — a picture bends around the pointer
- [Zoom Into Image](../zoom-into-image/) — the scroll takes you closer into one picture
- [Zoom Through a Letter](../zoom-through-letter/) — the scroll flies you through a letter into the picture behind
