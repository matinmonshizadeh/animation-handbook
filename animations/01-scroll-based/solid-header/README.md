# Solid Header

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/01-scroll-based/solid-header/)

## What it is

A solid header starts as a see-through menu bar that lies over a large picture,
with only its light words showing. As you scroll, a solid panel fades in behind
the words and the words change to a color that reads well on it, so the menu
stays readable over the rest of the page. Back at the top the bar is clear again.

## When to use it

- Pages that open with a full picture or a video: hotels, travel, restaurants,
  portfolios, product launches
- Landing pages where the first screen should feel like one picture, not a
  picture with a bar on top of it
- Any page with a menu that stays at the top while the sections below it change
  from dark to light

## How it works

The bar is a sticky row with no height of its own, so it lies over the picture.
Behind its words is an empty panel with an opacity of 0, a layer of its own. The
scroll position gives one number, `p`, from 0 (clear) to 1 (solid):

```js
const p = from < to ? ease(clamp((y - from) / (to - from), 0, 1)) // Little by little
                    : +(y >= to - .5);                            // Right away, After the picture
panel.style.opacity = p;
panel.style.transform = `scaleY(${1 - up / BAR})`;                // up: how much slimmer it is now
row.style.transform = `translateY(${-up / 2}px)`;
bar.classList.toggle('on', p > .38);                              // the words and the button change color (.55 for frosted glass)
```

After the picture sets `to` to the height of the picture minus the height of the
bar, and takes off another 24px: the panel starts just before the end of the
picture reaches the bar, so most of the fade happens over the calm sky and the bar is
not cut in two. When `p` jumps from 0 to 1, a CSS transition turns the jump into
a short fade. When it follows the scroll the transition is off, because the
scroll is the movement.

The bar never changes its height. The panel is squeezed toward its top edge with
`scaleY()` and the row of words moves up by half of what the panel lost, so the
page under it is not laid out again.

In this demo the picture stays where it is and the page slides up over it. The
words of the bar then always lie over the calm top of the sky, and the big title
never runs into them.

## Key parameters

| Parameter | Default | Effect |
|-----------|---------|--------|
| When it turns solid | After the picture | Where the panel comes in: right away is after the first 20px, after the picture is just before its end reaches the bar, and little by little grows from about a third of the way there until that same point. A switch fades in 280ms |
| Look when solid | White | The panel behind the words: white is a warm white with dark words, frosted glass is two thirds white over a 14px blur, and dark is a deep blue-black that keeps the light words |
| Gets slimmer too | on | The solid bar loses about a quarter of its height: from 60px to 44px, on phones from 54px to 42px |

## Production notes

- **Fade a layer, not the background color.** A `background-color` transition on
  the bar repaints it in every frame, and with a see-through start it passes
  through a dirty gray. A panel that only changes its opacity costs almost
  nothing, and the words above it stay untouched.
- **Change the words fast.** White words that turn dark slowly pass through the
  same gray as the half-solid panel and vanish for a moment. The demo changes
  them in one step, at the point where the dark words begin to read better.
- **Check the clear state on the real picture.** White words need a dark, calm
  part of the picture behind them. If the pictures change, lay a soft dark
  gradient along the top of each one.
- **Frosted glass needs a direct view of the page.** `backdrop-filter` sees
  nothing when a parent has its own opacity, filter or mask, so put the opacity on
  the panel itself. Blur is also the costly look: keep it to one small layer on
  phones and make the panel white enough to read on without it.
- **Watch an element, not a number.** On a page whose picture changes height, an
  `IntersectionObserver` on the picture, with a negative top margin as tall as the
  bar, finds the switch point without a scroll listener.
- **Leave room for jumps.** Links to a section need `scroll-margin-top` as tall as
  the solid bar, or the bar covers the heading.
- **Library equivalents.** GSAP ScrollTrigger does the switch with `toggleClass`
  and the gradual version with `scrub: true`. In Motion (Framer Motion) use
  `useScroll` with `useTransform` for the panel's opacity. CSS scroll-driven
  animations (`animation-timeline: scroll()`) do the gradual version with no
  script where the browser supports them.
- **Reduced motion.** The bar switches at once, with no fade and no sliding;
  little by little becomes one switch in the middle of its stretch.

## See also

- [Stretchy Header](../stretchy-header/) — the top picture stretches when you pull the page down
- [Hide-on-Scroll Header](../hide-on-scroll-header/) — the bar slides away as you scroll down and back as you scroll up
- [Cover Card to Fixed Header](../cover-card-to-fixed-header/) — a tall cover folds into a slim bar
- [Scroll-Driven Background Color](../scroll-background-color/) — the whole page changes color from section to section
