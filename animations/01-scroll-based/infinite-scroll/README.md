# Infinite Scroll

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/01-scroll-based/infinite-scroll/)

## What it is

Infinite scroll keeps adding cards to a list as you near its end, so there is no next page to open. The next group is asked for a little before you get there and shows gray shapes until it arrives. Your place in the list never moves; only the end of it does.

## When to use it

- Feeds of posts, photos or short videos, where people browse without looking for one thing
- Photo walls and mood boards that are fun to wander through
- Search results and news lists on phones, where small page numbers are hard to press
- Long activity lists and logs that would be slow to load in one go

## How it works

The first group of cards is on the page from the start. An invisible line lies in the list, most of a box above its end, and an IntersectionObserver tells the script when that line comes into view. In the demo the line is an empty element that reaches down to the end of the list, so a jump right past it (the End key) still finds it in view.

```js
const eye = new IntersectionObserver(entries => {
  if (entries[entries.length - 1].isIntersecting) load();
}, { root: scroller });

function load() {
  if (busy) return;             // one group at a time
  busy = true;
  addGroup('load');             // four gray shapes, the size of the cards to come
  timer = setTimeout(land, 700); // the demo only pretends to fetch
}

function land() {
  busy = false;
  fillGroup();                  // the shapes turn into cards
  say.textContent = '4 more birds, ' + total + ' in all';
  moveLine();                   // to its place above the new end
  eye.disconnect();
  eye.observe(line);            // ask again: is the line still in view?
}
```

The last two lines matter. An observer reports only changes, so a line that is still in view after a group has landed would never report again and the list would stop.

New cards are only ever added at the end, and the gray shapes have exactly the size of the cards, so nothing the visitor is looking at moves. Groups more than about one and a half boxes away are emptied and keep their height; they are filled again before they come back into view. A card plays its arrival the first time it is in view, with a transform and opacity only:

```css
.group.out { height: var(--g); }   /* taken out, its room kept */
.slot.wait .card { opacity: 0; }
.slot.rise .card { animation: rise .56s cubic-bezier(.18, .84, .28, 1) var(--d, 0s) both; }
@keyframes rise { from { opacity: 0; transform: translateY(38px); } }
```

Show me scrolls the box itself: a fingertip drags the list for a moment, lets go, and the list glides on, slowing down. Its place comes from the time since the flick began, so it takes as long on a 120 Hz screen as on a 60 Hz one. When groups load early, each flick stops where the gray shapes just peek in at the bottom; they turn into birds there, and the next flick goes on to them. Each run starts again from the first four cards. Under reduced motion the box goes on in steps without gliding, new cards simply appear, and the list then goes back to where it was.

## Key parameters

| Parameter | Default | Effect |
|-----------|---------|--------|
| When the next ones load | Before you reach the end | Before you reach the end asks for the next group up to nine tenths of a box early; At the end asks only when the last card is fully in view; When you press a button waits for a press on Show 4 more |
| While they load | Gray shapes | Gray shapes stand where the four cards will be; Turning dots show one small turning ring under the last card. In the demo loading takes 700ms |
| How new cards arrive | Rise in one by one | Rise in one by one moves each card up as it fades in over 560ms, 110ms after the one before; Fade in together fades them in over 550ms at the same moment; Just appear shows them at once |

## Production notes

- **Ask early enough**: the distance has to cover the loading time at a normal scrolling speed. One box is a good start; on slow connections use two.
- **Keep the visitor's place**: when they open a card and come back, the list should be as long as it was and stand where they left it. Keep the loaded cards and the scroll position, or put the page number in the address.
- **The footer is out of reach**: every time it comes near, more cards push it away. Move its links into the menu or a side column, or load on a button.
- **Failure and the end**: show Try again in place of the loader when a request fails, and say so when everything has been shown.
- **Keep the page light**: hundreds of cards slow a phone down. Take out the far ones as the demo does, or let the browser skip drawing them with `content-visibility: auto` and `contain-intrinsic-size`.
- **Screen readers**: a list with `role="feed"`, `aria-busy` while it loads and cards numbered with `aria-posinset` follows the standard feed pattern; a quiet status line says how many cards arrived.
- **Scroll anchoring**: browsers try to hold the visitor's place when content changes above. If a loader stands at the end, the browser may hold on to that and jump past the new cards, so the demo turns it off with `overflow-anchor: none`.
- **Libraries**: this is mostly loading, not animation. TanStack Query (`useInfiniteQuery`) and SWR (`useSWRInfinite`) do the fetching, TanStack Virtual and React Virtuoso take out far cards. GSAP can start the loading and the arrival with ScrollTrigger (`onEnter`, `ScrollTrigger.batch`), and Motion (Framer Motion) has `useInView`, `whileInView` and staggered children. CSS alone can show cards as they scroll into view with `animation-timeline: view()`, but it cannot load them.

## See also

- [Pull to Refresh](../../04-micro-interactions/pull-to-refresh/) — dragging the list down brings the newest cards at its top
- [Skeleton Loader](../../04-micro-interactions/skeleton-loader/) — gray shapes hold the place of what is loading
- [Stagger Reveal](../stagger-reveal/) — cards arrive one after another as they scroll into view
- [Hide-on-Scroll Header](../hide-on-scroll-header/) — the top bar steps aside in long lists
