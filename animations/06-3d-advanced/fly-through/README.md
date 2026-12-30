# Fly-Through

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/06-3d-advanced/fly-through/)

## What it is
A fly-through turns scrolling into flying. Pictures and words hang at different distances in one 3D scene, and the scroll moves the camera forward through it: far things come out of the haze, grow, slide outward and fade just before they pass. Scrolling back up flies the same way in reverse.

## When to use it
- Story pages that lead through a day, a journey or a history in order
- Portfolios with a handful of strong pictures and little text
- Page intros that carry the visitor into the site
- Event pages that pass the speakers, places or years one by one

## How it works
One element holds the whole scene, and every picture in it is hung once, at its own depth. The box around it has a perspective, so a thing twice as far away is drawn at half the size. Scrolling then changes a single transform, the one on the scene:

```js
// Once: hang each thing. Depth is counted in steps, and one step is the perspective distance P
thing.style.transform =
  `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${-depth * P}px) rotateY(${turn}deg) scale(${1 / BIG})`;

// On every frame of the scroll: move the scene toward the visitor
world.style.transform =
  `translateZ(${P}px) rotateZ(${lean}deg) rotateY(${yaw}deg) translate3d(${-pathX}px, ${-pathY}px, ${cam * P}px)`;
```

On a straight path the lean, the yaw and the path are all zero, so only the last number moves.

With the perspective equal to P, something that is `far` steps ahead of the camera is drawn at `1 / far` of its size. The same number sets how clearly it shows, so the haze and the last fade need no timers:

```js
const far = thing.depth - cam;
thing.style.opacity = smooth((from - far) / (from - clear))   // out of the haze
                    * smooth((far - 0.4) / 0.18);             // gone just before it passes
thing.style.visibility = opacity ? 'visible' : 'hidden';      // behind the camera: not drawn
```

**Nothing blocks the way.** Every picture hangs so far to one side that its outer edge touches the edge of the box one step away. Closer than that it slides out of view, left, right, high or low, and is faded before it could fill the box. Only the big words hang in the middle. They stay solid until they are almost as wide as the box, then thin out quickly while the visitor flies through them, and the next word starts to show only when the last one is as good as gone.

**Sharp up close.** A picture is laid out 1.8 times larger than it looks one step away and scaled down by the same number. The browser keeps a picture of it at the large size, so it does not turn soft when it grows.

**The camera** eases after the scroll: it closes 15% of the gap in every sixtieth of a second, worked out from the time each frame took, so one notch of a mouse wheel becomes a glide. The last stretch of the scroll slows down, and the camera stops one step before the last picture, which then shows at exactly its own size.

**The winding path** is a slow wave that starts gently. Each thing is moved sideways by the wave at its own depth, and the camera follows the same wave and looks along it, leaning a little into each bend, so the flight curves and the pictures still pass on both sides.

**The time of day** is five backgrounds over each other. Each fades in over the one before, so the sky changes with opacity alone. "Night" is written in a pale color, so it waits until the sky behind it is dark enough to read it on.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| Space between pictures | Medium | How far apart the pictures hang on the way: small is about 0.6 steps, medium about 0.95 and large about 1.4, where one step is the distance at which a picture shows at its own size; the whole flight always takes the same length of scroll |
| Path | Straight | Straight flies ahead without turning; winding swings up to about 0.6 box widths to each side, turns the view into each bend and is straight again at the end |
| Haze | Some | How far away a picture starts to show and where it is clear: none shows every picture from the start, some begins 5 steps away and is clear at 2.3, thick begins 3.3 steps away (a little earlier with large space, so the box never stands empty) and is clear at 1.3 |
| Big words on the way | on | Three words, one for each part of the day, hang in the middle, grow until they nearly fill the box and fade while the visitor flies through them; off leaves only the pictures |

## Production notes
- **Few, light things**: every picture is a layer of its own that the graphics chip draws again on each frame. Ten pictures and some dust are fine on a phone, a hundred are not. Hide what is behind the camera or still in the haze, and draw fewer specks on phones.
- **Keep planes from crossing**: in one 3D scene the browser cuts two see-through layers where they cross, which shows as a hard line. Hang clouds and other wide layers between the pictures, not at the same depth.
- **Opacity flattens**: opacity below 1 on the element that holds the 3D scene flattens it. Put it on each picture, or on the box around the scene.
- **CSS alone**: `animation-timeline: scroll()` can drive the scene's one transform with no script. The fades need a timeline range for each picture.
- **GSAP**: ScrollTrigger with `scrub: 1` on the scene's `z` gives the same flight, and `scrub` also does the easing. ScrollSmoother or Lenis soften the wheel for the whole page.
- **Motion (Framer Motion)**: `useScroll` with `useSpring` for the camera, and `useTransform` for each picture's opacity.
- **Three.js**: worth it once there are hundreds of pictures or real models; planes in a scene with fog do the same.
- **Reading order**: keep the pictures in the page in the order they pass, give each a text alternative, and repeat important text outside the flight.
- **Reduced motion**: moving forward through a scene is one of the strongest triggers of motion sickness. The demo then sets the camera down at one picture after another and fades between them.

## See also
- [Infinite Zoom](../infinite-zoom/) — pictures inside pictures, with no end
- [Scroll-Driven 3D Rotation](../scroll-driven-3d-rotation/) — the scroll turns one object instead of moving you
- [Spiral Gallery](../spiral-gallery/) — the scroll carries pictures up a spiral
- [Parallax Depth-of-Field](../../01-scroll-based/parallax-depth-of-field/) — depth from layers and blur, without flying in
