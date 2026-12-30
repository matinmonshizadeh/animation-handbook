# Scroll Tilt

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/01-scroll-based/scroll-tilt/)

## What it is

A scroll tilt starts with a large picture lying back, tilted away from you and in
shade. As you scroll to it, the picture turns up around one line, often its bottom
edge, until it faces you straight on, in full light. The scroll moves it, so
scrolling back lays it down again.

## When to use it

- The top of an app or product page, where one large screenshot should make an
  entrance and then be read
- Case studies that open with a picture of the finished work
- Launch pages with a short headline above a single picture

## How it works

The parent holds the `perspective`; the picture is one element inside it. The
scroll position gives one number, `e`, from 0 (lying) to 1 (standing), and that
number sets the turn, the size and the light together:

```js
const t = clamp(q / .6);                          // q: how far the box has scrolled; it stands at 60 percent
const e = t * (.45 + .55 * t * (3 - 2 * t));      // starts at once, slows down at the end
app.style.transform =
  `translate3d(0,${hinge * h}px,0)
   rotateX(${tilt * (1 - e)}deg) scale(${1 - (1 - small) * (1 - e)}) translateY(${-hinge * h}px)`;
shade.style.opacity = .42 * (1 - e);              // a dark layer over the picture
```

`hinge` is where the picture turns: 1 is the bottom edge, .5 the middle and 0 the
top edge. The two `translate` steps move that line to the point the turn happens
around and back again, which does what `transform-origin` does but can also ease
from one edge to another when the setting changes.

Around its bottom edge the picture only turns, because its top drops away from
the headline by itself. Around the middle or the top edge it would cover the
headline, so it starts lower, rises with the headline first and turns once its
line has nearly reached its place. After that the line keeps still, which is what
lets the eye read it as a hinge. When a leaning picture would come too near and
stick out of the box, `pose()` puts it a little farther away.

The scene is a sticky box, so it stays in view for the whole scroll. `q` does not
jump to the scroll position: in every frame it closes a fifth of the gap, worked out from
the elapsed time, which smooths out the steps of a mouse wheel. After the picture
stands, the rest of the scroll sails the boat along its route.

## Key parameters

| Parameter | Default | Effect |
|-----------|---------|--------|
| How flat it starts | Medium | How far the picture leans back at first: a little is 50 degrees, medium 61 and almost flat 73, where 90 would be lying completely flat |
| Where it turns | Bottom edge | The line that works as the hinge: around the bottom edge the top comes up; with the middle or the top edge the picture first rises, then both halves turn, or the bottom swings down and away from you |
| Grows as it stands up | on | On, it starts at four fifths of its size and ends at full width. Off, it starts at full size, or as large as the box can hold |
| Light slides over it | on | On, a soft shine crosses the picture from left to right while it turns. Off, it only gets lighter |

## Production notes

- **Put the perspective on the parent.** `perspective` on the picture itself does
  nothing to it. About three times the height of the visible part looks natural;
  a smaller number bends the picture like a wide lens.
- **Draw it at its final size.** Make the element as large as it ends and scale it
  down at the start. A small picture scaled up stays soft, and a screenshot is
  there to be read.
- **Standing before the middle.** The visitor wants to look at the picture, not
  chase it. Finish the turn early and leave some scroll where nothing turns.
- **A board with an edge.** The thin front edge is a second element with the same
  turn plus a quarter turn of its own. It lies beside the picture, not inside it, so
  the picture can cut its rounded corners and needs no `transform-style: preserve-3d`.
- **Darken with a layer.** A dark layer whose opacity changes costs almost
  nothing; a `brightness()` filter on a large picture is drawn again in every frame.
- **Library equivalents.** GSAP ScrollTrigger does it with `scrub: .3` and a tween
  of `rotationX`, `scale` and `transformOrigin`. In Motion (Framer Motion) use
  `useScroll` with `useTransform`, and `useSpring` for the soft delay. CSS
  scroll-driven animations (`animation-timeline: view()`) do the turn with no
  script where the browser supports them.
- **Reduced motion.** The picture stands from the start. A dark layer keeps the
  headline readable over it; the headline and then the layer fade as the box
  scrolls, and nothing moves.

## See also

- [Scroll-Driven 3D Rotation](../../06-3d-advanced/scroll-driven-3d-rotation/) — an object turns in space as you scroll
- [Zoom Into Image](../zoom-into-image/) — the scroll moves you into a picture
- [Parallax 3D Tilt](../../06-3d-advanced/parallax-3d-tilt/) — a card leans toward your pointer
- [Scrub Animation](../scrub-animation/) — the scroll plays an animation forward and back
