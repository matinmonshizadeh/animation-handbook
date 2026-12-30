# Push Menu

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/04-micro-interactions/push-menu/)

## What it is
A push menu is a side menu that moves the whole page over to make room for itself. The menu and the page travel together, as if they were one long sheet seen through the screen, so the menu covers nothing and a strip of the page stays in view. A press on that strip brings the page back.

## When to use it
- Phone and tablet apps, where the menu needs most of the screen and people should still see where they came from
- Dashboards with a list of sections that opens and closes many times a day
- Portfolios and media sites that want a bold menu with a few large words

It suits a short list of places to go. A site with three links can simply show them, and a very wide table loses the side people were reading when the page moves.

## How it works
The menu waits outside the box, right beside the page. One number, `--p`, says how far it is open, and both parts work out their place from it: the menu starts one menu width outside and the page moves by that same width, with the same duration and the same easing, so their edges never part.

```css
.menu {
  width: var(--mw);
  transform: translateX(calc((var(--p) - 1) * 100%));   /* 0: waits outside, 1: in view */
  transition: transform 600ms cubic-bezier(.34, .5, .12, 1);
}
.page {
  transform-origin: 0 50%;                               /* the edge next to the menu */
  transform: perspective(190cqw) translateX(calc(var(--p) * var(--mw)))
             rotateY(calc(var(--p) * var(--turn))) scale(calc(1 - var(--p) * var(--less)));
  transition: transform 600ms cubic-bezier(.34, .5, .12, 1);
}
```

Slides aside leaves `--turn` and `--less` at zero. Slides and shrinks sets the second, Turns like a door sets the first (and a little of the second). Since the page turns and shrinks around the edge next to the menu, that edge always moves by exactly the menu's width. The shadow and the darkness are two layers of their own that only change their opacity. The words start a little to the side, unseen, and follow one after another; when the menu closes they ride out with it.

```js
function set(on) {
  scene.style.setProperty('--p', on ? 1 : 0);
  scene.classList.toggle('open', on);
  button.setAttribute('aria-expanded', on);
  menu.inert = !on;                        // out of reach while it waits outside
}
```

A sideways drag switches the transitions off and sets `--p` from the finger: the distance moved divided by the menu's width. Let go past about halfway, or with a flick, and the menu closes; otherwise the page slides back to where it was and the menu stays open. A drag that starts up or down is left to the page. When the visitor opens the menu, the focus moves to its first word; Tab goes around the words and the button, the up and down arrow keys move between the words, and Escape closes the menu and gives the focus back to the button. Under reduced motion the new picture fades in over the old one and nothing slides.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| What the page does | Slides aside | Slides aside keeps the page at full size; slides and shrinks also makes it about a sixth smaller; turns like a door swings its far side back by about 30 degrees |
| Which side | Left | The edge the menu comes in from; the page moves toward the opposite side, and the menu button sits in the corner on that side |
| Speed | Normal | How long the menu and the page take to move: slow is 950ms, normal 600ms and fast 360ms |
| The page goes darker | on | On lays a dark, see-through layer over the moved page, about a quarter as dark as full black; off leaves its colors as they are |
| The words come one by one | on | On lets each word come in a moment after the one above it; off brings all of them in together with the menu |

## Production notes
- **Scroll position:** a transform on the page's wrapper makes every fixed element inside it stick to the wrapper instead of the screen. Keep fixed headers outside the wrapper, or make the wrapper itself the scroller, and stop it from scrolling while the menu is open.
- **One layer:** move one wrapper, not the header, the content and the footer one by one. `will-change: transform` on the wrapper helps while the menu moves; on a very long page set it on opening and take it off afterward, since it keeps a picture of the whole page in memory.
- **Never animate the width:** pushing the page by growing a sidebar, or by a margin, lays the whole page out again on every frame, and the text wraps anew as it goes.
- **Reachable or not:** the waiting menu has to be out of the Tab order (`inert`), and the page behind the open menu too. The button says whether the menu is open with `aria-expanded`.
- **Touch:** `touch-action: pan-y` leaves scrolling to the browser and gives sideways drags to the script. Do not start the gesture at the very edge of the screen, where phones use it to go back.
- **Libraries:** with GSAP, put the menu and the page in one timeline at the same position with the same ease; Draggable adds the swipe. In Motion (Framer Motion), drive both from one motion value with `useTransform`. The effect itself needs neither.

## See also
- [Drawer / Panel Slide](../drawer-slide/) — a panel that lies over the page instead of moving it
- [Hamburger Menu Toggle](../hamburger-menu-toggle/) — the three lines that turn into a cross
- [Mega Menu](../mega-menu/) — a wide panel under the words of a menu bar
- [Modal Expand](../modal-expand/) — a window that grows out of the button you pressed
