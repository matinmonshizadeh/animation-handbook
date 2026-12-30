# Hover Image Preview

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/04-micro-interactions/hover-image-preview/)

## What it is
A hover image preview turns a plain list of names into a small gallery: point at a name and its picture pops up in a card beside the pointer. The card trails the pointer and leans a little as it moves, going to another name slides the next picture into it, and leaving the list takes it away. The list stays clean and quick to read, and the pictures are there for whoever wants a look.

## When to use it
- Portfolios and studio sites that list their projects by name
- Menus where each item has a mood or a place worth showing
- Team, artist or speaker lists, with a face for each name
- Indexes of articles, events or destinations that would be too heavy as a grid of pictures

## How it works
There is one card, not one per name. It is a window with hidden overflow, and inside it all the pictures are stacked in a strip as many times taller than the card as there are pictures. Going to the fourth name moves the strip up by three card heights, so the picture slides into view and nothing has to load.

Every frame, each value goes a share of the way to where it should be. The card's place, its side of the pointer, the strip and the lean are all eased this way, so a change of direction or a jump to another name never starts over. The share is worked out from the time that passed, so the card trails the same on every screen:

```js
const go = k => 1 - Math.pow(1 - k, dt / FRAME);   // FRAME = 1000 / 60
s.x += (goal.x - s.x) * go(.11);                   // the pointer, softly behind
s.o += (goal.o - s.o) * go(.16);                   // the card's side: right of the pointer, or left near the edge
s.p += (goal.p - s.p) * go(.19);                   // the strip: 0 is the first picture, 4 the last
```

The card never covers a name: its left edge stops just past the longest one. Near the right edge of the box, where the card no longer fits, its side value goes to the other side of the pointer and the card swings across.

```js
const left = Math.max(s.x + s.o, free);            // free: where the longest name ends, plus a gap
card.style.transform = `translate(${left}px, ${top}px) rotate(${s.r}deg)`;
strip.style.transform = `translateY(${-s.p * 20}%)`;   // five pictures: 20% of the strip each
```

The lean comes from the card's own speed, smoothed and held to 8 degrees. Arriving and leaving are CSS transitions on parts inside the card, so they never fight with the movement: Grows scales it up from its pointer side, Fades only fades it, and Slides open moves the window in from the side while the picture inside moves the other way by the same amount, so the picture stands still while it is uncovered. When the card has been away, it first jumps to its new place and picture, unseen, instead of flying across the list.

The names are buttons. A tap shows the picture beside the name, a second tap or a tap elsewhere puts it away, and the page still scrolls under a finger. Tab and the up and down arrows go through the names and Escape hides the card. Under reduced motion the picture appears beside the name at once, with no trailing, lean, growing or sliding.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| How it arrives | Grows | How the card comes in: grows scales it up from a third of its size in about half a second, slides open uncovers the picture from the pointer's side in 0.6 seconds, fades takes 0.3 seconds. Each leaves the same way in about 0.3 seconds |
| How it follows | Softly behind | Right with you keeps the card on the pointer in every frame, softly behind closes 11% of the distance in each 60th of a second, and stays by the name parks the card just past the names, level with the one you point at |
| Picture size | Medium | How large the card is: large is 62% of the list's height, or as wide as fits beside the longest name; medium is 82% of large and small 64% |
| Leans as you move | on | The card tilts up to 8 degrees with its speed and straightens as it stops; off, it stays straight |
| Dims the other names | on | The names you do not point at fade to about half strength, still easy to read; off, they stay bright and the name you point at only steps to the right |

## Production notes
- **Never cover the name.** A card centered on the pointer hides the word the visitor is reading. Keep a gap to the pointer, stop the card where the names end, and change sides near the edge of the window.
- **Let the pointer through.** The card needs `pointer-events: none`, or it catches the pointer when it slides under it and the list flickers between shown and hidden.
- **Have the pictures ready.** Load small versions of all of them when the list comes near the screen and decode them with `img.decode()`, or the first pass over the list shows an empty card. With more than about ten pictures, a strip gets very tall for a graphics card: stack the pictures on top of each other and fade or slide only the two that change.
- **Touch has no hover.** Show the picture on a tap, or put small pictures in the list on phones. If the names are links, a first tap that only shows the picture surprises people; an always visible thumbnail is safer there.
- **Do not put anything important only in the picture.** It is an extra: screen readers and people who read fast should get everything from the list itself.
- **Libraries.** GSAP's `gsap.quickTo(card, 'x', { duration: .6, ease: 'power3' })` is made for this kind of following, with a second one for `y` and one for `rotation`. In Motion (Framer Motion), feed the pointer into `useMotionValue` and `useSpring`, and show the card with `AnimatePresence`. CSS alone can show a picture at a fixed place beside each name, but it cannot follow the pointer.

## See also
- [Image Trail](../image-trail/) — pictures drop behind the pointer as it moves
- [Cursor Follower](../cursor-follower/) — a shape that follows the pointer itself
- [Magnifier Lens](../magnifier-lens/) — a round window that shows a picture up close
- [Tooltip Reveal](../tooltip-reveal/) — a small label that shows up beside a button
