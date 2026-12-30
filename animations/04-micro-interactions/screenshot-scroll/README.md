# Screenshot Scroll

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/04-micro-interactions/screenshot-scroll/)

## What it is
A screenshot scroll shows a whole long page inside a small card. The card holds one tall picture of the page and shows only its top, like a window; when the visitor points at the card, the picture slides up until its end shows, and it slides back when they leave. People can look through a website in a few seconds without opening it.

## When to use it
- Galleries of websites, landing pages or email designs
- Template and theme shops, where buyers want to see more than the first screen
- Case studies and portfolios that show finished pages
- Theme pickers, where each choice is a whole page
- Long documents, menus or posters shown as cards

## How it works
Each card has a window with hidden overflow and, inside it, one tall picture as wide as the window. The distance it can slide is the picture's height minus the window's. One transform moves the picture; the card itself never scrolls. The smallest version is a transition whose time comes from the length:

```js
const way = picture.offsetHeight - box.offsetHeight;       // box is the window; this is how far the end is from showing
picture.style.transitionDuration = way / 220 + 's';        // the same pace for every length
card.onpointerenter = () => picture.style.transform = `translateY(${-way}px)`;
card.onpointerleave = () => picture.style.transform = 'none';
```

A transition starts again from a standstill each time it is turned around, so the demo keeps a place and a speed for every card and moves both by the time that has passed since the last frame. The page gets up to speed in a moment, holds an even pace and eases into its goal, and a pointer that leaves halfway only changes the goal:

```js
// c is the card: c.y is how far its page has slid, c.v its speed, c.way the whole way
// d is 1 for down and -1 for up, left is how far the goal still is, dt the seconds since the last frame
// top is the chosen pace, GRIP how long the page takes to get up to it, soft how far before the goal it starts to slow down
let w = c.v * d;                                                      // speed toward the goal
w += (top - w) * (1 - Math.exp(-dt / GRIP));                          // up to speed
w = Math.min(w, top * Math.min(1, Math.pow(left / soft, 2 / 3)));     // easing into the goal
c.v = w * d;
c.y = Math.max(0, Math.min(c.way, c.y + c.v * dt));                   // the new place
```

The scroll bar is a small rounded box moved by the same share of its own track. With stops, the goal is the start of the next section (or halfway, when no section starts well before the end), and a short timer sets the one after it. Each card is a button: a tap or a click turns the page around, keyboard focus starts it, and the up and down arrows move it by hand.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| How fast it scrolls | Normal | The pace, the same for every page: on a card 260 pixels wide, slow is 130 pixels a second, normal 220 and fast 380; going back up is twice as fast |
| How it moves | In one go | In one go slides to the end without stopping; stops at each part waits about two thirds of a second at the start of each section, or once halfway when the card shows most of the page |
| When you leave | Goes back up | Goes back up returns the page to its top; stays there leaves it where it is, and the next visit goes on from that place, or back up when it had reached the end |
| Shows a scroll bar | on | A small bar at the card's edge shows how long the page is and how far it has come; off hides it |

## Production notes
- **Take the time from the length.** One fixed time makes a long page race and a short one crawl. Divide the distance by a pace, and measure again when the card changes size or the picture has loaded.
- **Do not shrink the page to fit.** A whole page squeezed into a card is a thin strip nobody can read. Keep the picture as wide as the card and let it run past the bottom.
- **Mind the picture's weight.** A full-page screenshot is large. Save it at twice the card's width at most, as WebP or AVIF, load it lazily, and cut very long pages; phones may refuse pictures more than about 4,000 pixels tall or draw them blurred.
- **Move it with a transform.** Animating `background-position` or `object-position`, a common way to build this, repaints the picture on every frame. Scrolling the card instead traps the visitor's wheel and finger.
- **Touch and keyboard.** Nothing hovers on a phone: let a tap start the page and another bring it back. If the card is also a link, put the link under it, or the tap opens the page before anyone has seen it slide.
- **Reduced motion.** Fade a second copy, already at the end of the page, over the first.
- **Libraries.** With GSAP, `gsap.to(picture, { y: -way, duration: way / 220, ease: "power1.inOut" })` and `reverse()` on leaving; in Motion (Framer Motion), `whileHover={{ y: -way }}` with the same worked-out duration. Many page builders sell it as an image scroll block.

## See also
- [Hover State Animation](../hover-state/) — smaller ways a card can react to the pointer
- [Magnifier Lens](../magnifier-lens/) — a lens shows part of a picture up close
- [Ken Burns Effect](../../07-ambient-background/ken-burns/) — a photo larger than its frame drifts slowly
- [Hover Image Preview](../hover-image-preview/) — pointing at a name shows its picture
