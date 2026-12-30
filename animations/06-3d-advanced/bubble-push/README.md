# Bubble Push

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/06-3d-advanced/bubble-push/)

## What it is
A bubble push shows a few choices as round bubbles packed close together. Pressing one makes it swell and show a little more, and it shoves its neighbors aside, who shove theirs, so no bubble ever covers another. A gentle pull toward the middle keeps the group together, and it closes up again as soon as there is room.

## When to use it
- Picking topics or interests in the first steps of an app
- Tag and category pages where a handful of entries deserve more than a list
- Event programs and guides, where each choice opens to a place and a time
- Playful menus with up to about a dozen choices

## How it works
**Packing first, out of sight.** For every combination of sizes the page works out where each bubble belongs. It pulls all of them to the middle (less strongly sideways in a wide box, so the group fills it), pushes apart the ones that are too close, and repeats that a few hundred times before anything is drawn. The result is a tight group around the middle, with one place for each bubble (`hx`, `hy`).

**Then in sight, in fixed steps.** A press changes the size a bubble is on its way to and works out the new places. Every 60th of a second each bubble takes one step. Its size moves on a spring of its own, which gives the small overshoot; a pull draws it to its place, and a little further in as long as things move, so the group stays pressed together; and the share of speed it keeps decides how the group moves: it keeps 86% from step to step and glides, 95% and swings, or 72% and creeps (`f` holds the numbers of the chosen way to move):

```js
o.rv = (o.rv + (goal(i) - o.r) * f.s) * f.d;   // the size, on its own spring
o.r += o.rv;
o.vx = (o.vx + (o.hx + (cx - o.hx) * inward - o.x) * pull) * keep;
o.vy = (o.vy + (o.hy + (cy - o.hy) * inward - o.y) * pull) * keep;
o.x += o.vx; o.y += o.vy;
```

**Pushing apart.** Then every pair is compared. Where the middles are closer than the two radii and a small gap, both bubbles move apart by the missing distance, the lighter one more. Sixteen passes in a row let one push travel through the whole group, and the speed is read back from where each bubble ended up, so a pushed bubble keeps moving:

```js
for (let n = 0; n < 16; n++) for (const [p, q] of pairs) {
  const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || .01;
  const o = p.r + q.r + gap - d;                       // how much too close they are
  if (o <= 0) continue;
  const mp = 1 / (p.r * p.r), mq = 1 / (q.r * q.r), m = o / d / (mp + mq);
  p.x -= dx * m * mp; p.y -= dy * m * mp;
  q.x += dx * m * mq; q.y += dy * m * mq;
}
for (const o of bubbles) { o.vx = o.x - o.startX; o.vy = o.y - o.startY; }
```

**Dragging and the keyboard.** A dragged bubble follows the pointer and pushes the others with a much greater weight, but gives way before it would crush one against the edge. The pointer pulls less hard while the others have nowhere to go, and more passes are made while it holds one, so nothing overlaps there either. Let go, and the group packs itself again in its new order. Enter or Space presses the focused bubble, and the arrow keys give it a small push.

**Back to the start.** Bubbles that only push can never pass each other, so after a drag the pull alone could not bring back the first order. On Reset, when any two stand on the wrong sides of each other, all of them stop pushing and glide straight through each other to their first places; there they start to push again.

**A tight group.** With a very large bubble the others can jam before they reach their places. When the group hardly moves anymore, the places are set to where the bubbles stand, so it comes to rest there and nothing jumps later. If two would still lie over each other, which can happen in a narrow box, the group goes back to its first order instead.

**Drawing.** Each bubble is a real button, laid out at its largest size and moved and scaled with one transform, so its picture and words stay sharp when it grows. The picture is drawn between the last two steps, which keeps slow motion and fast screens even. While a bubble changes size the browser only stretches its picture, which is light; once the size is reached it is drawn anew. The loop stops when all is calm and whenever the box is out of view.

**The drift** needs no steps: a slow CSS animation sways the whole group a few pixels, and another moves each bubble by less than half the gap between two, so they never touch. It begins when the visitor comes to the box, or after a quiet moment.

**When there is not room for everyone.** With several big bubbles all of them first get a little smaller, down to four fifths, and then the big ones grow less far; the words never go below 12px.

**Reduced motion.** The steps run at once, out of sight, and the new sizes and places show with a short fade. The drift is off.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| How big it grows | Medium | The size of a pressed bubble beside its small size: a little is 1.3 times, medium 1.55 times and huge twice, or less when there is no room for that |
| How the others move | Springy | How strongly the middle pulls and how soon a moving bubble slows down: softly glides to a stop, springy pulls about twice as hard and swings past its place, and heavily pulls a third as hard and creeps, while the pressed bubble also swells more slowly |
| How many can be big | One at a time | One at a time makes the last big bubble small when another is pressed; as many as you like leaves each one big until it is pressed again |
| The bubbles drift gently | on | On sways the whole group a few pixels in 9 seconds, and each bubble a pixel or two on its own, from the moment the visitor comes to the box; off holds it still |

## Production notes
- **Libraries**: d3-force does the same job with `forceX`, `forceY` and `forceCollide`, and copes with hundreds of circles; Matter.js adds walls, throwing and other shapes. GSAP and Motion (Framer Motion) can spring one size, but the pushing between neighbors still needs a simulation or places worked out beforehand.
- **Not for CSS alone**: a grown circle in a grid or a flex row moves whole rows and columns, not its real neighbors.
- **Leave spare room**: when the circles fill more than about 60% of the box, they jam and start to overlap. Limit how many can be big, or shrink all of them, as this demo does.
- **Buttons, not pictures**: a canvas would be lighter, but real buttons bring focus, Enter and Space, and screen readers for free. Say which ones are big with `aria-pressed`.
- **A press or a drag**: the demo counts a press only if the pointer moved less than 8px; a finger that moves up or down still scrolls the page (`touch-action: pan-y`).
- **Many bubbles**: comparing every pair is fine for a dozen; above about a hundred, sort them into a grid first.

## See also
- [2D Physics](../physics-2d/) — balls that fall, bounce and pile up, with gravity instead of a pull to the middle
- [Dock Zoom](../../04-micro-interactions/dock-zoom/) — icons in a row swell under the pointer and make room for each other
- [Dim the Others](../../04-micro-interactions/dim-the-others/) — the others step back by fading instead of moving
