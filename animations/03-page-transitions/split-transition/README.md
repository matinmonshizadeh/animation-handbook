# Split Transition

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/03-page-transitions/split-transition/)

## What it is
A split transition cuts the page you leave into two halves through the middle and slides them apart, like a pair of doors. The next page already stands behind them, so it shows through a gap that grows until the halves are gone. The page itself opens; no panel or color sweeps across it.

## When to use it
- Bold sites and portfolios, where each page is one strong picture
- Event, museum and shop pages with a few large scenes
- The step from a cover page into the site behind it
- Opening one project from a list, when that happens only now and then

## How it works
The new page is put in its place first, at the bottom. Over it lie two copies of the page the visitor leaves, each inside a window as large as one half. The window hides the other half of its copy, so together the two look like the page did a moment ago:

```js
halves.forEach((half, i) => {                 // .half { position: absolute; overflow: hidden }
  half.append(oldPage.cloneNode(true));       // the second copy is moved left by one half
  half.animate(
    [{ transform: 'none' }, { transform: `translateX(${i ? 100 : -100}%)` }],
    { duration: 560, delay: 160, easing: 'cubic-bezier(.55, 0, .8, .7)', fill: 'both' });
});
```

The halves start gently and are still fast when they pass the edge, so no thin strips hang there. Each window moves by its own width (its height when the page opens up and down) and carries its copy along, so nothing inside it changes shape. A line of light runs along the cut first, in about a sixth of a second, and stays on the edges of the two halves while it fades. Behind them the new page grows from a little smaller to its full size, and a dark layer over it fades, so it seems to come closer:

```js
newPage.animate([{ transform: 'scale(.8)' }, { transform: 'none' }],
  { duration: 640, delay: 160, easing: 'cubic-bezier(.45, .05, .2, 1)', fill: 'both' });
```

The copies are made when the visitor follows a link and removed when the change ends. The page below them is the real one from the first moment, and the keyboard focus moves to its heading. The copies are hidden from screen readers and take no focus, but a link that can still be seen on one works, and each half stops a press from going through to the page behind it. A link followed in the middle of a change ends that change at once and starts the next one. Under reduced motion the old page fades out over the new one in a quarter of a second, with no line and nothing that moves or grows.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| How it opens | Sideways | Sideways cuts the page from top to bottom and slides the halves to the left and right; up and down cuts it across and slides them to the top and bottom |
| Speed | Normal | How long the whole change takes: slow is a little over a second, normal 0.8 seconds and fast half a second |
| A line of light first | on | On runs a thin line of light along the cut before the page opens; off opens it at once, so the change is a fifth shorter |
| The new page comes closer | on | On lets the new page grow from 80% to its full size while the halves leave; off keeps it at its full size behind them |

## Production notes
- **Slide, never squeeze.** Changing the width of the halves lays their text out again in every frame, and scaling them makes the letters thin. Move whole windows with transforms.
- **Copies lose their state.** A cloned page forgets its scroll position, typed text, playing videos and canvas drawings. Copy the scroll position by hand, and use a picture of the page where it holds a video or a canvas.
- **Copies double the ids.** Remove ids from the clones, or labels and links can point at the wrong page, and hide the clones from screen readers.
- **Whole pixels at the cut.** Round the middle of the window to a whole pixel, or a thin line of the next page can show between the halves before they move.
- **View Transitions API.** The browser takes the picture of the old page for you: show it in two groups, or cut `::view-transition-old(root)` with a clip path that opens from the middle. This also works between real pages, without a client-side router.
- **Libraries.** GSAP moves the two halves and the new page on one timeline, with small overlaps. Motion (Framer Motion) does it with `AnimatePresence`, which keeps the old page in the document until it has left.
- **Reduced motion.** Use a short crossfade. Two halves of a full page moving apart is a large movement.

## See also
- [Overlay Wipe](../overlay-wipe/) — a panel sweeps over the page and hides the change
- [Slide Transition](../slide-transition/) — the old page leaves in one piece and pulls the next one in
- [Curtain Reveal](../../02-entrance-and-exit/curtain-reveal/) — two panels open to uncover a single element
- [Pixelate Transition](../pixelate-transition/) — the page breaks into big squares that sharpen into the next
