// Page d'accueil de solfragments.com, en français (docs/index.html) et en anglais (docs/en.html). Maquette A « le héros
// devant le soleil », choisie le 2026-12-27. HTML statique, sans script. Images dans docs/img. Lancer : node accueil.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), 'docs');
const DISCORD = 'https://discord.gg/NkTbEMuzjz';
const CONTACT = 'contact@solfragments.com';
const SITE = 'https://solfragments.com/';

const T = {
  fr: {
    file: 'index.html', url: SITE, img: 'fr', twin: ['en.html', 'en', 'English'],
    title: 'Sol Fragments, le jeu où ton sport forge ton héros',
    desc: 'Sol Fragments est un jeu de rôle et de fitness pour Android : tes vraies séances de sport renforcent ton héros, qui affronte les boss des Terres maudites.',
    skip: 'Aller au contenu', nav: 'Le jeu', h1: 'Ton sport forge ton héros',
    lead: 'Fais ta séance, à la salle ou chez toi. Ton héros gagne en force et part affronter les boss des Terres maudites.',
    cta: 'Rejoindre le Discord', soon: 'Le jeu est en test sur Android. Il arrive bientôt sur Google Play.',
    hero: 'Le héros du jeu, un gladiateur aux poings levés',
    fight: ['Bouge pour te battre', 'Pose ton téléphone et fais tes squats ou tes pompes. La caméra compte, et chaque répétition frappe le boss.', 'Tu préfères la fonte, la course ou le vélo ? Note ta séance : elle renforce ton héros aussi.', 'Écran de combat : le squat du joueur, vu par la caméra, frappe le Seigneur de lave'],
    camp: ['Quatorze boss t’attendent', 'Ton entraînement les réveille, un par un.', 'Carte de la campagne : le chemin des Terres maudites, d’un boss à l’autre'],
    shop: ['Habille ton héros', 'Des tenues et des auras, avec l’or gagné dans le jeu.', 'Boutique : le héros essaie la tenue Veilleur du cristal'],
    data: 'Tes données restent les tiennes',
    points: [['La caméra', 'L’image est analysée sur ton téléphone. Elle n’est ni envoyée, ni enregistrée.'], ['Le compte', 'Il est facultatif, avec Google ou par e-mail. Il sert à retrouver ta partie sur un autre téléphone et à jouer avec tes amis.'], ['La publicité', 'Il n’y en a pas, et tes données ne sont pas vendues.']],
    privacy: ['confidentialite.html', 'Lire la politique de confidentialité', 'Confidentialité'], del: ['suppression-compte.html', 'Supprimer ton compte'],
    call: ['Joue avec nous dès le test', 'Les nouveautés s’annoncent sur le Discord.'], by: 'Sol Fragments, un jeu de Florentin Lochon', legal: 'Liens légaux',
  },
  en: {
    file: 'en.html', url: SITE + 'en.html', img: 'en', twin: ['index.html', 'fr', 'Français'],
    title: 'Sol Fragments, the game where your workouts forge your hero',
    desc: 'Sol Fragments is a fitness role-playing game for Android: your real workouts make your hero stronger and ready to face the bosses of the Cursed Lands.',
    skip: 'Skip to content', nav: 'The game', h1: 'Your workouts forge your hero',
    lead: 'Work out at the gym or at home. Your hero grows stronger and sets out to face the bosses of the Cursed Lands.',
    cta: 'Join the Discord', soon: 'The game is being tested on Android. It is coming soon to Google Play.',
    hero: 'The hero of the game, a gladiator with raised fists',
    fight: ['Move to fight', 'Set your phone down and do your squats or push-ups. The camera counts, and every rep hits the boss.', 'Prefer weights, running or cycling? Log your workout: it makes your hero stronger too.', 'Fight screen: the player’s squat, seen by the camera, strikes the Lava Lord'],
    camp: ['Fourteen bosses await', 'Your training wakes them, one by one.', 'Campaign map: the path through the Cursed Lands, from boss to boss'],
    shop: ['Dress your hero', 'Outfits and auras, with gold earned in the game.', 'Shop: the hero tries on the Crystal watcher outfit'],
    data: 'Your data stays yours',
    points: [['The camera', 'The image is analyzed on your phone. It is never sent or recorded.'], ['The account', 'It is optional, with Google or by email. It lets you find your game on another phone and play with your friends.'], ['Ads', 'There are none, and your data is not sold.']],
    privacy: ['privacy.html', 'Read the privacy policy', 'Privacy'], del: ['delete-account.html', 'Delete your account'],
    call: ['Play with us during the test', 'News is announced on the Discord.'], by: 'Sol Fragments, a game by Florentin Lochon', legal: 'Legal links',
  },
};

/** Le soleil du logo, sans son cristal : le héros prend sa place. */
const sun = () => {
  const rays = Array.from({ length: 16 }, (_, i) => {
    const [l, w] = i % 4 === 0 ? [250, 21] : i % 2 === 0 ? [196, 17] : [158, 10];
    return `<g transform="rotate(${i * 22.5})"><path d="M0-${l}L-${w}-112H0Z" fill="#EBCB87"/><path d="M0-${l}L${w}-112H0Z" fill="#A87B36"/></g>`;
  }).join('');
  return `<svg class="soleil" viewBox="-256 -256 512 512" aria-hidden="true"><defs><radialGradient id="halo"><stop offset="0" stop-color="#F6D58A" stop-opacity=".62"/><stop offset=".5" stop-color="#D8953F" stop-opacity=".26"/><stop offset="1" stop-color="#D8953F" stop-opacity="0"/></radialGradient><radialGradient id="disque"><stop offset="0" stop-color="#5FA3A8"/><stop offset=".62" stop-color="#1F5359"/><stop offset="1" stop-color="#0E2A2E"/></radialGradient><linearGradient id="anneau" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBE6B2"/><stop offset=".5" stop-color="#D8B46A"/><stop offset="1" stop-color="#8A6430"/></linearGradient></defs><circle r="256" fill="url(#halo)"/>${rays}<circle r="118" fill="url(#disque)" stroke="url(#anneau)" stroke-width="15"/></svg>`;
};

const css = `
@font-face { font-family: Forum; src: url(fonts/forum.ttf); font-display: swap; }
@font-face { font-family: Alegreya Sans; src: url(fonts/alegreya-sans.ttf); font-display: swap; }
:root { color-scheme: dark; --night: #0C2023; --ink: #F2EBDD; --dim: #B7C0B4; --gold: #D8B46A; --crystal: #A9E4EA; --bord: max(20px, calc((100vw - 1120px) / 2)); }
* { box-sizing: border-box; min-width: 0; }
html { background: var(--night); scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
body { position: relative; margin: 0; color: var(--ink); font: 20px/1.5 'Alegreya Sans', system-ui, sans-serif; overflow-x: clip; }
h1, h2, h3 { margin: 0; font-family: Forum, Georgia, serif; font-weight: 400; text-wrap: balance; }
h1 { font-size: clamp(40px, min(11.8vw, 30px + 4.4vw), 86px); line-height: 1; }
h2 { font-size: clamp(36px, 4.6vw, 56px); line-height: 1.06; }
h3 { font-size: 27px; line-height: 1.2; color: var(--gold); }
p { margin: 18px 0 0; }
img { display: block; max-width: 100%; height: auto; }
a { color: inherit; text-underline-offset: 4px; text-decoration-thickness: 1px; }
a:hover { text-decoration-thickness: 2px; }
:focus-visible { outline: 3px solid var(--crystal); outline-offset: 4px; }
.passer { position: absolute; z-index: 5; left: 20px; top: -80px; padding: 12px 18px; background: var(--crystal); color: var(--night); }
.passer:focus { top: 14px; }
header { position: absolute; z-index: 3; inset: 0 0 auto; display: flex; align-items: center; gap: 28px; padding: 20px var(--bord); }
.marque { display: flex; align-items: center; gap: 12px; margin-right: auto; color: var(--gold); font: 26px/1 Forum, Georgia, serif; text-decoration: none; white-space: nowrap; }
.marque img { flex: none; width: 44px; height: 44px; border-radius: 11px; }
header > a:not(.marque) { padding: 10px 0; font-size: 18px; white-space: nowrap; }
header > .ancre { display: none; }
.haut { --s: 560px; --cy: 330px; position: relative; overflow: hidden; background: linear-gradient(180deg, #0A1B1E, #12393F 62%, var(--night)); }
.soleil, .heros { position: absolute; left: 50%; transform: translateX(-50%); }
.soleil { width: var(--s); height: var(--s); top: calc(var(--cy) - var(--s) / 2); }
.heros { width: calc(var(--s) * .41); max-width: none; top: calc(var(--cy) - var(--s) * .43); }
.haut::after { content: ''; position: absolute; inset: 372px 0 0; background: linear-gradient(180deg, transparent, var(--night) 170px); }
.accroche { position: relative; z-index: 2; max-width: 600px; margin: 0 auto; padding: 506px 20px 56px; }
.accroche p { color: var(--ink); }
.accroche .note { color: var(--dim); font-size: 18px; }
.bouton { display: flex; align-items: center; justify-content: center; min-height: 58px; padding: 8px 38px; background: var(--crystal); color: var(--night); font: 23px/1.2 Forum, Georgia, serif; text-decoration: none; clip-path: polygon(15px 0, calc(100% - 15px) 0, 100% 50%, calc(100% - 15px) 100%, 15px 100%, 0 50%); }
.bouton:hover { background: #C9F1F5; }
.bouton:focus-visible { outline: 3px solid var(--night); outline-offset: -8px; }
.accroche .bouton { margin-top: 26px; }
.tel { width: 300px; border-radius: 25px 25px 0 0; }
.combat { display: flex; flex-direction: column; gap: 36px; padding: 60px var(--bord) 0; background: #2B1812; }
.combat p + p { color: #D9BBA6; }
.cadre { display: flex; justify-content: center; align-items: flex-start; height: 606px; overflow: hidden; }
.duo section { padding: 60px 20px 0; background: #17474C; }
.duo section + section { background: #0F3035; }
.duo .cadre { height: 460px; margin-top: 36px; }
.donnees { padding: 60px var(--bord); }
.donnees > div { display: grid; gap: 26px; margin: 30px 0; }
.donnees div p { margin-top: 8px; font-size: 19px; }
.donnees > p a { color: var(--crystal); }
.appel { display: flex; flex-direction: column; gap: 28px; padding: 52px var(--bord); background: var(--gold); color: #1B2A24; }
.appel p { margin-top: 10px; }
.appel .bouton { background: var(--night); color: var(--ink); }
.appel .bouton:hover { background: #17393E; }
.appel .bouton:focus-visible { outline-color: var(--crystal); }
footer { display: flex; flex-direction: column; gap: 6px; padding: 32px var(--bord) 44px; background: #081719; font-size: 17px; }
footer span { color: var(--dim); }
footer a { padding: 8px 0; }
@media (min-width: 760px) {
  .duo { display: grid; grid-template-columns: 1fr 1fr; }
  .duo section { display: flex; flex-direction: column; padding: 76px 40px 0; }
  .duo section:first-child { padding-left: var(--bord); } .duo section:last-child { padding-right: var(--bord); }
  .duo .cadre { height: 520px; margin-top: auto; padding-top: 44px; }
  .combat { flex-direction: row; align-items: center; gap: clamp(40px, 8vw, 110px); padding-top: 76px; }
  .combat .cadre { order: -1; flex: none; height: 640px; }
  .combat > div:first-child { max-width: 520px; padding-bottom: 76px; }
  .donnees { padding-block: 92px; }
  .donnees > div { grid-template-columns: repeat(3, 1fr); gap: 56px; margin: 44px 0 38px; }
  .appel { flex-direction: row; align-items: center; justify-content: space-between; padding-block: 64px; }
  .appel .bouton { flex: none; }
  header > .ancre { display: block; }
  footer { flex-flow: row wrap; align-items: center; gap: 6px 36px; } footer span { flex: 1 0 100%; }
}
@media (min-width: 1100px) {
  .haut { --s: clamp(780px, 78vw, 1000px); --cy: 460px; height: 800px; background: linear-gradient(100deg, #0A1B1E, #12393F 78%, #17484C); }
  .soleil, .heros { left: calc(100vw - var(--bord) + 80px - var(--s) * .36); }
  .heros { width: calc(var(--s) * .388); top: calc(var(--cy) - var(--s) * .356); }
  .haut::after { inset: auto 0 0; height: 150px; background: linear-gradient(180deg, transparent, var(--night)); }
  .accroche { max-width: none; margin: 0; padding: 216px var(--bord) 0; }
  .accroche h1 { max-width: 5.2em; text-wrap: wrap; } :lang(en) .accroche h1 { max-width: 6.2em; } .accroche p { max-width: min(460px, 36vw); }
  .accroche .bouton { width: max-content; }
  .tel { width: 340px; border-radius: 28px 28px 0 0; }
  .combat .cadre { height: 704px; margin-left: 70px; }
  footer span { flex: 1; }
}
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
`;

const phone = (name, lang, alt) => `<div class="cadre"><img class="tel" src="img/${name}-${lang}.webp" width="620" height="1305" loading="lazy" alt="${alt}"></div>`;
const page = (lang, t) => {
  const [twinFile, twinLang, twinLabel] = t.twin;
  const button = `<a class="bouton" href="${DISCORD}" rel="noopener">${t.cta}</a>`;
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t.title}</title>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; font-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<meta name="description" content="${t.desc}">
<meta name="theme-color" content="#0C2023">
<link rel="canonical" href="${t.url}">
<link rel="alternate" hreflang="fr" href="${T.fr.url}">
<link rel="alternate" hreflang="en" href="${T.en.url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Sol Fragments">
<meta property="og:title" content="${t.title}">
<meta property="og:description" content="${t.desc}">
<meta property="og:url" content="${t.url}">
<meta property="og:image" content="${SITE}img/partage-${t.img}.jpg">
<meta property="og:image:width" content="1024">
<meta property="og:image:height" content="500">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="icon.png">
<style>${css}</style>
</head>
<body>
<a class="passer" href="#contenu">${t.skip}</a>
<header><a class="marque" href="${t.file}"><img src="img/logo.webp" width="96" height="96" alt="">Sol Fragments</a><a class="ancre" href="#jeu">${t.nav}</a><a href="${twinFile}" hreflang="${twinLang}" lang="${twinLang}">${twinLabel}</a></header>
<main>
<div class="haut">
${sun()}
<img class="heros" src="img/heros.webp" width="512" height="1144" fetchpriority="high" alt="${t.hero}">
<div class="accroche" id="contenu">
<h1>${t.h1}</h1>
<p>${t.lead}</p>
${button}
<p class="note">${t.soon}</p>
</div>
</div>
<section class="combat" id="jeu">
<div><h2>${t.fight[0]}</h2><p>${t.fight[1]}</p><p>${t.fight[2]}</p></div>
${phone('combat', t.img, t.fight[3])}
</section>
<div class="duo">
<section><h2>${t.camp[0]}</h2><p>${t.camp[1]}</p>${phone('campagne', t.img, t.camp[2])}</section>
<section><h2>${t.shop[0]}</h2><p>${t.shop[1]}</p>${phone('boutique', t.img, t.shop[2])}</section>
</div>
<section class="donnees" id="donnees">
<h2>${t.data}</h2>
<div>
${t.points.map(([a, b]) => `<section><h3>${a}</h3><p>${b}</p></section>`).join('\n')}
</div>
<p><a href="${t.privacy[0]}">${t.privacy[1]}</a></p>
</section>
<section class="appel">
<div><h2>${t.call[0]}</h2><p>${t.call[1]}</p></div>
${button}
</section>
</main>
<footer aria-label="${t.legal}"><span>${t.by}</span><a href="${t.privacy[0]}">${t.privacy[2]}</a><a href="${t.del[0]}">${t.del[1]}</a><a href="mailto:${CONTACT}">${CONTACT}</a></footer>
</body>
</html>
`;
};
for (const [lang, t] of Object.entries(T)) fs.writeFileSync(path.join(out, t.file), page(lang, t));
console.log('accueil construit : index.html, en.html');
