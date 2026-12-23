// Supprimer son compte ou repartir de zéro, sans le jeu. Un lien reçu par e-mail ramène ici avec une session d'une
// heure, gardée en mémoire seulement : jamais enregistrée, oubliée en quittant la page. Copié dans docs/ par build.mjs.
// La clé est la clé publique (« publishable ») de l'app : elle n'ouvre rien sans session, les règles du serveur protègent
// les données. Les deux effacements passent par les mêmes fonctions du serveur que le jeu.
'use strict';
(() => {
  const API = 'https://rrnpyzfzqbpcofeuywfu.supabase.co';
  const KEY = 'sb_publishable_vPhpsebRz1Pl9AJWQsXo8Q_e17JS41m';
  const FR = document.documentElement.lang === 'fr';
  const tx = (fr, en) => (FR ? fr : en);
  const DETAILS = tx('suppression-compte.html#ce-qui-est-efface', 'delete-account.html#what-is-erased');
  const WAIT_S = 60;

  const page = document.getElementById('page');
  const step = document.getElementById('etape');
  const form = document.getElementById('demande');
  const start = document.getElementById('demande-erreur');
  let token = null;

  /** Élément et ses enfants ; les textes passent par textContent, jamais par du HTML. */
  function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(props)) {
      if (name in node) node[name] = value;
      else node.setAttribute(name, value);
    }
    node.append(...children);
    return node;
  }
  const p = (...children) => el('p', {}, ...children);
  const button = (label, look, onclick) => el('button', { type: 'button', className: 'bouton ' + look, onclick }, label);
  const link = (label, onclick) => el('button', { type: 'button', className: 'lien', onclick }, label);

  function show(title, ...children) {
    const heading = el('h1', { tabIndex: -1 }, title);
    page.hidden = true;
    step.hidden = false;
    step.replaceChildren(heading, ...children);
    window.scrollTo(0, 0);
    heading.focus();
  }

  function backToStart() {
    step.hidden = true;
    page.hidden = false;
    form.email.focus();
  }

  async function call(path, { method = 'POST', body, auth = false } = {}) {
    const headers = { apikey: KEY };
    if (auth) headers.Authorization = 'Bearer ' + token;
    if (body) headers['Content-Type'] = 'application/json';
    const res = await fetch(API + path, { method, headers, body: body && JSON.stringify(body), cache: 'no-store', referrerPolicy: 'no-referrer' });
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {}
    return { ok: res.ok, status: res.status, data };
  }

  const OFFLINE = tx('Connexion impossible. Vérifie ta connexion, puis réessaie.', 'Could not connect. Check your connection, then try again.');

  // --- 1. Demander le lien --------------------------------------------------------------------------------------

  /** Renvoie un message d'erreur, ou null. Un compte inconnu ou un envoi trop rapproché donne la même réponse qu'un envoi. */
  async function requestLink(email) {
    try {
      const back = encodeURIComponent(location.origin + location.pathname);
      const { status, data } = await call('/auth/v1/otp?redirect_to=' + back, { body: { email, create_user: false } });
      if (status >= 500) return OFFLINE;
      const code = data && (data.error_code || data.code);
      if (code === 'validation_failed' || code === 'email_address_invalid')
        return tx('Cette adresse e-mail n’est pas valable.', 'This email address is not valid.');
      return null;
    } catch {
      return OFFLINE;
    }
  }

  function sent(email) {
    const again = button(tx('Renvoyer le lien', 'Send the link again'), 'calme', async () => {
      again.disabled = true;
      error.textContent = (await requestLink(email)) || '';
      wait();
    });
    const error = el('p', { className: 'erreur', role: 'status' });
    function wait() {
      const until = Date.now() + WAIT_S * 1000;
      again.disabled = true;
      const id = setInterval(tick, 500);
      function tick() {
        const left = Math.ceil((until - Date.now()) / 1000);
        again.disabled = left > 0;
        again.textContent = left > 0 ? tx('Renvoyer le lien dans ' + left + ' s', 'Send again in ' + left + ' s') : tx('Renvoyer le lien', 'Send the link again');
        if (left <= 0) clearInterval(id);
      }
      tick();
    }
    show(
      tx('Regarde tes e-mails', 'Check your email'),
      p(
        tx('Si un compte existe avec ', 'If there is an account for '),
        el('strong', {}, email),
        tx(', un lien vient d’y être envoyé. Ouvre-le : il te ramène sur cette page.', ', a link was just sent there. Open it: it brings you back to this page.'),
      ),
      p(tx('Rien n’est supprimé pour l’instant.', 'Nothing has been deleted yet.')),
      el('p', { className: 'note' }, tx('Pas d’e-mail après quelques minutes ? Regarde dans les courriers indésirables.', 'No email after a few minutes? Check your spam folder.')),
      again,
      error,
      link(tx('Changer d’adresse', 'Use another address'), backToStart),
    );
    wait();
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = form.email.value.trim();
    const send = form.querySelector('button');
    start.textContent = '';
    if (!email || !form.email.checkValidity()) {
      start.textContent = tx('Écris l’adresse e-mail de ton compte.', 'Enter your account’s email address.');
      form.email.focus();
      return;
    }
    send.disabled = true;
    const problem = await requestLink(email);
    send.disabled = false;
    if (problem) start.textContent = problem;
    else sent(email);
  });
  form.querySelector('button').disabled = false;

  // --- 2. De retour par le lien -----------------------------------------------------------------------------------

  function expired() {
    token = null;
    show(
      tx('Ce lien ne marche plus', 'This link no longer works'),
      p(tx('Il a déjà servi, ou il est trop vieux. Rien n’a été effacé.', 'It was already used, or it is too old. Nothing was erased.')),
      button(tx('Recevoir un nouveau lien', 'Get a new link'), 'principal', backToStart),
    );
  }

  /** Ferme la session côté serveur ; sans gravité si le réseau manque, elle s'éteint seule. */
  function leave() {
    if (token) call('/auth/v1/logout?scope=local', { auth: true }).catch(() => {});
    token = null;
  }

  function choose(email, hero) {
    const option = (value, title, detail) =>
      el(
        'label',
        { className: 'choix' },
        el('input', { type: 'radio', name: 'choix', value, onchange: refresh }),
        el('span', {}, el('strong', {}, title), el('span', {}, detail)),
      );
    const choices = el(
      'fieldset',
      {},
      el('legend', {}, tx('Ton choix', 'Your choice')),
      option('zero', tx('Repartir de zéro', 'Start over'), tx('Ton héros, tes séances, ton or et tes classements sont effacés. Tu gardes ton compte et tes amis.', 'Your hero, workouts, gold and rankings are erased. You keep your account and friends.')),
      option('compte', tx('Supprimer mon compte', 'Delete my account'), tx('Tout est effacé, avec ton compte, tes amis et tes messages.', 'Everything is erased, including your account, friends and messages.')),
    );
    const agree = el('input', { type: 'checkbox', onchange: refresh });
    const go = button('', 'danger', confirm);
    const stay = button(tx('Ne rien changer', 'Change nothing'), 'calme', () => {
      leave();
      show(tx('Rien n’a changé', 'Nothing has changed'), p(tx('Ta partie et ton compte sont intacts. Tu peux fermer cette page.', 'Your game and account are untouched. You can close this page.')));
    });
    const error = el('p', { className: 'erreur', role: 'alert' });
    const picked = () => (choices.querySelector('input:checked') || {}).value;
    let busy = false;

    function refresh() {
      const label = { zero: tx('Repartir de zéro', 'Start over'), compte: tx('Supprimer définitivement', 'Delete for good') };
      go.textContent = busy ? tx('Un instant…', 'One moment…') : label[picked()] || tx('Choisis d’abord', 'Choose first');
      go.disabled = busy || !picked() || !agree.checked;
      stay.disabled = busy;
      for (const input of [...choices.querySelectorAll('input'), agree]) input.disabled = busy;
    }

    async function confirm() {
      const choice = picked();
      if (busy || !choice || !agree.checked) return;
      busy = true;
      error.textContent = '';
      refresh();
      let result = null;
      try {
        result = await call('/rest/v1/rpc/' + (choice === 'zero' ? 'restart_my_game' : 'delete_my_account'), { auth: true, body: {} });
      } catch {}
      busy = false;
      refresh();
      if (result && result.ok) return done(choice);
      if (result && result.status === 401) return expired();
      error.textContent = result
        ? tx('Le serveur n’a pas pu le faire. Réessaie dans quelques minutes.', 'The server could not do it. Try again in a few minutes.')
        : tx('Réponse perdue. Vérifie ta connexion, puis réessaie.', 'No answer. Check your connection, then try again.');
    }

    refresh();
    show(
      tx('Que veux-tu faire ?', 'What would you like to do?'),
      p(...(hero ? [el('strong', {}, hero), ' · '] : []), el('span', { className: 'note' }, email)),
      choices,
      el('label', { className: 'accord' }, agree, el('span', {}, tx('Je comprends qu’on ne pourra rien récupérer.', 'I understand that nothing can be recovered.'))),
      go,
      error,
      stay,
      p(el('a', { href: DETAILS, target: '_blank', rel: 'noopener' }, tx('Ce qui est effacé et ce qui reste', 'What is erased and what remains'))),
    );
  }

  function done(choice) {
    if (choice === 'compte') {
      token = null;
      show(
        tx('Ton compte est supprimé', 'Your account is deleted'),
        p(tx('Tes données en ligne sont effacées. Tu peux fermer cette page.', 'Your online data has been erased. You can close this page.')),
        p(tx('Si le jeu est encore sur ton téléphone, désinstalle-le pour effacer aussi la partie qui y est gardée.', 'If the game is still on your phone, uninstall it to also erase the game kept there.')),
        el('p', { className: 'note' }, tx('Merci d’avoir joué, et bonne route.', 'Thank you for playing, and safe travels.')),
      );
      return;
    }
    leave();
    show(
      tx('Une nouvelle aventure commence', 'A new adventure begins'),
      p(tx('Ton ancienne partie est effacée. Ton compte et tes amis sont toujours là.', 'Your old game is erased. Your account and friends are still there.')),
      p(tx('Ouvre le jeu et connecte-toi avec la même adresse pour créer ton nouveau héros.', 'Open the game and sign in with the same address to create your new hero.')),
      el('p', { className: 'note' }, tx('Si ton téléphone te demande quelle partie garder, choisis « Ton compte ».', 'If your phone asks which game to keep, choose “Your account”.')),
    );
  }

  async function returning(params) {
    // Le jeton quitte tout de suite la barre d'adresse et l'historique.
    history.replaceState(null, '', location.pathname);
    token = params.get('access_token');
    if (!token) return expired();
    show(tx('Un instant…', 'One moment…'));
    try {
      const user = await call('/auth/v1/user', { method: 'GET', auth: true });
      if (!user.ok || !user.data) return expired();
      const profile = await call('/rest/v1/profiles?select=hero_name', { method: 'GET', auth: true }).catch(() => null);
      const hero = profile && profile.ok && Array.isArray(profile.data) && profile.data[0] ? profile.data[0].hero_name : '';
      choose(user.data.email || '', hero);
    } catch {
      show(tx('Connexion impossible', 'Could not connect'), p(OFFLINE), button(tx('Réessayer', 'Try again'), 'principal', () => returning(params)));
    }
  }

  const params = new URLSearchParams(location.hash.slice(1));
  if (params.has('access_token') || params.has('error')) returning(params);
})();
