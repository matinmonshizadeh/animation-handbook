# Dot Globe

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/06-3d-advanced/dot-globe/)

## What it is
A dot globe is a ball drawn with thousands of small dots that stand evenly apart and form the land. It turns slowly around a leaning axis by itself, and curved lines can rise from one city and land in another, each with a small light running along it. Drag it sideways and it spins with your hand, keeps some of the swing, then goes back to its slow turn.

## When to use it
- Company pages that say where the teams or customers are
- Travel, shipping and delivery sites, with a line for each route
- Network, hosting and payment pages, to show that something runs everywhere
- A dashboard's header, as a calm sign of live activity around the world

## How it works
First the dots are spread over a ball. A grid of latitude and longitude puts the same number of dots in every ring, so they crowd together at the poles. The demo places them one after another instead: each dot stands a little lower than the last and 137.5 degrees further around, which gives every dot the same space. For Land, only the dots that fall on land are kept, looked up in a small flat map packed into the page with one bit for each square.

```js
const lat = Math.asin(1 - 2 * (i + 0.5) / n);          // equal steps from pole to pole
const lon = i * Math.PI * (3 - Math.sqrt(5));          // 137.5 degrees further each time
const p = [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
```

Every frame the ball's angle grows by the time that passed, and nine numbers (a rotation matrix) turn each dot around the axis, lean the north pole toward the visitor by 16 degrees and to the right by 17. The last of its three new numbers, `Z`, says how near the dot is. Near dots are drawn larger and brighter, dots that face the light at the upper left brighter still, and dots with `Z` below zero are on the far side, so they are small and dim. The dots are written pixel by pixel into one small picture, which costs far less than thousands of drawn circles.

A line between two cities follows the shortest path over the ball and is lifted most at its middle:

```js
const h = 1 + lift * 4 * t * (1 - t);   // 1 at both cities, highest halfway
```

Its light runs along it in 1.9 seconds, the tail follows, and a ring opens on the ground where it lands. A new line starts every 2.4 seconds, half a second after the last one landed, between two cities that face the visitor well at that moment, so there is always one to see. The line of text beside the globe names the flight until its light has landed.

A drag turns the ball by the distance the pointer moved divided by the ball's radius, so the front stays under the finger. On release the ball keeps the speed of the last tenth of a second, and that speed eases into the slow turn. The arrow keys turn it while they are held.

The land is made from Natural Earth's public domain map (1:110 million), turned into squares of one and two thirds degrees; Antarctica is left out.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| What the dots show | Land | Land keeps only the dots on land, about 2,700 of 10,400 (1,400 of 5,400 on phones); the whole ball uses 3,600 larger dots (2,000 on phones) and also keeps the dots on the sea, smaller and dimmer than those on land |
| How fast it turns | Normal | The globe's own turn: slowly is once around in 90 seconds, normal in 40 and fast in 15; a drag or an arrow key sets its own speed for a moment |
| Lines between cities | on | On, a curved line rises between two of the eight cities every 2.4 seconds; off, only the globe and its city marks stay |
| Color | Mint | The color of the dots: mint, a warm sand or white |
| The far side shines through | on | On, the dots and lines behind the ball show faintly through it; off, the ball is solid and a little darker, and hides them |

## Production notes
- **Even dots.** A plain grid of latitude and longitude looks wrong at once near the poles. Use the 137.5 degree spread, or fewer dots in the shorter rings.
- **Drawing cost.** Thousands of separate circles a frame are slow on a canvas. Write pixels as here, copy one small dot picture, or let WebGL draw the dots as points, which carries tens of thousands. Draw at most two pixels per screen pixel, and fewer dots on phones.
- **Page scrolling.** A globe that takes every touch traps the page on a phone. `touch-action: pan-y` leaves up and down to the page and gives sideways to the globe.
- **Swing.** Move by elapsed time and set a top speed for the release, or a quick flick spins the ball too fast to read.
- **Reduced motion.** Start it paused and still; a drag or an arrow key may still turn it, without the swing.
- **Not a map.** The dots are too coarse to read places from. Put real addresses in text beside it.
- **Libraries.** COBE draws a small dot globe in WebGL; globe.gl and Three.js add arcs, labels and zoom; D3's orthographic projection draws one from map data. GSAP's Draggable with its Inertia plugin, or Motion's drag, can supply the swing.

## See also
- [3D Model Orbit](../3d-model-orbit/) — a lit shape that spins by itself or turns to face your pointer
- [3D Carousel](../carousel-3d/) — a ring of cards you drag around with some swing left
- [Particle Constellation](../../07-ambient-background/particle-constellation/) — drifting dots joined by thin lines
- [Dot Wave](../../07-ambient-background/dot-wave/) — a flat field of dots that rises and falls
