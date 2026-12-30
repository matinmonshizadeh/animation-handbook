# Swipe Actions

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/04-micro-interactions/swipe-actions/)

## What it is
Swipe actions hide a row's buttons behind the row itself. Drag the row to the side and the buttons, such as Later and Delete, appear in the space that opens; let go and the row snaps open or shut. One longer swipe can do the last action at once, so a list stays clean and still has every action within a thumb's reach.

## When to use it
- Mail, chat and notification lists: read, put off, delete
- To-do lists: done on one side, delete on the other
- Shopping carts and saved items: remove, or keep for later
- Any long list in a phone app where buttons on every row would be too much

## How it works
Each row is a window with the buttons at its ends and a sheet over them that holds the content. A drag moves only the sheet, with a transform. Up to the full width of the buttons it goes exactly as far as the finger; past them it goes a little less, which the hand feels as resistance:

```js
const over = Math.abs(d) - open;                       // d: how far the finger went; open: the width of the buttons
x = over <= 0 ? d : Math.sign(d) * (open + over * 0.72);
sheet.style.transform = `translate(${x}px, 0)`;
```

Letting go decides. Past halfway across the buttons the row opens, before that it shuts, and a quick flick (about a third of a pixel per millisecond) wins over both. A spring takes over the finger's speed and brings the sheet to its place without swinging back and forth, so the end of the drag and the start of the snap are one movement:

```js
const open = Math.abs(speed) > 0.35 ? Math.sign(speed) === side : Math.abs(x) >= width / 2;
```

A long swipe, about half of the row's width or a little more on phones, lets the last button's color run over the others up to the sheet's edge. That is the signal that letting go now does the action; going back takes it away again. A deleted row leaves to the side, and its strip slides up behind the row above at the same pace as the rows below move up, so the list closes with transforms alone. "Deleted. Undo" then stands for five seconds in the room that came free.

Only one row is open at a time: starting to drag another one shuts it. A finger that starts up or down scrolls the page (`touch-action: pan-y`). Every row takes focus: the left and right arrow keys open its two sides, up and down go from row to row, Escape shuts, and Tab reaches the buttons of an open row. A tap on an open row shuts it; a tap on a shut one shows its last button for a moment, so a visitor who only taps learns that the row can move. Under reduced motion rows open, shut and leave at once, with a short fade.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| What a long swipe does | Does the last action | What happens past the buttons: "does the last action" fills the row with the last button's color once it is moved about half its width (a little more on phones), and letting go deletes it (or marks it read on the other side); "stops at the buttons" lets the row give way by 44 pixels at most and then opens it |
| How the buttons show | Wait behind the row | Where the buttons are while the row moves: waiting, they stay in place and are uncovered; coming along, they are fixed to the row's end and slide in with it; growing, Delete grows from a quarter of its size first and Later follows |
| Swipe right too | on | On, a swipe to the right opens the other side with Read, which turns into New once the letter is read; off, the row gives way a little and goes back |

## Production notes
- **Never the only way.** People do not see that a row can be swiped. Give the same actions a second place: a small menu on the row, the opened item or the arrow keys.
- **Undo instead of a question.** A long swipe is easy to do by accident. Do the action, offer Undo for some seconds, and only then delete for good.
- **Leave scrolling alone.** Wait until the finger has gone a few pixels, look which way it goes, and take over only sideways drags. On iPhones a drag that starts at the very edge of the screen belongs to the browser's Back gesture.
- **Listen on the window for the end.** A drag often ends outside the row; pointer up and pointer cancel heard on the window keep a row from hanging half open.
- **Hidden buttons stay hidden.** Take the buttons of a shut row out of the Tab order, and move focus to the next row after a delete.
- **Libraries.** In Motion (Framer Motion), `drag="x"` with the speed read in `onDragEnd` covers the row; in GSAP, Draggable with InertiaPlugin does. A plain CSS version puts row and buttons in a sideways scroller with `scroll-snap-type`: light and native, but without the long swipe.

## See also
- [Swipe to Dismiss](../swipe-to-dismiss/) — one swipe sends the whole row away
- [Card Deck Swipe](../card-deck-swipe/) — a pile of cards sorted to the left and the right
- [Drag to Reorder](../drag-to-reorder/) — rows of a list dragged up and down into a new order
- [Toast Notification](../toast-notification/) — a short message that comes in, waits and leaves
