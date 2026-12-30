# Counting Loader

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/04-micro-interactions/counting-loader/)

## What it is
A counting loader covers a page with a plain screen and one big number that goes from 0 to 100 while the page loads. The real loading comes in jumps, so the number shown runs after it softly and never goes back. At 100 it waits a breath, then the screen moves away and the page stands there, finished.

## When to use it
- Portfolio sites that open with large pictures or a video
- Film and game pages, where a short wait can feel like part of the opening
- Campaign sites that people visit once
- Pages whose first picture must be complete before anyone sees it

## How it works
Two numbers do the work. The true one comes from the files that are done: each picture that has loaded adds its share, so it stands still and then leaps. The shown one runs after it, faster the further behind it is, up to a top speed, and it stops exactly at the true number:

```js
const state = { shown: 0, speed: 0 };

function follow(s, loaded, dt) {
  const gap = loaded - s.shown;
  const want = gap > 0 ? Math.min(190, 20 + gap * 16) : 0;
  s.speed = gap > 0 ? s.speed + (want - s.speed) * (1 - Math.exp(-30 * dt)) : 0;
  s.shown = Math.min(loaded, s.shown + s.speed * dt);   // never past it, never back
}
```

Here `dt` is the share of the whole count that has passed since the last frame, because the demo pretends to load eight files on a fixed plan. On a real page you count the pictures that are done and use seconds:

```js
const images = [...document.images].filter(img => img.loading !== 'lazy');
let done = 0;
images.forEach(img => {
  const ready = () => { done++; };
  if (img.complete) ready();
  else { img.addEventListener('load', ready); img.addEventListener('error', ready); }
});
const loaded = () => images.length ? 100 * done / images.length : 100;
```

Each digit has a place of equal width with a wheel of all ten digits behind it, moved by a `transform`. For a number that runs, the wheels jump from digit to digit; for one that rolls, they turn, and the tens turn only while the ones go from 9 to 0. The page stands behind the screen from the first moment and fills in while the files arrive (in the demo it is complete). Only the screen moves away, with a `transform` or its opacity, and the page behind glides the last bit to rest.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| How the number moves | Runs | Runs counts up one by one, rolls like a meter turns the digits on wheels, and jumps in steps goes up by ten at a time; all three stay behind what has really loaded |
| How the page opens | The screen lifts | The screen lifts as one piece in just under a second, splits into six strips that lift one after the other in a little over a second, or fades away in 0.7s, the number first and the plain screen after it |
| How long it takes | Normal | How long the count from 0 to 100 lasts in the demo: short is 1.5s, normal 2.4s and long 4s; on a real page the loading decides |
| Shows a thin line | on | On, a line along the bottom grows with the number; off, only the number shows how far it is |
| Small words tell what happens | on | On, three short lines follow each other at the top while the number climbs; off, the number stands alone |

## Production notes
- **Show it only when it is needed.** A page that loads in half a second should simply appear. Wait about a second before the screen shows, and keep a note in `sessionStorage` so it does not come back on every page.
- **Never hold the page back.** The count must not last longer than the loading, and a file that fails has to count as done, or the visitor waits at 93 forever. Add a time limit after which the page opens anyway.
- **It makes everyone wait for the first picture.** The largest contentful paint may not even show it, because it does not notice a cover lying on top. Look at a filmstrip of the loading instead, and use a loader like this where the opening is the point, not on shops or articles.
- **Count what matters.** The pictures at the top of the page are enough. Leave out the ones with `loading="lazy"`: they do not load until the visitor scrolls near them, so the count would stop short and the page would never open. For one very large file, read the bytes as they arrive with `fetch()` and a stream reader.
- **Screen readers:** mark the page as `aria-busy="true"` while it loads and say once that it is ready. Do not announce every number.
- **Reduced motion:** the demo changes the number ten at a time without rolling, lets it go first and then fades the plain screen out; nothing slides.
- **Libraries:** GSAP can move the shown number with `gsap.quickTo()` and open the screen on a timeline. In Motion (Framer Motion), `useSpring` follows the true number and `AnimatePresence` takes the screen away. CSS alone can animate a registered `@property` number through a counter, but it cannot know what has loaded.

## See also
- [Skeleton Loader](../skeleton-loader/) — gray shapes hold the place of each piece while it loads
- [Rolling Numbers](../rolling-numbers/) — digits that roll to a new value
- [Progress Animation](../progress-animation/) — a bar that shows how much is done
- [Curtain Reveal](../../02-entrance-and-exit/curtain-reveal/) — a panel covers one piece of the page, then slides away
