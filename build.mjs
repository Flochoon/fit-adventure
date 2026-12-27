// Site public de Sol Fragments (GitHub Pages, dossier docs/) : politique de confidentialité et suppression de compte,
// en français et en anglais, construites depuis textes/*.md. HTML statique, polices du jeu hébergées sur place. Un seul
// script (compte.js), sur les deux pages de suppression, qui ne parle qu'au serveur du jeu. Lancer : node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(root, 'docs');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = (s) =>
  esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\[(.+?)\]\(\.\/(.+?)\.md\)/g, '<a href="$2.html">$1</a>')
    .replace(/\[(.+?)\]\((https?:\/\/.+?)\)/g, '<a href="$2">$1</a>')
    .replace(/([\w.+-]+@[\w-]+\.[\w.]+)/g, '<a href="mailto:$1">$1</a>')
    .replace(/(^|[\s(])(www\.cnil\.fr)/g, '$1<a href="https://$2">$2</a>');

const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Formulaire « recevoir un lien » (ligne {{compte}} d'un texte), animé par compte.js. */
const accountForm = (fr) => `<form id="demande" novalidate>
<label for="email">${fr ? 'Adresse e-mail du compte' : 'Account email address'}</label>
<input id="email" name="email" type="email" autocomplete="email" autocapitalize="none" spellcheck="false" required placeholder="${fr ? 'ton@email.fr' : 'you@email.com'}">
<button class="bouton principal" disabled>${fr ? 'Recevoir le lien' : 'Send me the link'}</button>
<p id="demande-erreur" class="erreur" role="alert"></p>
<noscript><p class="note">${fr ? 'Active JavaScript dans ton navigateur pour utiliser ce formulaire.' : 'Turn on JavaScript in your browser to use this form.'}</p></noscript>
</form>\n`;

function render(md, lang) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  let html = '';
  let title = '';
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    if (l === '{{compte}}') { html += accountForm(lang === 'fr'); i++; continue; }
    if (l.startsWith('# ')) { title = l.slice(2); html += `<h1>${inline(title)}</h1>\n`; i++; continue; }
    if (l.startsWith('### ')) { html += `<h3>${inline(l.slice(4))}</h3>\n`; i++; continue; }
    if (l.startsWith('## ')) { html += `<h2 id="${slug(l.slice(3))}">${inline(l.slice(3))}</h2>\n`; i++; continue; }
    if (l.startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) rows.push(lines[i++]);
      const cells = (r) => r.slice(1, -1).split(' | ').map((c) => c.trim().replace(/^\| ?| ?\|$/g, ''));
      html += '<div class="table"><table>\n<thead><tr>' + cells(rows[0]).map((c) => `<th>${inline(c)}</th>`).join('') + '</tr></thead>\n<tbody>\n';
      const heads = cells(rows[0]);
      for (const r of rows.slice(2)) html += '<tr>' + cells(r).map((c, k) => `<td data-label="${esc(heads[k])}">${inline(c)}</td>`).join('') + '</tr>\n';
      html += '</tbody></table></div>\n';
      continue;
    }
    const ordered = /^\d+\. /.test(l);
    if (ordered || l.startsWith('- ')) {
      const items = [];
      while (i < lines.length && (/^\d+\. /.test(lines[i]) || lines[i].startsWith('- ') || /^ {2,}\S/.test(lines[i]))) {
        if (/^ {2,}\S/.test(lines[i])) items[items.length - 1] += ' ' + lines[i].trim();
        else items.push(lines[i].replace(/^(\d+\. |- )/, ''));
        i++;
      }
      const tag = ordered ? 'ol' : 'ul';
      html += `<${tag}>\n` + items.map((t) => `<li>${inline(t)}</li>`).join('\n') + `\n</${tag}>\n`;
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#|\||- |\d+\. |\{\{)/.test(lines[i])) para.push(lines[i++].trim());
    html += `<p>${inline(para.join(' '))}</p>\n`;
  }
  return { title, html };
}

const css = `
@font-face { font-family: Forum; src: url(fonts/forum.ttf); font-display: swap; }
@font-face { font-family: Alegreya Sans; src: url(fonts/alegreya-sans.ttf); font-display: swap; }
@font-face { font-family: Alegreya Sans; src: url(fonts/alegreya-sans-bold.ttf); font-weight: 700; font-display: swap; }
@font-face { font-family: Alegreya Sans; src: url(fonts/alegreya-sans-italic.ttf); font-style: italic; font-display: swap; }
:root { --night: #0C2023; --ink: #F2EBDD; --dim: #B7C0B4; --gold: #D8B46A; --crystal: #A9E4EA; --ember: #FFB184; --gold-dim: #8C7444; --seam: #3A4A40; }
* { box-sizing: border-box; }
html { background: var(--night); }
body { margin: 0; min-height: 100vh; color: var(--ink); font: 18px/1.6 'Alegreya Sans', system-ui, sans-serif;
  background: linear-gradient(180deg, var(--night) 0%, #0F1C1D 55%, #1C1812 100%); }
header { display: flex; align-items: center; gap: 14px; max-width: 760px; margin: 0 auto; padding: 28px 22px 0; }
header img { width: 48px; height: 48px; border-radius: 12px; }
header a { color: var(--gold); font: 26px Forum, serif; letter-spacing: .02em; text-decoration: none; }
nav { margin-left: auto; font-size: 15px; text-align: right; }
nav a { color: var(--dim); font: inherit; letter-spacing: 0; }
main { max-width: 760px; margin: 0 auto; padding: 8px 22px 64px; }
h1, h2, h3 { font-family: Forum, serif; font-weight: 400; color: var(--gold); line-height: 1.2; }
h1 { font-size: 40px; margin: 28px 0 8px; }
h2 { font-size: 27px; margin: 44px 0 10px; padding-top: 22px; border-top: 1px solid var(--seam); }
h3 { font-size: 21px; margin: 28px 0 8px; color: var(--ink); }
p, li { color: var(--ink); }
em { color: var(--dim); }
strong { color: #FFF8EA; }
a { color: var(--gold); text-underline-offset: 3px; }
ol, ul { padding-left: 24px; }
li { margin: 6px 0; }
li::marker { color: var(--gold-dim); }
.table { overflow-x: auto; margin: 14px 0; border: 1px solid var(--gold-dim); border-radius: 10px; }
table { border-collapse: collapse; width: 100%; font-size: 16px; }
th, td { text-align: left; vertical-align: top; padding: 10px 14px; border-bottom: 1px solid var(--seam); }
th { font-weight: 700; color: var(--gold); background: rgba(216,180,106,.07); }
tr:last-child td { border-bottom: 0; }
td:first-child { width: 32%; }
[hidden] { display: none !important; }
:focus-visible { outline: 2px solid var(--crystal); outline-offset: 3px; }
h1:focus { outline: none; }
#demande, #etape { max-width: 460px; }
#demande label { display: block; color: var(--dim); font-size: 16px; }
#demande input { width: 100%; height: 50px; margin: 4px 0 14px; padding: 0 14px; border: 1px solid var(--gold-dim); border-radius: 2px;
  background: #0A1B1E; color: var(--ink); font: inherit; }
#demande input::placeholder { color: var(--dim); opacity: 1; }
.bouton { display: block; width: 100%; min-height: 54px; margin: 0 0 14px; padding: 8px 24px; border: 0; cursor: pointer; font: 21px/1.2 Forum, serif;
  clip-path: polygon(14px 0, calc(100% - 14px) 0, 100% 50%, calc(100% - 14px) 100%, 14px 100%, 0 50%); }
.bouton:focus-visible { outline-color: currentColor; outline-offset: -6px; }
.principal { background: var(--crystal); color: var(--night); }
.danger { background: var(--ember); color: #3A2119; }
.calme { background: #24464A; color: var(--ink); }
.bouton:disabled { background: #22343A; color: var(--dim); cursor: default; }
.lien { min-height: 44px; padding: 0; border: 0; background: none; color: var(--gold); font: inherit; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.note { color: var(--dim); }
.erreur { margin: 0 0 14px; color: var(--ember); }
.erreur:empty { display: none; }
fieldset { margin: 0; padding: 0; border: 0; }
legend { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.choix, .accord { display: flex; gap: 12px; cursor: pointer; }
.choix { margin: 0 0 12px; padding: 14px; border: 1px solid var(--seam); background: #0F2629; line-height: 1.35; }
.choix:has(input:checked) { border-color: var(--ember); background: #3A2119; }
.choix:has(input:focus-visible) { outline: 2px solid var(--crystal); outline-offset: 2px; }
.choix strong, .choix span span { display: block; }
.choix input, .accord input { flex: none; width: 22px; height: 22px; margin: 2px 0 0; accent-color: var(--ember); }
.accord { align-items: center; min-height: 48px; margin: 4px 0 14px; line-height: 1.35; }
footer { max-width: 760px; margin: 0 auto; padding: 0 22px 40px; color: var(--dim); font-size: 14px; }
@media (max-width: 560px) { body { font-size: 17px; } h1 { font-size: 32px; } nav { font-size: 14px; text-align: right; }
  table, tbody, tr, td { display: block; width: auto; } thead { display: none; }
  tr { padding: 12px 14px; border-bottom: 1px solid var(--seam); } tr:last-child { border-bottom: 0; }
  td { padding: 2px 0; border: 0; } td:first-child { width: auto; font-weight: 700; color: var(--gold); font-size: 17px; }
  td:not(:first-child)::before { content: attr(data-label) " : "; color: var(--dim); } }
`;

const CONTACT = 'contact@solfragments.com';
const pages = [
  { md: 'confidentialite.md', file: 'confidentialite.html', lang: 'fr', twin: 'privacy.html', other: 'suppression-compte.html', otherLabel: 'Supprimer son compte' },
  { md: 'suppression-compte.md', file: 'suppression-compte.html', lang: 'fr', twin: 'delete-account.html', other: 'confidentialite.html', otherLabel: 'Confidentialité' },
  { md: 'privacy.md', file: 'privacy.html', lang: 'en', twin: 'confidentialite.html', other: 'delete-account.html', otherLabel: 'Delete your account' },
  { md: 'delete-account.md', file: 'delete-account.html', lang: 'en', twin: 'suppression-compte.html', other: 'privacy.html', otherLabel: 'Privacy' },
];

/** Rien d'extérieur : le script du site, et le serveur du jeu pour les seules pages de suppression. */
const SERVER = fs.readFileSync(path.join(root, 'compte.js'), 'utf8').match(/const API = '(https:\/\/[a-z0-9]+\.supabase\.co)'/)[1];
const csp = (account) =>
  `default-src 'none'; style-src 'unsafe-inline'; font-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'${account ? `; script-src 'self'; connect-src ${SERVER}` : ''}`;

const shell = ({ lang, title, nav, body, account = false }) => `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta http-equiv="Content-Security-Policy" content="${csp(account)}">
<meta name="referrer" content="no-referrer">
<link rel="icon" href="icon.png">
<style>${css}</style>
</head>
<body>
<header><img src="icon.png" alt=""><a href="index.html">Sol Fragments</a><nav>${nav}</nav></header>
<main>
${account ? `<div id="page">\n${body}</div>\n<div id="etape" hidden></div>\n` : body}</main>
<footer>Sol Fragments · <a href="mailto:${CONTACT}">${CONTACT}</a></footer>
${account ? '<script src="compte.js"></script>\n' : ''}</body>
</html>
`;

for (const p of pages) {
  const { title, html } = render(fs.readFileSync(path.join(root, 'textes', p.md), 'utf8'), p.lang);
  const switchLabel = p.lang === 'fr' ? 'English' : 'Français';
  const switchLang = p.lang === 'fr' ? 'en' : 'fr';
  const nav = `<a href="${p.other}">${p.otherLabel}</a> · <a href="${p.twin}" hreflang="${switchLang}" lang="${switchLang}">${switchLabel}</a>`;
  fs.writeFileSync(path.join(out, p.file), shell({ lang: p.lang, title, nav, body: html, account: html.includes('id="demande"') }));
}

fs.writeFileSync(
  path.join(out, 'index.html'),
  shell({
    lang: 'fr',
    title: 'Sol Fragments',
    nav: '',
    body: `<h1>Sol Fragments</h1>
<p>Le jeu de fitness où tes vraies séances de sport font progresser ton héros.</p>
<ul>
<li><a href="confidentialite.html">Politique de confidentialité</a></li>
<li><a href="suppression-compte.html">Supprimer ton compte</a></li>
</ul>
<h2 lang="en">In English</h2>
<p lang="en">The fitness game where your real workouts make your hero stronger.</p>
<ul lang="en">
<li><a href="privacy.html">Privacy policy</a></li>
<li><a href="delete-account.html">Delete your account</a></li>
</ul>
`,
  }),
);
fs.copyFileSync(path.join(root, 'compte.js'), path.join(out, 'compte.js'));
fs.writeFileSync(path.join(out, '.nojekyll'), '');
console.log('site construit :', fs.readdirSync(out).join(', '));
