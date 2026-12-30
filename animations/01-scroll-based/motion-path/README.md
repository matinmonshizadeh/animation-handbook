# Motion Path

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/01-scroll-based/motion-path/)

## What it is

A motion path sends a small object along a curved line instead of straight from
one place to another. Here the line belongs to the scroll: a paper plane leaves
a window, circles a bell tower, passes under a bridge and lands in a mailbox as
you scroll. It turns its nose along the line, and scrolling back flies it home
again.

## When to use it

- Travel pages, where a plane, a boat or a car follows the route of the trip
- Story pages and "how it started" sections that lead the eye from one scene to
  the next
- Step-by-step guides, with one place on the line for each step
- Maps, delivery tracking and "how an order reaches you" sections

## How it works

The line is a chain of smooth curves. It is measured once, and again when the
box changes its size, into a table of 601 places at equal distances. Without
equal distances the plane would rush through long curves and crawl through
short ones.

```js
// S.X, S.Y, S.A and S.Z hold the place, the angle and the size at every step
S.place = u => {                      // u: 0 at the start of the line, 1 at its end
  const f = clamp(u, 0, 1) * N, i = Math.min(N - 1, Math.floor(f)), t = f - i;
  const r = T => mix(T[i], T[i + 1], t);
  return { x: r(S.X), y: r(S.Y), a: r(S.A), z: r(S.Z) };
};
plane.style.transform = `translate(${x}px, ${y}px) rotate(${a}deg) scale(${z})`;
```

The angle comes from the line just before and just after each place. It is
counted on through the loop (−90, −180, −270 …) and never starts again at 0, so
the plane does not spin back on itself when the loop is done.

The scroll gives a goal from 0 to 1. With Softly behind, a frame loop moves the
plane a share of the remaining distance in every frame, counted by elapsed time,
and stops once it has arrived. A jump, such as Back to top, puts the plane at its
new place at once.

The spire, the bridge and the front of the mailbox are drawn in a layer above the
plane, so it slips behind them without any change of order.

## Key parameters

| Parameter | Default | Effect |
|-----------|---------|--------|
| Shape of the line | With a loop | Gentle curves pass in front of the tower in long waves, with a loop goes once all the way around the bells, and zigzag flies straight pieces with small round corners |
| How it follows | Softly behind | Right with the scroll shows the exact place in every frame; softly behind closes 7% of the gap in each 60th of a second, so it glides on for about a second |
| The nose follows the line | on | On turns the plane along the line; off keeps it level, pointing to the right |
| Leaves a trail | on | On shows a dash about every 14px behind the plane; off shows the plane alone |

## Production notes

- **Measure in equal steps.** The position on a curve is not the distance along
  it. `path.getPointAtLength()` works by distance, but calling it in every frame
  is slow on long paths: read it once into a table.
- **Unwrap the angle.** `Math.atan2()` jumps from 180 to −180. Add or take away
  whole turns until each angle is close to the one before it, or the object spins
  around for one frame, and a soft follow makes that spin long.
- **Draw the object pointing right.** Then an angle of 0 is right for a line that
  goes to the right, and no extra turn is needed anywhere.
- **One transform.** Move, turn and scale in one `transform` on a layer of its
  own. Moving with `left` and `top` lays the page out again in every frame.
- **Draw it at its largest size.** The browser keeps the picture of a layer and
  stretches it, so a small object that is scaled up looks soft.
- **CSS can do it alone.** `offset-path` with `offset-distance` moves an element
  along a line, `offset-rotate: auto` turns it, and a scroll timeline
  (`animation-timeline: scroll()`) ties it to the scroll where the browser
  supports it. A `path()` does not scale with its box; `shape()` does.
- **Library equivalents.** GSAP has MotionPathPlugin (`autoRotate: true`) with
  ScrollTrigger's `scrub`, where a number such as `scrub: 0.5` gives the soft
  delay. In Motion (Framer Motion), animate `offsetDistance` with `useScroll` and
  `useSpring`.
- **Reduced motion.** The plane rests at five places along the line and fades
  from one to the next.

## See also

- [SVG Line Draw on Scroll](../svg-line-draw/) — the line draws itself instead of carrying something
- [Text on a Path](../../05-text-typography/text-on-path/) — letters follow a curved line
- [Scrollytelling](../scrollytelling/) — a picture changes as a story scrolls by
- [Fly-Through](../../06-3d-advanced/fly-through/) — the scroll flies you through the pictures
