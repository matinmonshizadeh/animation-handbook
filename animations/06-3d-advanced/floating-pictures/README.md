# Floating Pictures

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/06-3d-advanced/floating-pictures/)

## What it is
Floating pictures hang around a headline in one 3D scene, each at its own depth: some close and large, some far and small. Moving the pointer turns the whole scene a little, as one piece, so close pictures slide far, distant ones slide less, and near ones pass in front of the ones behind them. The headline stands in the middle, where everything turns around, so it hardly moves and stays easy to read.

## When to use it
- Hero sections of portfolios, magazines and photo sites that open with a few strong pictures
- Event and festival pages that want a lively first screen without a video
- Product pages that show several pictures of a thing around its name
- Any opening with a short headline and enough empty room around it

## How it works
One box is the scene, with a `perspective`. Inside it, one element holds everything with `transform-style: preserve-3d`: the headline at depth 0 and each picture pushed toward the viewer or away with `translate3d`. The script places the pictures once, from the size of the box, and writes them again only when the box or a setting changes, or when a picture comes closer or goes back:

```js
let z = d * DEEP * k * u;                 // d: 1 nearest, 0 the headline, -.7 farthest; u: a hundredth of the width
p.style.transform = `translate(-50%,-50%) translate3d(${x}px,${y}px,${z + dz}px) scale(${sc / D})`;
```

After that, a move of the pointer writes one transform, the turn of the holder. The browser works out the rest: a picture at depth `z` slides by about `z × sin(angle)`, larger the closer it is to the eye, and the ones behind the headline slide the other way.

```js
const T = `rotateX(${-way * sy * most() * .62}deg) rotateY(${way * sx * most()}deg)`;   // s: where the scene is, -1 to 1; most(): the largest turn
```

The scene never jumps to the pointer. It follows like a heavy thing on a soft spring that does not swing past its goal, worked out exactly for the time since the last frame, so it moves the same on a 60 Hz and a 120 Hz screen:

```js
const w = .0072, e = Math.exp(-w * dt);
let d = sx - ax, q = (vx + w * d) * dt;
vx = (vx - w * q) * e;  sx = ax + (d + q) * e;         // a: where the pointer aims, v: the speed
```

The picture under the pointer comes a share of the way to the eye. Its place across and down shrinks by the same share, so on the screen it grows where it is instead of sliding outward from under the pointer. The script looks for it by where each picture hangs at rest, and keeps it while the pointer is over that place or over where the picture has come to. While somebody points at the scene, each picture also bobs slowly at its own pace. The bobbing uses the separate `translate` property, so it never disturbs the `transform` that hangs the picture, and it swells and fades instead of starting and stopping with a jump.

A finger turns the scene by how far it has moved since it touched, and `touch-action: pan-y` leaves an up or down swipe to the page; a tap brings a picture closer for about a second. The arrow keys move a drawn pointer that does what a real one does, and Escape or leaving the scene turns it back. Under reduced motion nothing turns or bobs: the picture pointed at, with the pointer or the arrow keys, gets a bright frame, and Show me fades to the turned scene and back.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| How deep it is | Medium | How far the nearest picture hangs in front of the headline: shallow is 13%, medium 24% and deep 34% of the box's width, and the farthest hangs about two thirds as far behind it (a third more on narrow boxes) |
| How much it turns | Medium | How far the scene turns to the side when the pointer reaches the edge: a little is 6 degrees, medium 11 and a lot 16 (13 in a deep scene, so that its near pictures stay in the box), and up and down it turns about two thirds as far |
| Which way it turns | Toward your pointer | Toward your pointer turns the scene's face to the pointer, so near pictures go with it; away from it turns the other way, so near pictures go against it, as when you move your head at a window |
| The one you point at comes closer | on | The picture under the pointer comes 12% of the way toward you (7% on narrow boxes, and less for a picture that is very close already), in about two thirds of a second, and the air in front of a far one clears |
| Pictures bob gently | on | While you point at the scene, each picture floats up and down by about 1% of the box's width, the near ones a little more than the far ones, taking 6 to 10 seconds, each at its own pace; when you leave, they come to rest |

## Production notes
- **Keep the headline clear**: test the largest turn with the deepest picture on each side, and with a picture brought closer. A near picture moves furthest exactly where it looks harmless at rest.
- **Sharp near pictures**: a browser may draw a layer once at its layout size and then stretch it. Lay near pictures out at the size they reach on the screen and scale them down, and serve image files to match.
- **What flattens the scene**: `overflow: hidden`, `opacity` below 1, `filter` and `mask` on the element with `preserve-3d` turn its children into one flat sheet. Put them on the scene around it or on the pictures.
- **Few layers**: each picture is a layer on the graphics chip. Six to ten are plenty, fewer on phones; keep shadows still and let only transforms and opacity change.
- **Finding the picture under the pointer**: the scene also moves under a resting pointer, so look again while it turns, not only on a pointer move. `document.elementFromPoint` answers it but costs a layout each time; the demo turns the corners of each picture itself and takes the nearest. Look for the picture where it hangs at rest: one found by its moved shape can slip out from under the pointer as it comes closer, drop back and shake at its edges.
- **Libraries**: GSAP's `quickTo` gives the soft catch-up for the two angles; Motion (Framer Motion) does it with `useSpring` on `rotateX` and `rotateY` and a parent with `transformStyle: "preserve-3d"`. Three.js can hang the pictures as planes and move the camera, which pays off with dozens of them.

## See also
- [2.5D / Pseudo-3D](../2-5d-pseudo-3d/) — flat layers that slide by different amounts
- [Depth-Map Photo](../depth-map-photo/) — one photo whose near parts shift more
- [Parallax 3D Tilt](../parallax-3d-tilt/) — a single card leans toward the pointer
- [3D Carousel](../carousel-3d/) — pictures in a ring that turns in 3D
