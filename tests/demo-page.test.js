// Unit tests for the pure helpers in assets/js/demo-page.js, and for boot() run against a stand-in page.
// Run from the repo root: node --test "tests/*.test.js"
const test = require('node:test');
const assert = require('node:assert/strict');
const DP = require('../assets/js/demo-page.js');

test('escapeHtml escapes markup characters', () => {
  assert.equal(DP.escapeHtml('<a href="x">&</a>'), '&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;');
});

test('plain drops code and bold markers and escapes', () => {
  assert.equal(DP.plain('`ease-out` **fast** <b>'), 'ease-out fast &lt;b&gt;');
});

test('isSafeHref allows relative, anchor and http(s) links only', () => {
  for (const ok of ['../scale-in/', 'README.md', '#top', '/animation-handbook/', 'https://example.com/p', 'http://example.com']) {
    assert.equal(DP.isSafeHref(ok), true, ok);
  }
  for (const bad of ['javascript:alert(1)', 'data:text/html,x', '//evil.example/x', 'mailto:a@b.c']) {
    assert.equal(DP.isSafeHref(bad), false, bad);
  }
});

test('indexHref points a relative link to a folder at its index.html, keeping its query and hash, and leaves other links alone', () => {
  const folders = {
    '../bounce-in/': '../bounce-in/index.html',
    '../../../': '../../../index.html',
    './': './index.html',
    'animations/02-entrance-and-exit/bounce-in/': 'animations/02-entrance-and-exit/bounce-in/index.html',
    '../bounce-in/?from=home': '../bounce-in/index.html?from=home',
    '../bounce-in/#hb-prompt-title': '../bounce-in/index.html#hb-prompt-title',
    '../../../?place=buttons#top': '../../../index.html?place=buttons#top'
  };
  for (const [href, page] of Object.entries(folders)) assert.equal(DP.indexHref(href), page, href);
  // Files, fragments, queries and links to other places stay as they are; so does a link that already names its page.
  for (const href of ['README.md', '../bounce-in/index.html', '#top', '#', '', '?q=fade', '../bounce-in#a/', '../bounce-in?next=/',
    'https://github.com/matinmonshizadeh/animation-handbook', 'https://example.com/a/', 'http://example.com/', '//example.com/a/',
    '/animation-handbook/', 'mailto:a@b.c', 'file:///C:/animation-handbook/']) {
    assert.equal(DP.indexHref(href), href, href);
  }
});

test('inline shows code as plain text and renders links, bold and italics', () => {
  assert.equal(DP.inline('Use `opacity` on **one** *hero* [card](../scale-in/)'),
    'Use opacity on <strong>one</strong> <em>hero</em> <a href="../scale-in/">card</a>');
  assert.equal(DP.inline('a < b'), 'a &lt; b');
});

test('inline links only safe targets and keeps parentheses around links', () => {
  assert.ok(!DP.inline('[x](javascript:alert(1))').includes('<a'), 'no link for javascript: URLs');
  assert.ok(!DP.inline('[x](//evil.example/)').includes('<a'), 'no link for protocol-relative URLs');
  assert.equal(DP.inline('[a](https://example.com/p)'), '<a href="https://example.com/p">a</a>');
  assert.equal(DP.inline('(see [Scale In](../scale-in/))'), '(see <a href="../scale-in/">Scale In</a>)');
});

test('sections splits a README by its ## headings', () => {
  const md = '# Title\r\n\r\n## What it is\r\nLine one\r\nline two\r\n\r\n## When to use it\r\n- A\r\n- B\r\n';
  assert.deepEqual(DP.sections(md), { 'What it is': 'Line one\nline two', 'When to use it': '- A\n- B' });
});

test('sections keeps ### lines inside the section they belong to', () => {
  assert.deepEqual(DP.sections('## A\n### not a section\nx'), { A: '### not a section\nx' });
});

test('paragraphs joins wrapped lines and splits on blank lines', () => {
  assert.equal(DP.paragraphs('One\ntwo.\n\nThree `x`.'), '<p>One two.</p><p>Three x.</p>');
  assert.equal(DP.paragraphs(undefined), '');
});

test('seeAlso reads name, link and description', () => {
  const md = '- [Scale In](../scale-in/) — grows from small, with no spin\n- [Blur In](../blur-in/)\nText';
  assert.deepEqual(DP.seeAlso(md), [
    { name: 'Scale In', href: '../scale-in/', desc: 'grows from small, with no spin' },
    { name: 'Blur In', href: '../blur-in/', desc: '' }
  ]);
});

// readmeParts is what tools/bake-readme.mjs writes into a page, and what a page that has not been written in fills itself with.
test('readmeParts gives What it is as paragraphs and one Similar animations card for each See also line with a safe link', () => {
  const md = ['# Scale In', '', '[Live demo](https://example.com/scale-in/)', '', '## What it is', 'Grows from **small**', 'to full size.', '',
    'Uses `scale` & "ease" for $5.', '', '## When to use it', '- Pop-ups', '', '## See also',
    '- [Blur In](../blur-in/) — comes into focus as it appears',
    '- [Fade In / Fade Out](../fade-in-out/) - Fades with `opacity` only',
    '- [Flip <In>](../flip-in/)',
    '- [Unsafe](javascript:void) — never a card',
    '- [Elsewhere](//evil.example/x) — never a card',
    'A line that is not a link', ''].join('\n');
  const parts = DP.readmeParts(md);
  assert.deepEqual(parts, {
    what: '<p>Grows from <strong>small</strong> to full size.</p><p>Uses scale &amp; &quot;ease&quot; for $5.</p>',
    related: '<a class="hb-rel" href="../blur-in/"><b>Blur In</b><span>Comes into focus as it appears</span></a>' +
      '<a class="hb-rel" href="../fade-in-out/"><b>Fade In / Fade Out</b><span>Fades with opacity only</span></a>' +
      '<a class="hb-rel" href="../flip-in/"><b>Flip &lt;In&gt;</b></a>'
  });
  // The parts are the README's own sections, read by the helpers above; a README with Windows line endings gives the same.
  assert.equal(parts.what, DP.paragraphs(DP.sections(md)['What it is']));
  assert.deepEqual(DP.readmeParts(md.replace(/\n/g, '\r\n')), parts);
});

test('readmeParts gives an empty part for a section the README does not have', () => {
  assert.deepEqual(DP.readmeParts('# Title\n\n## When to use it\n- A\n'), { what: '', related: '' });
  assert.deepEqual(DP.readmeParts('## What it is\nGrows.\n\n## See also\nNothing yet.\n'), { what: '<p>Grows.</p>', related: '' });
  assert.deepEqual(DP.readmeParts(''), { what: '', related: '' });
});

test('settingsLine writes "label: value" pairs and skips incomplete ones', () => {
  assert.equal(DP.settingsLine([
    { label: 'Speed', value: 'Normal' }, { label: 'Fades in', value: 'on' },
    { label: 'Mode', value: '' }, { label: '', value: 'x' }
  ]), 'Speed: Normal, Fades in: on');
  assert.equal(DP.settingsLine([]), '');
  assert.equal(DP.settingsLine(undefined), '');
});

test('markFill highlights the parts in square brackets and escapes the rest', () => {
  assert.equal(DP.markFill('Add it to [the icon you want] & <go>.'),
    'Add it to <mark class="hb-fill">[the icon you want]</mark> &amp; &lt;go&gt;.');
  assert.equal(DP.markFill('No brackets here.'), 'No brackets here.');
});

test('the module exports boot and readSettings without touching a DOM', () => {
  assert.equal(typeof DP.boot, 'function');
  assert.equal(typeof DP.readSettings, 'function');
});

test('shorten squeezes whitespace and cuts long text with an ellipsis', () => {
  assert.equal(DP.shorten('  Hello \n  world ', 40), 'Hello world');
  assert.equal(DP.shorten('abcdefghij', 5), 'abcd…');
  assert.equal(DP.shorten('abc de', 5), 'abc…');
  assert.equal(DP.shorten('', 5), '');
});

test('quoteText wraps typed text in quotes and keeps the 40-character cut inside them', () => {
  assert.equal(DP.quoteText('Hello, world.', 40), '"Hello, world."');
  assert.equal(DP.quoteText('We build interfaces\nthat disappear.', 40), '"We build interfaces that disappear."');
  const long = DP.quoteText('a'.repeat(50), 40);
  assert.equal(long, '"' + 'a'.repeat(39) + '…"');
  assert.equal(long.length, 42);
  assert.equal(DP.quoteText(' \n ', 40), '');
});

test('motionNote says what reduced motion changes in the player bar', () => {
  assert.equal(DP.motionNote({ loop: true, slow: true }), 'Loop and Slow motion are off because your device is set to reduce motion.');
  assert.equal(DP.motionNote({ loop: true }), 'Loop is off because your device is set to reduce motion.');
  assert.equal(DP.motionNote({ slow: true }), 'Slow motion is off because your device is set to reduce motion.');
  assert.equal(DP.motionNote({ pause: true, slow: true }), 'It starts paused and Slow motion is off because your device is set to reduce motion.');
  assert.equal(DP.motionNote({ pause: true }), 'It starts paused because your device is set to reduce motion.');
  assert.equal(DP.motionNote({ scroll: true }), 'The effects follow the scroll without animating because your device is set to reduce motion.');
  assert.equal(DP.motionNote({ scroll: 'The layers stay still while the box scrolls' }), 'The layers stay still while the box scrolls because your device is set to reduce motion.');
  assert.equal(DP.motionNote({}), '');
});

// boot() takes the document and window it works on, so a stand-in page with just enough DOM can stand for a real one. It holds
// a stage and, by kind, the buttons boot() looks for. Events are sent to the stage by hand (with isTrusted set as a browser
// would), timers wait in a list until the test runs them, and every hb:input the script sends is kept. A Copy prompt test passes
// `copy` ({ prompt, controls, clipboard }) to add a Copy prompt button, text in the prompt, a Try it step holding `controls` (if
// any) and the window's clipboard; no other test gets any of them. A link test passes `links` ({ protocol, hrefs }): the page is
// served over that protocol (http: otherwise) and holds one link for each href.
// `extra` ({ modes, noPrompt, noStarRow, about }): modes adds the mode switch (Normal, See inside, Compare) and one note for See
// inside and one for Compare; noPrompt leaves the prompt out; noStarRow leaves out the star row a page with Copy prompt has under
// it. about ({ what, cards, readme }) adds the About part: What it is holding `what` as its HTML, the Similar animations section
// with its list holding `cards` (hidden when there are none), and a window whose fetch keeps every address it is asked for
// (`fetched`) and answers with `readme`, a README's text (null: not found).
// A plays-once page also has Replay and a loop has Pause; `log` keeps, in order, every hb:mode sent and every press of Replay
// or Show me, and each hb:mode event carries `seen`: the stage's mark, the buttons' aria-pressed and the notes on show then.
function standInPage(kind, reduced, bodyAttributes, copy, links, extra) {
  const opts = extra || {};
  const timers = [], sent = [], log = [], fetched = [];
  const node = () => ({
    attrs: {}, handlers: {}, children: [], clicks: 0, textContent: '', innerHTML: '', classList: { add() {}, remove() {}, toggle() {} },
    addEventListener(type, fn) { (this.handlers[type] = this.handlers[type] || []).push(fn); },
    emit(type, event) { (this.handlers[type] || []).forEach(fn => fn(event)); },
    setAttribute(name, value) { this.attrs[name] = String(value); },
    getAttribute(name) { return name in this.attrs ? this.attrs[name] : null; },
    hasAttribute(name) { return name in this.attrs; },
    removeAttribute(name) { delete this.attrs[name]; },
    appendChild(child) { this.children.push(child); return child; },
    insertAdjacentElement() {}, contains(other) { return other === this; }, click() { this.clicks++; if (this.onClick) this.onClick(); },
    // What the copy fallbacks touch: the off-screen text box and the button that takes focus back
    style: {}, value: '', focus() {}, select() {}, setSelectionRange() {}, removeChild() {}
  });
  const stage = node(), player = node(), prompt = node(), demo = node(), play = node(), top = node(), replay = node();
  // A loop's Pause button: the shared script looks for its label inside it
  const pause = Object.assign(node(), { querySelector: () => null });
  replay.onClick = () => log.push('Replay');
  demo.onClick = () => log.push('Show me');
  const modeButtons = opts.modes ? ['normal', 'inside', 'compare'].map(mode => {
    const b = node();
    b.setAttribute('data-hb-mode', mode);
    b.setAttribute('aria-pressed', String(mode === 'normal'));
    return b;
  }) : [];
  const notes = opts.modes ? ['inside', 'compare'].map(mode => {
    const p = node();
    p.setAttribute('data-hb-for', mode);
    p.hidden = true;
    return p;
  }) : [];
  const modes = opts.modes && Object.assign(node(), { querySelectorAll: selector => (selector === '[data-hb-mode]' ? modeButtons : []) });
  // The button has no .hb-copy-label inside it, so its own text is the label.
  const button = copy && Object.assign(node(), { querySelector: () => null });
  // The star row under the prompt card keeps the class names it is given, in order.
  const starRow = copy && Object.assign(node(), { classList: { names: [], add(name) { this.names.push(name); }, remove() {}, toggle() {} } });
  if (copy) prompt.textContent = copy.prompt;
  // What it is answers the one question the shared script asks of it: does it still hold the line that links README.md?
  const what = opts.about && Object.assign(node(), { innerHTML: opts.about.what,
    querySelector(selector) { return selector === 'a[href="README.md"]' && this.innerHTML.includes('<a href="README.md">') ? node() : null; } });
  const list = opts.about && Object.assign(node(), { innerHTML: opts.about.cards || '' });
  const related = opts.about && Object.assign(node(), { hidden: !opts.about.cards, querySelector: selector => (selector === '.hb-rel-list' ? list : null) });
  const wanted = { '.hb-prompt': !opts.noPrompt && prompt, '.stage': stage, '.hb-player': player, '[data-hb-demo]': kind === 'do' && demo,
    '[data-hb-replay]': kind === 'once' && replay, '[data-hb-pause]': kind === 'loop' && pause,
    '[data-hb-autoscroll]': kind === 'scroll' && play, '[data-hb-top]': kind === 'scroll' && top, '.hb-copy': button,
    '.hb-try': copy && copy.controls && Object.assign(node(), { querySelectorAll: () => copy.controls }),
    '.hb-star-row': !opts.noStarRow && starRow,
    '[data-hb-modes]': modes, '.hb-what-text': what, '.hb-related': related };
  const page = { querySelector: selector => wanted[selector] || null,
    querySelectorAll: selector => (selector === '[data-hb-for]' ? notes : []) };
  const body = node();
  body.setAttribute('data-hb-kind', kind);
  body.setAttribute('data-hb-autoplay', '');
  Object.keys(bodyAttributes || {}).forEach(name => body.setAttribute(name, bodyAttributes[name]));
  const anchors = ((links && links.hrefs) || []).map(href => { const a = node(); a.setAttribute('href', href); return a; });
  const doc = { body, querySelector: selector => (selector === '.hb-page' ? page : null), createElement: node, dispatchEvent: event => {
    // What the page could see when hb:mode reached it: the stage's mark, the pressed buttons and the notes on show
    if (event.type === 'hb:mode') {
      event.seen = { mark: stage.getAttribute('data-hb-mode'), pressed: modeButtons.map(b => b.getAttribute('aria-pressed')), shown: notes.map(n => !n.hidden) };
      log.push('hb:mode ' + event.detail.mode);
    }
    sent.push(event);
  },
    querySelectorAll: selector => (selector === 'a[href]' ? anchors : []) };
  const win = {
    document: doc, // the page's own document, as in a browser
    matchMedia: () => ({ matches: !!reduced, addEventListener() {} }),
    setTimeout: (fn, ms) => timers.push({ fn, ms }),
    clearTimeout() {}, location: { protocol: (links && links.protocol) || 'http:' }, console,
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init && init.detail; } }
  };
  if (copy) Object.assign(win, { navigator: { clipboard: copy.clipboard, platform: 'Win32', userAgent: '' }, getComputedStyle: () => ({ display: '' }),
    getSelection: () => ({ removeAllRanges() {}, addRange() {} }) });
  // copy.exec: what the old copy command answers (true: it copied; false or left out: it did not), for the pages' fallback
  if (copy) Object.assign(doc, { execCommand: () => !!copy.exec, createRange: () => ({ selectNodeContents() {} }) });
  if (opts.about) {
    win.fetch = address => {
      fetched.push(address);
      const found = opts.about.readme != null;
      return Promise.resolve({ ok: found, status: found ? 200 : 404, text: () => Promise.resolve(opts.about.readme) });
    };
  }
  DP.boot(doc, win);
  return { doc, win, stage, player, demo, play, replay, pause, button, starRow, anchors, sent, log, modeButtons, notes, what, list, related, fetched,
    runTimers: () => timers.forEach(t => t.fn()), timerDelays: () => timers.map(t => t.ms) };
}
const visitor = { isTrusted: true }, script = { isTrusted: false };

test('a do-it page presses Show me about 400 ms after load when nobody has acted', () => {
  const page = standInPage('do', false);
  assert.ok(page.timerDelays().includes(400));
  page.runTimers();
  assert.equal(page.demo.clicks, 1);
});

test('the Show me press on arrival is skipped after the visitor pressed, keyed, scrolled or touched the stage', () => {
  for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart', 'click']) {
    const page = standInPage('do', false);
    page.stage.emit(type, visitor);
    page.runTimers();
    assert.equal(page.demo.clicks, 0, type);
    assert.deepEqual(page.sent.map(e => e.type), ['hb:input'], type);
  }
});

test('the Show me press on arrival is skipped after focus arrives in the stage, and focus sends no hb:input', () => {
  const page = standInPage('do', false);
  page.stage.emit('focusin', visitor);
  page.runTimers();
  assert.equal(page.demo.clicks, 0);
  assert.equal(page.sent.length, 0);
});

// Only dispatched events can be tried here: a real focus() call makes a trusted focusin, which does count.
test('events dispatched by script (isTrusted false) do not count as the visitor acting', () => {
  const page = standInPage('do', false);
  for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart', 'click', 'focusin']) page.stage.emit(type, script);
  page.runTimers();
  assert.equal(page.demo.clicks, 1);
  assert.equal(page.sent.length, 0);
});

test('the Show me press on arrival is skipped after the visitor pressed Show me themselves, which sits outside the stage', () => {
  const page = standInPage('do', false);
  page.demo.emit('click', visitor);
  page.runTimers();
  assert.equal(page.demo.clicks, 0);
  assert.equal(page.sent.length, 0);
  const other = standInPage('do', false);
  other.demo.emit('click', script);
  other.runTimers();
  assert.equal(other.demo.clicks, 1);
});

test('the Show me press on arrival is skipped when focus is already in the stage, as when the visitor got there before the script ran', () => {
  const page = standInPage('do', false);
  page.doc.activeElement = page.stage;
  page.runTimers();
  assert.equal(page.demo.clicks, 0);
  const elsewhere = standInPage('do', false);
  elsewhere.doc.activeElement = elsewhere.doc.body;
  elsewhere.runTimers();
  assert.equal(elsewhere.demo.clicks, 1);
});

test('a do-it page presses nothing on arrival under reduced motion', () => {
  const page = standInPage('do', true);
  page.runTimers();
  assert.equal(page.demo.clicks, 0);
});

test('a scroll page says under reduced motion that the effects follow the scroll without animating', () => {
  const page = standInPage('scroll', true);
  assert.deepEqual(page.player.children.map(c => [c.className, c.textContent]),
    [['hb-player-note', 'The effects follow the scroll without animating because your device is set to reduce motion.']]);
});

test('reduced motion adds no note to a scroll page that is not set to reduce motion, or to a do-it page with nothing to switch off', () => {
  assert.equal(standInPage('scroll', false).player.children.length, 0);
  assert.equal(standInPage('do', true).player.children.length, 0);
});

test('a scroll page can say in its own words what reduced motion does there', () => {
  const page = standInPage('scroll', true, { 'data-hb-motion-note': 'The layers stay still while the box scrolls' });
  assert.deepEqual(page.player.children.map(c => [c.className, c.textContent]),
    [['hb-player-note', 'The layers stay still while the box scrolls because your device is set to reduce motion.']]);
});

test('a scroll page with an empty sentence of its own gets the usual note, and only a scroll page reads the sentence', () => {
  const usual = 'The effects follow the scroll without animating because your device is set to reduce motion.';
  assert.deepEqual(standInPage('scroll', true, { 'data-hb-motion-note': '' }).player.children.map(c => c.textContent), [usual]);
  assert.equal(standInPage('do', true, { 'data-hb-motion-note': 'The layers stay still while the box scrolls' }).player.children.length, 0);
  assert.equal(standInPage('scroll', false, { 'data-hb-motion-note': 'The layers stay still while the box scrolls' }).player.children.length, 0);
});

test('a page with no prompt still gets its player: a scroll page scrolls on arrival and notes reduced motion', () => {
  const page = standInPage('scroll', false, {}, null, null, { noPrompt: true });
  page.runTimers();
  assert.equal(page.play.clicks, 1);
  const reduced = standInPage('scroll', true, {}, null, null, { noPrompt: true });
  assert.deepEqual(reduced.player.children.map(c => c.className), ['hb-player-note']);
});

test("the mode switch presses one mode at a time, marks the stage, shows only that mode's note and tells the page", () => {
  const page = standInPage('scroll', false, {}, null, null, { modes: true });
  assert.equal(page.stage.getAttribute('data-hb-mode'), 'normal');
  const [normal, inside, compare] = page.modeButtons;
  const pressed = () => page.modeButtons.map(b => b.getAttribute('aria-pressed'));
  const shown = () => page.notes.map(n => !n.hidden);
  const told = () => page.sent.filter(e => e.type === 'hb:mode').map(e => e.detail.mode);
  assert.deepEqual(told(), [], 'nothing is sent at boot');
  inside.emit('click', visitor);
  assert.deepEqual(pressed(), ['false', 'true', 'false']);
  assert.equal(page.stage.getAttribute('data-hb-mode'), 'inside');
  assert.deepEqual(shown(), [true, false]);
  compare.emit('click', visitor);
  assert.deepEqual(pressed(), ['false', 'false', 'true']);
  assert.deepEqual(shown(), [false, true]);
  normal.emit('click', visitor);
  assert.deepEqual(pressed(), ['true', 'false', 'false']);
  assert.deepEqual(shown(), [false, false]);
  assert.equal(page.stage.getAttribute('data-hb-mode'), 'normal');
  assert.deepEqual(told(), ['inside', 'compare', 'normal']);
});

test('a page without the mode switch gets no data-hb-mode and sends no hb:mode', () => {
  const page = standInPage('scroll', false);
  page.runTimers();
  assert.equal(page.stage.getAttribute('data-hb-mode'), null);
  assert.equal(page.sent.filter(e => e.type === 'hb:mode').length, 0);
});

// The stand-in's class lists do nothing, so this test gives the three mode buttons lists that remember what was toggled.
test('the mode switch gives the class on to the pressed mode only', () => {
  const page = standInPage('scroll', false, {}, null, null, { modes: true });
  const classes = page.modeButtons.map(b => {
    const set = new Set();
    b.classList = { toggle: (name, force) => (force ? set.add(name) : set.delete(name)) };
    return set;
  });
  const [normal, inside, compare] = page.modeButtons;
  const marked = () => classes.map(set => set.has('on'));
  inside.emit('click', visitor);
  assert.deepEqual(marked(), [false, true, false]);
  compare.emit('click', visitor);
  assert.deepEqual(marked(), [false, false, true]);
  normal.emit('click', visitor);
  assert.deepEqual(marked(), [true, false, false]);
});

test('a mode press changes the buttons, the notes and the stage mark before hb:mode is sent', () => {
  const page = standInPage('scroll', false, {}, null, null, { modes: true });
  page.modeButtons[1].emit('click', visitor);
  page.modeButtons[2].emit('click', visitor);
  assert.deepEqual(page.sent.filter(e => e.type === 'hb:mode').map(e => e.seen), [
    { mark: 'inside', pressed: ['false', 'true', 'false'], shown: [true, false] },
    { mark: 'compare', pressed: ['false', 'false', 'true'], shown: [false, true] }
  ]);
});

test('See inside and Compare play a plays-once page once, pressing Replay after hb:mode; the pressed mode again plays again; Normal plays nothing', () => {
  const page = standInPage('once', false, {}, null, null, { modes: true });
  const [normal, inside, compare] = page.modeButtons;
  inside.emit('click', visitor);
  compare.emit('click', visitor);
  compare.emit('click', visitor);
  normal.emit('click', visitor);
  assert.deepEqual(page.log, ['hb:mode inside', 'Replay', 'hb:mode compare', 'Replay', 'hb:mode compare', 'Replay', 'hb:mode normal']);
});

test('See inside and Compare press Show me on a do-it page after hb:mode, and the Show me press on arrival is then skipped', () => {
  const page = standInPage('do', false, {}, null, null, { modes: true });
  page.modeButtons[2].emit('click', visitor);
  assert.deepEqual(page.log, ['hb:mode compare', 'Show me']);
  page.runTimers();
  assert.equal(page.demo.clicks, 1, 'the press on arrival is skipped: the visitor acted first');
});

test('under reduced motion a mode press plays nothing', () => {
  for (const kind of ['once', 'do']) {
    const page = standInPage(kind, true, {}, null, null, { modes: true });
    page.modeButtons[1].emit('click', visitor);
    page.modeButtons[2].emit('click', visitor);
    assert.deepEqual(page.log, ['hb:mode inside', 'hb:mode compare'], kind);
  }
});

test('a mode press plays nothing on a scroll page or a loop', () => {
  const scroll = standInPage('scroll', false, {}, null, null, { modes: true });
  scroll.modeButtons[1].emit('click', visitor);
  assert.equal(scroll.play.clicks, 0, 'Play is not pressed');
  const loop = standInPage('loop', false, {}, null, null, { modes: true });
  loop.modeButtons[2].emit('click', visitor);
  assert.equal(loop.pause.clicks, 0, 'Pause is not pressed');
  assert.deepEqual(loop.log, ['hb:mode compare']);
});

test('a page without a prompt does not set up Copy prompt, even when it has the button', () => {
  const page = standInPage('once', false, {}, { prompt: '', controls: null, clipboard: { writeText: () => Promise.resolve() } }, null, { noPrompt: true });
  assert.equal((page.button.handlers.click || []).length, 0);
});

// The home page loads the shared script too and has no .hb-page: boot() returns before it touches anything else.
test('a document with no .hb-page, such as the home page, is skipped without touching anything else', () => {
  const doc = { querySelector: () => null };
  assert.doesNotThrow(() => DP.boot(doc, { document: doc }));
});

// Opened from disk, Chrome shows a folder's listing for a link to the folder, so the links of the page must name index.html there.
// The Similar animations cards are links of the page like any other: they are written into it, so they are there at boot.
test('opened from disk, every link of the page to a folder opens its index.html; over http(s) no link changes', () => {
  const hrefs = ['../../../', '../bounce-in/', '../scale-in/', '../blur-in/?from=home#hb-prompt-title', 'README.md', '#top',
    'https://github.com/matinmonshizadeh/animation-handbook'];
  const fromDisk = ['../../../index.html', '../bounce-in/index.html', '../scale-in/index.html', '../blur-in/index.html?from=home#hb-prompt-title',
    'README.md', '#top', 'https://github.com/matinmonshizadeh/animation-handbook'];
  for (const kind of ['once', 'loop', 'do', 'scroll']) {
    const page = standInPage(kind, false, {}, null, { protocol: 'file:', hrefs });
    assert.deepEqual(page.anchors.map(a => a.getAttribute('href')), fromDisk, `${kind} page opened from disk`);
  }
  for (const protocol of ['http:', 'https:']) {
    const page = standInPage('once', false, {}, null, { protocol, hrefs });
    assert.deepEqual(page.anchors.map(a => a.getAttribute('href')), hrefs, protocol);
  }
});

// What it is and Similar animations are written into each page by tools/bake-readme.mjs, so a page holds them when it loads.
// A page that has not been written in still holds, in place of What it is, the line that links README.md: it alone fetches its
// README and fills both parts in, with the helper the tool uses.
const README_LINE = '<p>The full explanation is in <a href="README.md">README.md</a>.</p>';
const A_README = '# Scale In\n\n## What it is\nGrows from small.\n\n## See also\n- [Blur In](../blur-in/) — comes into focus\n';
const OTHER_README = '# Scale In\n\n## What it is\nSomething else.\n\n## See also\n- [Flip In](../flip-in/) — turns over\n';
// Every promise the page's fetch started has been answered and handled by then.
const settled = () => new Promise(resolve => setImmediate(resolve));
const aboutOf = page => ({ what: page.what.innerHTML, cards: page.list.innerHTML, hidden: page.related.hidden });

test('a page with What it is and Similar animations written in fetches nothing and leaves them as they are', async () => {
  const parts = DP.readmeParts(A_README);
  for (const protocol of ['http:', 'https:', 'file:']) {
    const page = standInPage('once', false, {}, null, { protocol, hrefs: [] }, { about: { what: parts.what, cards: parts.related, readme: OTHER_README } });
    await settled();
    assert.deepEqual(page.fetched, [], `${protocol} nothing is fetched`);
    assert.deepEqual(aboutOf(page), { what: parts.what, cards: parts.related, hidden: false }, protocol);
  }
});

test('a page that has not been written in fetches its README once and fills in What it is and Similar animations as the tool would', async () => {
  const parts = DP.readmeParts(A_README);
  const page = standInPage('once', false, {}, null, null, { about: { what: README_LINE, readme: A_README } });
  assert.deepEqual(page.fetched, ['README.md']);
  await settled();
  assert.deepEqual(aboutOf(page), { what: parts.what, cards: parts.related, hidden: false });
  assert.deepEqual(page.fetched, ['README.md'], 'once');
});

test('a page that has not been written in keeps the README link from disk, without its README or without a What it is in it', async () => {
  const asItWas = { what: README_LINE, cards: '', hidden: true };
  // Opened from disk a page cannot read a file: nothing is asked for.
  const disk = standInPage('once', false, {}, null, { protocol: 'file:', hrefs: [] }, { about: { what: README_LINE, readme: A_README } });
  await settled();
  assert.deepEqual(disk.fetched, []);
  assert.deepEqual(aboutOf(disk), asItWas, 'opened from disk');
  const missing = standInPage('once', false, {}, null, null, { about: { what: README_LINE, readme: null } });
  await settled();
  assert.deepEqual(missing.fetched, ['README.md']);
  assert.deepEqual(aboutOf(missing), asItWas, 'no README');
  // A README with See also only: the cards are filled in and shown, and the README link stays in place of What it is.
  const noWhat = standInPage('once', false, {}, null, null, { about: { what: README_LINE, readme: '## See also\n- [Blur In](../blur-in/) — comes into focus\n' } });
  await settled();
  assert.deepEqual(aboutOf(noWhat), { what: README_LINE, cards: DP.readmeParts(A_README).related, hidden: false }, 'no What it is');
  // A README with What it is only: Similar animations stays empty and hidden.
  const noSeeAlso = standInPage('once', false, {}, null, null, { about: { what: README_LINE, readme: '## What it is\nGrows from small.\n' } });
  await settled();
  assert.deepEqual(aboutOf(noSeeAlso), { what: '<p>Grows from small.</p>', cards: '', hidden: true }, 'no See also');
});

test('promptWithSettings adds the settings line only when a setting is complete', () => {
  assert.equal(DP.promptWithSettings('Add it.', [{ label: 'Speed', value: 'Normal' }, { label: 'Size', value: 'Big' }]),
    'Add it.\n\nSettings from the demo: Speed: Normal, Size: Big.');
  assert.equal(DP.promptWithSettings('Add it.', []), 'Add it.');
  assert.equal(DP.promptWithSettings('Add it.', [{ label: 'Speed', value: '' }]), 'Add it.');
});

test('pageCopyText reads the prompt and the Try it settings of a page', () => {
  // A stand-in page: a prompt and a Try it step holding one group of choice buttons, "Speed", with "Normal" pressed.
  const pressed = { getAttribute: () => null, textContent: ' Normal ' };
  const seg = { hidden: false, parentElement: null, hasAttribute: () => false, closest: () => null, matches: () => false,
    getAttribute: name => (name === 'aria-labelledby' ? 'speed-lbl' : null), querySelector: () => pressed };
  const tryStep = { querySelectorAll: () => [seg] };
  const prompt = { textContent: 'Add a  fade to [the card].' };
  const page = { querySelector: s => ({ '.hb-prompt': prompt, '.hb-try': tryStep })[s] || null };
  const doc = { querySelector: s => (s === '.hb-page' ? page : null), getElementById: id => (id === 'speed-lbl' ? { textContent: 'Speed' } : null) };
  const win = { getComputedStyle: () => ({ display: '' }) };
  assert.equal(DP.pageCopyText(doc, win), 'Add a fade to [the card].\n\nSettings from the demo: Speed: Normal.');
  const noSettings = { querySelector: s => (s === '.hb-prompt' ? prompt : null) };
  assert.equal(DP.pageCopyText({ querySelector: s => (s === '.hb-page' ? noSettings : null) }, win), 'Add a fade to [the card].');
  assert.equal(DP.pageCopyText({ querySelector: () => null }, win), '');
});

// A choice group labelled `label`, of choices [{ text, pressed, phone }], as the shared script reads one: it asks for the choice
// marked data-hb-phone and for the pressed one.
function choiceGroup(label, choices) {
  const button = choice => ({ textContent: choice.text, getAttribute: () => null });
  return { hidden: false, parentElement: null, hasAttribute: () => false, matches: () => false,
    getAttribute: name => (name === 'data-hb-label' ? label : null),
    querySelector: selector => {
      const found = choices.find(choice => (selector === '[data-hb-phone]' ? choice.phone : choice.pressed));
      return found ? button(found) : null;
    } };
}
// A page as the home page has it once fetched and parsed: its prompt, and a Try it step holding `controls`.
function parsedPage(prompt, controls) {
  const page = { querySelector: s => ({ '.hb-prompt': { textContent: prompt }, '.hb-try': { querySelectorAll: () => controls } })[s] || null };
  return { querySelector: s => (s === '.hb-page' ? page : null), getElementById: () => null };
}
// A window of width × height whose own document is another one, answering the media queries the script asks (a list of
// max-width and max-height features, as on the pages that start a setting lower on phones).
function windowOf(width, height) {
  return { document: {}, getComputedStyle: () => ({ display: '' }),
    matchMedia: query => ({ matches: query.split(',').some(part => {
      const m = /^\s*\(\s*max-(width|height)\s*:\s*(\d+)px\s*\)\s*$/.exec(part);
      if (!m) throw new Error(`unexpected media query: ${query}`);
      return (m[1] === 'width' ? width : height) <= Number(m[2]);
    }) }) };
}

// GPGPU Particle System and Cloth Simulation start a setting lower on phones: their own script presses the choice marked
// data-hb-phone there. The home page reads a page it fetched, where no script ran, so it must count that mark on a phone.
test('a fetched page read on a phone gives the choices marked data-hb-phone and on larger screens the pressed ones; a page in its own window gives what is pressed', () => {
  const prompt = 'Add a cloth to [the banner].';
  // Detail: Medium is pressed in the markup and Low is the phone default; Wind has no phone default.
  const wind = choiceGroup('Wind', [{ text: 'Light' }, { text: 'Medium', pressed: true }]);
  const fetched = parsedPage(prompt, [choiceGroup('Detail', [{ text: 'Low', phone: true }, { text: 'Medium', pressed: true }, { text: 'High' }]), wind]);
  const phone = prompt + '\n\nSettings from the demo: Detail: Low, Wind: Medium.';
  const larger = prompt + '\n\nSettings from the demo: Detail: Medium, Wind: Medium.';
  for (const [width, height, expected, screen] of [[375, 812, phone, 'a phone'], [320, 640, phone, 'a small phone'],
    [812, 375, phone, 'a phone held sideways'], [1280, 800, larger, 'a desktop'], [1366, 657, larger, 'a laptop'], [768, 1024, larger, 'a tablet']]) {
    assert.equal(DP.pageCopyText(fetched, windowOf(width, height)), expected, screen);
  }
  // The page in its own window ran its script, which pressed what counts there, so the pressed choice is read on any screen.
  const own = parsedPage(prompt, [choiceGroup('Detail', [{ text: 'Low', phone: true }, { text: 'Medium' }, { text: 'High', pressed: true }]), wind]);
  for (const [width, height] of [[375, 812], [1280, 800]]) {
    const win = Object.assign(windowOf(width, height), { document: own });
    assert.equal(DP.pageCopyText(own, win), prompt + '\n\nSettings from the demo: Detail: High, Wind: Medium.', `its own window, ${width}px wide`);
  }
});

// The home page passes a stand-in window that only answers getComputedStyle (NO_STYLE in index.html): the window the script
// runs in answers the media query then.
test("on the home page's stand-in window, the window the script runs in says whether the screen is a phone", () => {
  const prompt = 'Add particles to [the hero].';
  const fetched = parsedPage(prompt, [choiceGroup('Number of particles', [{ text: '16,000', phone: true }, { text: '65,000', pressed: true }])]);
  const NO_STYLE = { getComputedStyle: () => ({ display: '' }) };
  const copied = value => `${prompt}\n\nSettings from the demo: Number of particles: ${value}.`;
  const before = Object.getOwnPropertyDescriptor(globalThis, 'matchMedia');
  try {
    globalThis.matchMedia = windowOf(375, 812).matchMedia;
    assert.equal(DP.pageCopyText(fetched, NO_STYLE), copied('16,000'), 'a phone');
    globalThis.matchMedia = windowOf(1280, 800).matchMedia;
    assert.equal(DP.pageCopyText(fetched, NO_STYLE), copied('65,000'), 'a desktop');
    delete globalThis.matchMedia;
    assert.equal(DP.pageCopyText(fetched, NO_STYLE), copied('65,000'), 'where nothing answers media queries');
  } finally {
    if (before) Object.defineProperty(globalThis, 'matchMedia', before);
    else delete globalThis.matchMedia;
  }
});

// The home page copies a card's prompt with pageCopyText, so the button on the page itself has to copy exactly what that gives.
// The clipboard here keeps every text it is asked to write and answers with a promise that is already settled.
test("pressing a page's Copy prompt copies what pageCopyText gives", async () => {
  const prompt = 'Add a fade to [the card].';
  // One group of choice buttons, "Speed", with "Normal" pressed. A page with a setting copies more than its prompt.
  const speed = { hidden: false, parentElement: null, hasAttribute: () => false, matches: () => false,
    getAttribute: name => (name === 'data-hb-label' ? 'Speed' : null),
    querySelector: () => ({ getAttribute: () => null, textContent: ' Normal ' }) };
  const cases = [
    ['a page without a Try it step copies the prompt alone', null, prompt],
    ['a page with a setting copies the prompt and the settings line', [speed], prompt + '\n\nSettings from the demo: Speed: Normal.']
  ];
  for (const [name, controls, expected] of cases) {
    const written = [], accepted = Promise.resolve();
    const clipboard = { writeText: text => { written.push(text); return accepted; } };
    const page = standInPage('once', false, {}, { prompt, controls, clipboard });
    page.button.emit('click', visitor);
    await accepted;
    assert.deepEqual(written, [expected], name);
    assert.equal(written[0], DP.pageCopyText(page.doc, page.win), name);
    assert.equal(page.button.textContent, 'Copied', name);
  }
});

// The star ask: the row under the prompt card is marked once the visitor has copied the prompt, the moment the page has helped.
test('a copy that worked marks the star row, and nothing marks it before', async () => {
  const accepted = Promise.resolve();
  const page = standInPage('once', false, {}, { prompt: 'Add a fade to [the card].', controls: null, clipboard: { writeText: () => accepted } });
  assert.deepEqual(page.starRow.classList.names, [], 'nothing is marked before a copy');
  page.button.emit('click', visitor);
  await accepted;
  assert.ok(page.starRow.classList.names.length > 0 && page.starRow.classList.names.every(name => name === 'is-asked'), page.starRow.classList.names.join());
});

test('where the clipboard is missing, a copy through the text box marks the star row too', () => {
  const page = standInPage('once', false, {}, { prompt: 'Add a fade to [the card].', controls: null, clipboard: undefined, exec: true });
  page.button.emit('click', visitor);
  assert.equal(page.button.textContent, 'Copied');
  assert.ok(page.starRow.classList.names.includes('is-asked'));
});

test('a copy that did not work shows the keys to press and leaves the star row unmarked', async () => {
  const refused = Promise.reject(new Error('not allowed'));
  const page = standInPage('once', false, {}, { prompt: 'Add a fade to [the card].', controls: null, clipboard: { writeText: () => refused }, exec: false });
  page.button.emit('click', visitor);
  await refused.catch(() => {});
  await Promise.resolve();
  assert.equal(page.button.textContent, 'Press Ctrl+C to copy');
  assert.deepEqual(page.starRow.classList.names, []);
});

test('a page with no star row still copies', async () => {
  const accepted = Promise.resolve();
  const page = standInPage('once', false, {}, { prompt: 'Add a fade to [the card].', controls: null, clipboard: { writeText: () => accepted } }, null, { noStarRow: true });
  page.button.emit('click', visitor);
  await accepted;
  assert.equal(page.button.textContent, 'Copied');
});

// ---------- Back to top ----------
// A page `from` pixels down in a window 800 high. `press` clicks a link (Back to top unless told otherwise), `run` draws the pictures that
// were asked for, one every `ms`, and `seen` holds every place the page was scrolled to.
function longPage({ from, less = false } = {}) {
  const on = {}, seen = [], focus = [];
  let frames = [], id = 0, now = 1000;
  const body = { tabIndex: 0, focus: how => focus.push([body.tabIndex, how.preventScroll]), removeAttribute: name => focus.push(name) };
  const doc = { body, addEventListener: (type, fn) => { (on[type] ??= []).push(fn); } };
  const win = { pageYOffset: from, innerHeight: 800, scrollTo: to => { assert.equal(to.behavior, 'instant'); win.pageYOffset = to.top; seen.push(to.top); }, matchMedia: () => ({ matches: less }),
    requestAnimationFrame: fn => { frames.push([++id, fn]); return id; }, cancelAnimationFrame: gone => { frames = frames.filter(([n]) => n !== gone); } };
  DP.glideUp(doc, win);
  const press = (more = {}, href = '#top') => {
    const e = { target: { closest: sel => (sel === `a[href="${href}"]` ? {} : null) }, button: 0, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, ...more };
    on.click.forEach(fn => fn(e));
    return e.defaultPrevented;
  };
  const run = (pictures = 1000, ms = 1000 / 60) => { let n = 0; for (; n < pictures && frames.length; n++) { now += ms; frames.splice(0).forEach(([, fn]) => fn(now)); } return n; };
  return { on, seen, focus, press, run };
}

test('Back to top glides to the top in less than a second, slow at both ends, and keyboard focus starts from the top', () => {
  const p = longPage({ from: 2400 });
  assert.equal(p.press(), true, 'the plain link does not jump');
  assert.deepEqual(p.focus, [[-1, true], 'tabindex'], 'the page itself takes the focus, without a scroll and without staying a stop of its own');
  const pictures = p.run(), way = [2400, ...p.seen], steps = way.slice(1).map((y, i) => way[i] - y);
  assert.ok(pictures > 45 && pictures <= 56, `${pictures} pictures`);
  assert.ok(steps.every(s => s >= 0), 'it only goes up');
  assert.equal(way[way.length - 1], 0, 'and ends at the top');
  assert.ok(Math.max(...steps) < 2400 * .07, `no jump: the longest step is ${Math.round(Math.max(...steps))}px`);
  assert.ok(steps[2] < 3 && steps[steps.length - 2] < 3, 'a soft start and a soft end');
});

test('Back to top on a very long page shows its last screen and its first one, and leaves out what lies between while it is fastest', () => {
  const p = longPage({ from: 20000 });
  p.press();
  const pictures = p.run(), jumps = p.seen.filter((y, i) => i && p.seen[i - 1] - y > 400);
  assert.ok(pictures <= 56, `as quick as a short page: ${pictures} pictures`);
  assert.equal(jumps.length, 1, 'one step over the middle');
  assert.ok(p.seen.every(y => y > 20000 - 800 || y < 800), 'nothing between is shown');
  assert.equal(p.seen[p.seen.length - 1], 0);
  // A slow computer draws the top cards late: the way into the top is still shown whole, not cut short by the time that took.
  const slow = longPage({ from: 20000 });
  slow.press();
  while (slow.seen.every(y => y > 800)) slow.run(1);
  slow.run(1, 600);
  assert.ok(slow.seen[slow.seen.length - 1] > 400, `${Math.round(slow.seen[slow.seen.length - 1])}px are left after a wait of 0.6 seconds`);
});

test('the visitor stops the way to the top; reduced motion goes there at once; other presses and links are left alone', () => {
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
    const p = longPage({ from: 2400 });
    p.press();
    p.run(20);
    const at = p.seen.length;
    p.on[type].forEach(fn => fn({}));
    assert.equal(p.run(), 0, `${type}: no more pictures`);
    assert.equal(p.seen.length, at, type);
    p.press();
    p.run();
    assert.equal(p.seen[p.seen.length - 1], 0, `${type}: a new press goes on to the top`);
  }
  const less = longPage({ from: 2400, less: true });
  assert.equal(less.press(), true);
  assert.deepEqual([less.seen, less.run()], [[0], 0], 'at once');
  assert.deepEqual(less.focus[0], [-1, true], 'the keyboard starts from the top here too');
  const other = longPage({ from: 2400 });
  for (const more of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }]) assert.equal(other.press(more), false, JSON.stringify(more));
  assert.equal(other.press({}, '#results'), false, 'another link of the page');
  assert.equal(other.press({ defaultPrevented: true }), true);
  assert.deepEqual([other.seen, other.focus, other.run()], [[], [], 0]);
});

// ---------- From page to page ----------
// A stand-in for a page of the site: its bar with the three items (or an animation page's bar), a clock the test moves, and what the
// script does to the cover, the mark and the address.
function sitePage({ less = false, hb = false, at = 'https://a.test/hand/', theme = null, items = true, popup = false, down = 0, mouse = true } = {}) {
  const on = {}, timers = [], frames = [], seen = [], scroll = { y: down }, under = { item: null };
  const element = (cls, left, width, more = {}) => {
    const attrs = {}, el = { className: cls, style: {}, attrs, childNodes: [], parentNode: null, setAttribute: (k, v) => { attrs[k] = String(v); }, removeAttribute: k => { delete attrs[k]; },
      getAttribute: k => attrs[k] ?? null, matches: sel => sel === ':hover' && el === under.item, hasAttribute: k => k in attrs, classList: { contains: c => el.className.split(' ').includes(c), remove: c => { el.className = el.className.split(' ').filter(x => x !== c).join(' '); } },
      getBoundingClientRect: () => ({ left, right: left + width, width, top: 16 - scroll.y, bottom: 76 - scroll.y, height: 44 }), appendChild: c => { el.childNodes.push(c); c.parentNode = el; }, remove: () => { el.gone = true; },
      insertBefore: c => { el.childNodes.unshift(c); c.parentNode = el; }, closest: () => null, animate: (steps, how) => seen.push(['animate', steps[0].transform, how.duration]), ...more };
    Object.defineProperty(el, 'innerHTML', { set(html) { el.childNodes = [...html.matchAll(/<i>/g)].map(() => element('', left, 10)); el.firstChild = el.childNodes[0]; el.lastChild = el.childNodes[el.childNodes.length - 1]; } });
    return el;
  };
  const bar = element(hb ? 'hb-bar' : 'top', 0, 1000), nav = element('nav', 500, 500), links = {}, html = element('', 0, 1000), body = element(hb ? 'hb' : '', 0, 1000);
  const link = (cls, href, left, width) => { const a = element(cls, left, width, { href: new URL(href, at).href, target: '' }); a.closest = sel => (sel === '.top' ? (hb ? null : bar) : sel === 'a[href]' ? a : null); a.parentNode = nav; return a; };
  links.home = link(hb ? 'hb-home' : 'brand', hb ? '../../../' : at.includes('famous') ? '../' : './', 0, 100);
  if (items) Object.assign(links, { all: link('lnk', '?view=all', 500, 130), other: link('lnk', '?view=other', 640, 74), famous: link('lnk', 'famous/', 720, 138) });
  links.next = link('', '../next/', 800, 90); links.page = link('', 'animations/02-entrance-and-exit/slide-in/', 0, 90);
  const dialog = popup ? element('', 0, 900) : null;
  const current = () => Object.values(links).find(a => 'aria-current' in a.attrs) || null;
  const doc = { documentElement: html, body, head: element('', 0, 0), createElement: tag => element(tag, 0, 0), addEventListener: (name, fn) => { (on[name] ??= []).push(fn); }, dispatchEvent: e => seen.push(['event', e.type]),
    querySelector: sel => (sel === 'dialog[open]' ? dialog : sel.includes('aria-current') ? current() : sel.includes('.hb-home') ? links.home : bar) };
  const location = new URL(at), win = { URL, location: { origin: location.origin, pathname: location.pathname, search: location.search, set href(to) { seen.push(['go', to]); } }, navigator: {}, performance,
    matchMedia: q => ({ matches: q.includes('reduce') ? less : q.includes('hover') ? mouse : true }), localStorage: { getItem: () => theme }, sessionStorage: { setItem: (key, value) => { win.told = `${key}: ${value}`; } }, CustomEvent: class { constructor(type) { this.type = type; } }, addEventListener: (name, fn) => { (on[name] ??= []).push(fn); },
    setTimeout: (fn, ms) => { timers.push({ fn, ms }); return timers.length; }, requestAnimationFrame: fn => frames.push(fn) };
  const soft = DP.softPages(doc, win);
  const cover = () => { const c = (dialog || body).childNodes.find(e => e.className.startsWith('page-cover')); return c ? [c.className, c.style.top, c.style.background] : null; };
  const run = ms => timers.filter(t => t.ms === ms && !t.done).forEach(t => { t.done = true; t.fn(); });
  const draw = () => { let t = 1000; for (let i = 0; i < 6 && frames.length; i++) frames.splice(0).forEach(fn => fn(t += 16)); };
  const press = (a, more = {}) => { const e = { target: a, button: 0, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, ...more }; on.click.forEach(fn => fn(e)); return e.defaultPrevented; };
  return { soft, links, seen, cover, run, draw, press, current, on, html, doc, nav, scroll, under, win };
}

test('a page that lives in the home page changes under the cover: the mark leaves at once, the change comes when the cover has closed, and the page shows when it is drawn', () => {
  const p = sitePage(), done = [];
  p.links.all.attrs['aria-current'] = 'page';
  p.soft.turn(() => done.push('changed'), p.links.other);
  assert.equal(p.current(), p.links.other, 'the pressed item is the current one');
  assert.deepEqual(p.seen, [['animate', 'translateX(-140px)', 220], ['animate', `translateX(-140px) scaleX(${88 / 32})`, 220], ['animate', 'translateX(-84px)', 220]], 'the mark starts on the old item: its two ends move, its middle stretches');
  assert.deepEqual([p.cover(), done, p.soft.busy()], [['page-cover on', '76px', ''], [], true], 'the cover closes under the bar; nothing has changed yet');
  p.run(110);
  assert.deepEqual([done, p.cover()[0]], [['changed'], 'page-cover on'], 'changed, unseen');
  p.draw();
  assert.deepEqual([p.cover()[0], p.soft.busy()], ['page-cover', false], 'drawn: the cover opens');
  p.run(320);
  assert.deepEqual(p.seen.at(-1), ['event', 'hb:there'], 'what waited for the page can go on');
});

test('the mark never adds its gray to the gray of the item under the mouse, and that item is gray again in the moment the mark is gone', () => {
  const marked = p => p.nav.childNodes.filter(c => c.className.startsWith('nav-run') && !c.gone).map(c => c.className);
  const start = options => { const p = sitePage(options); p.links.all.attrs['aria-current'] = 'page'; p.under.item = p.links.other; return p; };
  const p = start();
  p.soft.turn(() => {}, p.links.other);
  assert.deepEqual(marked(p), ['nav-run gray'], 'the tint shows the gray of the item under the mouse too, while its own is off (see the style)');
  p.run(110); p.draw();
  assert.equal(p.links.other.style.transition, undefined, 'the mark is still on its way');
  p.run(260);
  assert.deepEqual([marked(p), p.links.other.style.transition], [[], 'color .2s ease'], 'its own gray is back at once: it does not fade in');
  p.run(250);
  assert.equal(p.links.other.style.transition, '', 'and later it fades under the mouse as before');
  const keys = start(); keys.under.item = null;
  keys.soft.turn(() => {}, keys.links.other);
  assert.deepEqual(marked(keys), ['nav-run'], 'from the keyboard, the item has no gray before the mark is there');
  const finger = start({ mouse: false });
  finger.soft.turn(() => {}, finger.links.other);
  assert.deepEqual(marked(finger), ['nav-run'], 'nor under a finger');
  const twice = start();
  twice.soft.turn(() => {}, twice.links.other);
  twice.under.item = twice.links.famous;
  twice.soft.turn(() => {}, twice.links.famous);
  assert.deepEqual([marked(twice), twice.links.other.style.transition], [['nav-run gray'], 'color .2s ease'], 'pressed again on the way: one mark, and the item it left lets go at once');
});

test('pressed from further down, where the bar is out of view, the cover takes all of the page, and the bar comes back with it', () => {
  const p = sitePage({ down: 2400 });
  p.soft.turn(() => { p.scroll.y = 0; }, p.links.all);
  assert.deepEqual(p.cover(), ['page-cover on', '0px', '']);
  p.run(110);
  assert.equal(p.cover()[1], '0px', 'the bar does not jump in before the page');
  const near = sitePage({ down: 30 });
  near.soft.turn(() => { near.scroll.y = 0; }, near.links.all);
  assert.equal(near.cover()[1], '46px', 'a bar still in view stays in view');
  near.run(110);
  assert.equal(near.cover()[1], '76px');
});

test('pressed twice in a row, only the last page opens; under reduced motion a page changes at once', () => {
  const p = sitePage(), done = [];
  p.soft.turn(() => done.push('all'), p.links.all);
  p.soft.turn(() => done.push('other'), p.links.other);
  p.run(110);
  assert.deepEqual([done, p.current()], [['other'], p.links.other]);
  const still = sitePage({ less: true });
  still.soft.turn(() => done.push('at once'), still.links.all);
  assert.deepEqual([done.at(-1), still.cover(), still.seen], ['at once', null, [['event', 'hb:there']]]);
  assert.equal(still.press(still.links.famous), false, 'and a link is left to the browser');
});

test('a link to another page of the site closes the cover first, in the color of the page to come, and keeps the bar between two pages that share it', () => {
  const to = (options, name) => { const p = sitePage(options); const taken = p.press(p.links[name]); const cover = p.cover(); p.run(110); p.run(160); return [taken, cover, p.seen.filter(s => s[0] === 'go').map(s => s[1])]; };
  assert.deepEqual(to({}, 'famous'), [true, ['page-cover on', '76px', ''], ['https://a.test/hand/famous/']], 'home to Famous effects: under the bar');
  assert.deepEqual(to({}, 'page'), [true, ['page-cover on far', '0px', '#0b0b0d'], ['https://a.test/hand/animations/02-entrance-and-exit/slide-in/']], 'to an animation page: all of it, dark');
  assert.deepEqual(to({ popup: true }, 'page')[1], ['page-cover on far', '0px', '#0b0b0d'], 'from an open pop-up: the cover lies in it, so it lies above it');
  const page = { hb: true, items: false, at: 'https://a.test/hand/animations/02-entrance-and-exit/slide-in/' };
  assert.deepEqual(to(page, 'next'), [true, ['page-cover on', '76px', ''], ['https://a.test/hand/animations/02-entrance-and-exit/next/']], 'Next: under the bar');
  assert.deepEqual(to(page, 'home')[1], ['page-cover on far', '0px', '#f8f7f4'], 'home: all of it, light');
  assert.deepEqual(to({ ...page, theme: 'dark' }, 'home')[1], ['page-cover on far', '0px', '#0e0e11'], "home in the visitor's dark theme");
});

test('back to the home page by the name of the site, the mark fades out at once instead of vanishing with the page', () => {
  const p = sitePage({ at: 'https://a.test/hand/?view=other' });
  p.links.other.attrs['aria-current'] = 'page';
  assert.equal(p.press(p.links.home), true);
  assert.deepEqual([p.current(), p.nav.childNodes.length, p.cover()], [null, 0, ['page-cover on', '76px', '']], 'no item is marked and nothing slides; the bar stays');
  p.on.pageshow.forEach(fn => fn({ persisted: true }));
  assert.equal(p.current(), p.links.other, 'with Back it is marked again');
});

test('the next page hears whether the bar was in view: if not, it comes with the page instead of jumping in first', () => {
  const told = (options, name) => { const p = sitePage(options); p.press(p.links[name]); return [p.cover()[1], p.win.told]; };
  assert.deepEqual(told({}, 'famous'), ['76px', 'ah-cover: page'], 'pressed in the bar: it stays');
  assert.deepEqual(told({ down: 2400 }, 'famous'), ['0px', 'ah-cover: all'], 'pressed further down');
  assert.deepEqual(told({ hb: true, items: false, at: 'https://a.test/hand/animations/02-entrance-and-exit/slide-in/' }, 'home'), ['0px', 'ah-cover: all'], 'from an animation page, whose bar is another one');
});

test('a press that is not for another page of the site in this tab is left alone, and a page left under its cover shows again with Back', () => {
  const p = sitePage({ at: 'https://a.test/hand/?view=all' });
  for (const more of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }, { defaultPrevented: true }]) {
    const e = { target: p.links.famous, button: 0, preventDefault() { throw new Error('taken'); }, ...more };
    p.on.click.forEach(fn => fn(e));
  }
  const away = (href, more = {}) => Object.assign(p.links.famous, { href, target: '' }, more);
  for (const [href, more] of [['https://b.test/hand/famous/'], ['https://a.test/other/'], ['https://a.test/hand/?view=all#top'], ['https://a.test/hand/famous/', { target: '_blank' }]]) assert.equal(p.press(away(href, more)), false, href);
  away('https://a.test/hand/famous/');
  p.links.all.attrs['aria-current'] = 'page';
  assert.equal(p.press(p.links.famous), true);
  assert.equal(p.current(), p.links.famous);
  p.on.pageshow.forEach(fn => fn({ persisted: true }));
  assert.deepEqual([p.current(), p.cover()[0]], [p.links.all, 'page-cover'], 'its own item is marked again and the cover opens');
});
