#!/usr/bin/env node
// Browser check for guided-steps demo pages: a development tool, not part of the site.
// Needs the local Chrome and a static server for the repo (python -m http.server 8731 --bind 127.0.0.1).
// Usage: node tools/check-pages.mjs [--base http://127.0.0.1:8731] [--out <folder>] <page or category folder, home or famous>...
//   e.g. node tools/check-pages.mjs animations/02-entrance-and-exit
//   node tools/check-pages.mjs home   checks the home page at the same six setups: overflow, small targets on phones,
//   the search box and the place tiles on the first screen, the tile counts and the eight Start cards. The desktop run
//   also tries the tiles, the search and Show all and compares Copy prompt with every page's own; the phone run tries a
//   tile, the slim bar and long words; the reduced-motion run checks that nothing moves. Every run types into the search
//   box and looks at the matches that play under it.
//   node tools/check-pages.mjs famous   checks the Famous effects page (famous/), a gallery of tiles whose entries open one at a
//   time in a pop-up (a native dialog), at the same six setups. Every setup checks overflow, small targets on phones (the top bar,
//   the tile links, the Seen on links, the suggestion link), one tile for each entry in the entries' order, and the title, the
//   lede and the not-connected line shown and on the first screen. Every setup also opens an entry by the keyboard (its tile's
//   link takes focus, then Enter; the first entry with an Our version block, else the first): the pop-up is open, the address is
//   #<id> and focus is on the entry's heading; inside it nothing overflows, every button and link is at least 44px on phones, the
//   not-connected note shows on its first screen and, in a window at least 700px tall, so do the stage and the player bar of Our
//   version; the frame of Our version loads an Our version page that fits it (no wider than the frame, and, unless the entry starts
//   on scroll, no taller, so nothing in it scrolls), and, unless the entry starts on scroll, a real wheel turn over the middle of
//   its stage (a finger dragged over it on the phones) scrolls the pop-up; then Escape closes it and focus is back on the
//   tile's link, with the tile in view, the address plain again and the frame unloaded. The desktop run does this for every entry
//   in turn and adds: the tile pictures behind the pop-up hold still; the frame logs no console error or warning (the console
//   listener below hears a frame of this site); each player button visibly changes the stage (a loop's Pause holds it still and
//   Play sets it moving again); each recipe card's preview moves; Copy prompt, pressed for real, puts exactly that entry's prompt
//   on the clipboard (the first entry again with the clipboard refused and the second with none: the hidden text box copies, or
//   the prompt is selected and Ctrl+C is asked for); Next and Previous replace the address and put focus on the heading; Close
//   returns focus to the tile. It also watches each tile's picture move while it is on screen, opens famous/#<id> as a new visit
//   and presses the browser's Back on a pop-up that a tile opened. The reduced-motion phone run (every entry's pop-up too)
//   checks that nothing in the gallery moves, that every tile picture and recipe card preview holds a still frame that shows
//   something, that the stage of Our version holds still (two pictures 1.5 s apart are equal) and that Copy prompt shows its
//   message without a slide. Like home, it stores a star count first.
// A folder with no index.html of its own stands for the page folders inside it. Each page is loaded at six screen
// setups and prints one line for each (ok or FAIL); problems are printed and screenshots saved, by default into
// a folder of its own in the temp folder, whose path is printed. Console warnings count as problems too (the page
// script warns about settings that have no label or value). On plays-once pages the desktop run also checks that
// Replay and a setting change visibly move the stage; on loop pages it checks that the stage moves, that Pause stops
// it and Play starts it again (twice over), and the reduced-motion run checks that the loop starts paused. On do-it
// pages every press of Show me is recorded from the start of the document: the desktop run checks that the page pressed
// it exactly once on arrival and waits for that run to end, the reduced-motion run checks that it pressed it not at
// all; both then check that the stage is at rest, that pressing Show me visibly moves it, that the run brings it
// back to rest and that a real click inside the stage reaches the page as hb:input. On scroll pages the desktop and
// reduced-motion runs check that the visitor can scroll the box (overflow-y auto or scroll), that the box scrolls by itself
// on arrival (not under reduced motion), that Play scrolls it, that Back to top, pressed while Play runs, returns it to the top and
// stops it, that on a scroller with CSS scroll snapping the snapping is off while Play runs and back once the run is
// stopped, and that a real wheel turn stops Play (over the stage beside an inner scroller, where there is room there,
// so the stage-wide stop is tried too). The 320px phone runs the page checks (overflow, small targets, chips, README),
// takes screenshots and, on a page with the mode switch, tries the modes (below), and nothing more.
// A page with the mode switch (Normal, See inside, Compare): at every setup each mode marks the stage, shows its own note
// (one that is on show: rendered, not clipped away) and no other (Normal shows none) and overflows nothing, a mode change
// moves neither the page nor the keyboard focus (the pressed button itself may take it), and the box keeps its size and the
// player bar its place under it (a stage that grows with its text, hb-grow, aside). In each mode the labels and half names
// (data-hb-caption) on show must be inside the stage, at least 12px as drawn, clear of each other and at most six (four on
// phones); no id may be used twice (a copy that kept one); a control in the stage named with aria-label must say its visible
// words (text hidden from screen readers, see-through, hidden, clipped away or on a face turned away is not counted); and where
// the page names its picture (an aria-label on the stage, or on its canvas or picture, a copy aside), each mode must name it
// differently. A plays-once page is tried with Loop off and a do-it page from rest (Reset where it has one). On both, except
// under reduced motion, a press of See inside or Compare plays the demo once (the shared script presses Replay or Show me), and
// the check waits for that run to end (no timer of the page set for 6 s or less still waiting, no animation on the stage running
// apart from endless ones; up to 30 s, and at once where the press starts no run) and then for the stage to rest before it looks.
// Only setTimeout timers and animations are seen: a move driven by a frame loop or by setInterval shows only as a stage that
// changes, so on these two kinds rest also needs the timers and animations to be quiet (a run that moves by a frame loop and then
// holds on a timer is waited out), and only a pause of 750 ms or more made inside a frame loop or a setInterval loop (TIMERS
// counts setTimeout timers only), with no setTimeout timer waiting, would pass for rest. The stage is at rest when it has not
// changed for 750 ms (the mode check first lets go of keyboard focus left in the stage, whose caret or focus effect would keep
// it changing); every animation in it that never ends (a blinking caret, a loader) is held at its first frame while rest is
// judged and the rest pictures and mode screenshots are taken, except under reduced motion, where every mode must be still. The
// whole Watch step (its heading, the switch, the stage, the player bar and the notes) is saved as a screenshot of See inside and
// of Compare (Normal's is the setup's own screenshot); a
// mode button the page lacks is named. At the desktop and reduced-motion setups, with the stage at rest (a scroll page with its
// box at the middle of its range, a loop paused), the box does not scroll either (read before the run a press starts, which may
// scroll it), See inside and Compare must each change the stage and differ from each other, Normal must bring the first
// picture back, and on a scroll page Play must keep scrolling through a mode change. Each mode's screenshot is taken after
// that mode's own picture checks, by scrolling the page until the step shows and taking it with plain clips (in parts, joined,
// where it is taller than the window), so the window is not resized and no scroll box moves: the Normal check that follows sees
// the page as it was. Chrome's capture beyond the viewport, which resizes the window for a moment and sends every scroll box to
// the top (a page can redraw itself for that), is only the last resort for a step that cannot be made to show. Either way each of
// those two screenshots must show the stage as it was seen at rest in that mode (the stage is cut out of it and compared, and the
// screenshot taken again, after putting the box back, up to three more times if it differs). A stage that never comes to rest is
// a problem of its own, and nothing is compared with a frame taken in mid-movement.
// Without --out every run writes into a new hb-check-<date>-<time>-<process id> folder (--out picks another one).
// Nothing is emptied or removed, so runs going on at the same time, in other lanes or terminals, never wipe each
// other's screenshots. The temporary Chrome profile (hb-chrome-* in the temp folder) is removed when the run ends, trying
// again for up to 10 s while Chrome lets go of its files; one that stays is named in the output. Ctrl+C, or an error thrown
// outside the run, does the same before the exit.
// Exit code 1 on any problem.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const LOAD_TIMEOUT = 20000;
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
function option(name, fallback) {
  const i = args.indexOf(name);
  if (i < 0) return fallback;
  const value = args[i + 1];
  args.splice(i, 2);
  return value;
}
const BASE = option('--base', 'http://127.0.0.1:8731').replace(/\/$/, '');
const givenOut = option('--out', '');
// A run without --out gets a folder of its own (start time and process id), so runs going on at the same time never
// share one.
const stamp = new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);
const OUT = givenOut || join(tmpdir(), `hb-check-${stamp}-${process.pid}`);
const isPage = folder => existsSync(join(ROOT, folder, 'index.html'));
// A category folder (no index.html, but page folders inside) is expanded to its pages, so the call works
// in shells that do not expand wildcards, such as PowerShell.
const pages = args.map(p => (p === 'home' ? p : p.replace(/\\/g, '/').replace(/^\.?\//, '').replace(/\/?(index\.html)?$/, '/')))
  .flatMap(p => {
    if (p === 'home' || isPage(p) || !existsSync(join(ROOT, p))) return [p];
    const inside = readdirSync(join(ROOT, p), { withFileTypes: true })
      .filter(d => d.isDirectory() && isPage(p + d.name)).map(d => `${p}${d.name}/`).sort();
    return inside.length ? inside : [p];
  });
if (!pages.length) {
  console.error('Usage: node tools/check-pages.mjs [--base URL] [--out DIR] <page or category folder, home or famous>...');
  process.exit(2);
}
mkdirSync(OUT, { recursive: true });
console.log(`Screenshots go to ${OUT}`);

// True in the page while the next one is on its way, under the cover (softPages in assets/js/demo-page.js).
const TURNING = `(!!document.querySelector('.page-cover.on') || document.documentElement.classList.contains('cover'))`;

const SETUPS = [
  { name: 'desktop', width: 1280, height: 800, full: true, moves: true, firstScreen: true },
  { name: 'laptop', width: 1366, height: 657 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'phone', width: 375, height: 812, mobile: true, scale: 2, firstScreen: true },
  { name: 'phone-reduced', width: 375, height: 812, mobile: true, scale: 2, reduce: true, firstScreen: true },
  { name: 'phone-small', width: 320, height: 640, mobile: true, scale: 2 }
];

// Runs inside the page. Returns the page kind, the Loop switch state, the player switches and the problems found.
const CHECK = `(() => {
  const r = el => el.getBoundingClientRect();
  const phone = innerWidth <= 600;
  const problems = [];
  if (!document.querySelector('.hb-page')) problems.push('not a guided-steps page');
  // Measured against clientWidth: under mobile emulation the browser widens innerWidth to fit overflowing content.
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) problems.push('horizontal overflow');
  if (phone) {
    const small = [...document.querySelectorAll('.hb-bar a, .hb-page button, .hb-page summary, .hb-page select, .hb-page input[type=range], .hb-page .hb-text, label.hb-toggle, label.hb-switch-row, .hb-foot a, .hb-star-row a, .hb-rel')]
      .filter(el => el.getClientRects().length && !el.closest('.stage'))
      .filter(el => { const b = r(el); return b.width < 44 || b.height < 44; })
      .map(el => el.tagName.toLowerCase() + (el.getAttribute('class') ? '.' + el.getAttribute('class').split(' ')[0] : '') + ' ' + Math.round(r(el).width) + 'x' + Math.round(r(el).height));
    if (small.length) problems.push('small targets: ' + small.join(', '));
  }
  const firstScreen = document.querySelector('.hb-player') || document.querySelector('.hb-page .stage');
  if (innerWidth >= 1025 && firstScreen && r(firstScreen).bottom > innerHeight) problems.push('stage or player bar below the first screen');
  const tryIt = document.querySelector('.hb-try');
  const shown = el => { for (let n = el; n && n !== tryIt; n = n.parentElement) { if (n.hidden || n.hasAttribute('data-hb-skip') || getComputedStyle(n).display === 'none') return false; } return true; };
  const controls = tryIt ? [...tryIt.querySelectorAll('input[type=range], input[type=checkbox], input[type=text], textarea, select, .seg, .swatches')].filter(shown).length : 0;
  const chips = document.querySelectorAll('.hb-chips li').length;
  if (chips !== controls) problems.push('chips ' + chips + ' vs settings ' + controls);
  const what = document.querySelector('.hb-what-text');
  if (!what || !what.querySelector('p')) problems.push('What it is is missing');
  else if (what.querySelector('a[href="README.md"]')) problems.push('What it is is not written into the page (run node tools/bake-readme.mjs) and did not load from the README');
  const loop = document.querySelector('[data-hb-loop]');
  const switches = [...document.querySelectorAll('[data-hb-loop], [data-hb-slowmo]')].map(s =>
    ({ name: s.matches('[data-hb-loop]') ? 'Loop' : 'Slow motion', checked: s.checked, disabled: s.disabled }));
  return { kind: document.body.dataset.hbKind || '', loop: loop ? loop.checked : null, switches, problems };
})()`;

// Runs inside the home page. Returns the problems found: overflow, small targets on phones, the search box and the first
// row of place tiles on the first screen (the setups marked firstScreen: 1280×800 and 375×812), the tile counts, and the eight
// Start cards. A missing search box or place tile is a problem of its own, so the first-screen tests never skip silently.
const homeCheck = firstScreen => `(() => {
  const r = el => el.getBoundingClientRect();
  const phone = innerWidth <= 600;
  const problems = [];
  if (!document.getElementById('places')) problems.push('not the new home page');
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) problems.push('horizontal overflow');
  if (phone) {
    const small = [...document.querySelectorAll('.top a, .top button, .search button, #q, #q2, .pop button, .place, .card .copy, .pillbtn, .bigbtn, .pinbar button, .fam a, .miss a, .foot a')]
      .filter(el => el.getClientRects().length)
      .filter(el => { const b = r(el); return b.width < 44 || b.height < 44; })
      .map(el => el.tagName.toLowerCase() + (el.getAttribute('class') ? '.' + el.getAttribute('class').split(' ')[0] : '') + ' ' + Math.round(r(el).width) + 'x' + Math.round(r(el).height));
    if (small.length) problems.push('small targets: ' + small.join(', '));
  }
  const search = document.querySelector('.search'), tile = document.querySelector('.place');
  if (!search) problems.push('no search box');
  else if (${firstScreen} && r(search).bottom > innerHeight) problems.push('search box below the first screen');
  if (!tile) problems.push('no place tiles');
  else if (${firstScreen} && r(tile).bottom > innerHeight) problems.push('place tiles below the first screen');
  const counts = [...document.querySelectorAll('.pl-count')].map(el => el.textContent.trim());
  if (counts.length !== 9 || counts.some(t => !/^[1-9]\\d* animations?$/.test(t))) problems.push('tile counts: ' + counts.join(' | '));
  const cards = document.querySelectorAll('#cards .card').length;
  if (cards !== 8) problems.push('Start shows ' + cards + ' cards, not 8');
  return { problems };
})()`;

// Runs inside the Famous effects page (famous/). Returns its problems: overflow, small targets on phones (the top bar, every link of
// the gallery (a tile's stretched link counts as its tile), the Seen on links, the suggestion link and the footer's), one gallery
// tile for each entry, in the entries' order and each linking to its entry, and the title, the lede and the not-connected line
// shown at every setup (hidden is a problem: the not-connected line is a legal requirement) and on the first screen (the setups
// marked firstScreen: 1280×800 and 375×812). A page with no entries is a problem of its own, so the steps below never pass on an
// empty page.
const famousCheck = firstScreen => `(() => {
  const r = el => el.getBoundingClientRect();
  const phone = innerWidth <= 600;
  const problems = [];
  const entries = [...document.querySelectorAll('section.fx')];
  if (!entries.length) problems.push('no entries (section.fx): not the Famous effects page, or not built yet');
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) problems.push('horizontal overflow');
  const tiles = [...document.querySelectorAll('.fx-grid .tile[data-fx-tile]')];
  if (entries.length && tiles.length !== entries.length) problems.push('the gallery has ' + tiles.length + ' tiles for ' + entries.length + ' entries');
  else tiles.forEach((tile, i) => {
    const id = entries[i].id, link = tile.querySelector('.t-title a');
    if (tile.dataset.fxTile !== id || !link || link.getAttribute('href') !== '#' + id) problems.push('tile ' + (i + 1) + ' is for ' + tile.dataset.fxTile + ' and links to ' + (link ? link.getAttribute('href') : 'nothing') + ', not to #' + id + ' (the tiles follow the entries, in order)');
    else if (!tile.getClientRects().length || !r(tile).width || !r(tile).height) problems.push('the tile of ' + id + ' is hidden');
  });
  if (phone) {
    const small = [...new Set([...document.querySelectorAll('.top a, .top button, .fx-grid a, .foot a')]
      .filter(el => el.getClientRects().length)
      .map(el => el.matches('.t-title a') ? el.closest('.tile') : el))]
      .filter(el => { const b = r(el); return b.width < 44 || b.height < 44; })
      .map(el => el.tagName.toLowerCase() + (el.getAttribute('class') ? '.' + el.getAttribute('class').split(' ')[0] : '') + ' ' + Math.round(r(el).width) + 'x' + Math.round(r(el).height));
    if (small.length) problems.push('small targets: ' + small.join(', '));
  }
  for (const [what, el] of [['title', document.querySelector('h1')], ['lede', document.querySelector('.fx-lede')], ['not-connected line', document.querySelector('.fx-legal')]]) {
    if (!el) problems.push('no ' + what);
    else if (!el.getClientRects().length || !r(el).width || !r(el).height) problems.push('the ' + what + ' is hidden');
    else if (${firstScreen} && r(el).bottom > innerHeight) problems.push('the ' + what + ' is below the first screen');
  }
  return { problems };
})()`;

// Runs at the start of every document, before the page's own scripts: records each press of a Show me button, whether it
// came from the visitor or from the page script, so the press on arrival can be counted exactly whatever the run's length,
// and the type of every hb:input the shared script sends, so a real click inside the stage can be seen to reach the page.
const RECORD = `(() => {
  window.__hbShowMe = [];
  window.__hbInput = [];
  document.addEventListener('click', e => {
    if (e.target.closest && e.target.closest('[data-hb-demo]')) window.__hbShowMe.push({ trusted: e.isTrusted });
  }, true);
  document.addEventListener('hb:input', e => window.__hbInput.push(e.detail && e.detail.type));
})()`;

// Runs at the start of every document when the run checks the home page or the Famous effects page: stores a GitHub star count in the home page's own
// format, with a fresh time, so the page shows it and never asks api.github.com. That request depends on the network and on
// GitHub's limit (60 an hour per address, and every run starts with an empty profile), and Chrome logs a failed one as a
// console error, which would fail every setup. The four digits give the button the width of a well-known repository's count.
const STARS = `(() => {
  try { localStorage.setItem('gh-star-count', JSON.stringify({ count: 1234, ts: Date.now() })); } catch {}
})()`;

// Runs at the start of every document of those two pages as well: notes where the items of the top bar stand in every frame while the page
// opens, each new place once (window.__bar). A bar that stands still has one.
const BAR = `(() => {
  const seen = window.__bar = [];
  const look = () => {
    const items = [...document.querySelectorAll('.top .lnk, .top .gh')], at = items.map(a => Math.round(a.getBoundingClientRect().left)).join(' ');
    if (items.length > 2 && at !== seen[seen.length - 1]) seen.push(at);
    if (performance.now() < 1500) requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
})()`;

// Runs at the start of every document, before the page's own scripts: keeps count of the page's timers that are still waiting
// (those set for 6 s or less: a longer one is not part of a run), so the mode check can tell when a run has ended.
const TIMERS = `(() => {
  const waiting = new Set(), set = window.setTimeout, clear = window.clearTimeout, clearI = window.clearInterval;
  window.setTimeout = function (fn, ms, ...rest) {
    if (typeof fn !== 'function') return set.apply(window, arguments);
    const id = set.call(window, function () { waiting.delete(id); return fn.apply(this, arguments); }, ms, ...rest);
    if (!(ms > 6000)) waiting.add(id);
    return id;
  };
  window.clearTimeout = function (id) { waiting.delete(id); return clear.call(window, id); };
  window.clearInterval = function (id) { waiting.delete(id); return clearI.call(window, id); };
  window.__hbWaiting = () => waiting.size;
})()`;

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const withTimeout = (promise, ms) => Promise.race([promise, sleep(ms).then(() => { throw new Error('timeout'); })]);

const profile = mkdtempSync(join(tmpdir(), 'hb-chrome-'));
// Chrome's helper processes can outlive the browser process with files of the profile open (on a busy machine even a killed
// Chrome can need several seconds to let go), and on Windows a folder with an open file in it cannot be removed. rmSync fails
// at once there (its maxRetries and retryDelay do not apply), so the removal is tried again every 200 ms for up to 10 s, and
// a folder that stays is named, with the error the last try gave.
async function removeProfile() {
  const end = Date.now() + 10000;
  let why;
  for (;;) {
    try { rmSync(profile, { recursive: true, force: true }); return; }
    catch (err) { why = err.code || err.message; if (Date.now() >= end) break; }
    await sleep(200);
  }
  console.error(`Could not remove the temporary Chrome profile: ${profile} (${why})`);
}
// chrome.kill() ends the browser process only. Its helper processes (renderers, the GPU and utility processes, the crash
// handler) then live on for a long while on a busy machine, so on Windows they are ended too, picked by this run's own profile
// folder in their command line (its name has a random part). Not by walking the process tree from Chrome's PID, as taskkill /T
// does: a process keeps the PID of a parent that died long ago and PIDs are reused, so that walk can reach unrelated processes.
// The folder goes to the script through the environment, so no quoting can go wrong.
function stopChrome() {
  chrome.kill();
  if (process.platform !== 'win32') return;
  try {
    execFileSync('powershell', ['-NoProfile', '-NonInteractive', '-Command',
      `Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" | Where-Object { $_.CommandLine -and $env:HB_PROFILE -and $_.CommandLine.Contains($env:HB_PROFILE) } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`],
      { stdio: 'ignore', timeout: 20000, windowsHide: true, env: { ...process.env, HB_PROFILE: profile } });
  } catch {}
}
// Port 0: Chrome picks a free port and writes it into DevToolsActivePort in its profile folder,
// so a Chrome left over from an earlier run can never be picked up by mistake.
// No LCD text: text that gets its own layer during a transition (even one that does not move it) would
// otherwise be drawn with different antialiasing, and the stage comparisons would see a change nobody can see.
const chrome = spawn(CHROME, ['--headless=new', '--mute-audio', '--disable-gpu', '--hide-scrollbars', '--disable-lcd-text',
  '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
const chromeExited = new Promise(resolve => chrome.once('exit', resolve));
chrome.once('error', async err => {
  console.error(`Could not start Chrome at ${CHROME} (${err.message}). Set CHROME to its path.`);
  await removeProfile();
  process.exit(2);
});

async function pageSocket() {
  const portFile = join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 100; i++) {
    if (existsSync(portFile)) {
      const port = readFileSync(portFile, 'utf8').split('\n')[0].trim();
      try {
        const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
        const page = list.find(t => t.type === 'page');
        if (page) return page.webSocketDebuggerUrl;
      } catch {}
    }
    await sleep(100);
  }
  throw new Error('Chrome started but its DevTools port did not answer');
}

let ws = null;
let nextId = 0;
let aborting = false; // set by abort() below: the run stops where it is and only the cleanup goes on
const pending = new Map();
const listeners = new Set();
// The console errors and warnings of the setup being checked, and the loads that failed: each one fails the setup.
const errors = [];
// Whether a mouse event has been sent since the page was loaded. Until one has, the page has no pointer in it, and in headless Chrome
// it does not count as focused either (a focus ring a script gives an element stays hidden).
let pointerSent = false;
function send(method, params = {}) {
  if (aborting) return new Promise(() => {});
  if (method === 'Page.navigate') pointerSent = false;
  if (method === 'Input.dispatchMouseEvent') pointerSent = true;
  return new Promise((resolve, reject) => {
    if (!ws || ws.readyState !== WebSocket.OPEN) { reject(new Error(`${method}: Chrome is not connected`)); return; }
    const id = ++nextId;
    pending.set(id, msg => (msg.error ? reject(new Error(`${method}: ${msg.error.message}`)) : resolve(msg.result)));
    ws.send(JSON.stringify({ id, method, params }));
  });
}
function failPending(reason) {
  if (aborting) return;
  for (const done of pending.values()) done({ error: { message: reason } });
  pending.clear();
}
const evaluate = async expression => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.value;

// The stage's rectangle as a PNG (base64), so two moments of the demo can be compared.
async function stageShot() {
  const box = await evaluate(`(() => { const b = document.querySelector('.hb-page .stage').getBoundingClientRect();
    return { x: b.left + scrollX, y: b.top + scrollY, width: b.width, height: b.height }; })()`);
  return (await send('Page.captureScreenshot', { format: 'png', clip: { ...box, scale: 1 } })).data;
}

// Animations in the stage that never end (iterations Infinity: a blinking caret, a loader) would keep the stage from ever coming
// to rest, and two pictures of the same moment would differ by where they happen to be. While the check judges rest and takes its
// rest pictures and the mode screenshots, holdEndless() pauses each one that runs at its first frame (each call also takes any
// that started since the last), and releaseEndless() puts each back where it was and lets it run on (one the page has dropped
// meanwhile is left alone). A loop the page has paused is not touched, and waitForRun never counts such an animation as a run.
// Nothing is held under reduced motion: there every mode must be a still picture, so an endless movement that is still running
// is a stage that never comes to rest. A held CSS animation no longer follows the page's own animation-play-state (its CSS pause)
// for the rest of that page load; nothing later in the check needs it to (loopProblems runs before the modes, and each setup
// loads the page again).
const holdEndless = () => evaluate(`(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const stage = document.querySelector('.hb-page .stage'), held = window.__hbHeld || (window.__hbHeld = []);
  for (const a of document.getAnimations()) {
    const t = a.effect && a.effect.target;
    if (a.playState !== 'running' || !t || !stage.contains(t) || a.effect.getComputedTiming().iterations !== Infinity) continue;
    held.push({ a, time: a.currentTime });
    a.pause();
    a.currentTime = 0;
  }
})()`);
const releaseEndless = () => evaluate(`(() => {
  for (const { a, time } of window.__hbHeld || []) if (a.playState === 'paused') { a.currentTime = time; a.play(); }
  window.__hbHeld = [];
})()`);
// The stage as stageShot takes it, with the animations that never end held as for a rest picture, so that comparing it with
// one shows only a real change.
async function heldShot() {
  try {
    await holdEndless();
    return await stageShot();
  } finally {
    await releaseEndless();
  }
}

// The stage once it has come to rest: after waiting `wait` ms, captures 250 ms apart until the picture has stayed the same for
// 750 ms (four captures in a row), with the animations that never end held (see holdEndless), for up to 10 s. With calm (rest
// judged after a run), a capture counts towards rest only while runCalm also holds (no timer waiting, no animation running): a run
// that moves by a frame loop and then holds still on a timer, as Page Curl's turn does, looks at rest during that hold. Such a run
// is waited out for up to 30 s, as waitForRun waits. still says whether the stage came to rest; when it did not, shot is only the
// last frame of a movement that goes on and is not worth comparing with anything.
async function restShot(wait = 0, { calm = false } = {}) {
  if (wait) await sleep(wait);
  try {
    await holdEndless();
    let shot = await stageShot(), same = 0;
    for (const end = Date.now() + (calm ? 30000 : 10000); Date.now() < end;) {
      await sleep(250);
      await holdEndless();
      const next = await stageShot();
      if (next !== shot || (calm && !(await runCalm()))) { shot = next; same = 0; continue; }
      if (++same === 3) return { shot, still: true };
    }
    return { shot, still: false };
  } finally {
    await releaseEndless();
  }
}

// Plays-once pages: with Loop off and the demo settled, pressing Replay and changing a setting must each
// change what the stage shows shortly afterwards (the shared script replays 250ms after a change).
async function movementProblems() {
  const ready = await evaluate(`(() => {
    const loop = document.querySelector('[data-hb-loop]');
    if (loop && loop.checked) loop.click();
    return !!document.querySelector('.hb-page .stage') && !!document.querySelector('[data-hb-replay]');
  })()`);
  if (!ready) return ['no stage or Replay button to check'];
  const problems = [];
  const settled = (await restShot(3000)).shot;
  await evaluate(`document.querySelector('[data-hb-replay]').click()`);
  await sleep(120);
  if (await heldShot() === settled) problems.push('Replay does not visibly move the stage');
  const settledAgain = (await restShot(3000)).shot;
  const clicked = await evaluate(`(() => {
    const choice = [...document.querySelectorAll('.hb-try .seg button')]
      .find(b => b.getAttribute('aria-pressed') !== 'true' && b.getClientRects().length);
    if (choice) choice.click();
    return !!choice;
  })()`);
  if (clicked) {
    await sleep(370);
    if (await heldShot() === settledAgain) problems.push('changing a setting does not replay the stage');
  }
  return problems;
}

// True when the stage shows something different from its first capture within ms milliseconds.
async function stageChanges(ms) {
  const first = await stageShot();
  for (const end = Date.now() + ms; Date.now() < end;) {
    await sleep(200);
    if (await stageShot() !== first) return true;
  }
  return false;
}

// What a scroll page moves: its own scroller where it has one, else the stage.
const BOX = `(document.querySelector('[data-hb-scroller]') || document.querySelector('.hb-page .stage'))`;

// The Watch step (its heading, the switch, the stage, the player bar and the notes) as one PNG (base64), with where the stage sits
// in it (CSS pixels from its top left corner) and the device pixel ratio. The page is scrolled until the step shows below the
// pinned top bar, and it is taken with plain clips, as the stage's own pictures are: the window is not resized and no scroll box
// moves, so the page is not redrawn. A step taller than the window is taken in parts that never cut the stage, and the parts are
// joined. The page is scrolled back afterwards. Chrome's capture beyond the viewport is only the last resort, for a step that
// cannot be made to show: it resizes the window for a moment and sends every scroll box back to the top, and the page can
// redraw itself for that, so the stage in the picture is not always the stage that was checked.
async function watchStepShot() {
  const g = await evaluate(`(() => {
    const step = document.querySelector('.hb-watch') || document.querySelector('.hb-page .stage'), stage = document.querySelector('.hb-page .stage');
    const bar = document.querySelector('.hb-bar'), s = step.getBoundingClientRect(), t = stage.getBoundingClientRect();
    return { x: s.left + scrollX, y: s.top + scrollY, width: s.width, height: s.height, at: { x: t.left - s.left, y: t.top - s.top }, stageHeight: t.height,
      bar: bar && ['sticky', 'fixed'].includes(getComputedStyle(bar).position) ? Math.ceil(bar.getBoundingClientRect().height) : 0,
      scroll: { x: scrollX, y: scrollY }, ratio: devicePixelRatio, view: innerHeight };
  })()`);
  // A clip starts at the device pixel nearest its origin and is cut down to whole CSS pixels in size. So the step is cut from a
  // top edge on the device pixel grid, in whole CSS pixels, and the parts join with no gap and no overlap.
  const left = Math.floor(g.x * g.ratio) / g.ratio, top = Math.floor(g.y * g.ratio) / g.ratio;
  const width = Math.ceil(g.x + g.width - left), height = Math.ceil(g.y + g.height - top);
  // The parts: the step cut above and below the stage, each cut piece no taller than what shows below the bar, and neighbors
  // joined while they still fit.
  const room = g.view - g.bar - 1;
  const above = Math.max(0, Math.floor(g.y + g.at.y - top));
  const below = Math.min(height, Math.ceil(g.y + g.at.y + g.stageHeight - top));
  const cuts = [0, above, below, height], parts = [];
  for (let i = 1; i < cuts.length; i++) {
    const n = Math.ceil((cuts[i] - cuts[i - 1]) / room);
    for (let k = 0; k < n; k++) {
      const edge = j => Math.round(cuts[i - 1] + (cuts[i] - cuts[i - 1]) * j / n);
      const last = parts[parts.length - 1];
      if (last && edge(k + 1) - last[0] <= room) last[1] = edge(k + 1); else parts.push([edge(k), edge(k + 1)]);
    }
  }
  const settle = `new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))`;
  const taken = [];
  if (below - above <= room) {
    for (const [a, b] of parts) {
      const at = await evaluate(`(async () => {
        scrollTo({ top: ${Math.max(0, Math.floor(top + a - g.bar))}, behavior: 'instant' });
        await ${settle};
        return scrollY;
      })()`);
      if (top + a - at < g.bar - 0.01 || top + b - at > g.view + 0.01) { taken.length = 0; break; }
      const data = (await send('Page.captureScreenshot', { format: 'png', clip: { x: left, y: top + a, width, height: b - a, scale: 1 } })).data;
      taken.push({ data, row: Math.round(a * g.ratio) });
    }
    await evaluate(`(async () => { scrollTo({ left: ${g.scroll.x}, top: ${g.scroll.y}, behavior: 'instant' }); await ${settle}; })()`);
  }
  if (!taken.length) {
    const beyond = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true,
      clip: { x: g.x, y: g.y, width: g.width, height: g.height, scale: 1 } });
    return { png: beyond.data, stage: g.at, ratio: g.ratio };
  }
  const stage = { x: g.x + g.at.x - left, y: g.y + g.at.y - top };
  if (taken.length === 1) return { png: taken[0].data, stage, ratio: g.ratio };
  const png = await evaluate(`new Promise(done => {
    const parts = ${JSON.stringify(taken)};
    const load = src => new Promise(resolve => { const img = new Image(); img.onload = () => resolve(img); img.src = 'data:image/png;base64,' + src; });
    Promise.all(parts.map(p => load(p.data))).then(images => {
      const c = document.createElement('canvas');
      c.width = images[0].width;
      c.height = Math.max(...images.map((img, i) => parts[i].row + img.height));
      const g = c.getContext('2d');
      images.forEach((img, i) => g.drawImage(img, 0, parts[i].row));
      done(c.toDataURL('image/png').split(',')[1]);
    });
  })`);
  return { png, stage, ratio: g.ratio };
}

// Whether the page shows no run going on: no timer of the page set for 6 s or less is waiting (TIMERS counts them) and no
// animation on the stage runs (one that never ends, such as a blinking caret, does not count).
const runCalm = () => evaluate(`(() => {
  const stage = document.querySelector('.hb-page .stage');
  const busy = document.getAnimations().some(a => {
    const t = a.effect && a.effect.target;
    return a.playState === 'running' && t && stage.contains(t) && a.effect.getComputedTiming().endTime !== Infinity;
  });
  return !busy && (window.__hbWaiting ? window.__hbWaiting() : 0) === 0;
})()`);

// After a press that may start a run (Replay or Show me, pressed by the shared script after a mode press, or Reset): waits until
// runCalm holds three looks in a row 100 ms apart, for up to 30 s: a run as long as Kinetic Typography's (about 16 s, 26 s at
// Slow) is waited out, and where no run starts the wait ends at once. A run often holds still on a timer between two moves, so a
// stage that has not changed for a while is not yet a run that has ended. A move made by a frame loop or by setInterval is not
// seen here: a run that starts with one looks over until its next timer is set, so the rest judgment that follows (restShot with
// calm) also waits while a timer waits or an animation runs. Only a pause made inside a frame loop or a setInterval loop (TIMERS
// counts setTimeout timers only), with no setTimeout timer waiting, would still pass for rest. Says whether the run ended.
async function waitForRun() {
  let quiet = 0;
  for (const end = Date.now() + 30000; Date.now() < end; await sleep(100)) {
    quiet = (await runCalm()) ? quiet + 1 : 0;
    if (quiet === 3) return true;
  }
  return false;
}

// The name the page gives its picture (the stage's aria-label, else its canvas's or picture's), or null where it gives none. A
// copy hidden from screen readers or inert (Compare's) is not the picture, even where it kept the name it was copied with.
const pictureName = () => evaluate(`(() => {
  const stage = document.querySelector('.hb-page .stage');
  const named = stage.hasAttribute('aria-label') ? stage : [...stage.querySelectorAll('canvas[aria-label], [role="img"][aria-label], svg[aria-label]')]
    .find(el => !el.closest('[aria-hidden="true"], [inert]'));
  return named ? named.getAttribute('aria-label') : null;
})()`);

// The labels and half names (data-hb-caption) of the mode on show: every one that is drawn must be inside the stage, at least
// 12px as drawn (its smallest text, scaled as it is drawn) and clear of the others, and there are at most six (four on phones).
// No id may be used twice on the page (a copy that kept one), and a control in the stage that is named with aria-label must say
// its visible words (only the words it shows: see shownText). label names the mode in each problem.
async function captionProblems(label) {
  const found = await evaluate(`(() => {
    const stage = document.querySelector('.hb-page .stage'), s = stage.getBoundingClientRect(), out = [];
    const drawn = el => el.getClientRects().length > 0 &&
      el.checkVisibility({ opacityProperty: true, visibilityProperty: true, checkOpacity: true, checkVisibilityCSS: true });
    const words = el => (el.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 40);
    const size = el => {
      const texts = [el, ...el.querySelectorAll('*')].filter(n => [...n.childNodes].some(c => c.nodeType === 3 && c.textContent.trim()));
      return Math.min(...texts.map(n => {
        const r = n.getBoundingClientRect(), own = n instanceof SVGGraphicsElement ? n.getBBox().height : n.offsetHeight;
        return parseFloat(getComputedStyle(n).fontSize) * (own > 0 ? r.height / own : 1);
      }));
    };
    const caps = [...stage.querySelectorAll('[data-hb-caption]')].filter(drawn).map(el => ({ el, r: el.getBoundingClientRect() }));
    const most = innerWidth <= 600 ? 4 : 6;
    if (caps.length > most) out.push(caps.length + ' labels (at most ' + most + ' here)');
    for (const { el, r } of caps) {
      if (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 1 || r.bottom > s.bottom + 1) out.push('the label "' + words(el) + '" is not inside the stage');
      const px = size(el);
      if (px < 11.95) out.push('the label "' + words(el) + '" is drawn at ' + px.toFixed(1) + 'px (at least 12px)');
    }
    for (let i = 0; i < caps.length; i++) for (let j = i + 1; j < caps.length; j++) {
      const a = caps[i], b = caps[j];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      if (a.r.left < b.r.right - 1 && b.r.left < a.r.right - 1 && a.r.top < b.r.bottom - 1 && b.r.top < a.r.bottom - 1) out.push('the labels "' + words(a.el) + '" and "' + words(b.el) + '" overlap');
    }
    const ids = [...document.querySelectorAll('[id]')].map(e => e.id), twice = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
    if (twice.length) out.push('ids used twice: ' + twice.join(', '));
    const wordsOf = t => (t || '').toLowerCase().replace(/[^\\p{L}\\p{N}]+/gu, ' ').trim();
    // The words a control shows, parted where innerText parts them (at the edge of a block and at a line break), leaving out
    // every text that is not drawn: inside an aria-hidden="true" part, see-through (opacity 0, on it or on a part around it),
    // hidden (visibility), with no box at all (not rendered, or scaled down to nothing), clipped away, or on a face turned away.
    // Clipped away: only the part of a text inside every box around it (up to the stage) that clips what overflows it counts, on
    // the axes that box clips, and a part under 2px across is nothing, as a text kept for screen readers only is. Turned away: a
    // face with backface-visibility: hidden that the transform property, within its 3D context, turns over, as a flip card's back
    // is (clip-path and the rotate property are not worked out). So the closed cards a button holds out of sight (Dynamic Island)
    // or a second label waiting see-through (Copy to Clipboard's Copied!) are not its words.
    const shownText = c => {
      const blockOf = n => { for (let e = n.parentElement; e !== c; e = e.parentElement) if (!getComputedStyle(e).display.startsWith('inline')) return e; return c; };
      // A box clips only on an axis whose overflow is not visible (overflow-x: clip with overflow-y: visible clips sideways only).
      // Every such box around the text counts, even one that does not clip an absolutely placed part because that part's
      // containing block lies outside it (not worked out).
      const shownPart = (n, rects) => {
        let parts = rects.map(r => [r.left, r.top, r.right, r.bottom]);
        for (let e = n.parentElement; e; e = e === stage ? null : e.parentElement) {
          const st = getComputedStyle(e), cx = st.overflowX !== 'visible', cy = st.overflowY !== 'visible';
          if (!cx && !cy) continue;
          const b = e.getBoundingClientRect();
          parts = parts.map(([l, t, r, btm]) => [cx ? Math.max(l, b.left) : l, cy ? Math.max(t, b.top) : t, cx ? Math.min(r, b.right) : r, cy ? Math.min(btm, b.bottom) : btm]);
        }
        return parts.some(([l, t, r, b]) => r - l >= 2 && b - t >= 2);
      };
      const turnedAway = n => {
        for (let e = n.parentElement; e && e !== stage; e = e.parentElement) {
          if (getComputedStyle(e).backfaceVisibility !== 'hidden') continue;
          let m = new DOMMatrix();
          for (let f = e; ; f = f.parentElement) {
            const t = getComputedStyle(f).transform;
            if (t !== 'none') m = new DOMMatrix(t).multiply(m);
            if (!f.parentElement || getComputedStyle(f.parentElement).transformStyle !== 'preserve-3d') break;
          }
          if (m.m33 < 0) return true;
        }
        return false;
      };
      const walk = document.createTreeWalker(c, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      let text = '', last = null;
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (n.nodeType !== 3) { if (n.tagName === 'BR') text += ' '; continue; }
        const el = n.parentElement, range = document.createRange();
        range.selectNodeContents(n);
        const rects = [...range.getClientRects()].filter(r => r.width > 0 && r.height > 0);
        if (el.closest('[aria-hidden="true"]') || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true, checkOpacity: true, checkVisibilityCSS: true })
          || !rects.length || !shownPart(n, rects) || turnedAway(n)) continue;
        const block = blockOf(n);
        text += (last && block !== last ? ' ' : '') + n.textContent;
        last = block;
      }
      return text;
    };
    for (const c of stage.querySelectorAll('button, a[href], input, select, textarea, [role="button"], [role="link"], [role="switch"], [role="checkbox"], [role="tab"]')) {
      if (!c.getClientRects().length || c.closest('[inert], [aria-hidden="true"]')) continue;
      // a form field's value is not its label; only an input button shows its words as its value
      const shown = c.matches('input[type="button"], input[type="submit"], input[type="reset"]') ? c.value : c.matches('input, select, textarea') ? '' : shownText(c);
      const own = wordsOf(c.getAttribute('aria-label')), seen = wordsOf(shown);
      if (own && seen && !own.includes(seen)) out.push('the control "' + shown.replace(/\\s+/g, ' ').trim().slice(0, 40) + '" is named "' + c.getAttribute('aria-label') + '", which leaves out its visible words');
    }
    return out;
  })()`);
  return found.map(p => `${label}: ${p}`);
}

// Pages with the mode switch: see the header comment. name and setup name the screenshots; kind is the page kind. The page is
// left in Normal and, on a plays-once page, with Loop off; at the desktop and reduced-motion setups a loop is also left paused
// and a scroll page with Play stopped and the box at the top.
async function modeProblems(name, setup, kind) {
  if (!(await evaluate(`!!document.querySelector('[data-hb-modes]')`))) return [];
  // An earlier check may have left the pointer over the stage, and the page is scrolled to take the screenshots, which would end
  // a hover in the middle of the checks. So where one was sent, the pointer goes to the corner first, and every picture is of the
  // stage without a hover. (Where none was sent the page has no pointer in it, and sending one would also make it focused.)
  if (pointerSent) await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 0, y: 0, button: 'none' });
  // That click (demoProblems makes a real one in the middle of the stage) can also leave keyboard focus in the stage, on a field
  // whose caret blinks or a canvas that draws a focus effect, and the stage would never come to rest. So focus in the stage is let
  // go of: blurred, and moved nowhere else.
  await evaluate(`(() => { const s = document.querySelector('.hb-page .stage'), a = document.activeElement; if (s && a && s.contains(a) && a.blur) a.blur(); })()`);
  const problems = [];
  const labels = { normal: 'Normal', inside: 'See inside', compare: 'Compare' };
  const missing = new Set();
  // Presses a mode's button and says whether the page has it. A page without it gets a problem of its own, said once, in place
  // of a later check that fails for no clear reason. Just before the press it notes where the page and the box are scrolled and
  // what has keyboard focus, for look() to compare with.
  const press = async mode => {
    const found = await evaluate(`(() => {
      const b = document.querySelector('.hb-modes [data-hb-mode="${mode}"]');
      if (!b) return false;
      const box = ${BOX};
      window.__hbBefore = { button: b, focus: document.activeElement, x: scrollX, y: scrollY, top: box ? box.scrollTop : 0 };
      // Where the box is once the page has drawn the mode (its own hb:mode listener came first) and before the run the shared
      // script then starts: look(true) reads the box from here.
      document.addEventListener('hb:mode', () => { window.__hbBefore.atMode = box ? box.scrollTop : 0; }, { once: true });
      b.click();
      return true;
    })()`);
    if (!found && !missing.has(mode)) { missing.add(mode); problems.push(`no ${labels[mode]} button`); }
    return found;
  };
  // What the page shows now: the mark on the stage, the notes on show (by the mode each belongs to; a note counts only when the
  // box around the notes is rendered, taller than 1px, not clipped away), any sideways overflow, the box's height and how far
  // below its top the player bar starts (and whether the box grows with its text, hb-grow), and what the last press changed: the
  // page's scroll, the box's scroll, and keyboard focus (named when it went anywhere but to the pressed button). With run (the
  // press may have started a run: Replay or Show me, pressed by the shared script), the box is read as it was when the page had
  // drawn the mode, before that run began, since a run may scroll its box (the Scroll it do-it pages do); without a hb:mode
  // heard, it is read now.
  const look = (run = false) => evaluate(`(() => {
    const was = window.__hbBefore, a = document.activeElement, wrap = document.querySelector('.hb-mode-notes'), box = ${BOX};
    const stage = document.querySelector('.hb-page .stage'), bar = document.querySelector('.hb-player'), s = stage.getBoundingClientRect();
    const name = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.getAttribute('class') ? '.' + el.getAttribute('class').split(' ')[0] : '');
    const rendered = !!wrap && wrap.getBoundingClientRect().height > 1;
    return {
      mode: document.querySelector('.hb-page .stage').getAttribute('data-hb-mode'),
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      notes: rendered ? [...wrap.querySelectorAll('[data-hb-for]:not([hidden])')].map(n => n.getAttribute('data-hb-for')) : [],
      stageH: Math.round(s.height),
      barTop: bar ? Math.round(bar.getBoundingClientRect().top - s.top) : null,
      grow: stage.classList.contains('hb-grow'),
      page: !!was && (scrollX !== was.x || scrollY !== was.y),
      box: !!was && !!box && Math.abs((${run} && was.atMode !== undefined ? was.atMode : box.scrollTop) - was.top) >= 1,
      focus: was && a && a !== was.focus && a !== was.button ? name(a) : ''
    };
  })()`);
  // Where the box was when the stage was seen at rest (null until then, and where the box is not at rest). settleBox() puts it
  // back when something has moved it, and gives the page a moment to redraw for it.
  let restTop = null;
  const settleBox = async () => {
    if (restTop === null) return;
    const moved = await evaluate(`(() => { const b = ${BOX}; if (!b || Math.abs(b.scrollTop - ${restTop}) < 1) return false; b.scrollTo({ top: ${restTop}, behavior: 'instant' }); return true; })()`);
    if (moved) await sleep(300);
  };
  // The whole Watch step saved as the screenshot of a mode (see watchStepShot). expected is the stage's picture seen at rest in
  // this mode (none at the lighter setups, where the stage may be moving): the stage cut out of the screenshot must be that
  // picture. If it is not, the box is put back, the page given a moment, and the screenshot taken again, up to three more times;
  // a screenshot that never shows the stage as it was seen is a problem of its own. With a picture to show, animations that never
  // end are held as they were for it (see holdEndless; never under reduced motion).
  const capture = async (mode, expected) => {
    let png = '', shows = !expected;
    try {
      for (let attempt = 0; attempt === 0 || (!shows && attempt < 4); attempt++) {
        if (attempt) await sleep(300);
        await settleBox();
        if (expected) await holdEndless();
        const got = await watchStepShot();
        png = got.png;
        if (expected) shows = await stageInShot(png, expected, got.stage, got.ratio);
      }
    } finally {
      await releaseEndless();
    }
    writeFileSync(join(OUT, `${name}-${setup.name}-${mode}.png`), Buffer.from(png, 'base64'));
    if (!shows) problems.push(`the ${labels[mode]} screenshot does not show the stage as checked`);
  };
  const deep = !!(setup.moves || setup.reduce);
  // A press of See inside or Compare on a plays-once or do-it page also plays the demo once (the shared script presses Replay or
  // Show me), except under reduced motion: at every setup the check then waits for that run to end and for the stage to rest.
  const runs = (kind === 'once' || kind === 'do') && !setup.reduce;
  // The pictures are compared at the deep setups, except for a scroll page with no Back to top button: its box cannot be
  // brought to the top, so nothing is compared there (the Play check below names the missing button).
  let pictures = deep;
  if (deep) {
    if (kind === 'scroll') pictures = await evaluate(`(() => { const t = document.querySelector('[data-hb-top]'); if (t) t.click(); return !!t; })()`);
    if (kind === 'loop') await evaluate(`(() => { const p = document.querySelector('[data-hb-pause]'); if (p && p.getAttribute('data-state') !== 'paused') p.click(); })()`);
  }
  // A plays-once page is tried with Loop off at every setup, so each play ends; a do-it page from rest, with Reset where it has
  // one. Whatever still runs then (the last play, the run on arrival, a result that goes back on a timer) is waited for.
  if (kind === 'once') await evaluate(`(() => { const l = document.querySelector('[data-hb-loop]'); if (l && l.checked) l.click(); })()`);
  if (kind === 'do') await evaluate(`(() => { const r = document.querySelector('[data-hb-reset]'); if (r) r.click(); })()`);
  // On those two kinds rest is judged as after a run (restShot with calm), unless the run never ended: the page's timers never
  // stop then, and waiting on them again would only say so again.
  const settles = kind === 'once' || kind === 'do';
  let ended = true;
  if (settles && !(ended = await waitForRun())) problems.push('the demo does not come to rest before the modes are tried (a timer or an animation of the page keeps going for 30 s)');
  // A scroll page is tried with its box at the middle of its range: there a scroll-driven effect shows something, a mode change
  // that sends the box back to the top or draws for the top is seen, and Compare shows its difference in the screenshot.
  if (pictures && kind === 'scroll') await evaluate(`(() => { const b = ${BOX}; b.scrollTo({ top: (b.scrollHeight - b.clientHeight) / 2, behavior: 'instant' }); })()`);
  // A press must not scroll the page or the box, or move keyboard focus (the box is only watched where it is at rest).
  const unmoved = (label, now) => {
    if (now.page) problems.push(`${label}: the page scrolled`);
    if (pictures && now.box) problems.push(`${label}: the box scrolled`);
    if (now.focus) problems.push(`${label}: keyboard focus moved to ${now.focus}`);
  };
  // The first picture is the stage at rest. A stage that never comes to rest is said so, and then no picture is compared with it.
  let first = null;
  if (pictures) {
    const rest = await restShot(0, { calm: settles && ended });
    if (rest.still) first = rest.shot;
    else problems.push('the stage does not come to rest before the modes are tried');
    restTop = await evaluate(`(() => { const b = ${BOX}; return b ? b.scrollTop : 0; })()`);
  }
  // Normal before any press: the box's size and where the player bar starts below it. No mode may change either (ruling 4: the
  // box keeps its size and nothing under it moves); a stage that grows with its text (hb-grow) is left out.
  const normal = await look();
  const sized = (label, now) => {
    if (normal.grow) return;
    if (now.stageH !== normal.stageH) problems.push(`${label}: the box changes size (${now.stageH}px, not ${normal.stageH}px)`);
    else if (now.barTop !== normal.barTop) problems.push(`${label}: the player bar moves (${now.barTop}px below the top of the box, not ${normal.barTop}px)`);
  };
  // Whether every run so far has ended: Normal's rest is judged as after a run only then (a run that never ended keeps its timers
  // going, and Normal would only be said not to rest because of it).
  let allEnded = ended;
  const shots = {}, named = {};
  for (const mode of ['inside', 'compare']) {
    const label = labels[mode];
    await settleBox();
    if (!(await press(mode))) continue;
    await sleep(700);
    const now = await look(runs);
    if (now.mode !== mode) problems.push(`${label}: the stage is not marked data-hb-mode="${mode}"`);
    if (now.overflow) problems.push(`${label}: horizontal overflow`);
    if (!now.notes.includes(mode)) problems.push(`${label}: its note is not shown`);
    if (now.notes.some(n => n !== mode)) problems.push(`${label}: the other note is still shown`);
    unmoved(label, now);
    sized(label, now);
    let runEnded = true;
    if (runs && !(runEnded = await waitForRun())) { problems.push(`${label}: the run it started does not end within 30 s`); allEnded = false; }
    if (pictures || runs) {
      const rest = await restShot(0, { calm: settles && ended && runEnded });
      if (!rest.still) problems.push(`the stage does not come to rest in ${label}`);
      else if (pictures) {
        shots[mode] = rest.shot;
        if (first && await samePicture(rest.shot, first)) problems.push(`${label} does not change the stage`);
      }
    }
    problems.push(...await captionProblems(label));
    named[mode] = await pictureName();
    await capture(mode, shots[mode]);
  }
  if (shots.inside && shots.compare && await samePicture(shots.inside, shots.compare)) problems.push('See inside and Compare show the same picture');
  await settleBox();
  if (await press('normal')) {
    // Only the pictures need the wait; the marks, the notes and the overflow are there at once.
    if (pictures) await sleep(700);
    const now = await look();
    if (now.mode !== 'normal') problems.push('Normal: the stage is not marked data-hb-mode="normal"');
    if (now.overflow) problems.push('Normal: horizontal overflow');
    if (now.notes.length) problems.push('Normal: a note is still shown');
    unmoved('Normal', now);
    sized('Normal', now);
    if (pictures) {
      const rest = await restShot(0, { calm: settles && allEnded });
      if (!rest.still) problems.push('the stage does not come to rest in Normal');
      else if (first && !(await samePicture(rest.shot, first))) problems.push('Normal does not bring the first picture back');
    }
    problems.push(...await captionProblems('Normal'));
    named.normal = await pictureName();
  }
  // Where the page names its picture, each mode names it differently, so a screen reader hears what each one shows.
  if (typeof named.normal === 'string') {
    for (const [a, b] of [['normal', 'inside'], ['normal', 'compare'], ['inside', 'compare']]) {
      if (typeof named[a] === 'string' && named[a] === named[b]) problems.push(`the picture's name is the same in ${labels[a]} and ${labels[b]}: "${named[a]}"`);
    }
  }
  // Play keeps scrolling when the mode changes (Play still works under reduced motion, so this runs there too).
  if (deep && kind === 'scroll') {
    const have = await evaluate(`({ play: !!document.querySelector('[data-hb-autoscroll]'), top: !!document.querySelector('[data-hb-top]') })`);
    if (!have.play) problems.push('no Play button');
    if (!have.top) problems.push('no Back to top button');
    if (have.play && have.top) {
      // From the top, so that Play has its whole run ahead of it while the mode changes.
      await evaluate(`document.querySelector('[data-hb-top]').click()`);
      await evaluate(`document.querySelector('[data-hb-autoscroll]').click()`);
      await sleep(400);
      if (await press('inside')) {
        const before = await evaluate(`${BOX}.scrollTop`);
        await sleep(500);
        if (await evaluate(`${BOX}.scrollTop`) <= before) problems.push('changing the mode stops Play');
      }
      await evaluate(`document.querySelector('[data-hb-top]').click()`);
      await press('normal');
    }
  }
  return problems;
}

// Loop pages: the stage keeps changing, holds still at once after Pause and moves again after Play. Under reduced
// motion the loop starts paused and Play still starts it. With data-hb-slowmo="css", Slow motion must slow every
// animation on the stage and turning it off must restore the speed.
async function loopProblems(reduced) {
  if (!(await evaluate(`!!document.querySelector('[data-hb-pause]')`))) return ['no Pause button to check'];
  const state = () => evaluate(`document.querySelector('[data-hb-pause]').getAttribute('data-state')`);
  const press = () => evaluate(`document.querySelector('[data-hb-pause]').click()`);
  const problems = [];
  if (reduced) {
    if (await state() !== 'paused') problems.push('the loop does not start paused under reduced motion');
    else if (await stageChanges(4000)) problems.push('the stage moves while paused under reduced motion');
    await press();
    if (!(await stageChanges(4000))) problems.push('Play does not start the loop under reduced motion');
    return problems;
  }
  if (!(await stageChanges(4000))) return ['the loop is not moving'];
  await press();
  await sleep(300);
  if (await stageChanges(4000)) problems.push('Pause does not stop the stage');
  await press();
  if (!(await stageChanges(4000))) problems.push('Play does not start the stage again');
  await press();
  await sleep(300);
  if (await stageChanges(4000)) problems.push('a second Pause does not stop the stage');
  await press();
  if (!(await stageChanges(4000))) problems.push('a second Play does not start the stage again');
  if (await evaluate(`!!document.querySelector('[data-hb-slowmo="css"]')`)) {
    const rates = () => evaluate(`new Promise(done => requestAnimationFrame(() => done(document.querySelector('.hb-page .stage').getAnimations({ subtree: true }).map(a => a.playbackRate))))`);
    const toggle = () => evaluate(`document.querySelector('[data-hb-slowmo]').click()`);
    await toggle();
    await sleep(200);
    const slow = await rates();
    if (!slow.length || slow.some(r => r >= 1)) problems.push('Slow motion does not slow the stage');
    await toggle();
    await sleep(200);
    if ((await rates()).some(r => r !== 1)) problems.push('turning Slow motion off does not restore the speed');
  }
  return problems;
}

// True when two stage captures (base64 PNG) show the same picture. After a full-page capture, headless Chrome can leave
// a couple of faint stale pixels at the edge of something that scaled up and came back (two pixels, 26 of 765 apart, were
// seen); a real leftover differs in far more pixels and far more strongly. So pixels that differ by 64 or less (summed
// over red, green and blue) do not count, and neither do the first few that differ more.
async function samePicture(a, b) {
  if (a === b) return true;
  return evaluate(`new Promise(done => {
    const load = src => new Promise(resolve => { const img = new Image(); img.onload = () => resolve(img); img.src = 'data:image/png;base64,' + src; });
    Promise.all([load(${JSON.stringify(a)}), load(${JSON.stringify(b)})]).then(([x, y]) => {
      if (x.width !== y.width || x.height !== y.height) { done(false); return; }
      const read = img => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; };
      const p = read(x), q = read(y);
      let visible = 0;
      for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 64) visible++;
      done(visible <= Math.max(8, Math.round(x.width * x.height / 10000)));
    });
  })`);
}

// True when the stage, as it shows inside a capture of a bigger area, is the picture of the stage seen on its own. shot is the
// capture (base64 PNG), stage the picture of the stage alone, at where the stage sits in the capture (CSS pixels from its top
// left corner) and ratio the device pixel ratio. The picture is looked for there and a pixel off in each direction (the two
// captures can round the stage's edges differently), and counts as found when no more pixels differ than samePicture allows.
async function stageInShot(shot, stage, at, ratio) {
  return evaluate(`new Promise(done => {
    const load = src => new Promise(resolve => { const img = new Image(); img.onload = () => resolve(img); img.src = 'data:image/png;base64,' + src; });
    Promise.all([load(${JSON.stringify(stage)}), load(${JSON.stringify(shot)})]).then(([a, b]) => {
      const w = a.width, h = a.height, limit = Math.max(8, Math.round(w * h / 10000));
      const read = (img, x, y) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(img, x, y, w, h, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
      const p = read(a, 0, 0), ox = Math.round(${at.x} * ${ratio}), oy = Math.round(${at.y} * ${ratio});
      for (const [dx, dy] of [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const q = read(b, ox + dx, oy + dy);
        let visible = 0;
        for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 64) visible++;
        if (visible <= limit) { done(true); return; }
      }
      done(false);
    });
  })`);
}

// Do-it pages: the page presses Show me once by itself on arrival and not at all under reduced motion (the presses are
// recorded from the start of the document, so this holds for a run of any length). Show me runs on arrival, so the
// desktop check first waits for that run to end. The stage must then be at rest, Show me must visibly move it, and the run
// must bring it back to rest. The first capture after the press comes straight after it (under reduced motion the stage
// changes at once and goes back after a hold of about 1.2 s, which a busy machine can let pass before a capture that
// waited first); more follow every 200 ms for 1.6 s.
async function demoProblems(reduced) {
  if (!(await evaluate(`!!document.querySelector('[data-hb-demo]')`))) return ['no Show me button to check'];
  const problems = [];
  const presses = await evaluate(`(window.__hbShowMe || []).length`);
  if (reduced && presses) problems.push('Show me is pressed on arrival under reduced motion');
  if (!reduced && presses !== 1) problems.push(presses ? `Show me is pressed ${presses} times on arrival, not once` : 'Show me is not pressed on arrival');
  if (!reduced) await sleep(5000);
  if (await stageChanges(reduced ? 1500 : 800)) {
    problems.push(reduced ? 'the stage moves by itself under reduced motion' : 'the stage is not at rest after the run on arrival (it keeps moving by itself)');
    return problems;
  }
  const rest = await stageShot();
  await evaluate(`document.querySelector('[data-hb-demo]').click()`);
  let moved = false;
  for (let i = 0; i < 9 && !moved; i++) { if (i) await sleep(200); moved = (await stageShot()) !== rest; }
  if (!moved) { problems.push('Show me does not visibly move the stage'); return problems; }
  let back = false;
  for (let i = 0; i < 32 && !back; i++) { await sleep(250); back = await samePicture(await stageShot(), rest); }
  if (!back) problems.push('the run does not bring the stage back to rest');
  // A real click inside the stage reaches the page as hb:input. A press sends one for the press first; an activation that
  // comes with no pointer or key event (assistive technology) sends only the one for the click.
  const spot = await evaluate(`(() => { const r = document.querySelector('.hb-page .stage').getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + Math.min(r.height, innerHeight - r.top) / 2 }; })()`);
  const heardBefore = await evaluate(`window.__hbInput.length`);
  for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: spot.x, y: spot.y, button: 'left', clickCount: 1 });
  await sleep(100);
  const heard = await evaluate(`window.__hbInput.slice(${heardBefore})`);
  if (!heard.includes('click')) problems.push(`a click inside the stage does not reach the page as hb:input (heard: ${heard.join(', ') || 'nothing'})`);
  return problems;
}

// Scroll pages: the box scrolls by itself on arrival (not under reduced motion); Play scrolls it; Back to top, pressed
// while Play runs, returns it to the top and stops it (at 0 half a second later and still at 0 a little over a second
// later, so both the jump and the stop are seen whatever the arrival did); on a scroller with CSS scroll snapping the
// snapping is off 300 ms into Play and back once the run has been stopped; a real wheel turn stops Play. The wheel goes
// to the stage beside an inner scroller where there is room there (the stage-wide stop), else to the box, and the box is
// read once it has settled: a snapping box glides to its snap point after the turn.
async function scrollProblems(reduced) {
  const box = `(document.querySelector('[data-hb-scroller]') || document.querySelector('.hb-page .stage'))`;
  const pos = () => evaluate(`${box}.scrollTop`);
  const snap = () => evaluate(`getComputedStyle(${box}).scrollSnapType`);
  const press = selector => evaluate(`document.querySelector('${selector}').click()`);
  const problems = [];
  // The visitor must be able to scroll the box. The shared default is overflow:hidden, which the script can still scroll, so
  // every check below would pass on a box nobody can scroll by hand.
  const overflow = await evaluate(`getComputedStyle(${box}).overflowY`);
  if (overflow !== 'auto' && overflow !== 'scroll') problems.push(`the box cannot be scrolled by the visitor (overflow-y is ${overflow}, not auto or scroll)`);
  const startSnap = await snap(); // under reduced motion nothing has run yet: this is the page's own snap type
  const arrived = await pos();
  if (reduced && arrived > 0) problems.push('the box scrolls by itself under reduced motion');
  if (!reduced && arrived <= 0) problems.push('the box does not scroll by itself on arrival');
  await press('[data-hb-autoscroll]');
  await sleep(800);
  if (await pos() <= 0) problems.push('Play does not scroll the box');
  await press('[data-hb-top]');
  await sleep(500);
  const atTop = await pos() === 0;
  await sleep(600);
  if (!atTop || await pos() !== 0) problems.push('Back to top does not return the box to the top and stop it');
  // The page's own snap type: read before anything ran (reduced motion), else with the run stopped (a mark left behind
  // would show as "none" here, but the reduced-motion run sees it)
  const snaps = reduced ? startSnap : await snap();
  await press('[data-hb-autoscroll]');
  await sleep(300);
  if (snaps !== 'none' && await snap() !== 'none') problems.push('scroll snapping is not turned off while Play runs');
  await sleep(500);
  const spot = await evaluate(`(() => {
    const b = ${box}, s = document.querySelector('.hb-page .stage');
    if (b !== s) {
      const r = s.getBoundingClientRect(), x = r.left + 3, y = r.top + 3, hit = document.elementFromPoint(x, y);
      if (hit && s.contains(hit) && !b.contains(hit)) return { x, y };
    }
    const r = b.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + Math.min(r.height, innerHeight - r.top) / 2 };
  })()`);
  await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: spot.x, y: spot.y, deltaX: 0, deltaY: 40 });
  let held = await pos();
  for (let i = 0; i < 15; i++) { await sleep(100); const next = await pos(); if (next === held) break; held = next; }
  await sleep(600);
  if (await pos() !== held) problems.push('turning the wheel does not stop Play');
  else if (snaps !== 'none' && await snap() !== snaps) problems.push('scroll snapping does not come back when the wheel stops Play');
  return problems;
}

// Presses the Copy prompt button of the card at index the way a visitor does: scrolled into view, the pointer moved onto it with
// no button held, then a real mouse press and release at its center (btn.click() would pass even with the card's stretched link
// laid over the button). Returns what covers the button at its center, if anything, and then presses nothing (a press on the
// link would leave the page).
async function pressCopyButton(index) {
  const spot = await evaluate(`(() => {
    const btn = document.querySelectorAll('#cards .card .copy')[${index}];
    btn.scrollIntoView({ block: 'center' });
    const b = btn.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, hit = document.elementFromPoint(x, y);
    const covered = btn.contains(hit) ? '' : hit ? hit.tagName.toLowerCase() + (hit.getAttribute('class') ? '.' + hit.getAttribute('class').split(' ')[0] : '') : 'nothing';
    return { x, y, covered };
  })()`);
  if (spot.covered) return spot.covered;
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: spot.x, y: spot.y, button: 'none' });
  for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: spot.x, y: spot.y, button: 'left', clickCount: 1 });
  return '';
}

// Home page, desktop run: the Copy prompt button, pressed for real, puts a page's text on the clipboard and says so (the
// clipboard is stubbed: a headless run cannot grant it); when the clipboard refuses, it says "Open to copy" and its name says
// which animation; then, for every page, the home page's text equals what the page's own Copy prompt gives before any change.
// Leaves the home page.
async function homeCopyProblems() {
  const problems = [];
  await evaluate(`(() => {
    window.__clipboardGot = null;
    navigator.clipboard.write = async items => { window.__clipboardGot = await (await items[0].getType('text/plain')).text(); };
    navigator.clipboard.writeText = async text => { window.__clipboardGot = text; };
  })()`);
  const covered = await pressCopyButton(0);
  if (covered) problems.push(`Copy prompt button is covered by ${covered} at its center`);
  else {
    const wiring = await evaluate(`(async () => {
      for (let i = 0; i < 60 && window.__clipboardGot === null; i++) await new Promise(r => setTimeout(r, 50));
      await new Promise(r => setTimeout(r, 50));
      const btn = document.querySelector('#cards .card .copy'), url = btn.closest('.card').querySelector('.title a').getAttribute('href');
      return { same: window.__clipboardGot === await promptFor(url), label: btn.textContent.trim(), toast: document.getElementById('toast').classList.contains('show') };
    })()`);
    if (!wiring.same || wiring.label !== 'Copied' || !wiring.toast) problems.push(`Copy prompt button: ${JSON.stringify(wiring)}`);
  }
  // Second pass, on the second card: the browser refuses the clipboard. The button offers to open the page, and its name starts
  // with what it shows and says which animation it belongs to.
  await evaluate(`(() => {
    const refuse = async () => { throw new DOMException('denied', 'NotAllowedError'); };
    navigator.clipboard.write = refuse;
    navigator.clipboard.writeText = refuse;
  })()`);
  const coveredAgain = await pressCopyButton(1);
  if (coveredAgain) problems.push(`Copy prompt button of the second card is covered by ${coveredAgain} at its center`);
  else {
    const refused = await evaluate(`(async () => {
      const btn = document.querySelectorAll('#cards .card .copy')[1];
      for (let i = 0; i < 60 && btn.textContent.trim() === 'Copy prompt'; i++) await new Promise(r => setTimeout(r, 50));
      return { label: btn.textContent.trim(), name: btn.getAttribute('aria-label') || '', animation: btn.closest('.card').querySelector('.title a').textContent.trim() };
    })()`);
    if (refused.label !== 'Open to copy' || !refused.name.startsWith(refused.label) || !refused.name.includes(refused.animation)) {
      problems.push(`Copy prompt with the clipboard refused: ${JSON.stringify(refused)} (expected "Open to copy" and a name that starts with it and names the animation)`);
    }
  }
  // Every page's text as the home page gives it, read six at a time: Python's stock server refuses connections when many
  // arrive together. A read that fails with a network error (fetch rejects with a TypeError when no answer comes back) is
  // tried once more, a moment later; an HTTP error is not. When that second try works, the failed load Chrome logged for the
  // first one is taken out of the console errors.
  const items = await evaluate(`(async () => {
    const items = [];
    let next = 0;
    const read = async url => {
      try { return { url, text: await promptFor(url) }; }
      catch (err) {
        if (!(err instanceof TypeError)) return { url, text: 'ERROR ' + err.message };
        await new Promise(r => setTimeout(r, 300));
        const again = await promptFor(url).then(text => ({ text }), e => ({ text: 'ERROR ' + e.message }));
        return { url, ...again, retried: new URL(url, location.href).href };
      }
    };
    const reader = async () => { while (next < ALL.length) { const i = next++; items[i] = await read(ALL[i].url); } };
    await Promise.all(Array.from({ length: 6 }, reader));
    return items;
  })()`);
  for (const { text, retried } of items) {
    if (!retried || text.startsWith('ERROR ')) continue;
    const logged = errors.findIndex(e => e.startsWith('Failed to load resource: net::') && e.endsWith(' ' + retried));
    if (logged >= 0) errors.splice(logged, 1);
  }
  for (const { url, text } of items) {
    let onLoad;
    const loaded = new Promise(resolve => { onLoad = msg => { if (msg.method === 'Page.loadEventFired') resolve(); }; listeners.add(onLoad); });
    await send('Page.navigate', { url: `${BASE}/${url}` });
    try { await withTimeout(loaded, LOAD_TIMEOUT); } catch { problems.push(`${url} did not load`); }
    listeners.delete(onLoad);
    const own = await evaluate(`DemoPage.pageCopyText(document, window)`);
    if (own !== text) problems.push(`Copy prompt text differs for ${url}${text.startsWith('ERROR ') ? ` (${text})` : ''}`);
  }
  return problems;
}

// What Filter shows: the button, the panel it opens with its place beside the cards, and of every group in it the name, the number, whether
// its picture is there and moves, and whether something covers it or it is smaller than a finger. want: the names and numbers from the page's data.
const GROUPS = `(() => {
  const r = el => el.getBoundingClientRect(), b = document.getElementById('filter'), panel = document.getElementById('spots'), all = [...panel.querySelectorAll('.spot')], cards = [...document.querySelectorAll('#cards .card')].slice(0, 4), grid = r(document.querySelector('#cards .grid'));
  const open = panel.getClientRects().length > 0, shown = el => el && el.getClientRects().length > 0, text = (t, part) => (t.querySelector(part) || { textContent: '' }).textContent;
  const seen = el => { const t = r(el), x = t.left + t.width / 2, y = t.top + t.height / 2; return y < 0 || y > innerHeight || el.contains(document.elementFromPoint(x, y)); };
  return { shown: b.getClientRects().length > 0, open, said: b.getAttribute('aria-expanded'), pressed: all.filter(t => t.getAttribute('aria-pressed') === 'true').map(t => t.dataset.cat || 'All').join(), focus: document.activeElement.id || document.activeElement.dataset.cat || document.activeElement.tagName.toLowerCase(),
    ...(!open ? {} : { names: all.map(t => text(t, '.spot-n') + ' ' + text(t, '.spot-c')).join(), want: [['All', ALL.length], ...CATS.map(c => [c.name, c.entries.length])].map(([name, n]) => name + ' ' + n + ' animations').join(),
      row: all.filter(t => r(t).top === r(all[0]).top).length, numbers: all.filter(t => shown(t.querySelector('.spot-c'))).length, pictures: all.filter(t => shown(t.querySelector('.stage')) && t.querySelector('.pv').childElementCount).length,
      moving: all.filter(t => t.querySelector('.pv').getAnimations({ subtree: true }).some(a => a.playState === 'running')).length, broken: all.filter(t => { const n = t.querySelector('.spot-n'); return n.offsetHeight > parseFloat(getComputedStyle(n).lineHeight) * 1.5; }).map(t => text(t, '.spot-n')),
      covered: all.filter(t => !seen(t)).map(t => text(t, '.spot-n')), small: all.filter(t => r(t).width < 44 || r(t).height < 44).length, under: Math.round(r(panel).top - r(b).bottom), bottom: Math.round(innerHeight - r(panel).bottom),
      left: Math.round(r(panel).left), right: Math.round(innerWidth - r(panel).right), second: cards[1] ? Math.round(r(cards[1]).left - r(panel).left) : 0, start: Math.round(grid.left - r(panel).left), edge: Math.round(grid.right - r(panel).right),
      wide: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 }) };
})()`;

// At every setup: Filter, pressed, opens All and the seven groups whole: each with its picture, its name and its number, four in a row (two on
// phones), as wide as three cards (as the page, up to 1100px), with nothing over them, each big enough for a finger, every name on one line (320px
// has room for two). The pictures move; under reduced motion nothing does, the opening included, so what runs is read in the moment of the press.
// Pressed again it closes. On phones the heading of a group shares its row with two buttons: it may break between its words, never inside one.
async function filterProblems(setup) {
  const problems = [], phone = setup.width <= 600, whole = setup.width <= 1100;
  const runs = await evaluate(`(() => { document.getElementById('filter').click(); return document.getAnimations().filter(a => a.playState === 'running' && a.effect.target.closest('.rhead')).length; })()`);
  await sleep(500);
  const g = await evaluate(GROUPS), all = await evaluate(`CATS.length + 1`);
  if (!g.shown || !g.open || g.said !== 'true' || g.pressed || g.names !== g.want || g.row !== (phone ? 2 : 4) || g.pictures !== all || (!whole && g.numbers !== all) || g.small || g.covered.length || g.wide || g.left < 0 || g.right < 0 || g.edge || (whole ? g.start : g.second) ||
    (g.broken.length && setup.width > 340) || (setup.reduce ? runs || g.moving : !runs || g.moving !== all)) {
    problems.push(`Filter opened${setup.reduce ? ' under reduced motion' : ''}: ${runs} animations at the press, ${JSON.stringify(g)}`);
  }
  await evaluate(`document.getElementById('filter').click()`);
  if ((await evaluate(GROUPS)).open) problems.push('Filter pressed again leaves the groups open');
  if (phone) {
    const cut = await evaluate(`(() => { const title = document.getElementById('results-title'), found = [];
      for (const cat of CATS) { go({ cat: slugify(cat.name) });
        const text = title.firstChild, lines = []; let top = null;
        for (let i = 0; i < text.data.length; i++) { const range = document.createRange(); range.setStart(text, i); range.setEnd(text, i + 1); const box = range.getClientRects()[0]; if (!box) continue;
          if (top === null || Math.abs(box.top - top) > 4) { lines.push(''); top = box.top; } lines[lines.length - 1] += text.data[i]; }
        if (lines.slice(0, -1).some(line => !/[ -]$/.test(line)) || title.scrollWidth > title.clientWidth + 1) found.push(lines.join(' / ')); }
      go({}); scrollTo(0, 0); return found; })()`);
    if (cut.length) problems.push(`phone, headings cut inside a word: ${cut.join(', ')}`);
  }
  return problems;
}

// Home page, desktop run: a tile press shows that place, presses that tile (and no other) and changes the address, Show
// all shows the rest, Back returns to the start, a plain sentence finds the right animations, a typed word finds the other
// forms of its word and one letter already finds cards (but not every card: "best" and "for" are no card's words, and a
// typed "best" is left out), typing only replaces the address (spaces as %20), a word with no match says so, All
// animations lists every card under its group headings with the card titles a level below them, Browse all pressed there
// adds no history step, an address opened directly shows its view, "/" puts keyboard focus in the search box and Escape on
// the empty box keeps the picked place, a tile press brings the results heading into view with
// keyboard focus (the picked tile pressed again does not scroll), and the old ?q= and ?cat= links still work. Filter, beside the
// heading, opens All and the seven groups, each with its moving picture, its name and its number, as wide as three cards; a press on
// it, Escape and a press beside the panel close it. A group picked there shows its first eight cards, Show all and its own address
// (?cat=), and the panel closes; the picked group again goes back to Start, All opens All animations; a place hides Filter and Clear
// brings it back. Each item of the top bar opens its page at the top, marked, without the hero. Keyboard
// focus is not dropped or left behind when a pressed button hides or the page scrolls away: Show all puts it on the first
// new card; Clear, a suggestion in the Nothing-found panel, Browse all (the button and the link) and Back after Show all
// put it on the results heading. A tile pressed while a search box keeps focus (a tap on iOS leaves it there) empties both
// boxes. Leaves the home page in All animations (?cat=nothing).
async function homeViewProblems() {
  const problems = [];
  const view = () => evaluate(`({ title: document.getElementById('results-title').textContent, cards: document.querySelectorAll('#cards .card').length,
    groups: document.querySelectorAll('#cards .group').length, more: document.getElementById('more').hidden ? '' : document.getElementById('more-label').textContent,
    search: location.search, pressed: [...document.querySelectorAll('#places .place[aria-pressed="true"]')].map(b => b.dataset.place).join() })`);
  const type = text => evaluate(`(() => { const q = document.getElementById('q'); q.value = ${JSON.stringify(text)}; q.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  // The cards a search shows, its results line, and whether it says that nothing matches.
  const results = () => evaluate(`({ names: [...document.querySelectorAll('#cards .card .title a')].map(a => a.textContent),
    sub: document.getElementById('results-sub').textContent, none: !document.getElementById('empty').hidden })`);
  // Where keyboard focus is: an id, "card link N" for a card's title link, or the tag name.
  const focused = () => evaluate(`(() => { const a = document.activeElement, links = [...document.querySelectorAll('#cards .card .title a')];
    return a.id || (links.includes(a) ? 'card link ' + (links.indexOf(a) + 1) : a.tagName.toLowerCase()); })()`);
  // A press as the keyboard makes it: the control has focus, then it is activated.
  const press = selector => evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); el.focus(); el.click(); })()`);
  // A real key press, which goes to whatever has keyboard focus.
  const key = async (name, code, keyCode, text) => {
    await send('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', key: name, code, text, windowsVirtualKeyCode: keyCode });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code, windowsVirtualKeyCode: keyCode });
  };
  // Opens an address as a new visit would.
  const load = async query => {
    let onLoad;
    const loaded = new Promise(resolve => { onLoad = msg => { if (msg.method === 'Page.loadEventFired') resolve(); }; listeners.add(onLoad); });
    await send('Page.navigate', { url: `${BASE}/${query}` });
    try { await withTimeout(loaded, LOAD_TIMEOUT); } catch { problems.push(`${query} did not load`); }
    listeners.delete(onLoad);
    await sleep(300);
  };
  // The totals come from the page's data (every entry in CATS, its groups, the cards PLACES puts in Buttons), not from the list
  // the page builds from it (ALL), so a card lost on the way shows up as a missing card below. Adding an animation needs no
  // edit here; the tests compare the counts written in the page with the same data.
  const total = await evaluate(`({ cards: CATS.reduce((n, c) => n + c.entries.length, 0), groups: CATS.length, buttons: Object.values(PLACES).filter(p => p.includes('btn')).length })`);
  if (!total.cards || !total.groups || total.buttons <= 8) problems.push(`the page's own data: ${JSON.stringify(total)} (the Buttons steps below need more than one page of Buttons cards)`);
  await evaluate(`document.querySelector('.place[data-place="btn"]').click()`);
  await sleep(300);
  let v = await view();
  if (v.title !== 'Buttons' || v.cards !== 8 || v.more !== `Show all ${total.buttons}` || v.search !== '?place=buttons' || v.pressed !== 'btn') problems.push(`Buttons tile: ${JSON.stringify(v)}`);
  await press('#more-btn');
  await sleep(300);
  v = await view();
  if (v.cards !== total.buttons || v.more !== '' || v.search !== '?place=buttons&all=1') problems.push(`Show all: ${JSON.stringify(v)}`);
  let on = await focused();
  if (on !== 'card link 9') problems.push(`Show all: keyboard focus is on ${on}, not on the ninth card's link`);
  await evaluate(`history.back()`);
  await sleep(500);
  v = await view();
  if (v.title !== 'Good places to start' || v.cards !== 8 || v.search !== '' || v.pressed !== '') problems.push(`Back: ${JSON.stringify(v)}`);
  on = await focused();
  if (on !== 'results-title') problems.push(`Back after Show all: keyboard focus is on ${on}, not on the results heading`);
  await evaluate(`document.querySelector('.place[data-place="text"]').click()`);
  await sleep(300);
  await press('#clear-view');
  await sleep(300);
  v = await view();
  on = await focused();
  if (v.title !== 'Good places to start' || v.cards !== 8 || on !== 'results-title') problems.push(`Clear: ${JSON.stringify(v)}, keyboard focus is on ${on}`);
  // Filter and the groups it opens. The group picked is the biggest one (more than a page of cards, for Show all); the
  // other is the first group that is not it. Both come from the page's data, as the totals do. A pick is made as the keyboard makes
  // it: Filter opens the groups, the group is pressed.
  const groups = () => evaluate(GROUPS);
  const pick = async key => { await press('#filter'); await sleep(200); await press(`.spot[data-cat="${key}"]`); await sleep(300); };
  const [group, other] = await evaluate(`(() => { const big = CATS.reduce((a, b) => b.entries.length > a.entries.length ? b : a), next = CATS.find(c => c !== big);
    return [big, next].map(c => ({ key: slugify(c.name), name: c.name, cards: c.entries.length })); })()`);
  if (group.cards <= 8) problems.push(`the page's own data: the biggest group has ${group.cards} cards (the group steps need more than one page of cards)`);
  let c = await groups();
  if (!c.shown || c.open || c.said !== 'false' || c.pressed) problems.push(`Filter at Start: ${JSON.stringify(c)}`);
  // Opened with a real click: All and every group with its picture, name and number, from the second card's edge to the last one's, all in view.
  const clicked = await clickAt('#filter');
  await sleep(500);
  c = await groups();
  if (clicked.covered || !c.open || c.said !== 'true' || c.pressed || c.names !== c.want || c.row !== 4 || [c.numbers, c.pictures, c.moving].some(n => n !== total.groups + 1) || c.broken.length || c.covered.length || c.wide || c.bottom < 0 || c.under !== 10 || c.second || c.edge) {
    problems.push(`Filter opened: ${clicked.covered ? `covered by ${clicked.covered}, ` : ''}${JSON.stringify(c)}`);
  }
  await key('Escape', 'Escape', 27);
  await sleep(200);
  c = await groups();
  if (c.open || c.said !== 'false' || c.focus !== 'filter') problems.push(`Escape with the groups open: ${JSON.stringify(c)}`);
  await clickAt('#filter');
  await sleep(300);
  await clickAt('#results-sub'); // it takes no keyboard focus, so only the press itself can close them
  await sleep(200);
  c = await groups();
  if (c.open || c.said !== 'false') problems.push(`a press beside the open groups: ${JSON.stringify(c)}`);
  // A card is one big link. A press on one beside the open groups only closes them, and the second press of a double click on a group, which
  // lands on a card, does nothing: both leave the visitor on this page.
  await clickAt('#filter');
  await sleep(300);
  await clickAt('#cards .card .title a');
  await sleep(700);
  let stayed = await evaluate(`({ at: location.pathname, open: !!document.getElementById('spots') && !document.getElementById('spots').hidden, home: !!document.getElementById('filter') })`);
  if (!stayed.home || stayed.open) { problems.push(`a press on a card beside the open groups: ${JSON.stringify(stayed)}`); await load(''); }
  await clickAt('#filter');
  await sleep(300);
  const twice = await evaluate(`(() => { const b = document.querySelector('.spot[data-cat="${group.key}"]').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; })()`);
  for (const clickCount of [1, 2]) for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, ...twice, button: 'left', clickCount });
  await sleep(900);
  stayed = await evaluate(`({ at: location.pathname, home: !!document.getElementById('filter'), title: (document.getElementById('results-title') || {}).textContent })`);
  if (!stayed.home || stayed.title !== group.name) problems.push(`a double click on ${group.name}: ${JSON.stringify(stayed)}`);
  await load('');
  // With the arrow keys from Filter into the groups, to the second row and back up to the button.
  await evaluate(`document.getElementById('filter').focus()`);
  const walk = [];
  for (const [name, code] of [['ArrowDown', 40], ['ArrowRight', 39], ['ArrowDown', 40], ['ArrowUp', 38], ['ArrowUp', 38]]) { await key(name, name, code); await sleep(80); walk.push((await groups()).focus); }
  const firstRow = await evaluate(`[...document.querySelectorAll('.spot')].map(b => b.dataset.cat || b.tagName.toLowerCase())`);
  if (walk.join() !== [firstRow[0], firstRow[1], firstRow[5], firstRow[1], 'filter'].join()) problems.push(`the arrow keys in the groups: ${walk.join(', ')}`);
  await press('#filter'); // closed again
  await pick(group.key);
  v = await view(); c = await groups(); on = await focused();
  if (v.title !== group.name || v.cards !== 8 || v.more !== `Show all ${group.cards}` || v.search !== `?cat=${group.key}` || v.pressed || !c.shown || c.open || c.pressed !== group.key || on !== 'filter') {
    problems.push(`${group.name} picked: ${JSON.stringify(v)}, groups ${JSON.stringify(c)}, keyboard focus is on ${on}`);
  }
  const groupCards = await evaluate(`({ here: [...document.querySelectorAll('#cards .card')].map(card => card.dataset.slug).join(), want: CAT[${JSON.stringify(group.key)}].entries.slice(0, 8).map(e => e[0]).join(),
    tags: [...document.querySelectorAll('#cards .card .tag')].filter(t => t.getClientRects().length).length })`);
  if (groupCards.here !== groupCards.want || groupCards.tags !== 8) problems.push(`${group.name} picked: the cards are ${groupCards.here}, not ${groupCards.want}; ${groupCards.tags} of 8 place labels show`);
  await press('#more-btn');
  await sleep(300);
  v = await view(); on = await focused();
  if (v.cards !== group.cards || v.more !== '' || v.search !== `?cat=${group.key}&all=1` || on !== 'card link 9') problems.push(`${group.name} picked, Show all: ${JSON.stringify(v)}, keyboard focus is on ${on}`);
  await pick(group.key);
  v = await view(); c = await groups();
  if (v.title !== 'Good places to start' || v.cards !== 8 || v.search !== '' || c.pressed) problems.push(`the picked group picked again: ${JSON.stringify(v)}, groups ${JSON.stringify(c)}`);
  await pick(other.key);
  v = await view(); c = await groups();
  if (v.title !== other.name || v.search !== `?cat=${other.key}` || c.pressed !== other.key) problems.push(`${other.name} picked: ${JSON.stringify(v)}, groups ${JSON.stringify(c)}`);
  // All opens All animations, as the item of the top bar does; Back returns to the group.
  await pick('');
  await sleep(900);
  v = await view(); c = await groups();
  if (v.title !== 'All animations' || v.groups !== total.groups || v.cards !== total.cards || v.search !== '?view=all' || c.pressed !== 'All' || !c.shown || c.open) problems.push(`All picked: ${JSON.stringify(v)}, groups ${JSON.stringify(c)}`);
  await evaluate(`history.back()`);
  await sleep(500);
  v = await view(); c = await groups();
  if (v.title !== other.name || c.pressed !== other.key) problems.push(`Back from All to ${other.name}: ${JSON.stringify(v)}, groups ${JSON.stringify(c)}`);
  await pick(group.key);
  await evaluate(`document.querySelector('.place[data-place="btn"]').click()`);
  await sleep(300);
  v = await view(); c = await groups();
  if (v.title !== 'Buttons' || v.pressed !== 'btn' || c.shown || c.open || c.pressed) problems.push(`a place picked on a group: ${JSON.stringify(v)}, groups ${JSON.stringify(c)} (a place has no Filter)`);
  await press('#clear-view');
  await sleep(300);
  v = await view(); c = await groups();
  if (v.title !== 'Good places to start' || !c.shown || c.pressed) problems.push(`Clear after a place: ${JSON.stringify(v)}, groups ${JSON.stringify(c)}`);
  await evaluate(`document.getElementById('q').focus()`);
  await type('fade');
  await sleep(300);
  await evaluate(`document.querySelector('.place[data-place="text"]').click()`);
  await sleep(300);
  v = await view();
  const boxes = await evaluate(`[document.getElementById('q').value, document.getElementById('q2').value]`);
  if (v.title !== 'Text' || v.pressed !== 'text' || boxes.join('') !== '') problems.push(`Text tile pressed while the search box has focus: ${JSON.stringify(v)}, the boxes hold ${JSON.stringify(boxes)}`);
  await type('a button that bounces when clicked');
  await sleep(300);
  // Button Press Scale comes first: a card with "button" in its name that springs back as you press it; Bounce In, the one name with
  // "bounce", must be on the first page of results (shown before Show all), not at a set place.
  const found = await evaluate(`[...document.querySelectorAll('#cards .card .title a')].map(a => a.textContent)`);
  if (found[0] !== 'Button Press Scale' || !found.includes('Bounce In')) problems.push(`search order: ${found.join(', ')}`);
  if ((v = await view()).pressed) problems.push(`search: a tile stays pressed: ${JSON.stringify(v)}`);
  // Word endings: "snapping" and "blurred" find their short forms, "ring" is not cut down to "r", "scrolling" finds as many as
  // "scroll", and the first letter typed already finds cards.
  for (const [word, name] of [['snapping', 'Snap Scrolling'], ['blurred', 'Blur In'], ['ring', 'Ambient Ripple Effect']]) {
    await type(word);
    await sleep(300);
    const got = await results();
    if (!got.names.includes(name)) problems.push(`search "${word}" does not find ${name}: ${got.none ? 'nothing matches' : got.names.join(', ')}`);
  }
  await type('scroll');
  await sleep(300);
  const scroll = (await results()).sub;
  await type('scrolling');
  await sleep(300);
  const scrolling = (await results()).sub;
  if (scrolling !== scroll) problems.push(`search "scrolling": ${scrolling}, "scroll": ${scroll}`);
  await type('b');
  await sleep(300);
  const letter = await results();
  if (letter.none || !letter.names.length) problems.push(`search "b": ${letter.none ? 'nothing matches' : 'no cards'}`);
  // Every description ends "Best for …", so neither "best" nor "for" may count as a card's word: "b" finds only the cards with
  // a real word starting with b, and a typed "best" is left out like "for".
  const every = await evaluate(`ALL.length`);
  if (letter.sub === `${every} animations match.`) problems.push(`search "b" finds all ${every} animations (the "Best for" of every description counts)`);
  await type('button');
  await sleep(300);
  const button = await results();
  await type('best button');
  await sleep(300);
  const best = await results();
  if (best.sub !== button.sub || best.names.join() !== button.names.join()) problems.push(`search "best button": ${best.sub} "button": ${button.sub} (a typed "best" counts)`);
  const steps = await evaluate(`history.length`);
  await type('fade in');
  await sleep(300);
  const address = await evaluate(`({ search: location.search, steps: history.length })`);
  if (address.search !== '?q=fade%20in' || address.steps !== steps) problems.push(`typing "fade in": the address is ${address.search}${address.steps !== steps ? ' and a history step was added' : ''}`);
  await type('zebra');
  await sleep(300);
  const empty = await evaluate(`!document.getElementById('empty').hidden && document.getElementById('empty-title').textContent`);
  if (empty !== 'Nothing matches “zebra” yet') problems.push(`nothing found: ${empty}`);
  // Ask for it: the link under the suggestions opens the GitHub form in a new tab with the typed words filled in.
  const ask = await evaluate(`(() => { const a = document.getElementById('empty-gh'); return a && { href: a.href, want: askURL('zebra'), target: a.target, shown: a.getClientRects().length > 0 }; })()`);
  if (!ask || !ask.shown || ask.href !== ask.want || ask.target !== '_blank') problems.push(`nothing found, Ask for it: ${JSON.stringify(ask)}`);
  await press('#empty [data-q]');
  await sleep(300);
  v = await view();
  on = await focused();
  if (!v.title.startsWith('Results for') || v.cards === 0 || on !== 'results-title') problems.push(`Nothing-found suggestion: ${JSON.stringify(v)}, keyboard focus is on ${on}`);
  await type('zebra');
  await sleep(300);
  await press('#more-btn');
  await sleep(500);
  v = await view();
  on = await focused();
  if (v.title !== 'All animations' || on !== 'results-title') problems.push(`Browse all button: ${JSON.stringify(v)}, keyboard focus is on ${on}`);
  const stepsBefore = await evaluate(`history.length`);
  await press('#nav-all');
  await sleep(500);
  const all = await evaluate(`({ groups: document.querySelectorAll('#cards .group').length, cards: document.querySelectorAll('#cards .card').length, search: location.search,
    steps: history.length, level4: document.querySelectorAll('#cards .card .title[aria-level="4"]').length, named: document.querySelectorAll('#cards .group[aria-labelledby]').length,
    pressed: document.querySelectorAll('#places .place[aria-pressed="true"]').length })`);
  if (all.groups !== total.groups || all.cards !== total.cards || all.search !== '?view=all' || all.pressed) problems.push(`All animations: ${JSON.stringify(all)}`);
  if (all.steps !== stepsBefore) problems.push('All animations pressed on All animations adds a history step');
  if (all.level4 !== total.cards || all.named) problems.push(`All animations: ${all.level4} card titles at level 4, not ${total.cards}, and ${all.named} group sections named, not 0`);
  on = await focused();
  if (on !== 'results-title') problems.push(`All animations link: keyboard focus is on ${on}, not on the results heading`);
  // Every item of the top bar opens a page: at its top, with the hero away and that item marked. A group picked on All animations
  // stays on that page, and All leads back to it; Back returns to the start page as it was.
  const page = () => evaluate(`({ at: location.search, down: Math.round(scrollY), hero: !!document.querySelector('.home-hero').getClientRects().length,
    marked: [...document.querySelectorAll('.top .lnk[aria-current]')].map(a => a.textContent).join(), tab: document.title.split(' — ')[0],
    level: document.getElementById('results-title').getAttribute('aria-level') })`);
  await load('');
  await evaluate(`scrollTo(0, 1500)`);
  await press('#nav-all');
  await sleep(400);
  const opened = await page();
  if (opened.at !== '?view=all' || opened.down || opened.hero || opened.marked !== 'All animations' || opened.tab !== 'All animations' || opened.level !== '1') problems.push(`All animations in the top bar: ${JSON.stringify(opened)}`);
  // Real presses while the next page is on its way: the last one counts, the bar keeps the mouse (the item under it stays gray) and the
  // mark ends on the item pressed, with nothing left behind.
  const click = async (selector, rest = 0) => {
    const at = await evaluate(`(() => { const b = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; })()`);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...at });
    await sleep(rest);
    for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, ...at, button: 'left', clickCount: 1 });
  };
  const gray = selector => evaluate(`(() => { const a = document.querySelector(${JSON.stringify(selector)}); return a.matches(':hover') && getComputedStyle(a).backgroundColor; })()`);
  for (const wait of [50, 400]) {
    await load('');
    await click('#nav-all', 300);
    await sleep(wait);
    const turning = await evaluate(TURNING), under = await gray('#nav-all');
    if (wait === 50 && !turning) problems.push('All animations pressed: no cover closes');
    if (under !== 'rgb(239, 237, 232)' && under !== 'rgb(31, 31, 34)') problems.push(`All animations pressed, ${wait} ms later: the item under the mouse is ${under}, not gray`);
    // The other item, on the same mouse: Famous effects opens, marked, with nothing of the change left behind.
    await click('#nav-famous');
    let there = false;
    for (let i = 0; i < 40 && !there; i++) {
      await sleep(100);
      there = await evaluate(`location.pathname.endsWith('/famous/') && document.readyState === 'complete'`).catch(() => false);
    }
    await sleep(600);
    const after = await evaluate(`({ at: location.pathname.split('/').slice(-2)[0], marked: [...document.querySelectorAll('.top .lnk[aria-current]')].map(a => a.textContent).join(), marks: document.querySelectorAll('.nav-run').length, turning: ${TURNING} })`);
    if (!there || after.marked !== 'Famous effects' || after.marks || after.turning) problems.push(`Famous effects pressed ${wait} ms after All animations: ${JSON.stringify(after)}`);
  }
  // From page to page with a real press, to Famous effects and back: every item of the bar stands where it stood, in every frame from the
  // first one drawn. (The star number once came a moment later there and pushed them all aside.)
  await load('');
  const stood = await evaluate(`window.__bar[window.__bar.length - 1]`);
  for (const [selector, path, name] of [['#nav-famous', '/famous/', 'Famous effects'], ['.top .lnk', '/?view=all', 'All animations']]) {
    await click(selector, 300);
    let there = false;
    for (let i = 0; i < 40 && !there; i++) {
      await sleep(100);
      there = await evaluate(`(location.pathname + location.search).endsWith(${JSON.stringify(path)}) && document.readyState === 'complete'`).catch(() => false);
    }
    await sleep(600);
    const seen = there ? await evaluate(`window.__bar`) : [];
    if (seen.length !== 1 || seen[0] !== stood) problems.push(`${name} pressed: the items of the top bar stood at ${stood}, then at ${seen.join(', then at ') || 'nothing: the page did not open'}`);
  }
  await load('?view=all');
  await press('#filter');
  await sleep(400);
  c = await groups();
  if (!c.open || c.pressed !== 'All' || c.covered.length || c.wide || Math.abs(c.left - c.right) > 16) problems.push(`Filter on All animations opens in the middle, All pressed: ${JSON.stringify(c)}`);
  await press(`.spot[data-cat="${group.key}"]`);
  await sleep(400);
  let p = await page();
  v = await view();
  if (p.at !== `?cat=${group.key}` || p.down || p.hero || p.marked !== 'All animations' || v.title !== group.name) problems.push(`a group on All animations: ${JSON.stringify(p)}, ${v.title}`);
  await pick('');
  p = await page();
  if (p.at !== '?view=all' || p.hero) problems.push(`All on All animations: ${JSON.stringify(p)}`);
  await evaluate(`history.back()`);
  await sleep(500);
  p = await page();
  if (p.at !== `?cat=${group.key}` || p.hero || p.marked !== 'All animations') problems.push(`Back to a group on All animations: ${JSON.stringify(p)}`);
  await type('fade');
  await sleep(300);
  const levels = await evaluate(`document.querySelectorAll('#cards .card .title[aria-level]').length`);
  if (levels) problems.push(`search after All animations: ${levels} card titles keep a level`);
  // An address opened directly shows its view. There "/" puts keyboard focus in the search box, and Escape on the empty
  // box only leaves the box: the place and its address stay.
  await load('?place=buttons');
  v = await view();
  if (v.title !== 'Buttons' || v.cards !== 8 || v.more !== `Show all ${total.buttons}` || v.pressed !== 'btn') problems.push(`?place=buttons: ${JSON.stringify(v)}`);
  await key('/', 'Slash', 191, '/');
  await sleep(100);
  on = await focused();
  if (on !== 'q') problems.push(`"/": keyboard focus is on ${on}, not in the search box`);
  await key('Escape', 'Escape', 27);
  await sleep(300);
  v = await view();
  on = await focused();
  if (v.title !== 'Buttons' || v.search !== '?place=buttons' || v.pressed !== 'btn' || on === 'q') problems.push(`Escape in the empty search box: ${JSON.stringify(v)}, keyboard focus is on ${on}`);
  for (const [query, want] of [['?view=all', { title: 'All animations', groups: total.groups, cards: total.cards, pressed: '' }],
    ['?place=buttons&all=1', { title: 'Buttons', cards: total.buttons, more: '', pressed: 'btn' }],
    [`?cat=${group.key}`, { title: group.name, cards: 8, more: `Show all ${group.cards}`, pressed: '' }],
    [`?cat=${group.key}&all=1`, { title: group.name, cards: group.cards, more: '', pressed: '' }]]) {
    await load(query);
    v = await view();
    if (Object.keys(want).some(k => v[k] !== want[k])) problems.push(`${query}: ${JSON.stringify(v)}`);
    if (query.startsWith('?cat=') && (c = await groups()).pressed !== group.key) problems.push(`${query}: groups ${JSON.stringify(c)}`);
  }
  // Back and Forward walk the views: Start, a group, another group, and back again.
  await load('');
  await pick(group.key);
  await pick(other.key);
  await press('#filter'); // the groups are open when Back is pressed: they close with the view
  await evaluate(`history.back()`);
  await sleep(500);
  v = await view(); c = await groups();
  if (v.title !== group.name || v.search !== `?cat=${group.key}` || c.pressed !== group.key || c.open) problems.push(`Back from ${other.name} to ${group.name}: ${JSON.stringify(v)}, groups ${JSON.stringify(c)}`);
  await evaluate(`history.back()`);
  await sleep(500);
  v = await view(); c = await groups();
  if (v.title !== 'Good places to start' || v.search !== '' || c.pressed) problems.push(`Back from ${group.name} to Start: ${JSON.stringify(v)}, groups ${JSON.stringify(c)}`);
  await evaluate(`history.forward()`);
  await sleep(500);
  v = await view(); c = await groups();
  if (v.title !== group.name || c.pressed !== group.key) problems.push(`Forward to ${group.name}: ${JSON.stringify(v)}, groups ${JSON.stringify(c)}`);
  // The results come into view at every width: a tile press that picks a place brings the results heading into the top 60%
  // of the window and gives it keyboard focus, so focus is not left on a control that scrolled away. The picked tile
  // pressed again goes back to Start where the page is, without scrolling. Each reading waits for the page to hold still
  // (the scroll is smooth).
  const still = () => evaluate(`new Promise(done => { let last = scrollY, same = 0;
    const tick = () => { same = scrollY === last && !(${TURNING}) ? same + 1 : 0; last = scrollY; if (same >= 3) done(); else setTimeout(tick, 100); };
    setTimeout(tick, 100); })`);
  const heading = () => evaluate(`(() => { const t = document.getElementById('results-title'), top = Math.round(t.getBoundingClientRect().top);
    return { title: t.textContent, top, shown: top >= 0 && top <= innerHeight * .6, focus: document.activeElement === t, scrolled: Math.round(scrollY) }; })()`);
  for (const [what, selector] of [['a tile press', '.place[data-place="btn"]']]) {
    await load('');
    await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); el.focus({ preventScroll: true }); el.click(); })()`);
    await still();
    const seen = await heading();
    if (!seen.shown || !seen.focus) problems.push(`results after ${what}: the heading is at ${seen.top}px${seen.shown ? '' : ', not in the top 60% of the window'}${seen.focus ? '' : ', and keyboard focus is not on it'}`);
    if (selector.startsWith('.place')) {
      await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
      await still();
      const again = await heading();
      if (again.title !== 'Good places to start' || Math.abs(again.scrolled - seen.scrolled) > 1) problems.push(`the picked tile pressed again: heading "${again.title}", the page scrolled from ${seen.scrolled}px to ${again.scrolled}px`);
    }
  }
  // Filter pressed low in the window: the page moves up until all of the groups show, and the heading stays in view.
  await load('');
  await evaluate(`(() => { const b = document.getElementById('filter'); scrollTo(0, scrollY + b.getBoundingClientRect().top - innerHeight + 90); })()`);
  await sleep(200);
  await press('#filter');
  await still();
  await sleep(200);
  c = await groups();
  const above = (await heading()).top;
  if (!c.open || c.bottom < 0 || above < 8) problems.push(`Filter pressed low in the window: the groups end ${-c.bottom}px below it, the heading is at ${above}px`);
  // A group picked while the heading is just above the window (the groups stay open while the page scrolls): the results come into view
  // (the heading in the top 60%) and keyboard focus is on Filter, beside the heading. An address that names a group opens with its
  // heading in the first screen.
  await evaluate(`(() => { const t = document.getElementById('results-title'); scrollTo(0, scrollY + t.getBoundingClientRect().bottom + 6); })()`);
  await sleep(200);
  await evaluate(`(() => { const el = document.querySelector('.spot[data-cat="${group.key}"]'); el.focus({ preventScroll: true }); el.click(); })()`);
  await still();
  let seenGroup = await evaluate(`(() => { const t = document.getElementById('results-title'), top = Math.round(t.getBoundingClientRect().top), a = document.activeElement;
    return { title: t.textContent, top, shown: top >= 0 && top <= innerHeight * .6, focus: (a && (a.id || a.tagName.toLowerCase())) || '' }; })()`);
  if (seenGroup.title !== group.name || !seenGroup.shown || seenGroup.focus !== 'filter') {
    problems.push(`a group picked with the heading above the window: ${JSON.stringify(seenGroup)}${seenGroup.shown ? '' : ' (the heading is not in the top 60% of the window)'}${seenGroup.focus === 'filter' ? '' : ' (keyboard focus is not on Filter)'}`);
  }
  await load(`?cat=${group.key}`);
  seenGroup = await heading();
  if (seenGroup.title !== group.name || !seenGroup.shown) problems.push(`?cat=${group.key}: the heading is at ${seenGroup.top}px, not in the top 60% of the first screen`);
  // Old links keep working: ?q= opens the search; ?cat= with a group's name opens that group (above), and with a name that is
  // no group All animations, as every ?cat= link once did.
  for (const [query, want] of [['?q=fade', 'Results for “fade”'], ['?cat=nothing', 'All animations']]) {
    await load(query);
    const got = await evaluate(`document.getElementById('results-title').textContent`);
    if (got !== want) problems.push(`${query}: heading "${got}"`);
  }
  return problems;
}

// Home page, phone run: a tile press scrolls to the results, and the slim bar sticks to the top with that place pressed.
// There, and again in All animations, every control in the bar, on the cards and under them is at least 44×44 and nothing
// overflows sideways. A chip far along the bar's row (Page changes), once pressed, is scrolled fully into the row, and the
// page does not move. Emptying the bar's own search box keeps the bar, and the focus in the box, until the box is left. A
// chip pressed again goes away with the bar, so keyboard focus moves to the results heading. The back arrow goes away too
// and scrolls to the top, so keyboard focus moves to the first place tile, which is on screen there. The keyboard's Search
// key in the bar's box takes keyboard focus out of the box (the keyboard closes) and keeps the bar. Filter, pressed low in the window, brings
// all of its groups into view; the last one picked shows its group without the slim bar, also when its address (?cat=) is opened; in All
// animations Filter stays clear of that bar. A 45-letter word in ?q= does not make the page wider than the window.
async function homePhoneProblems() {
  const now = () => evaluate(`(() => { const a = document.activeElement;
    return { title: document.getElementById('results-title').textContent, focus: a.id || (a.matches('.place') ? 'tile ' + a.dataset.place : a.tagName.toLowerCase()),
      shown: getComputedStyle(document.getElementById('pinbar')).display !== 'none', scrolled: Math.round(scrollY) }; })()`);
  const press = selector => evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); el.focus(); el.click(); })()`);
  const typeInBar = text => evaluate(`(() => { const box = document.getElementById('q2'); box.value = ${JSON.stringify(text)}; box.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  // Every visible button, link and field in the bar, on the cards and under them is at least 44×44, and nothing overflows
  // sideways. A card's title link is stretched over its whole card (an absolutely placed ::after), so it counts as the card;
  // the link itself must not be positioned, or its ::after would cover only the link.
  const fit = where => evaluate(`(() => {
    const r = el => el.getBoundingClientRect();
    const stretched = el => { const after = getComputedStyle(el, '::after');
      return el.tagName === 'A' && el.offsetParent && getComputedStyle(el).position === 'static' && after.content !== 'none' && after.display !== 'none'
        && after.position === 'absolute' && ['top', 'right', 'bottom', 'left'].every(side => after[side] === '0px'); };
    const small = [...document.querySelectorAll('#pinbar :is(button, a, input), #cards :is(button, a, input), #more :is(button, a, input)')]
      .filter(el => el.getClientRects().length)
      .map(el => [el, r(stretched(el) ? el.offsetParent : el)])
      .filter(([, b]) => b.width < 44 || b.height < 44)
      .map(([el, b]) => (el.id || el.tagName.toLowerCase() + (el.getAttribute('class') ? '.' + el.getAttribute('class').split(' ')[0] : '')) + ' ' + Math.round(b.width) + 'x' + Math.round(b.height));
    const found = [];
    if (small.length) found.push('small targets: ' + small.slice(0, 6).join(', ') + (small.length > 6 ? ' and ' + (small.length - 6) + ' more' : ''));
    if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) found.push('horizontal overflow');
    return found;
  })()`).then(found => found.map(p => `phone, ${where}: ${p}`));
  await evaluate(`document.querySelector('.place[data-place="text"]').click()`);
  await sleep(900);
  const v = await evaluate(`(() => { const bar = document.getElementById('pinbar');
    return { title: document.getElementById('results-title').textContent, shown: getComputedStyle(bar).display !== 'none',
      top: Math.round(bar.getBoundingClientRect().top), pressed: [...bar.querySelectorAll('[aria-pressed="true"]')].map(b => b.textContent) }; })()`);
  const problems = v.title === 'Text' && v.shown && Math.abs(v.top) <= 1 && v.pressed.join() === 'Text' ? [] : [`phone, Text tile: ${JSON.stringify(v)}`];
  problems.push(...await fit('Text'));
  // Page changes, the last chip, lies far past the right edge of the row: pressed, it is scrolled fully into the row, and
  // only the row moves (the results heading is on screen here, so the page stays where it is).
  const before = await evaluate(`Math.round(scrollY)`);
  await evaluate(`document.querySelector('.pchip[data-place="page"]').click()`);
  await sleep(700);
  const chip = await evaluate(`(() => { const c = document.querySelector('.pchip[data-place="page"]'), b = c.getBoundingClientRect(), row = c.parentElement.getBoundingClientRect();
    return { title: document.getElementById('results-title').textContent, pressed: c.getAttribute('aria-pressed'), left: Math.round(b.left), right: Math.round(b.right),
      row: Math.round(row.left) + '-' + Math.round(row.right), inside: b.left >= row.left - .5 && b.right <= row.right + .5, scrolled: Math.round(scrollY) }; })()`);
  if (chip.title !== 'Page changes' || chip.pressed !== 'true' || !chip.inside || chip.scrolled !== before) {
    problems.push(`phone, Page changes chip: ${JSON.stringify(chip)}${chip.inside ? '' : ' (not fully inside the row)'}${chip.scrolled !== before ? ` (the page scrolled from ${before}px)` : ''}`);
  }
  // This headless Chrome never has its page in focus, so a script's focus() and blur() send no focus events, and the bar
  // listens for one (leaving its box). The page counts as focused for the rest of this run, as it does for a visitor.
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  try {
    await evaluate(`document.getElementById('q2').focus()`);
    await typeInBar('fade');
    await sleep(200);
    await typeInBar('');
    await sleep(200);
    let b = await now();
    if (b.title !== 'Good places to start' || !b.shown || b.focus !== 'q2') problems.push(`phone, search box in the bar emptied: ${JSON.stringify(b)}`);
    // Filter pressed right then: the bar goes away with the focus in the middle of the press, and the press must still count.
    await clickAt('#filter');
    await sleep(700);
    b = await now();
    if (b.shown || await evaluate(`document.getElementById('spots').hidden`)) problems.push(`phone, Filter pressed while the emptied search box has focus does not open: ${JSON.stringify(b)}`);
    else await press('#filter');
    b = await now();
    if (b.shown) problems.push(`phone, the bar stays after its emptied search box is left: ${JSON.stringify(b)}`);
    await evaluate(`document.querySelector('.place[data-place="text"]').click()`);
    await sleep(900);
    await press('.pchip[data-place="text"]');
    await sleep(300);
    b = await now();
    if (b.title !== 'Good places to start' || b.shown || b.focus !== 'results-title') problems.push(`phone, pressed chip pressed again: ${JSON.stringify(b)}`);
    await evaluate(`document.querySelector('.place[data-place="text"]').click()`);
    await sleep(900);
    await press('#pin-back');
    await sleep(1300);
    b = await now();
    if (b.title !== 'Good places to start' || b.shown || b.focus !== 'tile btn' || b.scrolled > 1) problems.push(`phone, back arrow: ${JSON.stringify(b)}`);
    await press('#more-btn');
    await sleep(900);
    b = await now();
    if (b.title !== 'All animations' || !b.shown) problems.push(`phone, Browse all: ${JSON.stringify(b)}`);
    problems.push(...await fit('All animations'));
    // The keyboard's Search key (Enter) in the bar's box: keyboard focus leaves the box, so the phone's keyboard closes over
    // the results, and the bar stays while the search is shown.
    await evaluate(`document.getElementById('q2').focus()`);
    await typeInBar('fade');
    await sleep(200);
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', text: '\r', windowsVirtualKeyCode: 13 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    await sleep(900);
    b = await now();
    if (b.title !== 'Results for “fade”' || !b.shown || b.focus === 'q2') problems.push(`phone, Search key in the bar's box: ${JSON.stringify(b)}${b.focus === 'q2' ? ' (the box keeps keyboard focus)' : ''}`);
  } finally {
    await send('Emulation.setFocusEmulationEnabled', { enabled: false });
  }
  // Opens an address as a new visit would.
  const open = async (query, what) => {
    let onLoad;
    const loaded = new Promise(resolve => { onLoad = msg => { if (msg.method === 'Page.loadEventFired') resolve(); }; listeners.add(onLoad); });
    await send('Page.navigate', { url: `${BASE}/${query}` });
    try { await withTimeout(loaded, LOAD_TIMEOUT); } catch { problems.push(`phone, ${what} did not load`); }
    listeners.delete(onLoad);
    await sleep(300);
  };
  // Filter and its groups. Pressed with the heading low in the window (70% down) it opens them under itself and the page moves up until all of
  // them show. The last group, picked, shows without the slim bar with Filter still beside its heading; picked again it goes back to Start.
  const groupNow = () => evaluate(`(() => { const all = [...document.querySelectorAll('.spot')], last = all[all.length - 1], cat = CATS[CATS.length - 1];
    return { key: last.dataset.cat, name: cat.name, title: document.getElementById('results-title').textContent, top: Math.round(document.getElementById('results-title').getBoundingClientRect().top), pressed: last.getAttribute('aria-pressed'),
      filter: document.getElementById('filter').getClientRects().length > 0, open: !document.getElementById('spots').hidden, bar: getComputedStyle(document.getElementById('pinbar')).display !== 'none',
      wide: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, search: location.search }; })()`);
  await open('', 'the start page');
  let g = await groupNow();
  if (g.title !== 'Good places to start' || !g.filter || g.open || g.pressed !== 'false' || g.wide) problems.push(`phone, Filter at Start: ${JSON.stringify(g)}`);
  await evaluate(`(() => { const t = document.getElementById('results-title'); scrollTo(0, scrollY + t.getBoundingClientRect().top - Math.round(innerHeight * .7)); })()`);
  await sleep(200);
  await press('#filter');
  await sleep(1300);
  let p = await evaluate(GROUPS);
  if (!p.open || p.covered.length || p.wide || p.bottom < 0) problems.push(`phone, Filter pressed low in the window: ${JSON.stringify(p)}`);
  await press(`.spot[data-cat="${g.key}"]`);
  await sleep(900);
  g = await groupNow();
  if (g.title !== g.name || g.pressed !== 'true' || !g.filter || g.open || g.bar || g.wide || g.top < 8 || g.top > 500 || g.search !== `?cat=${g.key}`) problems.push(`phone, ${g.name} picked: ${JSON.stringify(g)}${g.bar ? ' (the slim bar shows)' : ''}`);
  problems.push(...await fit(g.name));
  await press('#filter');
  await sleep(300);
  await press(`.spot[data-cat="${g.key}"]`);
  await sleep(300);
  g = await groupNow();
  if (g.title !== 'Good places to start' || g.pressed !== 'false' || g.search !== '') problems.push(`phone, the picked group picked again: ${JSON.stringify(g)}`);
  // In All animations the slim bar covers the top of the window: Filter, pressed, stays clear of it.
  await open('?view=all', 'All animations');
  await press('#filter');
  await sleep(1300);
  p = await evaluate(GROUPS);
  const clear = await evaluate(`Math.round(document.getElementById('filter').getBoundingClientRect().top - document.getElementById('pinbar').getBoundingClientRect().bottom)`);
  if (!p.open || p.covered.length || p.wide || p.pressed !== 'All' || clear < 8) problems.push(`phone, Filter opened in All animations, ${clear}px under the slim bar: ${JSON.stringify(p)}`);
  await open(`?cat=${g.key}`, `?cat=${g.key}`);
  g = await groupNow();
  if (g.title !== g.name || g.pressed !== 'true' || !g.filter || g.bar) problems.push(`phone, ?cat=${g.key}: ${JSON.stringify(g)}`);
  // An address that names a group opens at the group: its heading is in the first screen, a little below the top.
  const first = await evaluate(`Math.round(document.getElementById('results-title').getBoundingClientRect().top)`);
  if (first < 8 || first > 40) problems.push(`phone, ?cat=${g.key}: the heading is at ${first}px, not near the top of the first screen`);
  // A 45-letter word in the address: the headings that repeat it break inside the word, so the page is no wider than the window.
  await open('?q=pneumonoultramicroscopicsilicovolcanoconiosis', '?q= with a 45-letter word');
  const wide = await evaluate(`({ page: document.documentElement.scrollWidth, window: document.documentElement.clientWidth })`);
  if (wide.page > wide.window + 1) problems.push(`phone, ?q= with a 45-letter word: the page is ${wide.page}px wide in a ${wide.window}px window`);
  return problems;
}

// Home page, reduced-motion phone run: every picture of Filter holds a still frame that shows something. Then All animations (every card): nothing runs (every animation in the page, on
// pseudo-elements too, is paused), neither at once nor once every card has been on screen, and every preview holds a still
// frame that shows something. The stage is captured with the preview and again with the preview's contents hidden (its dark
// background stays): the pixels that change must be at least 0.3% of the stage, and the box around them at least 1% of it.
// That is stricter than looking for a visible element, which passes a text clipped out of sight, a clip-path closed to
// nothing or a lone typing cursor.
async function homeMotionProblems() {
  const problems = [];
  await evaluate(`document.getElementById('filter').click()`);
  await sleep(200);
  const groupCount = await evaluate(`document.querySelectorAll('.spot').length`), blank = [];
  for (let i = 0; i < groupCount; i++) {
    const tile = `document.querySelectorAll('.spot')[${i}]`, found = await famousStillShows(`${tile}.querySelector('.stage')`, `${tile}.querySelector('.pv')`);
    if (found) blank.push(`${await evaluate(`${tile}.querySelector('.spot-n').textContent`)} (${found})`);
  }
  if (blank.length) problems.push(`reduced motion: ${blank.length} pictures of Filter show nothing: ${blank.join(', ')}`);
  await evaluate(`document.getElementById('filter').click()`);
  await evaluate(`document.getElementById('more-btn').click()`);
  await sleep(800);
  const running = when => evaluate(`document.getAnimations().filter(a => a.playState === 'running').map(a => {
    const t = a.effect && a.effect.target, card = t && t.closest && t.closest('.card'), cls = t && t.getAttribute && t.getAttribute('class');
    return (a.animationName || a.transitionProperty || 'an animation') + ' on ' + (card ? card.dataset.slug : t ? t.tagName.toLowerCase() + (cls ? '.' + cls.split(' ')[0] : '') : 'the page') + ((a.effect && a.effect.pseudoElement) || '');
  })`).then(found => { if (found.length) problems.push(`reduced motion: ${found.length} animations run ${when} (${[...new Set(found)].slice(0, 8).join(', ')})`); });
  await running('in All animations');
  const slugs = await evaluate(`[...document.querySelectorAll('#cards .card')].map(c => c.dataset.slug)`);
  const total = await evaluate(`CATS.reduce((n, c) => n + c.entries.length, 0)`); // from the data, as in the desktop run
  if (slugs.length !== total) problems.push(`reduced motion: All animations shows ${slugs.length} cards, not ${total}`);
  const card = slug => `document.querySelector('#cards .card[data-slug="${slug}"]')`;
  const frames = n => `new Promise(done => { let left = ${n}; const tick = () => (--left ? requestAnimationFrame(tick) : done()); requestAnimationFrame(tick); })`;
  const empty = [];
  for (const slug of slugs) {
    const box = await evaluate(`(async () => { const s = ${card(slug)}.querySelector('.stage'); s.scrollIntoView({ block: 'center' }); await ${frames(2)};
      const b = s.getBoundingClientRect(); return { x: b.left + scrollX, y: b.top + scrollY, width: b.width, height: b.height }; })()`);
    const drawn = (await send('Page.captureScreenshot', { format: 'png', clip: { ...box, scale: 1 } })).data;
    await evaluate(`(async () => { for (const el of ${card(slug)}.querySelector('.pv').children) el.style.visibility = 'hidden'; await ${frames(2)}; })()`);
    const bare = (await send('Page.captureScreenshot', { format: 'png', clip: { ...box, scale: 1 } })).data;
    await evaluate(`{ for (const el of ${card(slug)}.querySelector('.pv').children) el.style.visibility = ''; }`);
    // The pixels that differ by more than 48 (red, green and blue summed) between the two captures: their share of the stage,
    // and the shares of its width and of its height that the box around them takes.
    const seen = await evaluate(`new Promise(done => {
      const load = src => new Promise(resolve => { const img = new Image(); img.onload = () => resolve(img); img.src = 'data:image/png;base64,' + src; });
      Promise.all([load(${JSON.stringify(drawn)}), load(${JSON.stringify(bare)})]).then(([x, y]) => {
        const read = img => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; };
        const p = read(x), q = read(y), w = x.width, h = x.height;
        let changed = 0, left = w, right = -1, top = h, bottom = -1;
        for (let i = 0; i < p.length; i += 4) {
          if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) <= 48) continue;
          const px = (i / 4) % w, py = Math.floor(i / 4 / w);
          changed++; left = Math.min(left, px); right = Math.max(right, px); top = Math.min(top, py); bottom = Math.max(bottom, py);
        }
        done({ share: changed / (w * h), wide: changed ? (right - left + 1) / w : 0, tall: changed ? (bottom - top + 1) / h : 0 });
      });
    })`);
    if (seen.share < .003 || seen.wide * seen.tall < .01) {
      empty.push(`${slug} (${(seen.share * 100).toFixed(2)}% of the stage, in a box of ${Math.round(seen.wide * 100)}% × ${Math.round(seen.tall * 100)}%)`);
    }
  }
  if (empty.length) problems.push(`reduced motion: ${empty.length} previews show nothing: ${empty.join(', ')}`);
  await running('once every card has been on screen');
  return problems;
}

// ── The matches under the search box ──
// Every home setup types a sentence into the search box and looks at the matches that play under it (searchProblems). The desktop run also
// works them with the keyboard and the mouse, and opens the old addresses of the Finder, whose place the box took (searchDesktopProblems).

// Opens an address of the site as a new visit does; a load that does not finish is a problem of its own.
async function openHome(query, problems) {
  let onLoad;
  const loaded = new Promise(resolve => { onLoad = msg => { if (msg.method === 'Page.loadEventFired') resolve(); }; listeners.add(onLoad); });
  await send('Page.navigate', { url: `${BASE}/${query}` });
  try { await withTimeout(loaded, LOAD_TIMEOUT); } catch { problems.push(`search: ${query || 'the home page'} did not load`); }
  listeners.delete(onLoad);
  await sleep(300);
}

// A real mouse click at the middle of the element the selector finds, once it is scrolled to the middle of the window. Returns
// what covers that point when it is not the element or something inside it (covered), and where the page was scrolled to just
// before the click (scrolled), so the caller can tell whether the click scrolled the page.
async function clickAt(selector) {
  const spot = await evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return { covered: 'nothing: the page has no such element' };
    el.scrollIntoView({ block: 'center' });
    const b = el.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, hit = document.elementFromPoint(x, y);
    return { x, y, scrolled: Math.round(scrollY),
      covered: el.contains(hit) ? '' : hit ? hit.tagName.toLowerCase() + (hit.getAttribute('class') ? '.' + hit.getAttribute('class').split(' ')[0] : '') : 'nothing' };
  })()`);
  if (spot.covered) return { covered: spot.covered, scrolled: 0 };
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: spot.x, y: spot.y, button: 'none' });
  for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: spot.x, y: spot.y, button: 'left', clickCount: 1 });
  return { covered: '', scrolled: spot.scrolled };
}

// What the panel shows: the matches with their boxes, how many stand in a row, the one the mouse would press at the middle of each that is
// on the screen, whether they play, and the first animation of each held at its still moment (reduced motion).
const HITS = `(() => {
  const r = el => el.getBoundingClientRect(), panel = document.getElementById('hits'), box = r(document.getElementById('search-form')), all = [...document.querySelectorAll('.hit')], more = document.getElementById('hits-more');
  const seen = el => { const b = r(el), x = b.left + b.width / 2, y = b.top + b.height / 2; return y < 0 || y > innerHeight || el.contains(document.elementFromPoint(x, y)); };
  const still = a => { const pv = a.dataset.pv, x = a.querySelector('.pv').getAnimations({ subtree: true }); return !x.length || Math.abs(x[0].currentTime - (STILL[pv] ?? .5) * x[0].effect.getTiming().duration) < 1; };
  const small = [...all, more].filter(el => el.getClientRects().length).filter(el => r(el).width < 44 || r(el).height < 44).map(el => el.textContent + ' ' + Math.round(r(el).width) + 'x' + Math.round(r(el).height));
  return { shown: !!panel.getClientRects().length, names: all.map(a => a.querySelector(':scope > b').textContent), row: all.filter(a => r(a).top === r(all[0]).top).length, more: !!more.getClientRects().length,
    box: Math.round(box.top), under: Math.round(r(panel).top - box.bottom), left: Math.round(r(panel).left), right: Math.round(innerWidth - r(panel).right), firstRow: all.length ? Math.round(r(all[0]).bottom) : 0,
    covered: all.filter(a => !seen(a)).map(a => a.textContent), playing: all.filter(a => a.classList.contains('playing')).length, still: all.filter(still).length, small,
    links: all.filter(a => a.href.endsWith('/' + a.dataset.slug + '/')).length, wide: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    typed: document.getElementById('q').value, focus: document.activeElement.id || (all.includes(document.activeElement) ? 'match ' + (all.indexOf(document.activeElement) + 1) : document.activeElement.tagName.toLowerCase()) };
})()`;
const SENTENCE = 'cards pile up when i scroll';
// Types into the search box as a visitor does: a real click on it, then the words, one piece after the other.
async function typeSearch(text) {
  await evaluate(`{ const q = document.getElementById('q'); q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); }`);
  await clickAt('#q');
  for (const piece of text.match(/\S+\s?/g)) { await send('Input.insertText', { text: piece }); await sleep(60); }
  await sleep(500);
}

// At every setup: nothing under the empty box; with the sentence of the box's own example up to eight matches (six on phones), Stacking Cards
// first, four in a row (two on phones), right under the box, inside the window, each a link of 44px or more that nothing covers, playing (held
// still under reduced motion). On a phone the box goes to the top, so the first row stays clear of the keyboard; on every other screen the
// first row is on the first screen. More matches leads to the results; Escape closes the matches and keeps the words. A screenshot is saved.
async function searchProblems(name, setup) {
  const problems = [], phone = setup.width <= 600, most = phone ? 6 : 8;
  await openHome('', problems);
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  try {
    await clickAt('#q');
    await sleep(1200); // the descriptions arrive
    let h = await evaluate(HITS);
    if (h.shown || h.focus !== 'q') problems.push(`search: an empty box: ${JSON.stringify(h)}`);
    const said = await evaluate(`typeof SAID === 'object' && Object.keys(SAID).length === ALL.length`);
    if (!said) problems.push('search: the descriptions (said.js) did not arrive');
    await typeSearch(SENTENCE);
    if (phone) await sleep(600); // the box goes to the top
    h = await evaluate(HITS);
    const found = await evaluate(`search(${JSON.stringify(SENTENCE)}).map(e => e.name)`);
    if (h.names.join() !== found.slice(0, most).join() || h.names[0] !== 'Stacking Cards') problems.push(`search "${SENTENCE}": the matches are ${h.names.join(', ') || 'none'}, not ${found.slice(0, most).join(', ')}`);
    if (h.row !== (phone ? 2 : 4)) problems.push(`search: ${h.row} matches in a row`);
    if (h.under < 0 || h.under > 16 || h.left < 0 || h.right < 0 || h.wide) problems.push(`search: the matches lie ${h.under}px under the box, ${h.left}px from the left and ${h.right}px from the right edge${h.wide ? ', and the page is wider than the window' : ''}`);
    if (h.covered.length || h.links !== h.names.length || h.small.length) problems.push(`search: ${h.covered.length} matches are covered (${h.covered.join(', ')}), ${h.names.length - h.links} lead nowhere, small: ${h.small.join(', ') || 'none'}`);
    if (phone ? h.box < 0 || h.box > 24 || h.firstRow > setup.height * .55 : h.firstRow > setup.height) problems.push(`search: the box is at ${h.box}px and the first row ends at ${h.firstRow}px of ${setup.height}px`);
    const running = await evaluate(`document.getElementById('hits').getAnimations({ subtree: true }).filter(a => a.playState === 'running').length`);
    if (h.playing !== h.names.length || (setup.reduce ? running || h.still !== h.names.length : !running)) problems.push(`search: ${h.playing} of ${h.names.length} matches play, ${running} animations run${setup.reduce ? ` under reduced motion, ${h.still} hold their still moment` : ''}`);
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(join(OUT, `${name}-${setup.name}-search.png`), Buffer.from(shot.data, 'base64'));
    await famousKey('Escape', 'Escape', 27);
    await sleep(100);
    h = await evaluate(HITS);
    if (h.shown || h.typed !== SENTENCE || h.focus !== 'q') problems.push(`search, Escape: ${JSON.stringify(h)}`);
    await typeSearch('button');
    h = await evaluate(HITS);
    if (h.names.length !== most || !h.more) problems.push(`search "button": ${h.names.length} matches${h.more ? '' : ' and no More matches'}`);
    await clickAt('#hits-more');
    await sleep(setup.reduce ? 200 : 1200);
    h = await evaluate(HITS);
    const top = await evaluate(`Math.round(document.getElementById('results-title').getBoundingClientRect().top)`);
    if (h.shown || h.focus !== 'results-title' || top < 0 || top > setup.height / 2) problems.push(`search, More matches: ${h.shown ? 'the panel stays, ' : ''}keyboard focus on ${h.focus}, the results heading at ${top}px`);
  } finally {
    await send('Emulation.setFocusEmulationEnabled', { enabled: false });
  }
  return problems;
}

// Desktop: the arrow keys go into the matches and back, Enter opens one, a press beside them closes them, a real click opens one; an address
// with a search shows its matches at once; the old addresses of the Finder open the start page with the search box ready.
async function searchDesktopProblems() {
  const problems = [], at = () => evaluate(`location.pathname.split('/').slice(-2)[0] + location.search`);
  const gone = async slug => { for (let i = 0; i < 40; i++) { await sleep(100); if ((await at().catch(() => '')) === slug) return true; } return false; };
  await openHome('', problems);
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  try {
    await sleep(1000);
    await typeSearch('fade');
    const slugs = await evaluate(`[...document.querySelectorAll('.hit')].map(a => a.dataset.slug)`), way = [];
    for (const name of ['Down', 'Right', 'Down', 'Up', 'Up', 'Down', 'Right']) {
      await famousKey('Arrow' + name, 'Arrow' + name, { Left: 37, Up: 38, Right: 39, Down: 40 }[name]);
      way.push((await evaluate(HITS)).focus);
    }
    if (way.join() !== 'match 1,match 2,match 6,match 2,q,match 1,match 2') problems.push(`search, the arrow keys: ${way.join(', ')}`);
    await famousKey('Enter', 'Enter', 13, '\r');
    if (!await gone(slugs[1])) problems.push(`search, Enter on the second match: ${await at()}, not ${slugs[1]}`);
    await openHome('?q=fade', problems);
    await sleep(900);
    let h = await evaluate(HITS);
    if (!h.shown || h.names.length !== 8 || h.focus !== 'body') problems.push(`search, ?q=fade opened: ${JSON.stringify(h)}`);
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 20, y: 300, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 20, y: 300, button: 'left', clickCount: 1 });
    await sleep(100);
    h = await evaluate(HITS);
    if (h.shown || h.typed !== 'fade') problems.push(`search, a press beside the matches: ${JSON.stringify(h)}`);
    await clickAt('#q');
    await sleep(300);
    await clickAt('.hit');
    if (!await gone(slugs[0])) problems.push(`search, a click on the first match: ${await at()}, not ${slugs[0]}`);
    for (const query of ['?view=find', '?view=find&what=text&when=scroll&how=draw&all=1']) {
      await openHome(query, problems);
      const s = await evaluate(`({ search: location.search, focus: document.activeElement.id, hero: !!document.querySelector('.home-hero').getClientRects().length, title: document.getElementById('results-title').textContent, down: Math.round(scrollY) })`);
      if (s.search || s.focus !== 'q' || !s.hero || s.title !== 'Good places to start' || s.down) problems.push(`the Finder's old address ${query}: ${JSON.stringify(s)}`);
    }
  } finally {
    await send('Emulation.setFocusEmulationEnabled', { enabled: false });
  }
  return problems;
}

// Famous effects: every scroll the steps below make themselves is instant (behavior: 'instant'), so a page with CSS smooth
// scrolling is never still moving when a position is read. Everything about the gallery and its pop-up is done the way a visitor
// meets it (a key press, a mouse press, an address) and read afterwards from the page.

// Famous effects: a real key press, which goes to whatever has keyboard focus.
async function famousKey(name, code, keyCode, text) {
  await send('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', key: name, code, text, windowsVirtualKeyCode: keyCode });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code, windowsVirtualKeyCode: keyCode });
}

// Famous effects: waits, looking every 50 ms for up to ms, until an expression run in the page is true. Says whether it was.
async function famousWait(expression, ms) {
  for (const end = Date.now() + ms; ; await sleep(50)) {
    if (await evaluate(expression)) return true;
    if (Date.now() >= end) return false;
  }
}

// Famous effects: the problems an expression run in the page returns (a list of texts). A script error in it is a problem too.
async function famousList(expression) {
  const found = await evaluate(expression);
  return Array.isArray(found) ? found : ['the check did not run (a script error in the page)'];
}

// Famous effects: opens an address as a new visit would. Says whether the page finished loading in time.
async function famousLoad(url) {
  let onLoad;
  const loaded = new Promise(resolve => { onLoad = msg => { if (msg.method === 'Page.loadEventFired') resolve(); }; listeners.add(onLoad); });
  await send('Page.navigate', { url });
  try { await withTimeout(loaded, LOAD_TIMEOUT); return true; } catch { return false; } finally { listeners.delete(onLoad); }
}

// The top bar of the home page and of Famous effects while a real wheel scrolls the page. On the way down it leaves with the page. The first
// turn up brings it back over the page, with every item where it stood and nothing lying on it; the next one down takes it away again, and at
// the top it stands in its own place. A scroll the page makes by itself after a press never brings it, a phone never gets it (it would take
// height from the page), and under reduced motion it never moves over the page.
async function barProblems(url, setup) {
  const problems = [], x = setup.width / 2, y = setup.height / 2;
  const say = (when, seen) => problems.push(`the top bar, ${when}: ${JSON.stringify(seen)}`);
  const open = async () => { const there = await famousLoad(url); await sleep(900); await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); return there; };
  const wheel = async by => {
    for (let left = Math.abs(by); left > 0; left -= 100) {
      await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY: Math.sign(by) * Math.min(left, 100) });
      await sleep(30);
    }
    await sleep(700);
  };
  const look = () => evaluate(`(() => {
    const bar = document.querySelector('.top'), r = bar.getBoundingClientRect(), items = [...bar.querySelectorAll('.brand, .lnk, .icon-btn, .gh')].filter(a => a.offsetWidth);
    const box = a => a.getBoundingClientRect(), onIt = a => { const b = box(a), hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!hit && a.contains(hit); };
    return { scrolled: Math.round(scrollY), top: Math.round(r.top), bottom: Math.round(r.bottom), back: bar.classList.contains('back'), solid: !/(^transparent$|, 0\\))/.test(getComputedStyle(bar).backgroundColor),
      items: items.map(a => box(a).left.toFixed(1)).join(' '), covered: items.filter(a => !onIt(a)).length };
  })()`);
  const away = seen => !seen.back && seen.bottom <= 0;
  if (!await open()) return [`the top bar: ${url} did not load`];
  const first = await look();
  await wheel(900);
  let seen = await look();
  if (seen.scrolled < 600) return [`the top bar: the wheel scrolls the page only to ${seen.scrolled}`];
  if (!away(seen)) say('scrolled down, did not leave with the page', seen);
  await wheel(-100);
  seen = await look();
  if (setup.width <= 600) {
    if (!away(seen)) say('scrolled up on a phone, takes height from the page', seen);
  } else {
    const stands = now => now.back && now.top === 0 && now.solid && !now.covered && now.items === first.items;
    if (!stands(seen)) say(`scrolled up, does not stand over the page with its items at ${first.items}`, seen);
    await wheel(200);
    seen = await look();
    if (!away(seen)) say('scrolled down again, did not leave', seen);
    await evaluate(`document.body.click(); scrollBy(0, -200)`);
    await sleep(500);
    seen = await look();
    if (!away(seen)) say('came back when the page scrolled by itself after a press', seen);
    await sleep(700);
    await wheel(-100);
    seen = await look();
    if (!stands(seen)) say('scrolled up after that, did not come back', seen);
  }
  await wheel(-1500);
  seen = await look();
  if (seen.scrolled || seen.back || seen.top !== first.top || seen.items !== first.items) say(`at the top again, is not as it was (${JSON.stringify(first)})`, seen);
  if (setup.moves) {
    const motion = value => send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value }] });
    await motion('reduce');
    await open();
    await wheel(900);
    await evaluate(`(() => { const seen = window.__tops = []; const go = () => { const bar = document.querySelector('.top'); if (bar.classList.contains('back')) seen.push(Math.round(bar.getBoundingClientRect().top)); requestAnimationFrame(go); }; go(); })()`);
    await wheel(-100);
    const tops = await evaluate(`[...new Set(window.__tops)]`);
    if (tops.join() !== '0') say('under reduced motion, does not just stand there: it was seen at', tops);
    await motion('no-preference');
  }
  return problems;
}

// Back to top in the footer of the page as it stands now: a real press on it goes up smoothly, picture after picture, without bringing the
// top bar over the page on the way, and ends at the top; under reduced motion the page is there at once.
async function topLinkProblems(reduce) {
  const link = `[...document.querySelectorAll('a[href="#top"]')].pop()`;
  for (let i = 0; i < 3; i++) { // the cards that find their height on the way down make the page longer
    await evaluate(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`);
    await sleep(250);
  }
  const at = await evaluate(`(() => { const a = ${link}; if (!a) return null; const b = a.getBoundingClientRect(); window.__up = { from: Math.round(scrollY), seen: [], bar: false };
    addEventListener('click', () => { const look = () => { const u = window.__up, y = Math.round(scrollY), bar = document.querySelector('.top'); if (u.seen[u.seen.length - 1] !== y) u.seen.push(y);
      if (bar && bar.classList.contains('back')) u.bar = true; if (y > 0) requestAnimationFrame(look); }; requestAnimationFrame(look); }, { once: true });
    return { x: b.left + b.width / 2, y: b.top + b.height / 2, from: scrollY }; })()`);
  if (!at) return ['no Back to top link in the footer'];
  if (at.from < 200) return []; // a page this short has nowhere to go
  for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: type === 'mouseMoved' ? 0 : 1 });
  let up = null;
  for (const end = Date.now() + 5000; Date.now() < end;) { up = await evaluate('window.__up'); if (up.seen[up.seen.length - 1] === 0) break; await sleep(60); }
  const problems = [];
  if (up.seen[up.seen.length - 1] !== 0) problems.push(`Back to top, pressed at ${up.from}px, is still at ${up.seen[up.seen.length - 1]}px after 5 s`);
  if (reduce ? up.seen.length > 1 : up.seen.length < 6) problems.push(`Back to top ${reduce ? 'moves the page under reduced motion' : 'jumps'}: from ${up.from}px it was seen at ${up.seen.slice(0, 8).join(', ')}`);
  if (up.bar) problems.push('Back to top brings the top bar over the page on the way up');
  return problems;
}

// Famous effects: a PNG (base64) of the box of an element (an expression that finds it in the page), where the page is scrolled
// now.
async function famousShot(el) {
  const box = await evaluate(`(() => { const b = ${el}.getBoundingClientRect();
    return { x: b.left + scrollX, y: b.top + scrollY, width: b.width, height: b.height }; })()`);
  return (await send('Page.captureScreenshot', { format: 'png', clip: { ...box, scale: 1 } })).data;
}

// Famous effects: whether the picture in a box changes within ms milliseconds, from the picture it shows now (or from `base`, one
// taken earlier).
async function famousMoves(el, ms, base) {
  const first = base ?? await famousShot(el);
  for (const end = Date.now() + ms; Date.now() < end;) {
    await sleep(150);
    if (await famousShot(el) !== first) return true;
  }
  return false;
}

// Famous effects: the picture in a box once it has come to rest: captures 250 ms apart until it has stayed the same for 750 ms,
// for up to max milliseconds. still says whether it came to rest; when it did not, shot is only the last frame of a movement.
async function famousRest(el, max) {
  let shot = await famousShot(el), same = 0;
  for (const end = Date.now() + max; Date.now() < end;) {
    await sleep(250);
    const next = await famousShot(el);
    if (next !== shot) { shot = next; same = 0; continue; }
    if (++same === 3) return { shot, still: true };
  }
  return { shot, still: false };
}

// Famous effects: presses an element for real at its center: scrolled into view as scroll says ('center', 'nearest' or '' for not
// at all), the pointer moved onto it, then a mouse press and release. Returns what went wrong, or ''.
async function famousClick(selector, scroll = 'center') {
  const spot = await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return null;
    ${scroll ? `el.scrollIntoView({ block: '${scroll}', behavior: 'instant' });` : ''}
    const b = el.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, hit = document.elementFromPoint(x, y);
    return { x, y, covered: el.contains(hit) ? '' : hit ? hit.tagName.toLowerCase() + (hit.getAttribute('class') ? '.' + hit.getAttribute('class').split(' ')[0] : '') : 'nothing' }; })()`);
  if (!spot) return `no ${selector}`;
  if (spot.covered) return `${selector} is covered by ${spot.covered} at its center`;
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: spot.x, y: spot.y, button: 'none' });
  for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: spot.x, y: spot.y, button: 'left', clickCount: 1 });
  return '';
}

// Famous effects: what the pop-up and the page show now, as a script reads it: whether the pop-up is open, the address, the
// entries inside it, where keyboard focus is (a short name, and the link it is on), the length of the history, whether the page
// is locked behind it and how many frames of Our version are loaded.
const famousState = () => evaluate(`(() => {
  const d = document.getElementById('fx-dlg'), a = document.activeElement;
  const name = el => !el ? 'nothing' : el === document.body ? 'the page' : el.tagName.toLowerCase() + (el.id ? '#' + el.id : el.getAttribute('class') ? '.' + el.getAttribute('class').split(' ')[0] : '');
  return { open: d.open, hash: location.hash, shown: [...d.querySelectorAll('section.fx')].map(s => s.id), focus: name(a), focusId: a ? a.id : '', href: a && a.getAttribute ? a.getAttribute('href') : null,
    steps: history.length, locked: document.documentElement.classList.contains('fx-open'), frames: document.querySelectorAll('.fx-version iframe[src]').length };
})()`);

// Closes the pop-up from the page, whatever state it is in (after a step failed), and waits for it to be gone.
const famousShut = async () => {
  await evaluate(`(() => { const d = document.getElementById('fx-dlg'); if (d.open) d.close(); })()`);
  await sleep(500);
};

// Famous effects: opens an entry as a visitor with a keyboard does (its tile's link takes focus, then Enter) and checks what
// follows: the pop-up is open and shows that entry alone, the address names it (#id) and keyboard focus is on its heading. Adds
// what is wrong to problems and says whether the pop-up shows the entry.
async function famousOpen(id, problems) {
  if (await evaluate(`document.getElementById('fx-dlg').open`)) { problems.push('the pop-up of the step before is still open'); await famousShut(); }
  const focused = await evaluate(`(() => { const a = document.querySelector('.fx-grid a[href="#${id}"]'); if (!a) return false; a.focus(); return document.activeElement === a; })()`);
  if (!focused) { problems.push('its tile has no link that takes keyboard focus'); return false; }
  await famousKey('Enter', 'Enter', 13, '\r');
  await famousWait(`document.getElementById('fx-dlg').open`, 3000);
  await sleep(350); // the pop-up slides in for 260 ms
  const s = await famousState();
  if (!s.open) { problems.push('Enter on its tile did not open the pop-up'); return false; }
  if (s.shown.join() !== id) { problems.push(`the pop-up shows ${s.shown.join(', ') || 'no entry'}, not this one`); return false; }
  if (s.hash !== '#' + id) problems.push(`the address is ${s.hash || 'empty'} while it is open, not #${id}`);
  if (s.focusId !== id + '-t') problems.push(`keyboard focus is on ${s.focus} after it opens, not on its heading`);
  return true;
}

// Runs inside the Famous effects page with an entry's pop-up open. Returns its problems: the pop-up fits the window, nothing
// overflows (in the pop-up, or on the page behind it), on phones every button and link is at least 44px (a recipe card's
// stretched links count as the card), the not-connected note shows on the first screen of the pop-up and says so, and where the
// entry has Our version, its stage and player bar are on that first screen too (a window under 700px tall can not hold them
// under a heading of two or three lines: the pop-up scrolls there).
const famousPopupCheck = id => `(() => {
  const r = el => el.getBoundingClientRect();
  const problems = [];
  const dlg = document.getElementById('fx-dlg'), entry = document.getElementById('${id}');
  if (!dlg.open || !dlg.contains(entry)) return ['the pop-up is not showing this entry'];
  const box = r(dlg), room = Math.min(box.bottom, innerHeight);
  if (box.top < -1 || box.left < -1 || box.right > innerWidth + 1 || box.bottom > innerHeight + 1) problems.push('the pop-up does not fit the window (' + [box.left, box.top, box.right, box.bottom].map(Math.round).join(', ') + ' in ' + innerWidth + '×' + innerHeight + ')');
  if (dlg.scrollWidth > dlg.clientWidth + 1) problems.push('horizontal overflow in the pop-up (' + dlg.scrollWidth + 'px in ' + dlg.clientWidth + 'px)');
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) problems.push('horizontal overflow of the page behind the pop-up');
  if (innerWidth <= 600) {
    const small = [...new Set([...dlg.querySelectorAll('button, a')].filter(el => el.getClientRects().length).map(el => el.closest('.card') || el))]
      .filter(el => { const b = r(el); return b.width < 44 || b.height < 44; })
      .map(el => el.tagName.toLowerCase() + (el.getAttribute('class') ? '.' + el.getAttribute('class').split(' ')[0] : '') + ' ' + Math.round(r(el).width) + 'x' + Math.round(r(el).height));
    if (small.length) problems.push('small targets in the pop-up: ' + small.join(', '));
  }
  const note = dlg.querySelector('.fx-dnote'), n = note && r(note);
  if (!note || !note.getClientRects().length || !n.width || !n.height) problems.push('the not-connected note is hidden in the pop-up');
  else if (!/not connected/i.test(note.textContent)) problems.push('the note at the top of the pop-up does not say it is not connected: "' + note.textContent.trim().slice(0, 60) + '"');
  else if (n.top < box.top - 1 || n.bottom > room + 1 || n.left < box.left - 1 || n.right > box.right + 1) problems.push('the not-connected note is outside the first screen of the pop-up');
  if (entry.querySelector('.fx-version') && innerHeight >= 700) {
    for (const [what, el] of [['stage', entry.querySelector('.fx-stage')], ['player bar', entry.querySelector('.fx-player')]]) {
      if (!el || !el.getClientRects().length) problems.push('Our version shows no ' + what);
      else if (r(el).bottom > room + 1) problems.push('the ' + what + ' of Our version is below the first screen of the pop-up (it ends at ' + Math.round(r(el).bottom) + 'px, the screen at ' + Math.round(room) + 'px)');
    }
  }
  return problems;
})()`;

// Famous effects: the frame of Our version in an entry's open pop-up loads: it was given a page to load, finishes loading it within
// 6 s and the page is an Our version page. Whatever the page logs as it starts is collected with the page's own messages (the frame
// is a page of this site, so it runs in the page's process and the console listener below hears it). Once the page has settled
// (700 ms), it is no wider than its frame and, unless the entry starts on scroll (that version scrolls inside its box on purpose),
// no taller: nothing in it scrolls or is cut. Returns the problems, and whether the frame loaded.
async function famousFrameProblems(id, start) {
  const got = await evaluate(`(async () => {
    const f = document.querySelector('#${id} .fx-version iframe');
    if (!f) return null;
    const doc = () => { try { return f.contentDocument; } catch (err) { return null; } };
    const ready = () => { const d = doc(); return !!d && d.URL !== 'about:blank' && d.readyState === 'complete'; };
    for (let i = 0; i < 120 && f.hasAttribute('src') && !ready(); i++) await new Promise(r => setTimeout(r, 50));
    const d = doc();
    return { src: f.hasAttribute('src'), ready: ready(), title: d ? d.title : null };
  })()`);
  if (!got) return { problems: ['Our version has no frame'], loaded: false };
  if (!got.src) return { problems: ['the Our version frame was never given a page to load (it has no src)'], loaded: false };
  if (!got.ready) return { problems: ['the Our version frame did not finish loading its page within 6 s'], loaded: false };
  const problems = [];
  if (!/^Our version/.test(got.title || '')) problems.push(`the Our version frame loaded a page titled "${got.title}", not an Our version page`);
  await sleep(700); // what the page logs as it starts is in the console by now, and the page has laid itself out
  const size = await evaluate(`(() => { try { const d = document.querySelector('#${id} .fx-version iframe').contentDocument.documentElement;
    return { w: d.scrollWidth, cw: d.clientWidth, h: d.scrollHeight, ch: d.clientHeight }; } catch (err) { return null; } })()`);
  if (size) {
    if (size.w > size.cw + 1) problems.push(`its version is ${size.w}px wide in a ${size.cw}px frame, so it scrolls inside its box`);
    if (start !== 'scroll' && size.h > size.ch + 1) problems.push(`its version is ${size.h}px tall in a ${size.ch}px frame, so it scrolls inside its box`);
  }
  return { problems, loaded: true };
}

// Famous effects: with an entry's pop-up open and able to scroll, the version of an entry that does not start on scroll leaves the
// scroll to the pop-up: a real wheel turn over the middle of its stage (touch false: the desktop, laptop and tablet runs) or a
// finger dragged up over it (touch true: the phones) moves the pop-up (its scrollTop grows), where the page of a version could
// hold it (an overscroll-behavior that does not chain, a box that scrolls on its own, a finger it keeps for itself). Touch is
// switched on for the drag only. A version whose prompt makes a finger dragged over it drive the effect marks its html with
// data-fx-touch="drag" and keeps the finger: the drag is not tried there. Returns the problems.
async function famousScrollProblems(id, touch) {
  const spot = await evaluate(`(() => {
    const d = document.getElementById('fx-dlg'), s = document.querySelector('#${id} .fx-version .fx-stage');
    d.scrollTop = 0;
    if (!s || d.scrollHeight <= d.clientHeight + 1) return null;
    const f = s.querySelector('iframe'), doc = f && f.contentDocument;
    const b = s.getBoundingClientRect(), bar = d.querySelector('.fx-dbar').getBoundingClientRect();
    const top = Math.max(b.top, bar.bottom), bottom = Math.min(b.bottom, d.getBoundingClientRect().bottom, innerHeight);
    return bottom - top < 40 ? null : { x: b.left + b.width / 2, y: (top + bottom) / 2, drag: !!(doc && doc.documentElement.dataset.fxTouch === 'drag') };
  })()`);
  if (!spot) return []; // nothing to scroll, or no room to put a pointer on the stage
  if (touch && spot.drag) return [];
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: spot.x, y: spot.y, button: 'none' });
  if (touch) {
    await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    try {
      await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: spot.x, y: spot.y + 60 }] });
      for (let i = 1; i <= 8; i++) {
        await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: spot.x, y: spot.y + 60 - i * 15 }] });
        await sleep(20);
      }
      await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } finally {
      await send('Emulation.setTouchEmulationEnabled', { enabled: false });
    }
  } else {
    await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: spot.x, y: spot.y, deltaX: 0, deltaY: 120 });
  }
  const moved = await famousWait(`document.getElementById('fx-dlg').scrollTop > 2`, 1500);
  await evaluate(`document.getElementById('fx-dlg').scrollTop = 0`);
  return moved ? [] : ['the wheel (or a finger) over its version does not scroll the pop-up'];
}

// Famous effects, desktop run: plays Our version in an entry's open pop-up and presses each player button for real. Each button
// visibly changes the stage: the picture of the stage differs within 3.5 s of the press from the one before it, taken once the
// stage is at rest (the run that Our version makes on arrival ends first, and so does the run of the press before; a stage that
// does not come to rest within 14 s is judged by the press alone). Play comes before Back to top, so Back to top starts from a
// stage that has scrolled. A loop moves on its own, Pause holds it (it comes to rest within 4 s), Play moves it again, and the
// one button reads Pause, then Play, then Pause.
async function famousVersionProblems(id, start) {
  const problems = [];
  const stage = `document.querySelector('#${id} .fx-version .fx-stage')`;
  const button = cmd => `#${id} .fx-player [data-fx-cmd="${cmd}"]`;
  const label = sel => evaluate(`document.querySelector('${sel}').textContent.trim()`);
  const cmds = await evaluate(`[...document.querySelectorAll('#${id} .fx-player [data-fx-cmd]')].map(b => b.dataset.fxCmd)`);
  if (!cmds.length) return ['Our version has no player buttons'];
  await evaluate(`document.getElementById('fx-dlg').scrollTop = 0`);
  if (start === 'loop') {
    const toggle = `#${id} .fx-player [data-fx-cmd]`;
    if (!await famousMoves(stage, 3000)) return ['the loop does not move on its own'];
    if (await label(toggle) !== 'Pause') problems.push(`the button reads "${await label(toggle)}" while the loop runs, not "Pause"`);
    let trouble = await famousClick(toggle, 'nearest');
    if (trouble) return [...problems, trouble];
    const held = await famousRest(stage, 4000);
    if (!held.still) problems.push('Pause does not hold the stage still');
    if (await label(toggle) !== 'Play') problems.push(`after Pause the button reads "${await label(toggle)}", not "Play"`);
    trouble = await famousClick(toggle, 'nearest');
    if (trouble) return [...problems, trouble];
    if (!await famousMoves(stage, 3000, held.shot)) problems.push('Play does not set the stage moving again');
    if (await label(toggle) !== 'Pause') problems.push(`after Play the button reads "${await label(toggle)}", not "Pause"`);
    return problems;
  }
  const order = ['replay', 'show', 'play', 'top'];
  let arriving = true;
  for (const cmd of [...cmds].sort((a, b) => order.indexOf(a) - order.indexOf(b))) {
    const name = await label(button(cmd));
    // The run that Our version makes on arrival starts within a second or two of the frame loading (later on a busy machine), so
    // the first rest is judged only after the stage has been seen to move (or has not moved for 2.5 s).
    if (arriving) await famousMoves(stage, 2500);
    arriving = false;
    const rest = await famousRest(stage, 14000);
    const trouble = await famousClick(button(cmd), 'nearest');
    if (trouble) { problems.push(`${name}: ${trouble}`); continue; }
    if (!await famousMoves(stage, 3500, rest.shot)) problems.push(`${name} does not visibly change the stage`);
  }
  return problems;
}

// Famous effects, desktop run: with an entry's pop-up open, the tile pictures of the gallery behind it hold still.
const famousBehindProblems = () => famousList(`(() => {
  const running = document.getAnimations().filter(a => a.animationName && a.playState === 'running' && a.effect && a.effect.target && a.effect.target.closest('.fx-grid'));
  return running.length ? [running.length + ' animations of the gallery tiles keep running behind the pop-up'] : [];
})()`);

// Famous effects, desktop run: with an entry's cards scrolled into the middle of the window one by one, each card's preview moves
// (its picture changes within 3 s).
async function famousCardProblems(id) {
  const problems = [];
  const cards = await evaluate(`document.querySelectorAll('#${id} .card').length`);
  if (!cards) return ['no recipe cards'];
  for (let i = 0; i < cards; i++) {
    const card = `document.querySelectorAll('#${id} .card')[${i}]`;
    await evaluate(`(async () => { ${card}.querySelector('.stage').scrollIntoView({ block: 'center', behavior: 'instant' }); await new Promise(r => setTimeout(r, 400)); })()`);
    if (!await famousMoves(`${card}.querySelector('.stage')`, 3000)) problems.push(`the preview of ${await evaluate(`${card}.dataset.slug`)} does not move while on screen`);
  }
  return problems;
}

// Famous effects, desktop run: an entry's Copy prompt, pressed for real in its pop-up, puts exactly that entry's prompt on the
// clipboard (stubbed: a headless run cannot grant it), reads "Copied", says so in its name and shows the message. With extra
// 'refused' the browser refuses the clipboard next: the press copies through the hidden text box (its copy command stubbed to
// report what is selected), so the button reads "Copied" with the message, the text box is gone and keyboard focus is back on
// the button. With extra 'missing' there is no clipboard at all and the copy command fails: the press selects the prompt and
// asks for Ctrl+C.
async function famousCopyProblems(id, extra) {
  const problems = [];
  const copy = `#${id} .copy`;
  const prompt = `document.querySelector('#${id} .fx-prompt').textContent.replace(/\\s+/g, ' ').trim()`;
  const title = `document.querySelector('#${id} h2').textContent`;
  const message = `document.getElementById('toast').classList.contains('show') && document.querySelector('#toast .toast-t').textContent === 'Prompt copied. Paste it into your AI assistant.'`;
  // Before a press the button reads Copy prompt again (its Copied lasts about two seconds), the message of the press before is put
  // away and nothing is selected, so the press has to bring its own.
  const idle = () => evaluate(`(async () => { const btn = document.querySelector('${copy}');
    for (let i = 0; i < 100 && btn.textContent.trim() !== 'Copy prompt'; i++) await new Promise(r => setTimeout(r, 50));
    window.__clipboardGot = null; window.__boxGot = null;
    const t = document.getElementById('toast'); t.classList.remove('show'); t.querySelector('.toast-t').textContent = ''; getSelection().removeAllRanges(); })()`);
  const press = async what => {
    await idle();
    const trouble = await famousClick(copy);
    if (trouble) problems.push(`${what}: ${trouble}`);
    return !trouble;
  };
  // What a press must leave: the copied text is this entry's prompt, the button reads Copied and names the entry, the message shows.
  const verdict = (what, got, more = []) => {
    const wrong = [...more];
    if (!got.same) wrong.push(got.got === null ? 'nothing was copied' : 'the copied text is not this entry\'s prompt');
    if (got.label !== 'Copied') wrong.push(`the button reads "${got.label}", not "Copied"`);
    if (!got.named) wrong.push('the button\'s name does not say Copied the prompt for the entry');
    if (!got.shown) wrong.push('the message did not show');
    if (wrong.length) problems.push(`${what}: ${wrong.join('; ')}`);
  };
  await evaluate(`(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async text => { window.__clipboardGot = text; } }, configurable: true }); })()`);
  if (await press('Copy prompt')) {
    const got = await evaluate(`(async () => {
      for (let i = 0; i < 60 && window.__clipboardGot === null; i++) await new Promise(r => setTimeout(r, 50));
      await new Promise(r => setTimeout(r, 50));
      const btn = document.querySelector('${copy}');
      return { got: window.__clipboardGot, same: window.__clipboardGot === ${prompt}, label: btn.textContent.trim(),
        named: (btn.getAttribute('aria-label') || '') === 'Copied the prompt for ' + ${title}, shown: ${message} };
    })()`);
    verdict('Copy prompt', got);
  }
  if (extra === 'refused') {
    await evaluate(`(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => { throw new DOMException('denied', 'NotAllowedError'); } }, configurable: true });
      document.execCommand = command => { const el = document.activeElement;
        if (command === 'copy' && el && el.tagName === 'TEXTAREA') window.__boxGot = el.value.slice(el.selectionStart, el.selectionEnd);
        return command === 'copy'; }; })()`);
    if (await press('Copy prompt, clipboard refused')) {
      const got = await evaluate(`(async () => { const btn = document.querySelector('${copy}');
        for (let i = 0; i < 60 && window.__boxGot === null; i++) await new Promise(r => setTimeout(r, 50));
        await new Promise(r => setTimeout(r, 50));
        return { got: window.__boxGot, same: window.__boxGot === ${prompt}, label: btn.textContent.trim(),
          named: (btn.getAttribute('aria-label') || '') === 'Copied the prompt for ' + ${title}, shown: ${message},
          boxGone: !document.querySelector('textarea'), focus: document.activeElement === btn }; })()`);
      verdict('Copy prompt, clipboard refused', got, [...got.boxGone ? [] : ['the hidden text box is still there'], ...got.focus ? [] : ['keyboard focus is not back on the button']]);
    }
  }
  if (extra === 'missing') {
    await evaluate(`(() => { Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true }); document.execCommand = () => false; })()`);
    if (await press('Copy prompt, no clipboard')) {
      const keys = await evaluate(`(async () => { const btn = document.querySelector('${copy}');
        for (let i = 0; i < 60 && !btn.textContent.includes('Ctrl+C'); i++) await new Promise(r => setTimeout(r, 50));
        return { label: btn.textContent.trim(), selected: getSelection().toString().replace(/\\s+/g, ' ').trim() === ${prompt} }; })()`);
      if (keys.label !== 'Press Ctrl+C to copy' || !keys.selected) problems.push(`Copy prompt, no clipboard and the text box failing: ${JSON.stringify(keys)} (expected "Press Ctrl+C to copy" and the prompt selected)`);
    }
  }
  return problems;
}

// Famous effects, desktop run: in an entry's open pop-up, Next shows the next entry (the last one's Next shows the first) and
// Previous comes back, each replacing the address (#id, no new step in the history) and putting keyboard focus on the heading.
async function famousStepProblems(id, ids) {
  const problems = [];
  const steps = await evaluate(`history.length`);
  for (const [name, dir, to] of [['Next', 'next', ids[(ids.indexOf(id) + 1) % ids.length]], ['Previous', 'prev', id]]) {
    const trouble = await famousClick(`#fx-dlg [data-fx-nav="${dir}"]`, '');
    if (trouble) { problems.push(`${name}: ${trouble}`); break; }
    await famousWait(`location.hash === '#${to}'`, 2000);
    await sleep(300);
    const s = await famousState();
    if (s.shown.join() !== to) problems.push(`${name} shows ${s.shown.join(', ') || 'no entry'}, not ${to}`);
    else {
      if (s.hash !== '#' + to) problems.push(`after ${name} the address is ${s.hash || 'empty'}, not #${to}`);
      if (s.steps !== steps) problems.push(`${name} added history steps (${steps} before, ${s.steps} after): it should replace the address`);
      if (s.focusId !== to + '-t') problems.push(`after ${name} keyboard focus is on ${s.focus}, not on the heading of ${to}`);
    }
  }
  return problems;
}

// Famous effects: closes an entry's open pop-up with Escape or the Close button (how) and checks what is left: the pop-up is
// closed, keyboard focus is on the link of the entry's tile with the tile at least half in view, the address is plain again, the
// page is unlocked, the entry is back in its list and no frame of Our version is loaded.
async function famousCloseProblems(id, how) {
  const problems = [];
  if (how === 'Escape') await famousKey('Escape', 'Escape', 27);
  else {
    const trouble = await famousClick('#fx-dlg [data-fx-close]', '');
    if (trouble) problems.push(`Close: ${trouble}`);
  }
  if (!await famousWait(`!document.getElementById('fx-dlg').open`, 3000)) {
    problems.push(`${how} did not close the pop-up`);
    await famousShut();
    return problems;
  }
  await famousWait(`location.hash === ''`, 2000); // a pop-up that a tile opened goes back one step in the history
  await sleep(300);
  const s = await famousState();
  const seen = await evaluate(`(() => { const t = document.querySelector('.fx-grid a[href="#${id}"]').closest('.tile'), b = t.getBoundingClientRect();
    return Math.max(0, Math.min(b.bottom, innerHeight) - Math.max(b.top, 0)) / b.height; })()`);
  if (s.href !== '#' + id) problems.push(`after ${how} keyboard focus is on ${s.focus}, not on the link of its tile`);
  else if (seen < .5) problems.push(`after ${how} its tile is only ${Math.round(seen * 100)}% in view`);
  if (s.hash) problems.push(`after ${how} the address is still ${s.hash}`);
  if (s.shown.length) problems.push(`after ${how} ${s.shown.join(', ')} is still in the pop-up`);
  else if (!await evaluate(`!!document.querySelector('.fx-list > section.fx#${id}')`)) problems.push(`after ${how} the entry is not back in its list`);
  if (s.locked) problems.push(`after ${how} the page is still locked behind the pop-up`);
  if (s.frames) problems.push(`after ${how} a frame of Our version is still loaded`);
  return problems;
}

// Famous effects, desktop run: with each tile scrolled into the middle of the window, its picture moves (it changes within 4 s);
// once the last tile is in view, the first tile's picture has stopped, since a tile plays only while it is on screen.
async function famousTilePictureProblems() {
  const ids = await evaluate(`[...document.querySelectorAll('.fx-grid .tile[data-fx-tile]')].map(t => t.dataset.fxTile)`);
  if (!ids.length) return ['no tiles to play'];
  const problems = [];
  for (const id of ids) {
    const tile = `document.querySelector('.fx-grid .tile[data-fx-tile="${id}"]')`;
    await evaluate(`(async () => { ${tile}.scrollIntoView({ block: 'center', behavior: 'instant' }); await new Promise(r => setTimeout(r, 400)); })()`);
    if (!await famousMoves(`${tile}.querySelector('.t-stage')`, 4000)) problems.push(`${id}: the picture of its tile does not move while on screen`);
  }
  const playing = await evaluate(`document.querySelector('.fx-grid .tile[data-fx-tile]').classList.contains('playing')`);
  if (ids.length > 1 && playing) problems.push('the first tile keeps playing while it is off screen');
  return problems;
}

// Famous effects: the pixels that differ by more than 48 (red, green and blue summed) between two captures of the same size
// (base64 PNG), as their share of the picture and the shares of its width and of its height that the box around them takes.
// homeMotionProblems does the same inline for the home page; this copy serves the Famous effects page, so that one stays as it is.
const changedShare = (a, b) => evaluate(`new Promise(done => {
  const load = src => new Promise(resolve => { const img = new Image(); img.onload = () => resolve(img); img.src = 'data:image/png;base64,' + src; });
  Promise.all([load(${JSON.stringify(a)}), load(${JSON.stringify(b)})]).then(([x, y]) => {
    const read = img => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; };
    const p = read(x), q = read(y), w = x.width, h = x.height;
    let changed = 0, left = w, right = -1, top = h, bottom = -1;
    for (let i = 0; i < p.length; i += 4) {
      if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) <= 48) continue;
      const px = (i / 4) % w, py = Math.floor(i / 4 / w);
      changed++; left = Math.min(left, px); right = Math.max(right, px); top = Math.min(top, py); bottom = Math.max(bottom, py);
    }
    done({ share: changed / (w * h), wide: changed ? (right - left + 1) / w : 0, tall: changed ? (bottom - top + 1) / h : 0 });
  });
})`);

// Famous effects, reduced-motion run: the animations that run in the page now (when says when). None may: the tile pictures and the
// recipe card previews are held, and the pop-up opens without sliding.
const famousRunning = when => evaluate(`document.getAnimations().filter(a => a.playState === 'running').map(a => {
  const t = a.effect && a.effect.target, card = t && t.closest && t.closest('.card'), tile = t && t.closest && t.closest('.tile[data-fx-tile]');
  return (a.animationName || a.transitionProperty || 'an animation') + ' on ' + (card ? card.dataset.slug : tile ? tile.dataset.fxTile : t ? t.tagName.toLowerCase() : 'the page');
})`).then(found => (found.length ? [`reduced motion: ${found.length} animations run ${when} (${[...new Set(found)].slice(0, 8).join(', ')})`] : []));

// Famous effects, reduced-motion run: a picture holds a still frame that shows something (the home check's pixel test): the box
// captured as it is and again with the contents of its picture hidden (its dark box stays) must differ in at least 0.3% of its
// pixels, inside a box of at least 1% of it. box and picture are expressions that find the two in the page. Says what it found,
// or '' when the picture shows something.
async function famousStillShows(box, picture) {
  const frames = n => `new Promise(done => { let left = ${n}; const tick = () => (--left ? requestAnimationFrame(tick) : done()); requestAnimationFrame(tick); })`;
  await evaluate(`(async () => { ${box}.scrollIntoView({ block: 'center', behavior: 'instant' }); await ${frames(2)}; })()`);
  const drawn = await famousShot(box);
  await evaluate(`(async () => { for (const el of ${picture}.children) el.style.visibility = 'hidden'; await ${frames(2)}; })()`);
  const bare = await famousShot(box);
  await evaluate(`{ for (const el of ${picture}.children) el.style.visibility = ''; }`);
  const seen = await changedShare(drawn, bare);
  return seen.share < .003 || seen.wide * seen.tall < .01 ? `${(seen.share * 100).toFixed(2)}% of the stage, in a box of ${Math.round(seen.wide * 100)}% × ${Math.round(seen.tall * 100)}%` : '';
}

// Famous effects, reduced-motion phone run, in the gallery: nothing runs (every animation in the page is paused), neither at once
// nor once every tile has been on screen, and every tile picture holds a still frame that shows something.
async function famousTileStillProblems() {
  const problems = [...await famousRunning('at once')];
  const ids = await evaluate(`[...document.querySelectorAll('.fx-grid .tile[data-fx-tile]')].map(t => t.dataset.fxTile)`);
  if (!ids.length) return [...problems, 'reduced motion: no tiles'];
  const empty = [];
  for (const id of ids) {
    const tile = `document.querySelector('.fx-grid .tile[data-fx-tile="${id}"]')`;
    const found = await famousStillShows(`${tile}.querySelector('.t-stage')`, `${tile}.querySelector('.gp')`);
    if (found) empty.push(`${id} (${found})`);
  }
  if (empty.length) problems.push(`reduced motion: ${empty.length} tile pictures show nothing: ${empty.join(', ')}`);
  problems.push(...await famousRunning('once every tile has been on screen'));
  return problems;
}

// Famous effects, reduced-motion phone run, in an entry's pop-up: each recipe card holds a still frame that shows something, and
// nothing runs once every card has been on screen.
async function famousCardStillProblems(id) {
  const cards = await evaluate(`document.querySelectorAll('#${id} .card').length`);
  if (!cards) return ['reduced motion: no recipe cards'];
  const empty = [];
  for (let i = 0; i < cards; i++) {
    const card = `document.querySelectorAll('#${id} .card')[${i}]`;
    const found = await famousStillShows(`${card}.querySelector('.stage')`, `${card}.querySelector('.pv')`);
    if (found) empty.push(`${await evaluate(`${card}.dataset.slug`)} (${found})`);
  }
  return [...empty.length ? [`reduced motion: ${empty.length} previews show nothing: ${empty.join(', ')}`] : [], ...await famousRunning('in the pop-up once every card has been on screen')];
}

// Famous effects, reduced-motion phone run: the stage of Our version in an entry's open pop-up holds still: two pictures of it
// 1.5 s apart are equal (taken once the frame has loaded; under reduced motion Our version makes no run on arrival, and a loop
// starts held).
async function famousVersionStillProblems(id) {
  const stage = `document.querySelector('#${id} .fx-version .fx-stage')`;
  await evaluate(`document.getElementById('fx-dlg').scrollTop = 0`);
  await sleep(500);
  const first = await famousShot(stage);
  await sleep(1500);
  return await famousShot(stage) === first ? [] : ['reduced motion: the stage of Our version moves (two pictures 1.5 s apart differ)'];
}

// Famous effects, reduced-motion phone run: an entry's Copy prompt, pressed for real in its pop-up, copies (the clipboard stubbed),
// reads "Copied" and shows the message where it stands: no change of position runs on it and it is not offset.
async function famousCopyMotionProblems(id) {
  await evaluate(`(() => { window.__clipboardGot = null; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async text => { window.__clipboardGot = text; } }, configurable: true }); })()`);
  const trouble = await famousClick(`#${id} .copy`);
  if (trouble) return [`reduced motion, Copy prompt: ${trouble}`];
  const copy = await evaluate(`(async () => { const t = document.getElementById('toast');
    for (let i = 0; i < 60 && !t.classList.contains('show'); i++) await new Promise(r => setTimeout(r, 50));
    return { label: document.querySelector('#${id} .copy').textContent.trim(), copied: window.__clipboardGot !== null, shown: t.classList.contains('show'),
      sliding: t.getAnimations().filter(a => a.transitionProperty === 'transform' || a.animationName).length, offset: Math.round(new DOMMatrix(getComputedStyle(t).transform).m42) }; })()`);
  if (copy.label !== 'Copied' || !copy.copied || !copy.shown || copy.sliding || copy.offset) {
    return [`reduced motion, Copy prompt: ${JSON.stringify(copy)} (expected "Copied" and the message shown in place, with no slide)`];
  }
  return [];
}

// Famous effects: everything the run checks about one entry, in its pop-up, opened from its tile by the keyboard. Every setup:
// the open state, the layout of the pop-up, the frame of Our version (loads, logs nothing, nothing in it scrolls), where the entry
// does not start on scroll the wheel (or, on phones, a finger) over it scrolling the pop-up, and Escape. The desktop run (setup.moves)
// adds the tiles behind it holding still, Our version's player, the recipe card previews, Copy prompt (the first entry again with
// the clipboard refused, the second with none), Next and Previous, and Close in place of Escape (but for the first entry with Our
// version, which keeps Escape). The reduced-motion run adds the held recipe cards, the held stage of Our version and Copy prompt's
// message in place (the first entry's).
async function famousEntryProblems(id, ids, first, setup) {
  const problems = [];
  if (!await famousOpen(id, problems)) return problems;
  const entry = await evaluate(`({ start: document.getElementById('${id}').dataset.fxStart, version: !!document.querySelector('#${id} .fx-version iframe') })`);
  problems.push(...await famousList(famousPopupCheck(id)));
  const frame = entry.version ? await famousFrameProblems(id, entry.start) : null;
  if (frame) problems.push(...frame.problems);
  const playable = !!frame && frame.loaded && !frame.problems.length;
  // The wheel (or finger) over the stage comes last of the steps that look at the stage: a pointer or a finger on it is something
  // the version answers (a card, a note, a trail), and its answer must not count as a stage that moves.
  const scrolls = !!frame && frame.loaded && entry.start !== 'scroll';
  if (setup.moves) {
    problems.push(...await famousBehindProblems());
    if (playable) problems.push(...await famousVersionProblems(id, entry.start));
    problems.push(...await famousCardProblems(id));
    const at = ids.indexOf(id);
    problems.push(...await famousCopyProblems(id, at === 0 ? 'refused' : at === 1 ? 'missing' : ''));
    if (scrolls) problems.push(...await famousScrollProblems(id, false));
    problems.push(...await famousStepProblems(id, ids));
  }
  if (setup.reduce) {
    if (playable) problems.push(...await famousVersionStillProblems(id));
    problems.push(...await famousCardStillProblems(id));
    if (id === ids[0]) problems.push(...await famousCopyMotionProblems(id));
  }
  if (scrolls && !setup.moves) problems.push(...await famousScrollProblems(id, !!setup.mobile));
  problems.push(...await famousCloseProblems(id, setup.moves && id !== first ? 'Close' : 'Escape'));
  return problems;
}

// Famous effects: the pop-up of the entries (see famousEntryProblems): every entry in the desktop and the reduced-motion runs, at
// the other setups the first entry with an Our version block, else the first. A step that throws fails that entry alone.
async function famousPopupProblems(setup) {
  const ids = await evaluate(`[...document.querySelectorAll('section.fx')].map(s => s.id)`);
  if (!ids.length) return ['no entries to open'];
  const first = await evaluate(`(document.querySelector('section.fx:has(.fx-version)') || document.querySelector('section.fx')).id`);
  const problems = [];
  for (const id of setup.moves || setup.reduce ? ids : [first]) {
    let found;
    try { found = await famousEntryProblems(id, ids, first, setup); }
    catch (err) { found = [`check failed: ${err.message}`]; await famousShut(); }
    problems.push(...found.map(p => `${id}: ${p}`));
  }
  return problems;
}

// Famous effects, the gallery itself: the desktop run watches each tile's picture move; the reduced-motion run checks that
// nothing moves and every picture holds a still frame.
async function famousGalleryProblems(setup) {
  if (setup.moves) return famousTilePictureProblems();
  if (setup.reduce) return famousTileStillProblems();
  return [];
}

// Famous effects, desktop run: the browser's Back closes a pop-up that a tile opened (focus returns to the tile, the address is
// plain again); an address with an entry's name, opened as a new visit (famous/#<id>, the last entry's), opens that entry with
// keyboard focus on its heading, and closing it leaves the plain address.
async function famousArrivalProblems() {
  const problems = [];
  const ids = await evaluate(`[...document.querySelectorAll('section.fx')].map(s => s.id)`);
  if (!ids.length) return ['no entries to arrive at'];
  const first = ids[0], last = ids[ids.length - 1];
  const opening = [];
  if (!await famousOpen(first, opening)) problems.push(`Back: ${first} did not open (${opening.join('; ')})`);
  else {
    await evaluate(`history.back()`);
    if (!await famousWait(`!document.getElementById('fx-dlg').open`, 3000)) {
      problems.push('the browser Back did not close the pop-up');
      await famousShut();
    } else {
      await sleep(300);
      const s = await famousState();
      if (s.hash) problems.push(`after the browser Back the address is still ${s.hash}`);
      if (s.href !== '#' + first) problems.push(`after the browser Back keyboard focus is on ${s.focus}, not on the link of its tile`);
      if (s.shown.length || s.locked || s.frames) problems.push('after the browser Back the pop-up left something behind (an entry, the page lock or a frame)');
    }
  }
  await famousLoad('about:blank');
  if (!await famousLoad(`${BASE}/famous/#${last}`)) problems.push(`famous/#${last} did not finish loading`);
  await famousWait(`document.getElementById('fx-dlg').open`, 3000);
  await sleep(600); // the page puts keyboard focus on the heading once it has loaded
  const s = await famousState();
  if (!s.open || s.shown.join() !== last) problems.push(`arriving at famous/#${last} ${s.open ? `shows ${s.shown.join(', ') || 'no entry'}` : 'did not open the pop-up'}`);
  else {
    if (s.focusId !== last + '-t') problems.push(`arriving at famous/#${last} leaves keyboard focus on ${s.focus}, not on its heading`);
    problems.push(...(await famousCloseProblems(last, 'Escape')).map(p => `arriving at famous/#${last}: ${p}`));
  }
  return problems;
}

// The end of the run, done once: after the last page, after Ctrl+C and after an error outside the main flow.
let cleaning = null;
function cleanUp() {
  cleaning ??= (async () => {
    if (ws) ws.close();
    stopChrome();
    await Promise.race([chromeExited, sleep(5000)]);
    await removeProfile();
  })();
  return cleaning;
}
// Ctrl+C (or a closed terminal) and an error thrown outside the main flow, in a socket listener for one, skip the finally
// below and would leave Chrome running and the profile unnamed. So the run stops where it is (send() no longer answers, which
// keeps the pages still to come from failing one after the other), the same cleanup runs, and the exit code is 1.
async function abort(what) {
  aborting = true;
  console.error(what);
  await cleanUp().catch(() => {});
  process.exit(1);
}
for (const signal of ['SIGINT', 'SIGTERM', 'SIGBREAK', 'SIGHUP']) process.on(signal, () => abort(`Interrupted (${signal}).`));
process.on('uncaughtException', err => abort(err?.stack || String(err)));

let failures = 0;
try {
  ws = new WebSocket(await pageSocket());
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', () => reject(new Error('Could not connect to Chrome')), { once: true });
  });
  ws.addEventListener('message', event => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); } else listeners.forEach(fn => fn(msg));
  });
  ws.addEventListener('close', () => failPending('Chrome closed the connection'));

  listeners.add(msg => {
    if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
    if (msg.method === 'Runtime.consoleAPICalled' && (msg.params.type === 'error' || msg.params.type === 'warning')) {
      errors.push(msg.params.args.map(a => a.value ?? a.description).join(' '));
    }
    if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') errors.push(msg.params.entry.text + ' ' + (msg.params.entry.url || ''));
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: TIMERS });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: RECORD });
  if (pages.includes('home') || pages.includes('famous/')) for (const source of [STARS, BAR]) await send('Page.addScriptToEvaluateOnNewDocument', { source });

  for (const page of pages) {
    const parts = page.replace(/\/$/, '').split('/');
    const home = page === 'home';
    const famous = page === 'famous/';
    const name = home ? 'home' : parts.length > 1 ? `${parts[parts.length - 2].slice(0, 2)}-${parts[parts.length - 1]}` : parts[0];
    for (const setup of SETUPS) {
      errors.length = 0;
      const problems = [];
      try {
        await send('Emulation.setDeviceMetricsOverride', { width: setup.width, height: setup.height, deviceScaleFactor: setup.scale || 1, mobile: !!setup.mobile });
        await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: setup.reduce ? 'reduce' : 'no-preference' }] });
        let onLoad;
        const loaded = new Promise(resolve => {
          onLoad = msg => { if (msg.method === 'Page.loadEventFired') resolve(); };
          listeners.add(onLoad);
        });
        await send('Page.navigate', { url: home ? `${BASE}/` : `${BASE}/${page}` });
        try { await withTimeout(loaded, LOAD_TIMEOUT); } catch { problems.push(`page did not finish loading within ${LOAD_TIMEOUT / 1000} s`); }
        listeners.delete(onLoad);
        await sleep(2000);
        const result = await evaluate(home ? homeCheck(!!setup.firstScreen) : famous ? famousCheck(!!setup.firstScreen) : CHECK);
        problems.push(...result.problems);
        if (!home && !famous) {
          if (result.kind === 'once' && result.loop !== null && !setup.reduce && !result.loop) {
            problems.push('did not start playing on arrival (Loop is off)');
          }
          // Under reduced motion Loop and Slow motion must be shown switched off and unable to be switched on.
          if (setup.reduce) {
            for (const s of result.switches) {
              if (s.checked) problems.push(`${s.name} is on under reduced motion`);
              else if (!s.disabled) problems.push(`${s.name} can be switched on under reduced motion`);
            }
          }
        }
        const shot = await send('Page.captureScreenshot', { format: 'png' });
        writeFileSync(join(OUT, `${name}-${setup.name}.png`), Buffer.from(shot.data, 'base64'));
        if (setup.full) {
          const { cssContentSize } = await send('Page.getLayoutMetrics');
          const full = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true,
            clip: { x: 0, y: 0, width: setup.width, height: Math.ceil(cssContentSize.height), scale: 1 } });
          writeFileSync(join(OUT, `${name}-${setup.name}-full.png`), Buffer.from(full.data, 'base64'));
        }
        if (!home && !famous) {
          if (setup.moves && !setup.reduce && result.kind === 'once') problems.push(...await movementProblems());
          if (result.kind === 'loop' && (setup.moves || setup.reduce)) problems.push(...await loopProblems(!!setup.reduce));
          if (result.kind === 'do' && (setup.moves || setup.reduce)) problems.push(...await demoProblems(!!setup.reduce));
          if (result.kind === 'scroll' && (setup.moves || setup.reduce)) problems.push(...await scrollProblems(!!setup.reduce));
          problems.push(...await modeProblems(name, setup, result.kind));
          if (setup.moves || setup.reduce) problems.push(...await topLinkProblems(!!setup.reduce));
        }
        if (home) {
          problems.push(...await filterProblems(setup));
          if (setup.moves) problems.push(...await homeViewProblems());
          if (setup.name === 'phone') problems.push(...await homePhoneProblems());
          if (setup.name === 'phone-reduced') problems.push(...await homeMotionProblems());
          if (setup.moves) problems.push(...await homeCopyProblems());
          problems.push(...await searchProblems(name, setup));
          if (setup.moves) problems.push(...await searchDesktopProblems());
          problems.push(...await barProblems(`${BASE}/?view=all`, setup));
          problems.push(...await topLinkProblems(!!setup.reduce));
        }
        if (famous) {
          problems.push(...await famousGalleryProblems(setup));
          problems.push(...await famousPopupProblems(setup));
          if (setup.moves) problems.push(...await famousArrivalProblems());
          problems.push(...await barProblems(`${BASE}/famous/`, setup));
          problems.push(...await topLinkProblems(!!setup.reduce));
        }
      } catch (err) {
        problems.push(`check failed: ${err.message}`);
      }
      problems.push(...errors.map(e => 'console: ' + e));
      if (problems.length) failures++;
      console.log(`${problems.length ? 'FAIL' : 'ok  '} ${name} ${setup.name}${problems.length ? ' — ' + problems.join('; ') : ''}`);
    }
  }
  console.log(`Screenshots: ${OUT}`);
} catch (err) {
  console.error(err.message);
  failures++;
} finally {
  await cleanUp();
}
process.exit(failures ? 1 : 0);
