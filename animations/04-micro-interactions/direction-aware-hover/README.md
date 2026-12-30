# Direction-Aware Hover

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/04-micro-interactions/direction-aware-hover/)

## What it is
A direction-aware hover notices which side of a picture the pointer comes in through and brings a colored panel in from that very side. When the pointer leaves, the panel goes out where the pointer went. Moving over a grid of pictures, the panels run after the pointer from one picture to the next, so the grid seems to answer the hand.

## When to use it
- Portfolios and picture grids where the name should stay hidden until somebody points at a picture
- Team pages, with a face at rest and the name and role on the panel
- Shop categories and collections with one strong picture each
- Any row of tiles that people sweep over, as neighboring panels then move as one

## How it works
Each card is a window with hidden overflow. The picture lies at the bottom, the panel above it, and at rest the panel is moved one whole panel out of the window. The interesting part is choosing the side.

Draw the two diagonals of a card and they cut it into four triangles, one for each side. A point belongs to the side whose triangle it lies in. No angles are needed: measure how far the point is from the middle, in card widths and in card heights, and the larger of the two decides.

```js
function sideOf(r, p) {                      // 0 top, 1 right, 2 bottom, 3 left
  const u = (p.x - r.x) / r.w - .5;
  const v = (p.y - r.y) / r.h - .5;
  return Math.abs(u) > Math.abs(v) ? (u > 0 ? 1 : 3) : (v > 0 ? 2 : 0);
}
```

A fast pointer is only reported every few hundredths of a second, so its first point inside a card can already be near the far side. The demo therefore draws a line from the last point to the new one, works out where that line crosses the edge of each card, and asks for the side of that crossing. Cards the pointer jumped over completely get their entry and their exit too, which is what makes a quick sweep look like a wave.

On entry the panel is first placed outside the chosen side, without any animation, and then sent to the middle. On exit it is sent outside the side the pointer left through. Its place is a spring that never overshoots and keeps its speed when the target changes, so a pointer that turns around halfway turns the panel around too, with no jump:

```js
const e = Math.exp(-w * dt), d = x - target, k = (v + w * d) * dt;   // w: 12 at normal speed
x = target + (d + k) * e;
v = (v - w * k) * e;
```

Pushes the picture out gives the picture the same spring, one card ahead of the panel, on a background three cards wide so no gap can open. Swings like a door turns the panel around the crossed edge instead of sliding it. The words sit in a layer of their own above the panel and move with it; when they come a little later, each line waits, then slides in from the same side.

The pieces are buttons. Tab and the arrow keys move from one to the next and the panel comes from the side the focus came from; Enter opens or closes it and Escape closes it. A tap brings the panel in from the side nearest to the finger, and the next tap takes it out. Under reduced motion the panel fades in and out in its place.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| How it comes in | Slides over | What the panel does at the edge you cross: slides over moves it across the picture, which leans aside by a small step; pushes the picture out moves both together; swings like a door turns the panel a quarter turn on that edge, and a door that is still opening when the pointer leaves swings back on the edge it came from |
| How much it covers | All of it | All of it fills the card; half of the picture stops the panel in the middle, on the side you came from |
| Speed | Normal | How long the panel takes to be nearly in place: slow is about 0.9 seconds, normal about half a second and fast a little over a quarter of a second |
| The words come a little later | on | The name starts about 0.2 seconds after the panel, and the line below it about a tenth of a second after the name; off, the words ride in on the panel |

## Production notes
- **Use the crossing point, not the first point inside.** Handlers for `mouseenter` that look only at the event's own position guess wrong when the pointer is quick, most of all on small cards. Keep the last pointer position and intersect the line.
- **Never restart from outside.** If a panel is still on its way out when the pointer returns, start from its present place. CSS transitions do this for you as long as you do not reset the start position; with keyframe animations the panel jumps.
- **Set the start without a transition.** With CSS classes, put the panel outside the new side with `transition: none`, read a layout value such as `offsetWidth`, and only then turn the transition on. Without that step, the panel cuts across the card from its old side.
- **Do not hide what people need.** On touch screens there is no hover, so show the name below the picture on phones or open the panel on a tap. If the card is a link, a first tap that only opens the panel surprises people.
- **Keep the names readable without the panel.** Keep the text in the page for screen readers and for search, moved out of sight instead of removed.
- **Libraries.** With GSAP, place the panel outside the side with `gsap.set` only when it is at rest out there, then call `gsap.to(panel, { xPercent: 0, yPercent: 0, overwrite: true })`; it goes on from where the panel is. In Motion (Framer Motion), pass the side to `variants` through `custom`. CSS alone can do it with four invisible triangles over each card and one hover rule for each, which works but gets hard to maintain.

## See also
- [Hover State Animation](../hover-state/) — cards that lift, glow or zoom when you point at them
- [Hover Image Preview](../hover-image-preview/) — a picture that pops up beside the pointer
- [Dim the Others](../dim-the-others/) — the card you point at stays bright while the rest step back
- [Gray to Color](../gray-to-color/) — pictures that get their color back under the pointer
