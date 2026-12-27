#!/usr/bin/env node
// Builds every page from _content/ and data/glossary.json. Run: node build.js
'use strict';
const fs = require('fs');
const path = require('path');
const { AUTHOR, esc, page, sitemap } = require('./lib/layout.js');
const terms = require('./data/glossary.json');
const { GROUPS, GUIDES } = require('./data/pages.js');
const FIGURES = require('./data/figures.js');

const CHECKED = '2026-12-27';
const site = {
  name: 'Learn AI',
  base: 'https://learnai.arnav.au/',
  nav: [['How AI works', 'how-ai-works.html'], ['AI stack', 'ai-stack.html'], ['AI agents', 'ai-agents.html'], ['Threats', 'ai-threats.html'], ['Glossary', 'glossary.html']],
  foot: '<p>Learn AI is a free guide by <a href="https://arnav.au/">Arnav Sharma</a>, a cybersecurity architect. Content last checked on 27 December 2026.</p>',
};
const written = [];
function write(p) {
  const file = path.join(__dirname, p.path);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, page(site, p));
  if (!p.noindex) written.push(p.path);
}
const slug = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const groupFile = (g) => `glossary/${g}.html`;
const termLink = (t, up = '') => `${up}${groupFile(t.group)}#${slug(t.term)}`;

const seen = new Set();
for (const t of terms) {
  if (seen.has(slug(t.term))) throw new Error(`Two terms share an anchor: ${t.term}`);
  if (!GROUPS.some((g) => g.id === t.group)) throw new Error(`Unknown group for ${t.term}`);
  seen.add(slug(t.term));
}

write({
  path: 'index.html',
  title: 'Learn AI: How AI, LLMs and AI Agents Work in Plain English',
  description: `A free, plain-English guide to AI: how LLMs, RAG and agents work, the main security threats, and a glossary of ${terms.length} AI terms.`,
  schema: [{ '@type': 'WebSite', name: site.name, url: site.base, author: AUTHOR }],
  body: `<h1>How AI works, in plain English</h1>
<p class="lede">Short guides to AI models, retrieval, agents and AI security, with everyday examples. No maths needed.</p>
<form class="search" action="glossary.html" role="search"><input aria-label="Search the AI glossary" name="q" type="search" placeholder="Look up a term, such as RAG or token"><button class="btn" type="submit">Search</button></form>
<div class="two"><div class="read">${FIGURES.answer}<h2>Guides</h2>
<dl class="facts">${GUIDES.map((g) => `<dt><a href="${g.file}">${esc(g.name)}</a></dt><dd>${esc(g.short)}</dd>`).join('')}</dl>
<h2>New to AI?</h2>
<p>Read <a href="how-ai-works.html">how AI works</a> from top to bottom. It takes about ten minutes and explains the words that the other pages use. If you work in security, go to <a href="ai-threats.html">AI security threats</a> next.</p>
</div><aside class="side"><h2>Glossary by topic</h2><ul>${GROUPS.map((g) => `<li><a href="${groupFile(g.id)}">${esc(g.name)}</a></li>`).join('')}</ul></aside></div>`,
  scripts: ['assets/moved.js'],
});

for (const g of GUIDES) {
  const source = fs.readFileSync(path.join(__dirname, '_content', g.file), 'utf8');
  const body = source.replace(/<!-- fig:(\w+) -->/g, (m, name) => {
    if (!FIGURES[name]) throw new Error(`Unknown figure ${name} in ${g.file}`);
    if (name !== 'stack') return FIGURES[name];
    // The stack takes its layers from the headings on the page, top layer first
    return FIGURES.stack([...source.matchAll(/<h2 id="([^"]+)">(\d\. .*?)<\/h2>\s*<p>(.*?)<\/p>/g)].map((x) => x.slice(1)).reverse());
  });
  const parts = [...body.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)];
  const next = GUIDES[GUIDES.indexOf(g) + 1];
  write({
    path: g.file,
    nav: g.file,
    title: g.title,
    description: g.description,
    crumbs: [['Learn AI', ''], [g.name, g.file]],
    schema: [{ '@type': 'TechArticle', headline: g.h1, url: site.base + g.file, author: AUTHOR, dateModified: CHECKED }],
    body: `<h1>${esc(g.h1)}</h1>
<p class="lede">${esc(g.lede)}</p>
<div class="two"><div class="read">
${body.trim()}
${next ? `<p>Next: <a href="${next.file}">${esc(next.name)}</a></p>` : ''}
</div><aside class="side"><h2>On this page</h2><ul>${parts.map((m) => `<li><a href="#${m[1]}">${m[2]}</a></li>`).join('')}</ul></aside></div>`,
  });
}

for (const g of GROUPS) {
  const list = terms.filter((t) => t.group === g.id);
  const file = groupFile(g.id);
  write({
    path: file,
    nav: 'glossary.html',
    title: `${g.title} | Learn AI`,
    description: `${list.length} ${g.about} explained in plain English, including ${g.include}.`,
    crumbs: [['Learn AI', ''], ['Glossary', 'glossary.html'], [g.name, file]],
    schema: [{
      '@type': 'DefinedTermSet',
      name: g.title,
      url: site.base + file,
      hasDefinedTerm: list.map((t) => ({ '@type': 'DefinedTerm', name: t.term, description: t.explanation, url: `${site.base}${file}#${slug(t.term)}` })),
    }],
    body: `<h1>${esc(g.title)}</h1>
<p class="lede">${esc(g.lede)}</p>
<ul class="cols">${list.map((t) => `<li><a href="#${slug(t.term)}">${esc(t.term)}</a></li>`).join('')}</ul>
<div class="read">
${list.map((t) => `<section id="${slug(t.term)}"><h2 class="term">${esc(t.term)}</h2><p>${esc(t.explanation)}</p>${t.example ? `<p><strong>Example:</strong> ${esc(t.example)}</p>` : ''}${t.why ? `<p><strong>Why it matters:</strong> ${esc(t.why)}</p>` : ''}</section>`).join('\n')}
</div>
<h2>Other topics</h2><p>${GROUPS.filter((x) => x !== g).map((x) => `<a href="${x.id}.html">${esc(x.name)}</a>`).join(', ')}</p>`,
  });
}

const letters = {};
for (const t of terms) {
  const l = /^[a-z]/i.test(t.term) ? t.term[0].toUpperCase() : '0-9';
  (letters[l] = letters[l] || []).push(t);
}
const keys = Object.keys(letters).sort();
write({
  path: 'glossary.html',
  nav: 'glossary.html',
  title: `AI Glossary: ${terms.length} AI Terms in Plain English | Learn AI`,
  description: `Look up ${terms.length} AI terms, from attention and RAG to prompt injection and the EU AI Act. Each has a plain-English meaning, and most have an example.`,
  crumbs: [['Learn AI', ''], ['Glossary', 'glossary.html']],
  body: `<h1>AI glossary</h1>
<p class="lede">${terms.length} AI terms in plain English. Search here, or browse by letter or topic.</p>
<form class="search" id="find" role="search"><input id="q" aria-label="Search terms" name="q" type="search" placeholder="Search terms and meanings" autocomplete="off"></form>
<p class="meta" id="count" role="status">${terms.length} terms</p>
<p class="letters" id="letters">${keys.map((k) => `<a href="#letter-${k}">${k}</a>`).join(' ')}</p>
<p id="none" hidden>No term matches. Try a shorter word.</p>
<div id="terms">
${keys.map((k) => `<section id="letter-${k}"><h2>${k}</h2><dl class="facts wide">${letters[k].map((t) => `<div class="row"><dt><a href="${termLink(t)}">${esc(t.term)}</a></dt><dd>${esc(firstSentence(t.explanation))}</dd></div>`).join('\n')}</dl></section>`).join('\n')}
</div>
<h2>Browse by topic</h2><ul class="cols">${GROUPS.map((g) => `<li><a href="${groupFile(g.id)}">${esc(g.name)}</a></li>`).join('')}</ul>`,
  scripts: ['assets/glossary.js'],
});

function firstSentence(s) {
  const m = s.match(/^.{25,}?[.!?](?=\s+[A-Z])/);
  return m ? m[0] : s;
}

write({
  path: '404.html',
  noindex: true,
  title: 'Page not found | Learn AI',
  description: 'This page does not exist.',
  body: '<h1>Page not found</h1><p>Try the <a href="/">home page</a> or the <a href="/glossary.html">glossary</a>.</p>',
});
fs.writeFileSync(path.join(__dirname, 'sitemap.xml'), sitemap(site, written, CHECKED));
fs.writeFileSync(path.join(__dirname, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.base}sitemap.xml\n`);
console.log(`${written.length} pages, ${terms.length} terms`);
