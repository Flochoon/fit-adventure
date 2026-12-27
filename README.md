# Sol Fragments — site public

Page d’accueil et pages légales du jeu Sol Fragments (politique de confidentialité, suppression de compte), en français et
en anglais, sur https://solfragments.com,
servies par GitHub Pages depuis `docs/`.

- Textes : `textes/*.md`
- Accueil : `node accueil.mjs` (régénère `docs/index.html` et `docs/en.html`, textes dans le script, images dans `docs/img`)
- Pages légales : `node build.mjs`. **À ne pas relancer pour l’instant** : les passages sur Apple n’existent que dans
  `docs/*.html`, pas encore dans `textes/*.md`.
- Polices : Forum et Alegreya Sans, sous licence SIL Open Font License (`docs/fonts/OFL-*.txt`).

Contact : contact@solfragments.com
