// Static checks for the search on the home page (index.html): the everyday descriptions it knows (assets/js/said.js), its results, the
// matches that play under the search box, the ways the page's views and addresses work with it, and the form for what is not here.
// The page's own code is read with vm, as tests/pages.test.js reads the page. Run from the repo root: node --test "tests/*.test.js"
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(f, 'utf8');
const count = (s, sub) => s.split(sub).length - 1;
// The part of s from the first `from` up to the next `to` after it ('' when `from` is missing), as in tests/pages.test.js.
const between = (s, from, to) => {
  const start = s.indexOf(from);
  if (start < 0) return '';
  const end = s.indexOf(to, start + from.length);
  return s.slice(start, end < 0 ? undefined : end);
};
// A value made in a vm context, copied into plain arrays and objects that deepEqual accepts.
const plain = v => JSON.parse(JSON.stringify(v));
const HOME = read(path.join(ROOT, 'index.html'));

// As in tests/pages.test.js: where the bracket that opens at HOME[from] ('[' or '{') is closed, stepping over strings and //
// comments, and the value of `const NAME=` in the home page's script, read with vm.
function blockEnd(from) {
  const open = HOME[from], close = open === '[' ? ']' : '}';
  let depth = 0, i = from, quote = null;
  for (; i < HOME.length; i++) {
    const ch = HOME[i];
    if (quote) { if (ch === '\\') i++; else if (ch === quote) quote = null; continue; }
    if (ch === '/' && HOME[i + 1] === '/') { while (i < HOME.length && HOME[i] !== '\n') i++; continue; }
    if (ch === "'" || ch === '"' || ch === '`') quote = ch;
    else if (ch === open) depth++;
    else if (ch === close && --depth === 0) break;
  }
  return i;
}
function homeConst(name) {
  const start = HOME.indexOf(`const ${name}=`);
  assert.ok(start >= 0, `const ${name} in index.html`);
  const from = start + `const ${name}=`.length;
  return plain(vm.runInNewContext('(' + HOME.slice(from, blockEnd(from) + 1) + ')'));
}
const at = marker => { const i = HOME.indexOf(marker); assert.ok(i >= 0, `${marker} in index.html`); return i; };
const source = name => { const start = at(`function ${name}(`); return HOME.slice(start, blockEnd(HOME.indexOf('{', start)) + 1); };
// A statement of the page's script, from `from` up to the semicolon that ends its line, and a listener the page adds.
const statement = from => { const start = at(from); return HOME.slice(start, start + HOME.slice(start).search(/;[ \t]*(\/\/[^\n]*)?\r?\n/) + 1); };
const listener = from => { const start = at(from); return HOME.slice(start, blockEnd(HOME.indexOf('{', start)) + 1) + ')'; };
const STYLE = [...HOME.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const SAID_JS = read(path.join(ROOT, 'assets', 'js', 'said.js')).replace(/\r/g, '');
const CARDS = homeConst('CATS').flatMap(cat => cat.entries), SLUGS = CARDS.map(e => e[0]);

// The search as the page runs it: the cards made by the page's own code (from PLACE_LIST up to BY_SLUG), then its search code, in one
// context. With `said` the descriptions have arrived; without, the search knows the cards' own words, as in the first moment of a visit.
function homeSearch(said = true) {
  const context = vm.createContext({ CATS: homeConst('CATS'), PLACES: homeConst('PLACES'), WORDS: homeConst('WORDS') });
  context.window = context;
  if (said) vm.runInContext(SAID_JS, context);
  vm.runInContext(HOME.slice(at('const PLACE_LIST=['), at('const BY_SLUG=')), context);
  vm.runInContext(HOME.slice(at('function stem(w){'), at('// All animations: a plain section per group')), context);
  context.cards = vm.runInContext('ALL', context);
  context.small = vm.runInContext('SKIP', context);
  context.bare = vm.runInContext('plain', context);
  context.names = text => Array.from(context.search(text), e => e.name);
  return context;
}
const FULL = homeSearch(), EARLY = homeSearch(false);

// ── The descriptions (said.js) ──

test('every card has sixteen everyday descriptions, in home order, all different, short and in plain words', () => {
  const said = vm.createContext({});
  vm.runInContext(SAID_JS, said);
  const rows = plain(said.SAID), problems = [], owner = new Map();
  assert.deepEqual(Object.keys(rows), SLUGS, 'said.js has one row per card, in the order of CATS');
  assert.equal([...SAID_JS.matchAll(/^  '([^']+)':"/gm)].length, SLUGS.length, 'no slug twice');
  for (const slug of SLUGS) {
    const ways = rows[slug].split('|');
    if (ways.length !== 16) problems.push(`${slug}: ${ways.length} descriptions, not 16`);
    for (const way of ways) {
      if (owner.has(way)) problems.push(`"${way}": in ${owner.get(way)} and ${slug}`);
      owner.set(way, slug);
      if (!/^[a-z0-9][a-z0-9 ,.'?/!%&+():;-]*$/.test(way) || /\s\s|\s$/.test(way)) problems.push(`${slug}: "${way}" is not in plain small letters`);
      if (way.split(' ').length > 10) problems.push(`${slug}: "${way}" is longer than ten words`);
    }
  }
  assert.deepEqual(problems, []);
});

test('no description names a company or a product', () => {
  const names = 'google|apple|netflix|iphone|ipad|ios|android|instagram|facebook|macbook|tiktok|youtube|spotify|amazon|tinder|whatsapp|photoshop|powerpoint|lego|polaroid|disney|' +
    'nokia|microsoft|slack|notion|airbnb|uber|tesla|samsung|xbox|playstation|nintendo|figma|canva|webflow|wix|shopify|wordpress|elementor|framer|gsap|jquery|bootstrap|tailwind';
  assert.deepEqual(SAID_JS.split('\n').filter(line => line.startsWith("  '")).flatMap(line => line.match(new RegExp(`\\b(${names})\\b`, 'gi')) || []), []);
});

test('the home page names said.js with the start of its hash, so nobody keeps an old copy, and reads it only when it is needed', () => {
  const hash = crypto.createHash('sha1').update(SAID_JS).digest('hex').slice(0, 8);
  assert.deepEqual([...HOME.matchAll(/said\.js\?v=(\w+)/g)].map(m => m[1]), [hash], `said.js changed: write said.js?v=${hash} in index.html`);
  assert.ok(!/<script[^>]*said\.js/.test(HOME), 'the page never waits for it');
  const added = [], page = vm.createContext({ state: { q: '' }, hits: [], q: {}, index: 1, document: { activeElement: null, createElement: () => ({}), head: { appendChild: el => added.push(el) } }, render: () => page.drawn++, openHits: () => page.opened++, drawn: 0, opened: 0 });
  vm.runInContext(statement('let asked=') + source('readSaid'), page);
  page.readSaid();
  page.readSaid();
  assert.equal(added.length, 1, 'asked for once');
  added[0].onload();
  assert.deepEqual([page.index, page.drawn, page.opened], [null, 0, 0], 'the search looks at the new words; nothing is typed, so nothing is drawn');
  Object.assign(page, { state: { q: 'fade' } });
  page.document.activeElement = page.q;
  added[0].onload();
  assert.deepEqual([page.drawn, page.opened], [1, 1], 'typed words are searched again');
  assert.ok(HOME.includes("q.addEventListener('focus',()=>{readSaid();openHits();});") && HOME.includes("q2.addEventListener('focus',readSaid);"), 'the first use of a box asks for it');
  assert.ok(HOME.includes("if(!(navigator.connection&&navigator.connection.saveData))addEventListener('load',()=>(window.requestIdleCallback||setTimeout)(readSaid));"), 'or the page, once it has nothing else to do and the visitor saves no data');
});

// ── The results ──

// What visitors typed for an animation they had seen, and the cards that show it: the questions are real (people asking on the web what an
// effect is called, collected in December 2026), the words are ours. A miss is fixed in said.js or in the search, never here.
const CASES = [
  ['elements load in when scrolling down', 'reveal-on-scroll stagger-reveal'], ['card tilt mouse on corner', 'parallax-3d-tilt'],
  ['curtain effect changing image', 'before-after-slider'], ['click picture comes to foreground, rest dark', 'modal-expand'],
  ['scrolling triggers animation', 'scrollytelling scroll-trigger'], ['3d image rotating back and forth', 'depth-map-photo'],
  ['moving 2d layers pseudo 3d effect', '2-5d-pseudo-3d'], ['slide transition where content doesn\'t move', 'clip-path-reveal overlay-wipe'],
  ['scroll stops on block content scrolls', 'sticky-section pin-animation'], ['box animation when scroll reaches it', 'reveal-on-scroll scroll-trigger'],
  ['slowed down scroll', 'smooth-scroll reveal-on-scroll'], ['images with number generating on scroll', 'counter-animation'],
  ['flip text effect', 'rotate-word-carousel'], ['text and images float up on scroll', 'reveal-on-scroll'],
  ['images go left and right with scroll', 'horizontal-scroll'], ['device tumbles on scroll', 'scroll-image-sequence scrub-animation'],
  ['economic figures keep varying', 'marquee-ticker'], ['infinite zoom picture', 'infinite-zoom'], ['coverflow popup', 'card-deck-swipe'],
  ['loading dots', 'loading-spinner typing-indicator'], ['static background image when you scroll', 'parallax-scrolling'],
  ['number counts up to 500', 'counter-animation'], ['picture zoomed in very slowly', 'ken-burns'],
  ['slides change with background smoothly appearing', 'crossfade fade-in-out'], ['underline text when scrolling', 'highlighter-sweep'],
  ['round ripple showing where to tap', 'badge-pulse'], ['bag unfolds as you scroll', 'scroll-image-sequence scrub-animation'],
  ['input label goes to top on focus', 'form-field-morph'], ['layers change position when scrolling', 'parallax-scrolling'],
  ['background moves slower than boxes', 'parallax-scrolling'], ['whole screen by whole screen', 'snap-scrolling'],
  ['big letter replaced by phone on scroll', 'scrub-animation scroll-trigger scroll-image-sequence'], ['drag whole screen to change view', 'slide-transition'],
  ['navbar hides on scroll down', 'hide-on-scroll-header'], ['click fills button from mouse in circle', 'click-ripple'], ['heavy scroll effect', 'smooth-scroll'],
  ['section scrolls until it reaches the top', 'sticky-section'], ['8-bit random color changing background', 'game-of-life'],
  ['text going from left to right', 'marquee-ticker'], ['text scrolls like slot machine', 'rotate-word-carousel'],
  ['navigation bar sticks on top when scrolling', 'scrollspy-nav'], ['water effect on pictures', 'image-distortion-hover water-ripple'],
  ['smooth scroll effect', 'smooth-scroll'], ['counter like slot machine', 'rolling-numbers'],
  ['scroll animation product cut-aways', 'scroll-image-sequence scrub-animation'], ['letters fall and form another word', 'text-morphing'],
  ['scroll down block changes dot lights up', 'scrollspy-nav'], ['page slides left, new page comes from right', 'slide-transition'],
  ['tectonic plates scroll', 'section-wipe'], ['filter images by category on click', 'flip-technique'], ['accordion based on scroll', 'stacking-cards section-wipe'],
  ['scroll block by block one screen', 'snap-scrolling'], ['smooth zoom picture on hover', 'hover-state reveal-on-scroll'],
  ['button gets bigger on hover slowly', 'hover-state'], ['action bar hides on scroll down', 'hide-on-scroll-header'],
  ['yellow underline animates left to right', 'highlighter-sweep'], ['screen lifts up another from under it', 'section-wipe stacking-cards'],
  ['loading bar inside button', 'button-loading-states'], ['spider web follows cursor', 'canvas-particle-effect particle-constellation'],
  ['blurred images come into focus on scroll', 'blur-in parallax-depth-of-field'], ['scroll jumps to next section', 'snap-scrolling'],
  ['second page appears from underneath on scroll', 'section-wipe'], ['change page slider effect', 'slide-transition'],
  ['hover image shows text with background color', 'hover-state'], ['one continuous shot scroll effect', 'scrub-animation'],
  ['underline that flows over', 'segmented-control'], ['train runs along a line scroll', 'svg-line-draw'],
  ['transition morphing list to detail view', 'shared-element-transition'], ['typing text animation', 'typewriter-effect'],
  ['background moves slightly with mouse hover', 'grid-dot-pattern-parallax 2-5d-pseudo-3d'], ['contents menu moves as you scroll', 'scrollspy-nav'],
  ['menu bouncing fall effect', 'bounce-in'], ['line leading the user when scrolling', 'svg-line-draw'],
  ['background picture sways with mouse', 'grid-dot-pattern-parallax'], ['bruteforce text effect', 'scramble-text'],
  ['gray blocks before content loads', 'skeleton-loader'], ['little circle disappears after click', 'click-ripple'],
  ['placeholder moves to edge of text box', 'form-field-morph'], ['picture comes out softly and lightly', 'fade-in-out'],
  ['page scrolls over the top slider', 'section-wipe parallax-scrolling'], ['text appears one letter then another', 'typewriter-effect letter-by-letter-stagger'],
  ['moving images top of homepage', 'ken-burns crossfade'], ['spider web animation', 'particle-constellation canvas-particle-effect'],
  ['background slider picture slowly grows', 'ken-burns'], ['header shrinking animation', 'cover-card-to-fixed-header'],
  ['image moves up and down when scrolling', 'parallax-scrolling'], ['next element starts when first almost halfway', 'stagger-reveal'],
  ['text animation changing typo on hover', 'variable-font-morph'], ['image slider two images side by side', 'before-after-slider'],
  ['header disappears on scroll down', 'hide-on-scroll-header'], ['foreground moves along with the cursor', '2-5d-pseudo-3d'],
  ['hero image fades out on scroll parallax', 'sticky-section'], ['video moves to bottom and becomes full size', 'zoom-into-image'],
  ['play circle moves with mouse cursor', 'magnetic-button'], ['website moving objects while scrolling', 'scrub-animation scroll-image-sequence scroll-trigger'],
  ['animated gradient banner', 'mesh-gradient animated-gradient-background'], ['text scrolling in a loop speeds up on scroll', 'marquee-ticker'],
  ['jump to next section like a presentation', 'snap-scrolling'], ['scroll down see more visible text', 'text-fill-on-scroll'],
  ['white overlay slides to top with warp', 'overlay-wipe'], ['text boxes scroll over images', 'scrollytelling sticky-section pin-animation'],
  ['text turns grey to black on scroll', 'text-fill-on-scroll'], ['content moves into place when scrolling', 'reveal-on-scroll scroll-trigger'],
  ['scroll overlap cards', 'stacking-cards section-wipe'], ['scroll zoom image passes by you', 'zoom-into-image'],
  ['photos appear randomly when mouse moves', 'image-trail'], ['content moving behind window on scroll', 'parallax-scrolling'],
  ['product description opens over page on click', 'modal-expand'], ['screen snaps down to next part of page', 'snap-scrolling'],
  ['scroll changes to next image immediately', 'snap-scrolling'], ['containers push into each other as i scroll', 'sticky-section stacking-cards'],
  ['matrix text animation', 'scramble-text'], ['give movement to logos', 'marquee-ticker'], ['rolling text changing words', 'rotate-word-carousel'],
  ['images move to the side to reveal on scroll', 'scrub-animation scroll-trigger'], ['stacking cards on scroll', 'stacking-cards'], ['blue dot pulsing', 'badge-pulse'],
  ['image expands on click into project page', 'shared-element-transition'], ['video goes while i scroll', 'scrub-animation scroll-image-sequence'],
  ['progress bar slides between tabs', 'segmented-control'], ['screen opens like a curtain after loading', 'curtain-reveal overlay-wipe'],
  ['one side fixed while other side scrolls', 'pin-animation'], ['words appear when you scroll down', 'pin-animation sticky-section'],
  ['text fade in then fade out', 'fade-in-out enter-exit-typography'], ['cover photo gets smaller and blurs into navigation bar', 'cover-card-to-fixed-header'],
  ['video zooms out on scroll', 'zoom-into-image'], ['mouse effect layer on top of everything', 'image-distortion-hover'],
  ['scroll reveals next image fixed in place', 'section-wipe parallax-scrolling'], ['spider moves with mouse hover', 'canvas-particle-effect particle-constellation'],
  ['images move with cursor position', '2-5d-pseudo-3d'], ['intro effect logo zooms', 'portal-zoom']
];

test('the test set: a right animation among the first 4 for at least 80 of 131 real descriptions, and among the first 8 for at least 98', t => {
  assert.equal(CASES.length, 131);
  let in4 = 0, in8 = 0;
  for (const [text, right] of CASES) {
    for (const slug of right.split(' ')) assert.ok(SLUGS.includes(slug), `"${text}": no card is named ${slug}`);
    const found = Array.from(FULL.search(text), e => e.slug), position = found.findIndex(slug => right.split(' ').includes(slug)) + 1; // 0: not found
    if (position && position <= 4) in4++;
    if (position && position <= 8) in8++;
    else t.diagnostic(`"${text}": ${position ? `${found[position - 1]} at ${position}` : 'not found'}; first: ${found.slice(0, 4).join(', ')}`);
  }
  t.diagnostic(`${in4} in the first 4, ${in8} in the first 8`);
  assert.ok(in4 >= 80, `${in4} of 131 have a right animation among the first 4 (at least 80)`);
  assert.ok(in8 >= 98, `${in8} of 131 have a right animation among the first 8 (at least 98)`);
});

test("a card's own name, typed as it is, finds it first, also before the descriptions have arrived", () => {
  for (const [page, when] of [[FULL, 'with the descriptions'], [EARLY, 'before they arrive']]) {
    assert.deepEqual(CARDS.filter(([, name]) => page.names(name)[0] !== name).map(e => e[1]), [], when);
  }
});

test('the example in the search box finds its animation first, and the page for a missing address shows the same example', () => {
  const box = /<label class="sr" for="q">([^<]+)<\/label>[\s\S]*?<input id="q"[^>]* placeholder="Describe what you saw: ([^"]+)">/, home = HOME.match(box);
  assert.equal(FULL.names(home[2])[0], 'Stacking Cards', home[2]);
  assert.deepEqual(read(path.join(ROOT, '404.html')).match(box).slice(1), home.slice(1));
});

test('everyday words and common misspellings find the card a visitor means first', () => {
  const first = { 'text that types itself': 'Typewriter Effect', 'loading spinner': 'Loading Spinner', 'background with moving stars': 'Starfield / Space Particles',
    'confetti when done': 'Success Confetti', 'menu that slides in': 'Drawer / Panel Slide', fade: 'Fade In / Fade Out', 'a button that bounces when clicked': 'Button Press Scale',
    shine: 'Shimmer Effect', aos: 'Reveal on Scroll', sidebar: 'Drawer / Panel Slide', lightbox: 'Modal Expand', snackbar: 'Toast Notification', alert: 'Toast Notification',
    mask: 'Clip-Path Reveal', stepper: 'Progress Animation', filter: 'FLIP Technique', tabs: 'Segmented Control', accordian: 'Accordion Open/Close', skelton: 'Skeleton Loader',
    countup: 'Counter Animation', kenburns: 'Ken Burns Effect', darkmode: 'Theme Toggle Morph', offcanvas: 'Drawer / Panel Slide', 'shiny card': 'Holographic Card', hint: 'Tooltip Reveal',
    tap: 'Click / Tap Ripple', elastic: 'Elastic Transition', popup: 'Modal Expand', mouse: 'Cursor Follower', loader: 'Loading Spinner', scrolltrigger: 'Scroll-Triggered Animation',
    'gsap scrolltrigger': 'Scroll-Triggered Animation', succeed: 'Success Confetti', 'text highlight': 'Highlighter Sweep', 'lava lamp': 'Morphing Blob', 'image zoom': 'Zoom Into Image',
    'zoom on scroll': 'Zoom Into Image', 'page transition': 'View Transitions API', pageturn: 'Page Curl', barba: 'View Transitions API', celebrating: 'Success Confetti', snowflake: 'Snow / Rain' };
  const wrong = Object.entries(first).filter(([text, name]) => FULL.names(text)[0] !== name).map(([text, name]) => `"${text}" wants ${name}: ${FULL.names(text).slice(0, 4).join(', ')}`);
  assert.deepEqual(wrong, []);
  const among = { sparkle: ['Holographic Card'], navbar: ['Hide-on-Scroll Header', 'Hamburger Menu Toggle', 'Scrollspy Navigation'], carousel: ['3D Carousel', 'Snap Scrolling'],
    gallery: ['3D Carousel'], grey: ['Skeleton Loader'], wobble: ['Error Shake'], 'card flip': ['3D Flip Card'], paralax: ['Parallax Scrolling', 'Parallax Depth-of-Field', 'Parallax 3D Tilt'] };
  for (const [text, names] of Object.entries(among)) for (const name of names) assert.ok(FULL.names(text).includes(name), `"${text}" finds ${name}: ${FULL.names(text).join(', ')}`);
});

test('the suggestions under Nothing matches each find something', () => {
  const words = [...between(HOME, '<div class="empty" id="empty"', '</div>').matchAll(/data-q="([^"]*)"/g)].map(m => m[1]);
  assert.ok(words.length >= 3, words.join(', '));
  for (const page of [FULL, EARLY]) for (const text of words) assert.ok(page.names(text).length, text);
});

test('up to three letters may be the start of a name: those cards come first', () => {
  assert.deepEqual(FULL.names('ty').slice(0, 3), ['Typing Indicator', 'Kinetic Typography', 'Typewriter Effect']);
  assert.equal(FULL.names('bo')[0], 'Bounce In');
  for (const text of ['b', 'ma', 'car', '3d']) {
    const names = FULL.names(text), starts = name => (' ' + FULL.bare(name)).includes(' ' + text), last = names.findLastIndex(starts);
    assert.ok(last >= 0 && names.slice(0, last + 1).every(starts), `"${text}": ${names.join(', ')}`);
  }
  assert.ok(FULL.names('type').includes('Typewriter Effect'), 'a small word alone is searched as it is');
});

test('one typing slip still finds the card; words for never stopping mean endless, and one by one keeps its meaning', () => {
  for (const [text, name] of [['typewritter', 'Typewriter Effect'], ['confeti', 'Success Confetti'], ['acordion', 'Accordion Open/Close'], ['magnetc button', 'Magnetic Button']]) {
    assert.equal(FULL.names(text)[0], name, `"${text}": ${FULL.names(text).slice(0, 4).join(', ')}`);
  }
  for (const text of ['logos that never stop moving', 'logos moving without end', "logos that don't stop"]) assert.equal(FULL.names(text)[0], 'Marquee / Ticker', `"${text}": ${FULL.names(text).slice(0, 4).join(', ')}`);
  for (const [text, name] of [['elements appear one by one', 'Stagger Reveal'], ['letters appear one after another', 'Letter-by-Letter Stagger']]) assert.equal(FULL.names(text)[0], name, `"${text}": ${FULL.names(text).slice(0, 4).join(', ')}`);
});

// The handbook has no card for these yet, and an honest empty result offers Ask for it. When one of them gets its card, take it
// out of this list.
test('a word for something the handbook does not have, and small words alone, find nothing', () => {
  for (const text of ['dock', 'zebra', 'the effect', 'how do I', '', '!!!', 'کارت']) assert.deepEqual(FULL.names(text), [], `"${text}"`);
});

test('a typed word loses its ending by the rule in the page', () => {
  // "ring", "string" and "spring" keep "ing" (what is left is too short or has no vowel) and "ss" keeps its s; after "ing" or
  // "ed" a doubled last letter goes too while three letters stay, but not l, s, f or z ("scrolling", and "added" keeps three).
  // A short word in "eed" keeps its "ed"; a longer one loses it, so "succeed" still finds "success".
  const want = { ring: 'ring', string: 'string', spring: 'spring', uses: 'use', galleries: 'galler', press: 'press', glass: 'glass',
    snapping: 'snap', blurred: 'blur', dragging: 'drag', scrolling: 'scroll', added: 'add', flipping: 'flip', tapping: 'tap',
    pinned: 'pin', clipping: 'clip', scrubbing: 'scrub', fades: 'fad', cards: 'card', boxes: 'box',
    speed: 'speed', need: 'need', agreed: 'agreed', speeds: 'speed', succeed: 'succe' };
  assert.deepEqual(Object.fromEntries(Object.keys(want).map(word => [word, FULL.stem(word)])), want);
  // The search then takes words that mean the same as one, and slower and slowly as slow.
  for (const group of homeConst('SAME')) assert.equal(new Set(group.map(word => FULL.terms(word)[0])).size, 1, `${group.join(', ')} are one word`);
  assert.equal(new Set(FULL.terms('slow slower slowly')).size, 1);
});

// WORDS: other names for an effect that the card's own name and line do not say. They count 2, between the name and the line.
test('every extra search word belongs to a card, in home order, and says something the card does not say already', () => {
  const words = homeConst('WORDS'), problems = [];
  for (const slug of Object.keys(words)) assert.ok(SLUGS.includes(slug), `${slug} is not a card`);
  assert.deepEqual(Object.keys(words), SLUGS.filter(slug => slug in words), 'WORDS is in the same order as CATS');
  for (const [slug, name, line] of CARDS) {
    if (!(slug in words)) continue;
    const list = words[slug].split(' '), own = new Set(FULL.terms(name + ' ' + line));
    if (new Set(list).size !== list.length) problems.push(`${slug} names a word twice`);
    for (const word of list) {
      if (!/^[a-z0-9]+$/.test(word)) problems.push(`${slug}: "${word}" is one lowercase word`);
      else if (FULL.small.has(word)) problems.push(`${slug}: "${word}" is a word the search leaves out`);
      else if (own.has(FULL.terms(word)[0])) problems.push(`${slug}: "${word}" already finds this card`);
    }
  }
  assert.deepEqual(problems, []);
});

// ── The matches under the search box ──

test('the matches sit right under the search box, hidden until there are some, with a button that leads to all of them', () => {
  const box = between(HOME, '<div class="ask" id="ask">', '<section');
  assert.match(box, /<\/form>\s*<div class="hits" id="hits" hidden><ul id="hits-list" aria-label="Best matches"><\/ul><button type="button" class="hits-more" id="hits-more">More matches<\/button><\/div>\s*<\/div>/);
  assert.ok(STYLE.includes('.hit:not(.playing) .pv .anim,.hit:not(.playing) .pv .anim::before,.hit:not(.playing) .pv .anim::after{animation-play-state:paused!important}'), 'a match that does not play stands still');
  assert.match(STYLE, /@media\(prefers-reduced-motion:no-preference\)\{\.hits\{animation:/, 'they come in with a movement only where motion is welcome');
});

// The page's code for the matches, run over stand-ins: `found` is what the search gives for the words in the box.
function hitsPage({ phone = false, reduce = false } = {}) {
  const els = {}, calls = [], made = [], timers = [], page = vm.createContext({});
  const $ = id => els[id] ??= fakeEl({ contains: el => !!el && (el === els.q || made.includes(el) || el === els['hits-more']) });
  Object.assign(page, { $, q: $('q'), q2: $('q2'), reduce, scrollY: 0, state: { ...NONE }, found: [], matchMedia: () => ({ matches: phone }), Event: class { constructor(type) { this.type = type; } },
    search: () => page.found, gone: el => el.hidden, pageHref: url => url, esc: s => s, clearTimeout: () => {}, setTimeout: fn => timers.push(fn), readSaid: () => calls.push('said'),
    hold: el => calls.push('hold ' + el.dataset.slug), dispatchEvent: e => calls.push(e.type), scrollTo: to => calls.push('scroll ' + to.top), toResults: () => calls.push('results'), toTitle: () => calls.push('title'),
    addEventListener: (type, fn) => { page['on' + type] = fn; }, document: { activeElement: null, createElement: tag => fakeEl({ tag }) },
    smallCard: (el, e) => { made.push(el); el.dataset = { slug: e.slug }; el._canvas = !!e.canvas; el._play = () => { el.playing = true; }; el._pause = () => { el.playing = false; }; el.insertAdjacentHTML = (where, html) => { el.innerHTML = html; }; return el; } });
  els.q.getBoundingClientRect = $('ask').getBoundingClientRect = () => ({ top: 300 });
  for (const name of Object.keys(els)) { const el = els[name], focus = el.focus; el.focus = function (options) { focus.call(this, options); page.document.activeElement = el; if (this.on.focus) this.on.focus(); }; }
  vm.runInContext(HOME.slice(at("const askEl=$('ask')"), at('// The descriptions (said.js) are read when')), page);
  const cards = n => SLUGS.slice(0, n).map(slug => ({ slug, name: slug, url: slug + '/' }));
  const shown = () => els['hits-list'].children.map(li => li.children[0]);
  return { page, els, calls, made, timers, cards, shown, hits: () => vm.runInContext('hits', page) };
}

test('while someone types, up to eight matches play under the box, six on phones; none, and the panel is away', () => {
  for (const [phone, most] of [[false, 8], [true, 6]]) {
    const { page, els, calls, cards, shown, timers } = hitsPage({ phone });
    els.q.focus();
    assert.deepEqual([els.hits.hidden, calls], [true, ['said']], 'the first use of the box asks for the descriptions; an empty box shows nothing');
    page.found = cards(20);
    els.q.on.input();
    timers.at(-1)();
    assert.deepEqual([els.hits.hidden, shown().length, els['hits-more'].hidden], [false, most, false], 'the best ones, and More matches for the rest');
    assert.ok(shown().every(a => a.tag === 'a' && a.playing && a.href === a.dataset.slug + '/' && a.innerHTML === `<b>${a.dataset.slug}</b>`), 'each plays and leads to its page, named');
    assert.deepEqual(calls.filter(c => c.startsWith('scroll')), phone ? ['scroll 288'] : [], 'on a phone the box goes to the top once, clear of the keyboard');
    const before = shown();
    page.openHits();
    assert.ok(shown().every((a, i) => a === before[i]), 'the same matches stay as they are and do not start again');
    page.found = cards(3);
    page.openHits();
    assert.deepEqual([shown().length, els['hits-more'].hidden, before.some(a => a.playing)], [3, true, false], 'the old ones stop; nothing more to show');
    page.found = [];
    page.openHits();
    assert.deepEqual([els.hits.hidden, shown().length], [true, 0]);
  }
});

test('a match with a canvas measures its place once it is shown, and under reduced motion every match holds a still frame', () => {
  const { page, calls, cards } = hitsPage({ reduce: true });
  page.found = cards(2).map((card, i) => ({ ...card, canvas: i === 1 }));
  page.openHits();
  assert.deepEqual(calls, ['hold ' + SLUGS[0], 'hold ' + SLUGS[1], 'resize']);
});

test('the matches close on a press outside, when the keyboard leaves them and on More matches; a press on one leaves them open', () => {
  const { page, els, calls, cards, shown } = hitsPage(), open = () => { page.found = cards(20); page.openHits(); };
  open();
  page.onpointerdown({ target: shown()[0] });
  assert.equal(els.hits.hidden, false, 'a press on a match');
  page.onpointerdown({ target: {} });
  assert.equal(els.hits.hidden, true, 'a press outside');
  open();
  els.ask.on.focusout({ relatedTarget: shown()[1] });
  els.ask.on.focusout({ relatedTarget: null });
  assert.equal(els.hits.hidden, false, 'the keyboard goes from the box to a match, or the window loses it');
  els.ask.on.focusout({ relatedTarget: {} });
  assert.equal(els.hits.hidden, true, 'the keyboard goes elsewhere');
  open();
  calls.length = 0;
  els['hits-more'].on.click();
  assert.deepEqual([els.hits.hidden, calls], [true, ['results', 'title']], 'More matches leads to the results');
});

test('the arrow keys go from the box into the matches and between them as they lie, and back up to the box', () => {
  for (const [phone, row] of [[false, 4], [true, 2]]) {
    const { page, els, cards, shown } = hitsPage({ phone });
    const press = key => { const e = { key, prevented: false, preventDefault() { this.prevented = true; } }; els.ask.on.keydown(e); return e.prevented; };
    page.found = cards(20);
    els.q.focus();
    const all = shown();
    all.forEach(a => { a.focus = () => { page.document.activeElement = a; }; });
    const where = () => { const i = all.indexOf(page.document.activeElement); return i < 0 && page.document.activeElement === els.q ? 'box' : i; };
    assert.deepEqual([press('ArrowRight'), press('ArrowUp'), where()], [false, false, 'box'], 'in the box they move the text cursor');
    const path = [];
    for (const key of ['ArrowDown', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'ArrowUp']) { assert.ok(press(key), key); path.push(where()); }
    assert.deepEqual(path, [0, 1, 1 + row, row, 0, 'box'], phone ? 'two in a row' : 'four in a row');
  }
});

test('"/" goes to the search box, unless it is hidden; Escape first closes the matches and keeps the words, then empties the box', () => {
  const { page, els, calls, cards } = hitsPage();
  els.q.tagName = els.q2.tagName = 'INPUT';
  els.q.blur = () => { page.document.activeElement = null; };
  page.typed = input => calls.push('typed ' + input.value);
  vm.runInContext(listener("addEventListener('keydown',e=>{"), page);
  const press = key => { const e = { key, prevented: false, preventDefault() { this.prevented = true; } }; page.onkeydown(e); return e.prevented; };
  els.q.hidden = true;
  assert.deepEqual([press('/'), page.document.activeElement], [false, null], 'on All animations the key stays the browser\'s');
  els.q.hidden = false;
  assert.deepEqual([press('/'), page.document.activeElement === els.q], [true, true]);
  assert.equal(press('/'), false, 'inside the box it is a letter');
  els.q.value = 'cards';
  page.found = cards(20);
  page.openHits();
  assert.equal(press('Escape'), true);
  assert.deepEqual([els.hits.hidden, els.q.value, page.document.activeElement === els.q], [true, 'cards', true], 'the first Escape');
  press('Escape');
  assert.deepEqual([els.q.value, calls.at(-1), page.document.activeElement], ['', 'typed ', null], 'the second');
});

// ── The views and their addresses ──

const NONE = { q: '', place: '', cat: '', view: '', all: false };
// A stand-in for an element: it keeps what the code sets on it (hidden, its words, markup, link, attributes and children), records
// keyboard focus and its listeners, and has client rects only while it is not hidden, as a hidden element has none.
const fakeEl = (more = {}) => ({ hidden: false, textContent: '', innerHTML: '', className: '', href: '', value: '', attrs: {}, children: [], on: {},
  focused: null, setAttribute(name, value) { this.attrs[name] = String(value); }, removeAttribute(name) { delete this.attrs[name]; },
  appendChild(child) { this.children.push(child); }, replaceChildren(...children) { this.children = children; },
  addEventListener(type, fn) { this.on[type] = fn; }, focus(options) { this.focused = plain(options || {}); },
  getClientRects() { return this.hidden ? [] : [{}]; }, ...more });
// The page's views as the page runs them, over stand-ins for its elements, its history and what it draws.
function views(more = {}) {
  const els = {}, calls = [], listeners = {};
  const $ = id => els[id] ??= fakeEl();
  const page = vm.createContext({ CATS: homeConst('CATS'), PLACES: homeConst('PLACES'), URLSearchParams, location: { search: '', pathname: '/animation-handbook/' }, allPage: false, hurry: false, window: {}, state: { ...NONE },
    $, q: $('q'), q2: $('q2'), gone: () => false, render: () => calls.push(['render']), toTitle: () => calls.push(['toTitle']), scrollTo: to => calls.push(['scrollTo', to.top]), closeHits: () => {},
    history: { pushState: (s, t, url) => calls.push(['push', url]), replaceState: (s, t, url) => calls.push(['replace', url]) }, document: { body: {}, activeElement: {} }, addEventListener: (type, fn) => { listeners[type] = fn; }, ...more });
  vm.runInContext(HOME.slice(at('const PLACE_LIST=['), at('// Every animation in home order.')), page);
  vm.runInContext(statement('const covered='), page);
  for (const name of ['fromURL', 'readURL', 'writeURL', 'go', 'turn', 'enterAll']) vm.runInContext(source(name), page);
  vm.runInContext(listener("addEventListener('popstate',"), page);
  return { page, els, calls, listeners };
}

test('the top bar has the same two items on the home page and on Famous effects, and each opens a page, none a place further down', () => {
  const items = (html, base) => [...between(html, '<nav class="nav" aria-label="Site">', '</nav>').matchAll(/<a class="lnk"[^>]*href="([^"]*)"[^>]*>([^<]*)<\/a>/g)]
    .map(m => [m[2], new URL(m[1], base).pathname + new URL(m[1], base).search + new URL(m[1], base).hash]);
  const site = 'https://matinmonshizadeh.github.io/animation-handbook/';
  const want = [['All animations', '/animation-handbook/?view=all'], ['Famous effects', '/animation-handbook/famous/']];
  assert.deepEqual(items(HOME, site), want, 'the home page');
  assert.deepEqual(items(read(path.join(ROOT, 'famous', 'index.html')), site + 'famous/'), want, 'Famous effects');
});

test('the address keeps the view: a search wins over a place, a place over a group, a group over All animations', () => {
  const { page, calls } = views(), open = search => { page.location.search = search; return plain(page.fromURL()); };
  assert.deepEqual(open('?q=fade&place=buttons&view=all'), { ...NONE, q: 'fade' });
  assert.deepEqual(open('?place=buttons&view=all'), { ...NONE, place: 'btn' });
  assert.deepEqual(open('?view=all'), { ...NONE, view: 'all' });
  for (const search of ['', '?view=find', '?view=find&what=text&when=scroll&how=draw', '?what=text']) assert.deepEqual(open(search), NONE, `${search || 'no address part'}: Start`);
  page.location.search = '?view=find&what=text';
  page.writeURL(false);
  assert.deepEqual(calls.pop(), ['replace', '/animation-handbook/'], "the Finder's old address is written clean");
  assert.match(HOME, /\nif\(new URLSearchParams\(location\.search\)\.get\('view'\)==='find'\)\{writeURL\(false\);q\.focus\(\{preventScroll:true\}\);\}/, 'and opens the search box, which took its place');
});

test('All animations is a page of its own: it opens at the top with one history step, marked in the bar, without the hero and the tiles, and a search or a group picked there leads back to it', () => {
  const { page, calls } = views();
  page.enterAll();
  assert.deepEqual(calls, [['render'], ['push', '?view=all'], ['scrollTo', 0], ['toTitle']], 'one history step, the top of the page, keyboard focus on its heading');
  calls.length = 0;
  page.location.search = '?view=all';
  page.enterAll();
  assert.deepEqual(calls, [['scrollTo', 0], ['toTitle']], 'pressed there again: no second step');
  const render = source('render');
  for (const line of ["if(state.view==='all')allPage=true;else if(!filtered)allPage=false;", 'heroEl.hidden=placesSec.hidden=allPage;', 'document.title=allPage?ALL_TITLE:HOME_TITLE;',
    "if(allPage)navAll.setAttribute('aria-current','page');else navAll.removeAttribute('aria-current');", "resultsEl.classList.toggle('own',allPage);"]) assert.ok(render.includes(line), line);
  assert.ok(HOME.includes("HOME_TITLE=document.title,ALL_TITLE='All animations — Animation Handbook';"), 'its tab title');
  assert.match(source('writeURL'), /\(allPage\?\{own:1\}:null,/, 'the history entry keeps it');
  assert.ok(HOME.includes('let allPage=!!(history.state&&history.state.own);') && HOME.includes('allPage=!!(history.state&&history.state.own);readURL();render();'), 'for a reload, and for Back and Forward');
  const own = vm.createContext({ allPage: true }), start = statement('const startView=').replace('const startView=', '').replace(/;$/, '');
  assert.deepEqual(plain(vm.runInContext(start, own)()), { view: 'all' }, 'a view taken back there leads to it');
  own.allPage = false;
  assert.deepEqual(plain(vm.runInContext(start, own)()), {}, 'elsewhere to Start');
  assert.ok(source('typed').includes("words?{}:startView()"), 'an emptied search box too');
  assert.ok(HOME.includes("if(moreAction==='all')enterAll();"), 'Browse all, under the cards, opens the same page');
});

test('All animations opens through the shared script, which moves the mark to its item; without it, at once', () => {
  const { page, els, calls } = views(), asked = [];
  page.window.DemoPage = page.DemoPage = { soft: { busy: () => false, turn: (change, to) => asked.push([change, to]) } };
  page.enterAll();
  assert.deepEqual([calls, asked.length, asked[0][1] === els['nav-all']], [[], 1, true], 'nothing changes until the cover has closed; the mark goes to All animations');
  asked[0][0]();
  assert.deepEqual(calls, [['render'], ['push', '?view=all'], ['scrollTo', 0], ['toTitle']], 'then the page changes');
  assert.equal(page.hurry, false, 'only that change draws the first group alone');
  // Pressed on its own page it only goes to the top, unless another page is on its way: then the last press counts.
  calls.length = asked.length = 0;
  page.location.search = '?view=all';
  page.enterAll();
  assert.deepEqual([calls, asked.length], [[['scrollTo', 0], ['toTitle']], 0]);
  page.DemoPage.soft.busy = () => true;
  page.enterAll();
  assert.equal(asked.length, 1, 'All animations again, while another page was on its way');
});

test('a step that changes only the fragment (Back to top, the skip link) leaves the view as it is; a step to another address reads it, and focus that went away with it goes to the results heading', () => {
  const { page, calls, listeners } = views();
  listeners.popstate();
  assert.deepEqual(calls, [], 'the same view: nothing is drawn again and keyboard focus stays');
  page.location.search = '?q=fade';
  listeners.popstate();
  assert.deepEqual([plain(page.state), page.q.value, calls], [{ ...NONE, q: 'fade' }, 'fade', [['render']]], 'another address');
  calls.length = 0;
  page.gone = () => true;
  page.location.search = '';
  listeners.popstate();
  assert.deepEqual(calls, [['render'], ['toTitle']]);
});

test('an address that opens All animations shows only the top bar from the first paint until the script has drawn the view, and the page once it is read even if the script failed', () => {
  const head = HOME.slice(at('(function(){var p=new URLSearchParams(location.search),v=')).split(/\r?\n/)[0];
  assert.ok(head && at(head) < at('</head>'), 'the line runs in the head');
  const { page } = views();
  for (const search of ['?view=find', '?q=%20&view=all', '?q=fade&view=all', '?place=buttons&view=all', '?view=all', '?what=text', '']) {
    const added = [], removed = [], read = [];
    vm.runInNewContext(head, { URLSearchParams, location: { search }, addEventListener: (type, fn) => { if (type === 'DOMContentLoaded') read.push(fn); },
      document: { documentElement: { classList: { add: name => added.push(name), remove: name => removed.push(name) } } } });
    page.location.search = search;
    const where = search || 'the start page';
    assert.deepEqual(added, page.fromURL().view === 'all' ? ['direct'] : [], `${where}: as the page reads the address`);
    read.forEach(fn => fn());
    assert.deepEqual(removed, added, `${where}: the class goes once the page is read, so a script that failed still leaves the page to see`);
  }
  const main = between(HOME, '<main>', '</main>');
  for (const part of ['<section class="wrap home-hero"', '<section class="wrap" aria-labelledby="places-title">', '<section class="wrap results" id="results"', '<section class="miss" id="missing"']) assert.ok(main.includes(part), `${part}… sits in <main>`);
  assert.ok(STYLE.includes('.direct main,.direct .foot{visibility:hidden}'), 'the class hides everything under the top bar and keeps its room');
  assert.ok(at('\nrender();') < at("document.documentElement.classList.remove('direct');"), 'the first render takes the class away');
});

test('the phone bar shows while a search, a place or All animations is open, or while its own box has keyboard focus; never on a group', () => {
  const q2 = {}, bar = { on: null }, page = vm.createContext({ q2, resultsEl: { classList: { toggle: (name, on) => { bar.on = on; } } }, document: { activeElement: q2 } });
  vm.runInContext(statement('const syncBar='), page);
  // A group has Filter beside its heading and shows no bar, not even when Back lands on it while the bar's box has focus.
  for (const [next, focused, want] of [[{ view: 'all' }, null, true], [{}, q2, true], [{}, null, false], [{ cat: 'micro-interactions' }, null, false], [{ cat: 'micro-interactions' }, q2, false],
    [{ place: 'btn' }, null, true], [{ q: 'fade' }, q2, true]]) {
    page.state = { ...NONE, ...next };
    page.document.activeElement = focused;
    vm.runInContext('syncBar()', page);
    assert.equal(bar.on, want, `${JSON.stringify(next)}, ${focused ? 'its box focused' : 'its box not focused'}`);
  }
});

test('a group picked under Filter closes the panel and shows the group; picked again it goes back, and All opens All animations', () => {
  const calls = [];
  const page = vm.createContext({ allPage: false, document: { addEventListener: (type, fn) => { if (type === 'click') page.click = fn; } },
    go: (next, push) => { calls.push(['go', JSON.stringify(next), push]); Object.assign(page.state, NONE, next); }, closeGroups: back => calls.push(['closeGroups', back]), enterAll: () => calls.push(['enterAll']),
    showResults: stay => { calls.push(['showResults', stay]); return true; }, gone: () => false, toTitle: () => calls.push(['toTitle']) });
  vm.runInContext(statement('const startView='), page);
  vm.runInContext(listener("document.addEventListener('click',e=>{"), page);
  // A press on a control that carries the attribute named (and no other). Every pick of a group closes the panel and gives keyboard focus back to Filter first.
  const press = (attr, value) => { calls.length = 0; page.click({ target: { closest: sel => (sel === `[${attr}]` ? { dataset: { [attr.replace('data-', '')]: value } } : null) } }); return calls.map(c => c.join(' ')); };
  const pick = key => { const [first, ...rest] = press('data-cat', key); assert.equal(first, 'closeGroups true', `${key || 'All'}: the panel closes first`); return rest; };
  page.state = { ...NONE };
  assert.deepEqual(pick('text-typography'), ['go {"cat":"text-typography"} true', 'showResults true'], 'at Start: its group, the results in view, focus stays (stay = true)');
  assert.deepEqual(pick('text-typography'), ['go {} true'], 'the picked group again: Start, and the page stays where it is');
  page.state = { ...NONE, cat: 'text-typography' };
  assert.deepEqual(pick('3d-advanced'), ['go {"cat":"3d-advanced"} true', 'showResults true'], 'another group');
  // All means all: it opens All animations, as the item of the top bar does.
  assert.deepEqual(pick(''), ['enterAll'], 'All on a group');
  page.state = { ...NONE };
  assert.deepEqual(pick(''), ['enterAll'], 'All at Start');
  // The place tiles work as before: a press opens the place and brings the results into view with keyboard focus on the heading.
  page.state = { ...NONE, cat: '3d-advanced' };
  assert.deepEqual(press('data-place', 'btn'), ['go {"place":"btn"} true', 'showResults '], 'a tile on a group: the place');
  // On All animations the picked group pressed again, and All, lead back to every group.
  page.allPage = true;
  page.state = { ...NONE, cat: 'text-typography' };
  assert.deepEqual(pick('text-typography'), ['go {"view":"all"} true'], 'the picked group again: All animations');
  page.state = { ...NONE, cat: 'text-typography' };
  assert.deepEqual(pick(''), ['go {"view":"all"} true'], 'All: All animations');
});

// ── Filter and the groups it opens ──

// The page's own code for Filter over stand-ins: the button, the panel with All and the seven groups (four in a row, two on phones), the row
// of the heading that holds them, the phone's slim bar (bar: its height, 0 where it is away), and where they stand in the window. The pictures are made by the page's smallCard(), here only noted.
function groupsPage({ phone = false, reduce = false, top = 120, tall = 380, high = 900, bar = 0 } = {}) {
  const cats = homeConst('CATS'), calls = [], els = {}, row = phone ? 2 : 4;
  const $ = id => els[id] ??= fakeEl();
  const page = vm.createContext({ CATS: cats, ALL: cats.flatMap(cat => cat.entries), $, reduce, innerHeight: high, esc: text => text, document: { activeElement: null }, addEventListener: (type, fn) => { page['on' + type] = fn; },
    gone: el => el.hidden, smallCard: (el, e) => { calls.push('draw sig' + parseInt(e.cat.n, 10)); el.innerHTML = 'picture '; }, hold: el => calls.push('hold ' + el.dataset.cat), scrollBy: to => calls.push(`scroll ${to.top} ${to.behavior}`) });
  const focusable = el => Object.assign(el, { focus(options) { page.document.activeElement = el; el.focused = plain(options || {}); } });
  const tiles = ['', ...cats.map(cat => cat.name)].map((name, i) => focusable(fakeEl({ dataset: { cat: name }, textContent: name || 'All', offsetTop: Math.floor(i / row) * 180,
    insertAdjacentHTML(where, html) { this.innerHTML += html; } })));
  const inside = el => el === els.filter || tiles.includes(el);
  const head = fakeEl({ contains: inside, getBoundingClientRect: () => ({ top, bottom: top + 64 }) });
  Object.assign(els, { filter: focusable(fakeEl({ attrs: { 'aria-expanded': 'false' }, contains: el => el === els.filter, closest: () => head, getBoundingClientRect: () => ({ top: top + 20 }) })),
    pinbar: fakeEl({ hidden: !bar, offsetHeight: bar }), cards: fakeEl({ addEventListener(type, fn, capture) { this.on[type] = fn; this.capture = capture; } }),
    spots: fakeEl({ hidden: true, offsetHeight: tall, contains: el => tiles.includes(el), querySelectorAll: () => tiles }) });
  page.filterBtn = els.filter; page.spotsEl = els.spots; page.pinbar = els.pinbar; page.cardsBox = els.cards; page.Date = { now: () => page.clock }; page.clock = 10000; page.synced = 0; page.syncBar = () => { page.synced++; };
  vm.runInContext(HOME.slice(at('// ---------- Filter: the groups ----------'), at('// ---------- The matches under the search box ----------')), page);
  return { page, els, tiles, head, calls, cats, open: () => !els.spots.hidden, said: () => els.filter.attrs['aria-expanded'] };
}

test('a press on Filter opens the groups and another closes them, and the button says which', () => {
  const { page, els, open, said } = groupsPage();
  els.filter.on.click();
  assert.deepEqual([open(), said()], [true, 'true']);
  // Safari gives a pressed button no keyboard focus, and an iPhone would keep the keyboard of a search box over the groups.
  assert.deepEqual([page.document.activeElement === els.filter, els.filter.focused], [true, { preventScroll: true }], 'the button takes keyboard focus itself');
  els.filter.on.click();
  assert.deepEqual([open(), said()], [false, 'false']);
});

test('the pictures of the groups are made at the first press, each with its name and its number of animations, and start at a clear moment at every press', () => {
  const { els, tiles, calls, cats } = groupsPage(), total = cats.reduce((n, cat) => n + cat.entries.length, 0);
  assert.deepEqual(calls, [], 'nothing is drawn before somebody asks for it');
  els.filter.on.click();
  assert.deepEqual(calls, [...tiles.map((t, n) => 'draw sig' + n), ...tiles.map(t => 'hold ' + t.dataset.cat)]);
  const said = tiles.map(t => t.innerHTML.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim());
  assert.deepEqual(said, [`picture All ${total} animations`, ...cats.map(cat => `picture ${cat.name} ${cat.entries.length} animations`)], 'its name and its number, read out with the word animations');
  calls.length = 0;
  els.filter.on.click();
  els.filter.on.click();
  assert.deepEqual(calls, tiles.map(t => 'hold ' + t.dataset.cat), 'opened again: the same pictures, from their clear moment');
});

test('opened low in the window the page moves up just enough to show all of the panel, and never takes the heading out of view', () => {
  const moved = options => { const { els, calls } = groupsPage(options); els.filter.on.click(); return calls.filter(c => c.startsWith('scroll')); };
  // The panel hangs 10px under the heading's row (64px high) and keeps 16px of room below it.
  assert.deepEqual(moved({ top: 120, tall: 380, high: 900 }), [], 'it fits: the page stays');
  assert.deepEqual(moved({ top: 600, tall: 380, high: 900 }), ['scroll 170 smooth'], '600 + 64 + 10 + 380 + 16 is 170 more than 900');
  assert.deepEqual(moved({ top: 100, tall: 600, high: 640 }), ['scroll 88 smooth'], 'a panel taller than the window: the heading stops 12px below the top');
  assert.deepEqual(moved({ top: 8, tall: 900, high: 640 }), [], 'and with the heading at the top already the page stays');
  assert.deepEqual(moved({ top: 600, tall: 380, high: 900, reduce: true }), ['scroll 170 auto'], 'reduced motion: at once');
  // On a phone the slim bar sticks to the top of All animations and covers the heading there: Filter itself (20px down the row here) stays 12px clear of it.
  assert.deepEqual(moved({ phone: true, top: 200, tall: 547, high: 667, bar: 123 }), ['scroll 85 smooth'], '200 + 20 - 123 - 12');
  assert.deepEqual(moved({ phone: true, top: 200, tall: 547, high: 800, bar: 123 }), ['scroll 37 smooth'], 'and no further than the panel needs');
});

test('the groups close on a press beside them and when the keyboard leaves them; a press or a step inside leaves them open', () => {
  const { page, els, tiles, head, open } = groupsPage(), show = () => { if (!open()) els.filter.on.click(); };
  show();
  page.onpointerdown({ target: tiles[3] });
  page.onpointerdown({ target: els.filter });
  head.on.focusout({ relatedTarget: tiles[1] });
  head.on.focusout({ relatedTarget: null });
  assert.equal(open(), true, 'inside, on the button (its own click closes), or when the window loses the keyboard');
  page.document.activeElement = null;
  page.onpointerdown({ target: {} });
  assert.deepEqual([open(), page.document.activeElement], [false, null], 'a press beside them closes, and moves no keyboard focus');
  show();
  head.on.focusout({ relatedTarget: {} });
  assert.equal(open(), false, 'the keyboard goes elsewhere');
});

test('the slim bar stays until a press on Filter is done, so the button does not slip away under the finger', () => {
  const { page, els, open } = groupsPage(), chip = {};
  els.pinbar.contains = el => el === chip;
  vm.runInContext(listener("pinbar.addEventListener('focusout',e=>{"), page);
  const leaving = to => { page.synced = 0; els.pinbar.on.focusout({ relatedTarget: to }); return page.synced; };
  assert.deepEqual([leaving(chip), leaving(els.filter), leaving(null), leaving({})], [0, 0, 1, 1], 'from its search box to a chip or to Filter it stays, elsewhere it goes');
  page.synced = 0;
  els.filter.on.click();
  assert.deepEqual([page.synced, open()], [1, true], 'it goes with the click');
  els.filter.on.blur();
  assert.equal(page.synced, 2, 'or, if the press was never finished, when Filter is left');
});

test('the press that closes the groups opens no card under it, and neither does the second press of a double click on a group', () => {
  // A card is one big link: a press beside the panel lands on one, and so does the second press once a pick has taken the panel away.
  const { page, els, tiles, open } = groupsPage(), show = () => { if (!open()) els.filter.on.click(); };
  assert.equal(els.cards.capture, true, 'the cards hear of the click before their links and buttons do');
  const press = (target, detail = 1) => {
    if (detail) page.onpointerdown({ target });
    const e = { detail, prevented: false, stopped: false, preventDefault() { this.prevented = true; }, stopPropagation() { this.stopped = true; } };
    els.cards.on.click(e);
    return e.prevented && e.stopped;
  };
  show();
  assert.deepEqual([press({}), open()], [true, false], 'a press beside the panel only closes it');
  page.clock += 1000;
  assert.equal(press({}), false, 'the next press opens the card');
  show();
  page.onpointerdown({ target: {} });
  assert.equal(press({}, 0), false, 'a card opened with the keyboard always opens');
  page.clock += 1000;
  show();
  page.onpointerdown({ target: tiles[3] });
  vm.runInContext('closeGroups(true)', page); // as a pick does
  page.clock += 200;
  assert.equal(press({}), true, 'the second press of a double click');
  page.clock += 400;
  assert.equal(press({}), false, 'and a press after that opens the card');
  show();
  els.filter.on.click();
  assert.equal(press({}), false, 'closed with Filter itself: the next press opens the card at once');
});

test('the arrow keys go from Filter into the groups and between them as they lie, and back up to Filter', () => {
  for (const [phone, row] of [[false, 4], [true, 2]]) {
    const { page, els, tiles, head, open } = groupsPage({ phone });
    const press = key => { const e = { key, prevented: false, preventDefault() { this.prevented = true; } }; head.on.keydown(e); return e.prevented; };
    const where = () => { const i = tiles.indexOf(page.document.activeElement); return i < 0 && page.document.activeElement === els.filter ? 'Filter' : i; };
    els.filter.focus();
    assert.deepEqual([press('ArrowRight'), press('ArrowUp'), press('a'), open(), where()], [false, false, false, false, 'Filter'], 'on the button only the arrow down does something');
    const path = [];
    for (const key of ['ArrowDown', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'ArrowUp']) { assert.ok(press(key), key); path.push(where()); }
    assert.deepEqual([path, open()], [[0, 1, 1 + row, row, 0, 'Filter'], true], phone ? 'two in a row' : 'four in a row');
    // Opened by the arrow the page may be moving up to show all of the panel: a focus that scrolls would stop it. Later steps bring their picture into view.
    els.filter.on.click();
    press('ArrowDown');
    assert.equal(tiles[0].focused.preventScroll, true, 'the step that opens them');
    press('ArrowRight');
    assert.ok(!tiles[1].focused.preventScroll, 'a step inside');
    for (const held of ['altKey', 'ctrlKey', 'metaKey', 'shiftKey']) {
      const e = { key: 'ArrowLeft', [held]: true, prevented: false, preventDefault() { this.prevented = true; } };
      head.on.keydown(e);
      assert.deepEqual([e.prevented, where()], [false, 1], `${held}: the browser's own key, such as Alt and the arrow left for Back`);
    }
    tiles[7].focus();
    press('ArrowRight');
    assert.equal(where(), 7, 'after the last one there is nothing');
  }
});

test('Escape closes the groups and gives the keyboard back to Filter; closed, the key is left alone', () => {
  const { page, els, open } = groupsPage(), el = { tagName: 'BUTTON' };
  Object.assign(page, { q: {}, q2: {}, hits: [], askEl: { contains: () => false }, gone: () => false });
  vm.runInContext(listener("addEventListener('keydown',e=>{"), page);
  const press = () => { const e = { key: 'Escape', prevented: false, preventDefault() { this.prevented = true; } }; page.onkeydown(e); return e.prevented; };
  page.document.activeElement = el;
  assert.deepEqual([press(), page.document.activeElement === el], [false, true]);
  els.filter.on.click();
  assert.deepEqual([press(), open(), page.document.activeElement === els.filter, els.filter.focused], [true, false, true, { preventScroll: true }]);
});

test('a group has room above its heading on phones and opens at its results when its address is opened, and the phone bar\'s picked chip is put in its row again once the font is in', () => {
  const phone = STYLE.slice(STYLE.indexOf('@media(max-width:600px){'));
  assert.ok(phone.includes('.results{scroll-margin-top:0}\n  .results.grouped{scroll-margin-top:12px}') || phone.includes('.results{scroll-margin-top:0}\r\n  .results.grouped{scroll-margin-top:12px}'),
    'on phones the results stop 12px below the top on a group (no slim bar there), 0 elsewhere');
  assert.ok(HOME.includes("resultsEl.classList.toggle('grouped',!!state.cat);"), 'the results carry the class grouped on a group');
  assert.match(HOME, /\nreadURL\(\);\r?\nrender\(\);\r?\n(?:if\([^\n]*\r?\n){2}document\.documentElement\.classList\.remove\('direct'\);[^\n]*\r?\nif\(state\.cat&&!allPage\)resultsEl\.scrollIntoView\(\);[^\n]*\r?\nif\(document\.fonts&&document\.fonts\.ready\)document\.fonts\.ready\.then\(showChips\);/,
    'after the first render: a group address scrolls to its results, and the picked chip of the phone bar is placed again when the font has loaded');
  assert.ok(HOME.includes("function showResults(stay){") && HOME.includes('toResults();if(!stay)toTitle();return true;'), 'showResults(stay) scrolls without moving keyboard focus');
});

// ── Ask for it ──

// The fields of a GitHub issue form, in order: each item of its body that has an id, with its type, label, whether it keeps its
// attributes block (GitHub rejects a field without one) and whether its validations block makes it required.
const formFields = yml => yml.split(/\n  - type: /).slice(1).map(item => ({
  type: item.split(/\r?\n/)[0].trim(),
  id: (item.match(/\n    id: (\S+)/) || [])[1],
  label: ((item.match(/\n      label: (.+)/) || [])[1] || '').trim().replace(/^"(.*)"$/, '$1'),
  attributes: /\n    attributes:\r?\n/.test(item),
  required: /\n    validations:\r?\n      required: true/.test(item)
})).filter(field => field.id);
const FORM = path.join(ROOT, '.github', 'ISSUE_TEMPLATE', 'animation_not_here.yml');


test('the GitHub form for an animation that is not here has its name, title, label and four fields', () => {
  const form = read(FORM);
  assert.match(form, /^name: "Can't find an animation"\r?$/m);
  assert.match(form, /^description: "You saw an animation on a website, and the search did not show it\."\r?$/m);
  assert.match(form, /^title: "\[not here\] "\r?$/m);
  assert.match(form, /^labels: \["finder"\]\r?$/m, 'the label the repository has for these');
  assert.deepEqual(formFields(form).map(f => [f.type, f.id, f.label, f.required]), [
    ['input', 'answers', 'What you typed in the search box', false],
    ['input', 'site', 'Where did you see it? A link, and where on the page', true],
    ['textarea', 'what', 'What happened, in your own words', true],
    ['textarea', 'recording', 'A screen recording or picture: drag it into this box', false]]);
  assert.ok(formFields(form).every(f => f.attributes), 'every field keeps its attributes');
});

test('Nothing matches offers Ask for it: a link to the GitHub form with the typed words filled in', () => {
  const panel = between(HOME, '<div class="empty" id="empty" hidden>', '</div>');
  assert.ok(panel.includes('<p class="empty-ask">Not in the handbook yet? <a class="pillbtn" id="empty-gh" href="https://github.com/matinmonshizadeh/animation-handbook/issues/new?template=animation_not_here.yml" target="_blank" rel="noopener">Ask for it on GitHub</a></p>'), panel);
  const url = new URL(FULL.askURL('dock that grows & shrinks #1'));
  assert.equal(url.origin + url.pathname, 'https://github.com/matinmonshizadeh/animation-handbook/issues/new');
  assert.equal(url.searchParams.get('template'), 'animation_not_here.yml');
  assert.equal(url.searchParams.get('title'), '[not here] dock that grows & shrinks #1');
  assert.equal(url.searchParams.get('answers'), 'Searched for “dock that grows & shrinks #1” — https://matinmonshizadeh.github.io/animation-handbook/?q=dock%20that%20grows%20%26%20shrinks%20%231');
  // Only fields the form has are filled.
  const fields = formFields(read(FORM)).map(f => f.id);
  assert.deepEqual([...url.searchParams.keys()].filter(name => !['template', 'title'].includes(name) && !fields.includes(name)), []);
});

test('the issue chooser offers the search first, then all animations', () => {
  const links = read(path.join(ROOT, '.github', 'ISSUE_TEMPLATE', 'config.yml')).split(/\r?\n  - name: /).slice(1);
  assert.match(links[0], /^Find an animation by what you saw\r?\n    url: https:\/\/matinmonshizadeh\.github\.io\/animation-handbook\/\r?\n/);
  assert.match(links[1], /^Browse the live handbook\r?\n    url: https:\/\/matinmonshizadeh\.github\.io\/animation-handbook\/\?view=all\r?\n/);
});
