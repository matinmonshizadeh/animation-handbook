# Read-Along Text

[Live demo](https://matinmonshizadeh.github.io/animation-handbook/animations/05-text-typography/read-along-text/)

## What it is
Read-along text shows a whole passage dimmed but readable and lights up each word at the moment a voice says it. Long words stay lit longer than short ones, and the light rests at commas and at the end of lines, because it follows the voice and not a clock. The words never move, so the eye can rest on the page while the light goes on.

## When to use it
- Children's stories and picture books that read themselves aloud
- Language lessons, where the learner sees which sound belongs to which word
- Song lyrics, podcasts and speeches shown with their words
- Reading help for people who follow a text more easily when it is read to them

## How it works
Everything hangs on one table: the time at which each word starts and ends. A recording has its own (made by hand, or by a tool that lines a text up with its sound). The demo works one out from the length of each word, with a pause after a comma and at the end of each line:

```js
let t = 0;
W.forEach((w, i) => {
  S[i] = t;                                   // the word starts
  t += (110 + 36 * w.said.length) * pace;     // long words last longer
  E[i] = t;                                   // the word ends
  if (i === lastOf(w.line)) t += 460 * pace;  // a breath at the end of a line
  else if (/,/.test(w.word)) t += 260 * pace; // a shorter one at a comma
});
```

A frame loop moves one clock on by the time that has passed (a third of it in slow motion) and looks up every word: waiting, being read or read. Only a word whose state has changed is touched. Each word is a span with a bright copy of itself on top, so lighting a word changes nothing but the opacity of the copy, and a word that fills shows more and more of the copy from the left:

```css
.w{position:relative;display:inline-block;color:var(--dim)}
.w i{position:absolute;left:0;top:0;color:var(--lit);opacity:0;transition:opacity .15s}
.w.now i{opacity:1;transition-duration:.09s}
```

Hear it reads the story with the voice the device offers. Each line is spoken as one piece, and as the voice reaches a word the browser sends a mark with that word's place in the text. The mark sets the clock to the start of that word, and the time between two marks tells how fast this voice is, so the table keeps pace until the next mark. The clock never runs past the word it is waiting for:

```js
u.onboundary = e => {
  let k = 0;
  while (k < starts.length - 1 && starts[k + 1] <= e.charIndex) k++;
  reach(from + k);   // clock = S[from + k], and it may not pass the next word yet
};
```

A press on a word (the nearest one, so a finger need not hit a short word exactly), or the arrow keys, sets the clock to that word's start and the reading goes on from there. The picture reads the same clock: the snail goes on while words are spoken and rests in every breath, the moon climbs a step with each line, and the lantern on the gate is lit when the gate is named. Under reduced motion a word changes its color without filling, and the snail and the moon stand at a new place for each line after a short fade.

## Key parameters
| Parameter | Default | Effect |
|-----------|---------|--------|
| What lights up | Word by word | Word by word lights each word whole, in about a tenth of a second; each word fills brightens it from left to right for as long as it is spoken; the whole line lights a line at once and keeps it lit until its last word is said |
| How fast it is read | Normal | Normal takes about 12 seconds for the 40 words, slowly takes 1.45 times as long and fast 0.68 times as long; a voice is asked to speak slower or faster too |
| After a word is read | It stays bright | It stays bright leaves the read words in a pale tint of the color; it goes dim again leaves only the words being read in the light, and the last ones stay lit at the end |
| Color | Lamp yellow | The color of the light on the words: lamp yellow, mint or peach; read words take a pale tint of it |

## Production notes
- **Take the times from the sound**: with a recording, use a list of word times (many text-to-speech services return one, and forced alignment makes one for a human voice) and read `audio.currentTime` in every frame. Never count time yourself beside an audio file: the two drift apart after a pause or a slow load.
- **Not every voice sends marks**: some voices that speak over the network send none. The demo then lets its table run through each line and waits at the end of the line until the voice begins the next one, so an error never grows past one line. A voice can also fail to start at all: when a line has not begun after eight seconds, the demo goes on in silence.
- **Speak in short pieces**: some browsers cut long speech off after a few seconds, and pausing it is unreliable on phones. The demo speaks line by line, stops the voice for a pause and starts again from the word it had reached.
- **Sound only on a press**: browsers block speech that no visitor asked for, and a page that talks by itself is startling. Offer the button only when the device has a voice for the language of the text, and stop the voice when the page is left.
- **Dimmed is not faint**: the waiting words must still be readable (at least 4.5:1 against the page), because many people read ahead of the voice.
- **Accessibility**: words split into spans can be read out in pieces, so give screen readers the plain text once and hide the split copy from them. Do not announce each word: it would talk over the voice.
- **Libraries**: GSAP can place each word on a timeline at its own time and follow the sound with `timeline.time(audio.currentTime)`; Motion (Framer Motion) can animate the opacity of each word with its own delay. For captions on audio and video, the browser's own text tracks (WebVTT) carry the times and send an event for each cue.

## See also
- [Text Fill on Scroll](../../01-scroll-based/text-fill-on-scroll/) — words light up with the scroll instead of a voice
- [Word-by-Word Reveal](../../02-entrance-and-exit/word-by-word-reveal/) — words appear in turn instead of standing dimmed from the start
- [Highlighter Sweep](../highlighter-sweep/) — marker color sweeps behind a few key words
- [Audio Visualizer](../../06-3d-advanced/audio-visualizer/) — bars that dance to a sound instead of words that follow it
