# Spiral Gallery

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/06-3d-advanced/spiral-gallery/)

## What it is
A spiral gallery hangs pictures around an invisible pole in 3D, each one turned a little farther around it and set a little lower than the one before, like the steps of a winding staircase. Scrolling turns the whole spiral and lifts it by a matching amount, so the pictures come to the front one after another. The one in front is large and fully lit, while the ones behind go dark and show plain backs.

## When to use it
- Portfolios and studio pages that show a dozen or so strong pictures, one at a time
- Photo collections, poster shops and record sleeves where the order tells a story
- A product line shown as one family, from the first model to the latest
- Story pages that need one long, calm movement between two sections of text

## How it works
Three nested elements carry the 3D, and each keeps its children in 3D with `preserve-3d`. The box has the `perspective`. Inside it the camera wrapper steps back by one radius, so the front picture keeps its real size and stays sharp, and tips forward to look down a little. The spiral inside the camera is the only thing the scroll moves.

Each picture is placed once. Picture `k` turns by its share of the circle, drops by `k` steps and is pushed out by the radius. The drop is worked out from the height of one full turn, which is always more than a picture:

```js
const drop = turnHeight / perTurn * pictureHeight;   // turnHeight: 1.8 pictures for one full turn
picture.style.transform =
  `rotateY(${k * turn}deg) translate3d(0, ${k * drop}px, ${radius}px)`;
```

The scroll position becomes a picture number (2.5 is halfway between the third and the fourth), and one transform on the spiral undoes exactly that many turns and steps. Whatever picture the number names is then at the front. A few extra pictures hang past both ends, repeated from the other end and not counted, so the first and the last one have neighbors too:

```js
const at = progress * (count - 1);   // 0 at the top of the scroll, count - 1 at its end
spiral.style.transform = `translateY(${-at * drop}px) rotateY(${-at * turn}deg)`;
```

The demo hangs fourteen pictures, ten on phones. The frame that holds the spiral is `position: sticky` in a tall scrolling box, so it stays in view while the box scrolls. The spiral closes a fifth of the gap to its new place in every sixtieth of a second, worked out from the time since the last frame, so it glides after a wheel notch and moves the same on a 60 Hz and a 120 Hz screen. A jump such as Back to top is shown at once.

The light on a picture is a dark layer over it. Its opacity comes mostly from how far the picture is turned away from the front, with a little more for every picture that is not the front one, and it is written only when it changes by a visible amount:

```js
const back = (1 - Math.cos(away)) / 2;   // 0 at the front, 1 at the back
const apart = Math.min(1, Math.abs(k - at));   // 0 for the front picture, 1 from its neighbors on
shade.style.opacity = Math.min(0.8, 0.7 * Math.pow(back, 0.65) + 0.1 * apart);
```

Each picture has two faces with `backface-visibility: hidden`; the second is turned around and shows the plain back of a frame. When the pictures face you, each one gets a second turn that undoes the spiral's, which has to be written for every picture on every frame.

With reduced motion the spiral stands still and the frames never move. As the box scrolls, the drawing in the front frame fades into the next one.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| Pictures in one turn | Some | How many pictures go once around the pole: few is 6, some 9 and many 12, on a wider circle each time (on phones 5, 6 and 8) |
| Height of each step | Medium | How much lower the next picture hangs, set by how tall one full turn is: low is about one and a third pictures, medium almost two and high almost three. A turn is always taller than a picture, so none touches the one below |
| Pictures face | Outward | Outward turns each picture away from the pole, so the far ones show their backs; toward you keeps every picture flat to the viewer, so all of them can be seen |
| Darkens the back | on | Pictures lose light as they turn away, about four fifths of it at the very back, and the plain backs are dark; off, everything is equally bright |

## Production notes
- **One turn must be taller than a picture.** Pictures a full turn apart hang at the same angle and the same distance, so if the steps are too low they lie in one plane and flicker through each other. Make the step at least the picture's height divided by the pictures in one turn, and a little more.
- **`preserve-3d` is easily lost.** `overflow: hidden`, `opacity` below 1, a filter or a mask on the spiral or the camera flattens it. Clip and fade on the outer box, and put the dark layer beside the picture, not on its parent.
- **Keep the front picture at its own size.** Push the scene back by the radius instead of scaling it up, or the browser enlarges a small picture and it looks soft.
- **Loading.** Every picture is in the page from the start. Fourteen large files are a heavy first load, so serve each at the size it shows in front and load those more than a turn away later.
- **It is a slow way to find one picture.** Offer a plain grid beside it when visitors look for something in particular.
- **GSAP ScrollTrigger**: pin the section and scrub one tween on the spiral, `gsap.to(spiral, { rotateY: -turn * last, y: -drop * last, ease: 'none', scrollTrigger: { pin: true, scrub: 0.5 } })`.
- **Motion (Framer Motion)**: `useScroll` gives the progress, `useSpring` the glide, and `useTransform` turns it into the spiral's angle and lift.
- **CSS**: `animation-timeline: scroll()` can drive the spiral with no script; the light then needs a second scroll animation on each picture.

## See also
- [3D Carousel](../carousel-3d/) — the same idea as a flat ring that you drag
- [Scroll-Driven 3D Rotation](../scroll-driven-3d-rotation/) — the scroll turns a single object
- [Fly-Through](../fly-through/) — the scroll moves you forward past the pictures
- [Stacking Cards](../../01-scroll-based/stacking-cards/) — cards pile up on each other as you scroll
