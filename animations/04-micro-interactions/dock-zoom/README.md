# Dock Zoom

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/04-micro-interactions/dock-zoom/)

## What it is
A dock zoom makes a row of icons swell under the pointer: the nearest icon grows most, its neighbors a little less, and those farther away stay as they are. As the pointer moves along, the swelling travels with it like a wave. The icons grow upward and push the others aside, so none of them covers another.

## When to use it
- A toolbar with a handful of tools, where the icon being aimed at should be the easiest to hit
- A personal site whose links are a short row of drawn icons
- A drawing or photo app, where the tools sit in one tray at the edge of the screen
- An app menu or a launcher that has room to grow above it

## How it works
The size of an icon depends only on how far the pointer is from the place where that icon rests. A soft curve turns the distance into a size, 1 right at the pointer and 0 at the edge of the wave's reach:

```js
const hill = u => u >= 1 ? 0 : Math.cos(Math.PI * u / 2) ** 2;   // u: the distance as a share of the reach

for (let i = 0; i < n; i++) {
  size[i] = 1 + grow * on * hill(Math.abs(i - U) / reach);   // U: the pointer's place along the row, on: 0 to 1
  room[i] = pitch[i] + width[i] * (size[i] - 1);             // a bigger icon takes more room
}
```

Distances are counted in places (0 is the middle of the first icon, 1 the middle of the second), so narrow and wide icons get their fair share of the wave.

Then the places are added up from the pointer outward: the spot under the pointer stays where it is, and every icon to its left and right is moved by the room the ones before it need. Because the distance is always measured from the resting places, and never from where an icon has moved to, the result for one pointer place is always the same and nothing can shake.

The tray is made of three pieces. Its ends move, and its middle, which has only straight grain, is stretched between them. One frame loop eases two numbers by elapsed time: the wave's place toward the pointer, and its height up when the pointer comes in and down when it leaves. While the pointer moves, the wave trails it by a third of a place at most, so the tool under the pointer is always the big one. When the wave still stands somewhere else as the pointer comes in, it hurries over instead of leaping.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| How big the nearest gets | Medium | The size of the icon under the pointer: a little is 1.4 times, medium 1.8 times and very big 2.3 times its resting size |
| How far the wave reaches | Two on each side | How many icons grow along: its neighbors is one on each side, two on each side is two, and half the row is four, or three in the shorter row on phones |
| How it follows | Softly behind | Right with you keeps the wave under the pointer within a few hundredths of a second; softly behind lets it trail by up to a third of an icon and settle about a third of a second after the pointer stops |
| Shows names | on | On shows the name of the nearest icon above it; off shows no name |
| A press makes it hop | on | On makes the picked icon jump once and land with a small bounce, about half a second in all; off picks it without a jump |

## Production notes
- **Measure from the resting places.** Reading an icon's box while it is growing feeds the result back into the next frame, and the row starts to tremble. Measure once, and again on a resize.
- **Move and scale only.** Changing the width of the icons makes the browser lay out the whole row in every frame. Give each icon its largest size and scale it down at rest, so it stays sharp when it grows.
- **Leave room.** The row needs free space above it and at both ends. Work out the widest wave first and choose the resting size from it, above all on phones.
- **Touch.** There is no hover, so a finger that slides along the row raises the wave and letting go picks. Thin icons need a little more room between them there. Use `touch-action: pan-y`, so an up-and-down swipe still scrolls the page, and drop the pick when the browser cancels the pointer.
- **Keyboard.** Make the row one stop for Tab and let the arrow keys move along it, with the current icon announced to screen readers.
- **Reduced motion.** Make only the chosen icon larger, at once, with no wave and no hop.
- **Libraries.** With Motion (Framer Motion), `useTransform` turns the distance into a size and `useSpring` softens it. GSAP's `quickTo()` can ease the wave's place. In plain CSS, `:hover` with `:has()` can enlarge an icon and its direct neighbors in steps, but not follow the pointer between them.

## See also
- [Magnetic Button](../magnetic-button/) — one button leans toward the pointer
- [Dot Grid Glow](../../07-ambient-background/dot-grid-glow/) — dots swell by how close the pointer is
- [Tooltip Reveal](../tooltip-reveal/) — a small name appears over an icon
- [Dim the Others](../dim-the-others/) — the card you point at stays bright and the rest fade back
