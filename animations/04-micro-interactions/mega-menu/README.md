# Mega Menu

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/04-micro-interactions/mega-menu/)

## What it is
A mega menu is a wide panel that opens under a site's menu bar when the visitor points at a word in it. It shows all of that word's links at once, in columns with headings and pictures. One panel serves every word: it stays open as the pointer goes along the bar, while the links inside it slide and its size changes.

## When to use it
- Shops with many kinds of products
- Large sites, magazines and schools, where one row of words cannot hold every page
- Menus where a picture helps people choose
- Not on small sites with a handful of pages, and not on phones when the menu fills the screen anyway

## How it works
All the menus lie side by side on one strip inside one panel, and only a part of it is ever visible. Going to another word moves the strip to that menu, moves the panel under the word, and changes how much of it is cut away. Nothing changes its width or height, so the page is never laid out again.

```js
// x, w, h: the window's place and size; p: the menu's place on the strip; o: how far it is open
drop.style.transform = `translate(${x}px, ${barHeight}px)`;
panel.style.clipPath = `inset(0 ${fullWidth - w}px ${fullHeight - h * o}px 0 round 0 0 16px 16px)`;
strip.style.transform = `translateX(${-p}px)`;
shadow.style.transform = `scale(${w / fullWidth}, ${h * o / fullHeight})`;
```

The panel's shadow is a layer of its own behind it, because a clip would cut the shadow off. Each of the values follows its goal on a spring that never swings past it, so going back to the first word halfway simply turns everything around.

Two short waits make it pleasant to use. The panel opens only when the pointer has rested on a word for 90ms, so crossing the bar opens nothing. It closes only when the pointer has been outside both the word and the panel for a moment, so a pointer that cuts the corner to a link does not lose it:

```js
if (onWord) { left = null; openAfter(90); }
else if (onPanel) left = null;            // stay open
else if (left === null) left = 300;       // count down, then close
```

What the pointer is on is worked out from where the panel comes to rest, not from where it is in the middle of its movement, so it never slips away from the pointer.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| How it opens | Unfolds down | Unfolds down uncovers the panel from the bar downward; Fades in shows it whole, with a small move down |
| Going to the next word | One panel slides along | One panel slides along keeps it open while the links slide and its size changes; Closes and opens again folds it up first and opens it under the new word |
| How long it waits before closing | A moment | How long the panel stays after the pointer has left: not at all is 0ms, a moment 300ms and longer 700ms |
| The page goes darker | on | Lays a darker tint over the page while a menu is open; off leaves the page as it is |

## Production notes
- **Real buttons**: each word is a `<button>` with `aria-expanded`. A word that also has a page of its own needs a link beside the button, or a "See all" link in the panel. The `menu` and `menuitem` roles are for app menus, not for site links.
- **Hide what is closed**: links in a closed panel, and in the menus beside the open one, need `inert` or `visibility: hidden`, or the Tab key walks through all of them unseen.
- **Keyboard**: Enter, Space or the down arrow opens, the arrow keys move between words and links, Escape closes and puts the focus back on the word. Close it too when the focus leaves the menu.
- **Touch**: there is no hover, so a tap opens it, and a second tap on the word or a tap outside closes it. Many sites use a full-screen menu on phones instead.
- **The safe triangle**: large shops also let the pointer cross other words on its way to the panel, by checking that it keeps moving toward it. A short wait before a switch, as here, helps a fast pointer and needs far less code.
- **CSS**: `:hover` and `:focus-within` with `transition-delay` make a simple version without a script, one panel per word. The Popover API with CSS anchor positioning places a panel under its word.
- **GSAP**: `gsap.quickTo()` for the window and the strip, or the Flip plugin for the change of size.
- **Motion (Framer Motion)**: `layoutId` on the panel and the mark, with `AnimatePresence` for the links. The Navigation Menu of Radix UI has this behavior built in.

## See also
- [Modal Expand](../modal-expand/) — a window that grows out of the button you pressed
- [Tooltip Reveal](../tooltip-reveal/) — a small label instead of a whole panel
- [Segmented Control](../segmented-control/) — a mark that slides to the word you choose
- [Dock Zoom](../dock-zoom/) — a row of icons that grow near the pointer
