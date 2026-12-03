#!/usr/bin/env node
// Writes each animation page's What it is text and Similar animations cards from its README.md into its index.html: a
// development tool, not part of the site. Both are then in the HTML a search engine or a visitor first gets, where the shared
// script (assets/js/demo-page.js) used to fetch the README and fill them in after the page had loaded.
// Run it from the repo root after adding a page, or after changing the What it is or See also section of a page's README.
// tests/pages.test.js fails until then.
// Usage: node tools/bake-readme.mjs
//   For every page folder animations/<category>/<slug>/ (one that holds an index.html) it reads README.md and, with
//   readmeParts() of the shared script, writes:
//   - into <div class="hb-what-text">, the README's What it is as paragraphs, in place of the line that links README.md;
//   - into <div class="hb-rel-list">, one card for each See also line; and it takes `hidden` off <section class="hb-related">
//     when there is a card (and puts it there when there is none).
//   readmeParts() is also what a page that has not been written in fills itself with when it fetches its README, so the two
//   cannot drift apart. Nothing else in a page changes, its line endings included. Only the pages whose text changed are
//   written; each one is printed with what changed, then the totals. Running it twice changes nothing.
//   bakePage(html, md), exported for the tests, returns the page's text with both parts written in and writes nothing.
// Exit code 1 when a page folder has no README.md, a README has no What it is, or a page does not hold each of the three
// elements once; the other pages are still written.
import { existsSync, readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { readmeParts } = createRequire(import.meta.url)('../assets/js/demo-page.js');

const WHAT = '<div class="hb-what-text">', LIST = '<div class="hb-rel-list">';
const SECTION = /<section class="hb-related"([^>]*)>/g;

// Where the inside of the page's one `open` element starts and ends: from its opening tag to the first </div> after it.
// Neither element ever holds a <div> of its own, so that </div> is its own.
function inside(html, open) {
  const at = html.indexOf(open);
  if (at < 0 || at !== html.lastIndexOf(open)) throw new Error(`the page must hold ${open} once`);
  const from = at + open.length, to = html.indexOf('</div>', from);
  if (to < 0 || html.slice(from, to).includes('<div')) throw new Error(`${open} must be closed by its own </div>, with no <div> inside it`);
  return [from, to];
}
// The opening tag of the page's Similar animations section, as a match: [tag, its attributes after the class].
function sectionTag(html) {
  const found = [...html.matchAll(SECTION)];
  if (found.length !== 1) throw new Error('the page must hold <section class="hb-related"> once');
  return found[0];
}
// What a page holds now: { what, related } as readmeParts() names them, and whether Similar animations is hidden.
export function writtenParts(html) {
  const [a, b] = inside(html, WHAT), [c, d] = inside(html, LIST);
  return { what: html.slice(a, b), related: html.slice(c, d), hidden: /\shidden(?=[\s=]|$)/.test(sectionTag(html)[1]) };
}
// The page with its README's What it is and Similar animations written in. The text is cut and joined, never passed through
// a replacement pattern, so a "$" in a README stays a "$".
export function bakePage(html, md) {
  const { what, related } = readmeParts(md);
  if (!what) throw new Error('README.md has no What it is');
  const section = sectionTag(html), shown = section[1].replace(/\s+hidden(?:="[^"]*")?(?=\s|$)/g, '');
  let out = html.slice(0, section.index) + `<section class="hb-related"${shown}${related ? '' : ' hidden'}>` +
    html.slice(section.index + section[0].length);
  for (const [open, inner] of [[WHAT, what], [LIST, related]]) {
    const [from, to] = inside(out, open);
    out = out.slice(0, from) + inner + out.slice(to);
  }
  return out;
}
// The page folders under root as 'animations/<category>/<slug>/', in name order: every folder there that holds an index.html.
export function pageFolders(root) {
  const folders = dir => readdirSync(join(root, dir), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort();
  return folders('animations').flatMap(cat => folders(`animations/${cat}`).map(slug => `animations/${cat}/${slug}/`))
    .filter(folder => existsSync(join(root, folder, 'index.html')));
}

// Run as a command, not imported by the tests. The command's path is compared with its real path, so a run through a
// junction or a link counts too.
const self = (() => { try { return realpathSync(process.argv[1]); } catch { return ''; } })();
if (self.toLowerCase() === fileURLToPath(import.meta.url).toLowerCase()) {
  const ROOT = fileURLToPath(new URL('..', import.meta.url));
  const folders = pageFolders(ROOT), problems = [];
  let written = 0;
  for (const folder of folders) {
    try {
      const file = join(ROOT, folder, 'index.html'), readme = join(ROOT, folder, 'README.md');
      if (!existsSync(readme)) throw new Error('no README.md');
      const old = readFileSync(file, 'utf8'), text = bakePage(old, readFileSync(readme, 'utf8'));
      if (text === old) continue;
      const before = writtenParts(old), after = writtenParts(text);
      const cards = after.related.split('<a class="hb-rel"').length - 1;
      const changed = [before.what !== after.what ? 'What it is' : '',
        before.what === after.what || before.related !== after.related || before.hidden !== after.hidden ? `Similar animations (${cards})` : ''];
      writeFileSync(file, text);
      written++;
      console.log(`${folder}index.html: ${changed.filter(Boolean).join(' and ')} written`);
    } catch (err) {
      problems.push(`${folder}: ${err.message}`);
    }
  }
  console.log(`${folders.length} pages: ${written} written, ${folders.length - written - problems.length} as they were`);
  if (problems.length) {
    console.error(`${problems.length} not written:\n${problems.join('\n')}`);
    process.exitCode = 1;
  }
}
