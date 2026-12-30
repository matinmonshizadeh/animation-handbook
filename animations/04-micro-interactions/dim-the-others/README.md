# Dim the Others

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/04-micro-interactions/dim-the-others/)

## What it is
Dim the others is an effect for a row or a grid of pictures: point at one and it stays in full light while all the others sink into shade. The picture itself hardly has to change, because the dark around it does the work. Moving along passes the light on from picture to picture, and leaving the group lights everything up again.

## When to use it
- Galleries and shop shelves where many strong pictures compete for the eye
- Team pages, to bring out one face at a time
- Price plans, so the one being looked at stands apart from its neighbors
- Menus and category pages made of pictures

## How it works
Every picture carries two more layers in its own shape, both see-through at first: a gray copy of itself and a plain dark shape on top. One class on the group fades both in on every picture, and one class on the picture that is pointed at keeps them away from it. The wall behind has a dark layer too.

```css
.shade, .gray { opacity: 0; transition: opacity .55s ease; }
.on .board:not(.is) .shade { opacity: var(--dark); }    /* .6: the board keeps 40% of its light */
.on .board:not(.is) .gray  { opacity: .74; }
.is .shade, .is .gray { transition-duration: .36s; }    /* the light arrives sooner than the shade */
```

Moving on to the next picture changes only the second class. The group stays dimmed, so the pictures never all light up for a moment in between. For the same reason the whole rack is one area: which board is meant comes from how far across the rack the pointer is, so there are no gaps to fall into. The board in the light also keeps a few extra pixels on each side, so a hand that rests on a border does not make the light flicker.

```js
const x = (e.clientX - rack.left) / rack.width;     // 0 to 1 across the rack
let i = Math.min(n - 1, Math.floor(x * n));
if (Math.abs(i - cur) === 1 && Math.abs(x * n - Math.max(i, cur)) < .035) i = cur;
```

The board in the light rises and grows a little while its shadow on the wall slides away from it, and the others step back. Its place in the rack never changes, only its drawing moves, so it cannot slip away from under the pointer. The names lie above the dark layers and only fade to about three quarters, which keeps them readable; a paper tag with the price slides up over the one in the light, a solid slip, so two texts never show through each other.

The boards are buttons. A tap picks one, a second tap or a tap elsewhere lets go, and the page still scrolls under a finger. Tab and the arrow keys move the light, and Escape lets go. Under reduced motion the light changes at once and nothing rises or steps back.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| How dark the others get | Medium | How much of their light the others keep: a little leaves them 70%, medium 40% and very 20% |
| The one you point at | Comes closer | Comes closer raises the board a few pixels and makes it about 7% larger; stays as it is leaves it where it stands. The others step back by about 5% either way. Under reduced motion nothing moves, so the two look the same |
| How the light moves on | Softly | How long a board takes to sink into the shade: at once changes the light with no fade, softly takes about half a second and slowly 1.4 seconds, which leaves a trail of light behind the pointer. The light itself arrives in two thirds of that time |
| The others lose their color | on | The others turn mostly gray as well as dark; off, they keep their colors and only get darker |

## Production notes
- **Fade a layer, not a filter.** Animating `filter: brightness()` or `grayscale()` makes the browser draw every picture again in every frame. A dark layer and a gray copy that only change their opacity cost almost nothing. Put a fixed filter on the whole `<svg>` or image: Safari ignores a CSS filter on a `<g>` inside an SVG. On photos, the gray copy can be the same image with a fixed `filter: grayscale(1)`.
- **Dim from the group, not from the items.** With `.group:hover .item:not(:hover)`, the gaps between the items still count as the group, so for a moment everything is dark and nothing is lit. Close the gaps with padding inside the items, or work out the nearest item from the pointer's position.
- **CSS alone can do it.** `.group:has(.item:is(:hover, :focus-visible)) .item:not(:hover, :focus-visible)` dims the others without a script. Put the hover part in `@media (hover: hover)`, or a tap on a phone leaves the group dark.
- **Do not dim plain opacity.** Making the others see-through lets the background show through them, which looks washed out on a light page. A dark layer keeps them solid.
- **Keep text out of the shade.** Names and prices need a contrast of 4.5:1 also while their picture is dim, so put them above the dark layer.
- **Leave enough neighbors.** With two pictures the page just flips between them; the effect needs about four or more.
- **Libraries.** GSAP needs one timeline or `gsap.to(others, { opacity: .6, overwrite: true })` on the dark layers. In Motion (Framer Motion), give the group a `hovered` state and let each item's layer animate between two variants.

## See also
- [Gray to Color](../gray-to-color/) — pictures wait in gray and get their colors back
- [Direction-Aware Hover](../direction-aware-hover/) — a panel comes in from the side you came from
- [Hover Image Preview](../hover-image-preview/) — pointing at a name shows its picture
- [Spotlight Tour](../spotlight-tour/) — tips one after another, with the page dimmed
