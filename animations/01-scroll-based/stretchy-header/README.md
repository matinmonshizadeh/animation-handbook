# Stretchy Header

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/01-scroll-based/stretchy-header/)

## What it is
A stretchy header is a large picture at the top of a page that grows when you pull the page down past its start. The picture's top edge stays where it is and the rest of the page moves down, so the picture stretches to fill the space instead of leaving an empty strip. The page resists like rubber, and when you let go both spring back.

## When to use it
- Profile, artist and album pages that open with a wide picture
- Recipe, travel and event pages, where the picture sets the mood and a playful pull adds to it
- Mobile sites and web apps that should feel like a phone's own apps
- Anywhere the browser's own pull at the top would show a bare strip above the picture

## How it works
Two things move, both with transforms. The distance the finger has moved goes through a rubber formula that gives the distance the page moves; the body of the page moves down by that much, and the picture scales from its top edge so its bottom edge lands exactly there. The pull is only taken when the finger starts downward, so an upward swipe still scrolls:

```js
const resist = d => d > 0 ? GIVE * d * max / (max + GIVE * d) : 0;   // never gets past max

function put(view, p, stretches) {                 // p: how far the page is pulled
  const [pic, body] = view.children, open = Math.max(0, p);
  pic.style.transform = stretches ? 'scale(' + (1 + open / h) + ')' : 'translateY(' + p + 'px)';
  body.style.transform = 'translateY(' + p + 'px)';
}
```

The picture has `transform-origin: 50% 0` and `h` is its normal height, so a scale of `1 + open / h` makes it exactly `open` taller. `Math.max(0, p)` is what keeps the picture from getting smaller than its size when a bouncy spring swings past zero: the body goes a little too high for a moment, over the picture's lower edge, and the picture stays whole. The part of `put` without the stretch is Compare's first half, where the picture only slides.

Letting go starts a spring from wherever the page is, worked out from the elapsed time, so it runs the same on every screen. The keyboard and Show me feed a finger distance into the same formula. With "Goes soft as it stretches" on, a second copy of the picture, blurred once when it is drawn, fades in over the sharp one: only its opacity changes.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| How far it stretches | Medium | Where the pull stops, as a share of the box's height: a little is 18%, medium 40% and far 80%. The page only comes near it, because it resists more the closer it gets |
| How it goes back | Quickly | How the page returns when you let go: slowly takes about a second, quickly about a third of a second, and with a bounce it swings a little past its place and settles |
| Goes soft as it stretches | off | On, a blurred copy of the picture fades in as you pull and fades out on the way back; off, the picture stays sharp |

## Production notes
- **Only pull at the very top.** On a page that scrolls, take the drag only while the scroll position is 0 and the finger moves down. Everywhere else the browser's own scrolling must win.
- **Stop the browser's own pull.** `overscroll-behavior-y: contain` on the page turns off Chrome's pull-to-refresh on Android; with `none` it also drops the glow. iPhones already pull every page like rubber: there you can read the negative scroll position and only scale the picture, with no drag code at all.
- **Keep the touch.** `touch-action: pan-y` leaves scrolling to the browser, so once the pull is yours, call `preventDefault()` in a `touchmove` listener that is not passive, or the browser takes the finger back and cancels your pull.
- **Draw the picture larger than it is shown.** A picture scaled past its own size goes soft. Use one about one and a half times the size on screen, as this demo does by drawing it larger and scaling it down.
- **Never animate the height or an animated blur.** Both make the browser lay out or paint again in every frame. Scale the picture, and fade between a sharp and a blurred copy.
- **Reduced motion.** Here a pull fades to the stretched picture and back, with nothing sliding. Leaving the effect out is fine too: no content depends on it.
- **Library equivalents.** In Motion (Framer Motion), `drag="y"` with `dragConstraints` and `dragElastic` gives the rubber, and `useTransform` turns the drag into the scale. GSAP's Draggable with `edgeResistance`, or its Observer plugin, does the same. In CSS alone a scroll-driven animation can shrink a large header on scroll, but it cannot see a pull past the top.

## See also
- [Pull to Refresh](../../04-micro-interactions/pull-to-refresh/) — the same rubber pull, used to load new items
- [Cover Card to Fixed Header](../cover-card-to-fixed-header/) — a tall cover that shrinks to a slim bar as you scroll down
- [Hide-on-Scroll Header](../hide-on-scroll-header/) — a top bar that leaves on the way down and comes back on the way up
- [Solid Header](../solid-header/) — a see-through menu bar that turns solid as you scroll down
