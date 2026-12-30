# Gray to Color

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/04-micro-interactions/gray-to-color/)

## What it is
Gray to color shows a group of pictures in gray and gives one of them its colors when you point at it. Each picture is there twice, a gray copy and a color copy of the same size, one exactly on the other, and only the color copy is shown or hidden. The gray makes pictures of different people or places look like one set, and the color says which one you are on.

## When to use it
- Team pages, where portraits come from different photographers
- Speaker lists and class pages with many faces side by side
- Portfolios, where one project at a time should stand out
- Partner pages, where many logos in many colors would fight each other

## How it works
Every portrait is one drawing used twice, with two sets of colors. The gray copy lies below and never changes. The color copy lies above it in a window with hidden overflow, and moving that window shows or hides it. One number for each portrait, from 0 for gray to 1 for color, drives everything: the window, the line under the name and the small growth of the picture.

For the growing circle, the window is round and is scaled up from the spot where the pointer came in. The picture in it is moved and scaled the opposite way, so it stands still on the gray copy:

```js
win.style.transform  = `translate(${x - D}px, ${y - D}px) scale(${s})`;               // x, y: where the pointer came in; D: half the window's size
back.style.transform = `translate(${D - x / s}px, ${D - y / s}px) scale(${1 / s})`;  // s: how far the circle has grown
```

"Rises from below" slides a straight window up and the picture in it down by the same distance, and "Fades in" changes only the color copy's opacity. When the pointer leaves, the circle shrinks toward the spot where it left. The number follows a spring that never swings past its goal, so a pointer that turns around halfway turns the color around too, without a jump. A spring creeps through its last few hundredths, so those are left out of the picture; otherwise a last speck of color would stay behind for half a second. One frame loop moves it by the time that has passed and stops when all is at rest.

The portrait under the pointer is found by where it rests, not by where it has grown to, so it never slips from under the pointer at its edge. The portraits are buttons: a tap brings the color and a second tap, or a tap elsewhere, takes it away; focus from the keyboard brings it from the middle, the arrow keys go to the next portrait, Enter switches it and Escape turns it gray. Under reduced motion the colors change with a quick fade and nothing grows.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| How the color comes | Spreads from your pointer | Fades in changes the whole picture at once; spreads from your pointer grows a circle from the spot where you came in; rises from below lifts a straight edge from the bottom |
| How gray the others are | All gray | All gray has no color at all; half gray mixes a little under half of each color back in |
| Speed | Normal | How long the colors take to fill a picture: slow is about 1.2 seconds, normal about half a second and fast about a quarter of a second |
| The one you point at comes closer | on | The picture grows by about a twentieth while it has its colors; off, it keeps its size |

## Production notes
- **Two copies, not a filter.** `filter: grayscale(1)` with a transition is the short way, but the browser filters the whole picture again in every frame, and a filter cannot spread from a point. With two copies only a transform or an opacity changes.
- **Photos: make the gray copy yourself.** Save it as a second file from the same crop at the same size, or use the filter on a copy that never changes. Tune its contrast: a plain conversion makes strong red and strong green the same gray.
- **`clip-path: circle()` does the spread too.** `clip-path: circle(0 at 30% 40%)` to `circle(150% at 30% 40%)` on the color copy needs one element less; it is repainted while it changes, so measure it with large photos.
- **Load both copies.** Fetch the color files before the first hover, or the first circle opens on nothing. With forty pictures, load the ones in view.
- **Do not hide meaning in the color.** The names stay readable in both states, and nothing important may be told by the color alone.
- **Touch.** There is no hover on a phone. Use a tap, or give each picture its color while it is in the middle of the screen.
- **Libraries.** GSAP and Motion (Framer Motion) can animate either version; in plain CSS a transition of the color copy's opacity on hover and focus is enough for the fade.

## See also
- [X-Ray Lens](../x-ray-lens/) — a round window over two pictures follows the pointer
- [Dim the Others](../dim-the-others/) — the rest of a group steps back while one is pointed at
- [Hover State Animation](../hover-state/) — a card answers the pointer with a small move
- [Hover Image Preview](../hover-image-preview/) — a picture appears beside the name you point at
