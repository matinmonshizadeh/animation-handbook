# Read-More Fade

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/04-micro-interactions/read-more-fade/)

## What it is
A read-more fade shows the first lines of a long text and lets the last of them sink into the page, so it is clear that there is more. A button on the fade uncovers the rest: the text appears downward, and everything below it moves down as one. The words never move, and the whole text is on the page from the start.

## When to use it
- Articles, where the first lines have to win the reader
- Reviews and comments, which are all of different lengths
- Product descriptions above a row of details or pictures
- Biographies on a team page

## How it works
The text always keeps its full height. Closed, the box around it is only as tall as the lines that show, and a clip hides the rest. A gradient that ends in the color of the page lies on top and ends at the cut.

On a press the open layout is set at once, in one step. The movement only shows how it got there: everything below starts where it stood before and slides to its new place, and the clip and the fade run down the text with it. One number, `p`, from 0 (closed) to 1 (open), places all of them:

```js
function draw() {
  const edge = cut + (full - cut + fadeHeight) * p;       // the fade runs on until it has left the text
  text.style.clipPath = `inset(0 0 ${full - edge}px)`;
  fade.style.transform = `translateY(${edge - fadeHeight}px)`;
  below.style.transform = `translateY(${far * p - (open ? far : 0)}px)`; // the layout has already moved it by far
}

button.addEventListener('click', () => {
  open = !open;
  button.setAttribute('aria-expanded', String(open));
  article.classList.toggle('open', open);                 // the new layout, at once
  start();                                                // p eases to 1 or 0, draw() runs in every frame
});
```

`p` follows a spring that slows down softly and never swings past its goal, so a second press in the middle turns it around without a leap. The heights are measured once, and again when the window changes, never during the movement.

For line by line and all at once, the fade dissolves where it is, and each hidden line fades in once there is room for it.

For three dots, a small patch in the color of the page covers the end of the last line. The button is a real button that says whether the text is open, and closing brings the start of the text back into the window if it had scrolled out of it.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| How much shows at first | Four lines | How much of the text stands above the button while it is closed: two, four or six lines |
| How the text ends | A long fade | A short fade sinks the text into the page over about one line and a long fade over two to three; three dots ends the last line cleanly, with the button under it |
| How it opens | Unrolls | Unrolls runs the soft edge down the text in about half a second; line by line brings the hidden lines in one after another, seven to eleven in a second; all at once fades in the whole rest together |
| The button turns into Show less | on | On keeps the button at the end of the text, where it closes it again; off lets it go away once the text is open |

## Production notes
- **Never animate the height.** Every frame of a changing height lays out the whole page again. Set the new layout once and move what is below with a transform, as the demo does.
- **Fade to the page's own color.** On a picture or a pattern, use a mask on the text instead of a gradient on top of it.
- **Do not hide a few words.** When only a line or two would be hidden, show the whole text and leave the button out.
- **Keep the text in the page.** Loading it on the press hides it from search engines and from the browser's own search. A link inside the hidden part can still be reached with Tab: open the text when it gets the focus, or make the hidden part inert.
- **CSS only:** `line-clamp` cuts after a number of lines and adds the dots, but it cannot be animated. `interpolate-size: allow-keywords` lets a height animate to its natural size, at the cost of laying out the page in every frame.
- **Libraries:** GSAP's Flip plugin and the layout animations of Motion (Framer Motion) do the same trick: they set the new layout and move the parts there with transforms.

## See also
- [Accordion Open/Close](../accordion/) — a stack of questions that each open to an answer
- [Text Clip-Path Reveal](../../05-text-typography/text-clip-path-reveal/) — uncovers a text from an edge when it arrives
- [Curtain Reveal](../../02-entrance-and-exit/curtain-reveal/) — panels move aside and show what was behind them
- [Mega Menu](../mega-menu/) — a wide panel that opens under a word in the menu
