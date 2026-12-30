# Zoom Through a Letter

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/01-scroll-based/zoom-through-letter/)

## What it is
A plain sheet with one very heavy word covers the screen, and the next picture shows through a hole in one of its letters. As you scroll, the sheet and the word grow from the middle of that hole until the letters have slid off on all sides and the picture fills the screen. Scrolling back flies out again.

## When to use it
- The opening of a page, where a title should lead straight into the first picture
- Film, music and event sites that begin with one strong word
- Product launches that move from a name to the thing itself
- Portfolios and stories, as a door between two chapters

## How it works
The box is sticky inside a track four boxes tall, so it stays in view for three boxes of scroll. The picture fills the box from the start. Over it lies a canvas with the sheet: a plain color, the letters, and an opening that is cut out, so the picture shows through it.

The scroll gives a number `t` from 0 to 1, and the sheet is drawn at `full ** t` times its size. A power is what makes the flight even: every step of scroll enlarges by the same share, while a plain `1 + t * full` would leap at the start and crawl at the end.

```js
const t = clamp((p - .03) / .69);              // p: how far the box has been scrolled
const e = fly === 'fall' ? t ** 2.2 : t;       // Slowly, then fast · Evenly
const z = full ** e;                           // 1 at the top, "full" when the opening is past the box

// The word grows around one fixed point: the middle of the hole
const k = f.k * z, x = f.x - point.x * k, y = f.y - point.y * k;
ctx.fillRect(0, 0, W, H);                      // the sheet
letters.forEach(c => shape(c, x, y, k)); ctx.fill();
ctx.globalCompositeOperation = 'destination-out';
shape(hole, x, y, k); ctx.fill();              // a real hole: the picture behind shows through
```

**Which point.** Only the point it grows from stays where it is; everything else slides away from it. The middle of the word lies in the thick side of the O, so growing from there pushes the hole out of the box and ends in front of a wall. When every letter is an opening, the hole of the O is the wall, and the point sits in a thick stroke of the N instead.

**How large.** `full` is measured and not guessed. For each point along the edge of the opening the demo works out how many times larger the word must be for that point to leave the box, and takes the largest number, about 13 to 19. It is measured again when the box changes its size.

**Sharp edges.** The letters are outlines, drawn again at each size. A picture of the word, or a text layer that the browser enlarges as an image, turns soft long before that.

**Arrival.** The picture starts 14% larger and comes to rest just after the last edge has left the box. After that the canvas is hidden, and the line of text comes in word by word. The largest flakes appear only once the opening has room for them, so none of them covers the small skater.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| What you look through | The hole in the O | Where the picture shows: the hole in the O leaves a cream sheet with solid letters and flies through the hole; the whole word is a red sheet where every letter is an opening, and flies through a thick stroke of the N |
| How you fly in | Evenly | How the scroll enlarges the word: evenly grows by the same share at every step; slowly, then fast has covered only about a fifth of the flight when you are halfway through it, then rushes at the end |
| The picture settles as you arrive | on | The picture starts 14% larger and shrinks to its own size as you arrive; off keeps it still |
| Snow keeps falling | on | Flakes drift down at three depths, in 11, 14 and 19 seconds for each pass; off leaves the air clear |

## Production notes
- **Choose the word for its hole**: one short word in the heaviest weight, with a round hole near its middle (O, D, 0, 8). A long word is small on a phone, and its hole then has to grow far more.
- **Put something in the hole**: place the picture so that its main subject stands behind the hole. It is all the visitor sees at first. Check a phone too, where the hole is small and a picture that fills the height is much too large for it. With the whole word the middle of the O is solid, so the demo moves its skater into the right side of the O.
- **Outlines from a font**: a font editor or a tool such as opentype.js gives a letter's outline. Remove places where an outline crosses itself, or they show up as small marks once they are cut out.
- **Without a canvas**: an SVG mask or a `clip-path` with the letter shapes, enlarged with `transform: scale()`, does the same. Test it in Safari and on phones, where large masks can stutter or turn soft.
- **Real text**: a drawn word says nothing to screen readers and search engines. Repeat it as text, as a heading where it is the title.
- **Stop when it is over**: once the opening has passed the box, hide the canvas. Nothing of the sheet is left to see, and it would still cost time on every step of the scroll.
- **GSAP**: ScrollTrigger with `pin` and `scrub`. Tween a plain number from 0 to 1 with `ease: "none"`, set `scale` to the full size raised to that number in `onUpdate`, and put `transformOrigin` in the hole. An `expo.in` ease on the scale itself hardly moves at first and rushes at the end, which is closer to Slowly, then fast.
- **Motion (Framer Motion)**: `useScroll` with `useTransform` for the size. Map the scroll to the exponent, then raise to the power, so the growth stays even.
- **Reduced motion**: flying forward is one of the stronger triggers of motion sickness. The sheet here keeps its size and fades out over the picture at the middle of the scroll.

## See also
- [Zoom Into Image](../zoom-into-image/) — a small window opens to fill the box, with no word around it
- [Fly-Through](../../06-3d-advanced/fly-through/) — the scroll flies you past many pictures, not through one hole
- [Portal / Tunnel Zoom](../../03-page-transitions/portal-zoom/) — a round opening grows to carry you to the next page
- [Infinite Zoom](../../06-3d-advanced/infinite-zoom/) — the view keeps diving into pictures inside pictures
