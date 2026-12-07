/* v75 · Recordatorio diario (notificaciones LOCALES, sin servidor).
   - App iOS (Capacitor + @capacitor/local-notifications): se programan aquí los próximos días.
   - App Android (TWA 1.0.6+): la app nativa programa y envía; aquí solo se pide el permiso y se pasa
     el idioma, la racha y los títulos de los próximos retos (intent://notis…), siempre tras un toque.
   - Navegador: no hace nada (ni botones ni avisos).
   Reglas: como mucho 1 aviso al día a las 6:00 p. m.; nada si ese día ya abrió la app;
   racha si pintó ayer; «te extrañamos» a los 3, 5, 8, 13, 21 y 30 días sin abrir y luego se calla.
   Al tocar el aviso se abre directo el reto de hoy (?reto=hoy). */
(function () {
  'use strict';
  var K = { on: 'colorear.notis.on', asked: 'colorear.notis.preguntado', opens: 'colorear.notis.abiertos', android: 'colorear.notis.android' };
  var HOUR = 18, IOS_BASE = 7000, AHEAD = 30, MISS_DAYS = [3, 5, 8, 13, 21, 30];
  var g = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var s = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };

  /* ---------- textos (es / en / fr / pt-BR). {r} = título del reto, {n} = días de racha ---------- */
  var TX = {
    es: {
      daily: [
        ['🎨 Tu reto de hoy te espera', 'Hoy toca: {r}. ¿Le das color?'],
        ['Un ratito de color 🖍️', 'Cinco minutos pintando «{r}» y el día se ve mejor.'],
        ['¡Reto nuevo! ✨', 'Ya está listo «{r}». Ven a pintarlo.'],
        ['¿Pintamos un rato? 🌈', '«{r}» te está esperando en ByBroken Coloring.'],
        ['Hora de relajarte 😌', 'Escoge tus colores y pinta «{r}» con calma.'],
        ['Reto del día 🏆', 'Completa «{r}» y gana el trofeo de hoy.'],
        ['Dale color a tu tarde 🎨', 'Hoy el reto es «{r}». ¡Tú puedes!'],
        ['Nuevo dibujo, nuevos colores ✨', 'Mira el reto de hoy: «{r}».'],
        ['Un momento para ti 💛', 'Pinta «{r}» a tu ritmo, sin prisa.'],
        ['¿Te animas al reto? 🖍️', '«{r}» ya tiene sus colores esperando.']
      ],
      streak: ['🔥 Llevas {n} días seguidos', '¡No pierdas tu racha! Hoy toca «{r}».'],
      miss: [
        ['Te extrañamos 💛', 'Tus dibujos te esperan. Hoy el reto es «{r}».'],
        ['¡Hace días que no pintamos! 🎨', 'Vuelve un ratito: «{r}» te está esperando.'],
        ['Tus colores siguen aquí 🖍️', 'Cada día hay un reto nuevo. ¿Vuelves hoy?'],
        ['Te guardamos tu lugar ✨', 'Sigue donde ibas o empieza el reto de hoy.']
      ],
      today: 'el reto de hoy',
      ask: ['🔔 ¿Te aviso de tu reto diario?', 'Un aviso al día, a las 6:00 p. m., con el dibujo nuevo y tu racha. Puedes apagarlo cuando quieras en el menú.', 'Sí, avísame', 'Ahora no'],
      row: ['🔔 Recordatorio del reto', 'Un aviso al día a las 6:00 p. m.'],
      okToast: '🔔 ¡Listo! Te aviso cada día a las 6:00 p. m.', offToast: 'Recordatorio apagado', denied: 'Para recibir avisos, actívalos en los ajustes del teléfono.'
    },
    en: {
      daily: [
        ['🎨 Your daily challenge is waiting', 'Today: {r}. Ready to add some color?'],
        ['A little color break 🖍️', 'Five minutes painting “{r}” makes the day better.'],
        ['New challenge! ✨', '“{r}” is ready. Come paint it.'],
        ['Shall we paint for a bit? 🌈', '“{r}” is waiting for you in ByBroken Coloring.'],
        ['Time to relax 😌', 'Pick your colors and paint “{r}” at your own pace.'],
        ['Challenge of the day 🏆', 'Finish “{r}” and win today’s trophy.'],
        ['Color your evening 🎨', 'Today’s challenge is “{r}”. You’ve got this!'],
        ['New drawing, new colors ✨', 'Check out today’s challenge: “{r}”.'],
        ['A moment for you 💛', 'Paint “{r}” calmly, no rush.'],
        ['Up for the challenge? 🖍️', '“{r}” has its colors ready for you.']
      ],
      streak: ['🔥 {n} days in a row', 'Keep your streak going! Today: “{r}”.'],
      miss: [
        ['We miss you 💛', 'Your drawings are waiting. Today’s challenge is “{r}”.'],
        ['It’s been a few days! 🎨', 'Come back for a bit: “{r}” is waiting.'],
        ['Your colors are still here 🖍️', 'There’s a new challenge every day. Back today?'],
        ['We saved your spot ✨', 'Pick up where you left off or start today’s challenge.']
      ],
      today: 'today’s challenge',
      ask: ['🔔 Want a daily challenge reminder?', 'One reminder a day at 6:00 PM with the new drawing and your streak. You can turn it off anytime in the menu.', 'Yes, remind me', 'Not now'],
      row: ['🔔 Challenge reminder', 'One reminder a day at 6:00 PM'],
      okToast: '🔔 Done! I’ll remind you every day at 6:00 PM.', offToast: 'Reminder turned off', denied: 'To get reminders, turn on notifications in your phone settings.'
    },
    fr: {
      daily: [
        ['🎨 Ton défi du jour t’attend', 'Aujourd’hui : {r}. On met de la couleur ?'],
        ['Une pause couleur 🖍️', 'Cinq minutes à colorier « {r} » et la journée est plus belle.'],
        ['Nouveau défi ! ✨', '« {r} » est prêt. Viens le colorier.'],
        ['On colorie un peu ? 🌈', '« {r} » t’attend dans ByBroken Coloring.'],
        ['Moment détente 😌', 'Choisis tes couleurs et colorie « {r} » tranquillement.'],
        ['Défi du jour 🏆', 'Termine « {r} » et gagne le trophée du jour.'],
        ['De la couleur ce soir 🎨', 'Le défi du jour : « {r} ». Tu peux le faire !'],
        ['Nouveau dessin, nouvelles couleurs ✨', 'Découvre le défi du jour : « {r} ».'],
        ['Un moment pour toi 💛', 'Colorie « {r} » à ton rythme.'],
        ['Prêt pour le défi ? 🖍️', '« {r} » a déjà ses couleurs.']
      ],
      streak: ['🔥 {n} jours d’affilée', 'Garde ta série ! Aujourd’hui : « {r} ».'],
      miss: [
        ['Tu nous manques 💛', 'Tes dessins t’attendent. Le défi du jour : « {r} ».'],
        ['Ça fait quelques jours ! 🎨', 'Reviens un instant : « {r} » t’attend.'],
        ['Tes couleurs sont toujours là 🖍️', 'Un nouveau défi chaque jour. Tu reviens ?'],
        ['On t’a gardé ta place ✨', 'Reprends ton dessin ou commence le défi du jour.']
      ],
      today: 'le défi du jour',
      ask: ['🔔 Un rappel pour ton défi du jour ?', 'Un rappel par jour à 18 h avec le nouveau dessin et ta série. Tu peux l’arrêter à tout moment dans le menu.', 'Oui, rappelle-moi', 'Plus tard'],
      row: ['🔔 Rappel du défi', 'Un rappel par jour à 18 h'],
      okToast: '🔔 C’est fait ! Rappel chaque jour à 18 h.', offToast: 'Rappel désactivé', denied: 'Pour recevoir les rappels, active les notifications dans les réglages du téléphone.'
    },
    'pt-BR': {
      daily: [
        ['🎨 Seu desafio de hoje te espera', 'Hoje é: {r}. Vamos colorir?'],
        ['Um tempinho de cor 🖍️', 'Cinco minutos pintando “{r}” e o dia fica melhor.'],
        ['Desafio novo! ✨', '“{r}” já está pronto. Venha pintar.'],
        ['Vamos pintar um pouco? 🌈', '“{r}” está te esperando no ByBroken Coloring.'],
        ['Hora de relaxar 😌', 'Escolha suas cores e pinte “{r}” com calma.'],
        ['Desafio do dia 🏆', 'Complete “{r}” e ganhe o troféu de hoje.'],
        ['Dê cor à sua tarde 🎨', 'O desafio de hoje é “{r}”. Você consegue!'],
        ['Desenho novo, cores novas ✨', 'Veja o desafio de hoje: “{r}”.'],
        ['Um momento para você 💛', 'Pinte “{r}” no seu ritmo, sem pressa.'],
        ['Topa o desafio? 🖍️', '“{r}” já tem as cores esperando.']
      ],
      streak: ['🔥 {n} dias seguidos', 'Não perca sua sequência! Hoje é “{r}”.'],
      miss: [
        ['Sentimos sua falta 💛', 'Seus desenhos te esperam. O desafio de hoje é “{r}”.'],
        ['Faz uns dias que não pintamos! 🎨', 'Volte um pouquinho: “{r}” está te esperando.'],
        ['Suas cores continuam aqui 🖍️', 'Todo dia tem um desafio novo. Volta hoje?'],
        ['Guardamos seu lugar ✨', 'Continue de onde parou ou comece o desafio de hoje.']
      ],
      today: 'o desafio de hoje',
      ask: ['🔔 Quer um lembrete do desafio diário?', 'Um aviso por dia às 18h com o desenho novo e sua sequência. Você pode desligar quando quiser no menu.', 'Sim, me avise', 'Agora não'],
      row: ['🔔 Lembrete do desafio', 'Um aviso por dia às 18h'],
      okToast: '🔔 Pronto! Aviso todo dia às 18h.', offToast: 'Lembrete desligado', denied: 'Para receber avisos, ative as notificações nos ajustes do celular.'
    }
  };
  function lang() { try { if (typeof LANG === 'string' && TX[LANG]) return LANG; } catch (e) {} var l = (navigator.language || 'es').toLowerCase(); return l.indexOf('pt') === 0 ? 'pt-BR' : l.indexOf('fr') === 0 ? 'fr' : l.indexOf('en') === 0 ? 'en' : 'es'; }
  function T() { return TX[lang()]; }
  function fill(str, v) { return str.replace('{r}', v.r).replace('{n}', v.n); }

  /* ---------- fechas (mismo formato que el reto: AAAA-MM-DD local) ---------- */
  function ds(d) { var p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function shift(dstr, n) { var a = dstr.split('-').map(Number); return ds(new Date(a[0], a[1] - 1, a[2] + n)); }
  function dnum(dstr) { var a = dstr.split('-').map(Number); return Math.floor(Date.UTC(a[0], a[1] - 1, a[2]) / 864e5); }
  function title(dstr) { try { var r = retoFor(dstr); var t = tt(r.title); if (t && t !== r.title) return t; } catch (e) {} return null; }
  function doneDays() { try { return retoData().done.slice(); } catch (e) { return []; } }
  function opens() { try { return JSON.parse(g(K.opens) || '[]') || []; } catch (e) { return []; } }
  function markOpen() { var t = ds(new Date()), o = opens(); if (o.indexOf(t) < 0) { o.push(t); s(K.opens, JSON.stringify(o.slice(-60))); } }
  // racha = días seguidos con el reto completado (o la app abierta) que terminan en «hasta»
  function streakUntil(until, days) { var set = {}; days.forEach(function (d) { set[d] = 1; }); var n = 0, d = until; while (set[d]) { n++; d = shift(d, -1); } return n; }

  /* Mensaje para el día «day» sabiendo que la última vez que abrió fue «last». null = ese día no se avisa.
     La misma regla está en Android (Notis.java). */
  function messageFor(day, last, days) {
    var gap = dnum(day) - dnum(last), L = T(), r = title(day) || L.today, i = ((dnum(day) % 10) + 10) % 10, m;
    if (gap <= 0) return null;                                   // ya abrió ese día
    if (gap >= 3) { if (MISS_DAYS.indexOf(gap) < 0) return null; m = L.miss[MISS_DAYS.indexOf(gap) % L.miss.length]; return { title: m[0], body: fill(m[1], { r: r }), kind: 'miss' }; }
    var n = gap === 1 ? streakUntil(last, days) : 0;
    if (n >= 2) return { title: fill(L.streak[0], { n: n, r: r }), body: fill(L.streak[1], { n: n, r: r }), kind: 'streak' };
    m = L.daily[i]; return { title: m[0], body: fill(m[1], { r: r }), kind: 'daily' };
  }
  function plan(fromDay) {  // los avisos de los próximos días si hoy abrió la app
    var days = doneDays(), out = [];
    for (var k = 1; k <= AHEAD; k++) { var d = shift(fromDay, k), m = messageFor(d, fromDay, days); if (m) { m.day = d; m.gap = k; out.push(m); } }
    return out;
  }

  /* ---------- plataformas ---------- */
  var CAP = window.Capacitor, LN = null;
  try { if (CAP && CAP.isPluginAvailable && CAP.isPluginAvailable('LocalNotifications')) LN = CAP.Plugins.LocalNotifications; } catch (e) {}
  var qs = new URLSearchParams(location.search);
  if (qs.get('bbn')) s(K.android, qs.get('bbn'));
  var ANDROID = !LN && /Android/.test(navigator.userAgent) && !!g(K.android) && (g('colorear.twa') === '1' || /^android-app:/.test(document.referrer || ''));
  var platform = LN ? 'ios' : ANDROID ? 'android' : null;
  var isOn = function () { return g(K.on) === '1'; };

  function iosSchedule() {
    if (!LN) return Promise.resolve();
    var today = ds(new Date());
    return LN.getPending().then(function (p) {
      var mine = (p && p.notifications || []).filter(function (n) { return n.id >= IOS_BASE && n.id < IOS_BASE + 100; }).map(function (n) { return { id: n.id }; });
      return mine.length ? LN.cancel({ notifications: mine }) : null;
    }).then(function () {
      if (!isOn()) return;
      var list = plan(today).map(function (m) {
        var a = m.day.split('-').map(Number);
        return { id: IOS_BASE + m.gap, title: m.title, body: m.body, schedule: { at: new Date(a[0], a[1] - 1, a[2], HOUR, 0, 0), allowWhileIdle: true }, extra: { reto: 'hoy', kind: m.kind } };
      });
      if (list.length) return LN.schedule({ notifications: list });
    }).catch(function (e) { console.warn('notis', e); });
  }
  function androidSync(on) {   // solo después de un toque: abre NotisActivity (transparente) que pide permiso y programa
    var today = ds(new Date()), t = {};
    for (var k = 0; k <= 45; k++) { var d = shift(today, k), x = title(d); if (x) t[d] = x; }
    var q = 'on=' + (on ? 1 : 0) + '&lang=' + encodeURIComponent(lang()) + '&hour=' + HOUR + '&today=' + today +
      '&done=' + encodeURIComponent(doneDays().slice(-40).join(',')) + '&t=' + encodeURIComponent(JSON.stringify(t));
    location.href = 'intent://notis?' + q + '#Intent;scheme=bybroken;package=com.bybroken.coloring;end';
  }
  function enable() {
    s(K.on, '1'); s(K.asked, '2');
    if (platform === 'android') { androidSync(true); toastSafe(T().okToast); renderRow(); return; }
    LN.requestPermissions().then(function (r) {
      if (r && r.display === 'granted') { toastSafe(T().okToast); return iosSchedule(); }
      s(K.on, '0'); toastSafe(T().denied);
    }).catch(function () { s(K.on, '0'); }).then(renderRow);
  }
  function disable() {
    s(K.on, '0');
    if (platform === 'android') androidSync(false); else iosSchedule();
    toastSafe(T().offToast); renderRow();
  }
  function toastSafe(m) { try { toast(m, 3200); } catch (e) {} }

  /* ---------- interfaz: aviso amable y botón en el menú ---------- */
  var css = document.createElement('style');
  css.textContent =
    '#notisAsk{position:fixed;inset:0;z-index:9000;display:flex;align-items:flex-end;justify-content:center;background:rgba(30,20,10,.38);padding:16px}' +
    '#notisAsk[hidden]{display:none}' +
    '#notisAsk .na-card{background:var(--panel,#fff);color:var(--ink,#2b2118);max-width:380px;width:100%;border-radius:22px;padding:22px 20px 16px;box-shadow:0 12px 40px rgba(0,0,0,.25);text-align:center;font:inherit;animation:naUp .28s ease-out}' +
    '#notisAsk .na-bell{font-size:44px;line-height:1;margin-bottom:6px;display:inline-block;animation:naRing 1.4s ease-in-out 2}' +
    '#notisAsk h3{margin:4px 0 8px;font-size:20px}#notisAsk p{margin:0 0 16px;font-size:15px;line-height:1.4;opacity:.85}' +
    '#notisAsk .na-yes{display:block;width:100%;border:0;border-radius:999px;padding:14px;font:inherit;font-weight:700;font-size:16px;background:#FF6F61;color:#fff;cursor:pointer}' +
    '#notisAsk .na-no{display:block;width:100%;border:0;background:none;padding:12px;font:inherit;font-size:15px;color:inherit;opacity:.7;cursor:pointer}' +
    '@keyframes naUp{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}@keyframes naRing{0%,100%{transform:rotate(0)}20%{transform:rotate(14deg)}40%{transform:rotate(-12deg)}60%{transform:rotate(8deg)}80%{transform:rotate(-4deg)}}' +
    '.notis-row{display:flex;align-items:center;gap:12px;margin:10px 0 4px;padding:12px 14px;border-radius:16px;background:rgba(255,111,97,.09);cursor:pointer;user-select:none}' +
    '.notis-row .nr-t{flex:1;min-width:0}.notis-row b{display:block;font-size:15px}.notis-row small{display:block;font-size:12.5px;opacity:.7}' +
    '.notis-sw{position:relative;width:48px;height:28px;border-radius:999px;background:#c9c2bb;flex:none;transition:background .2s}.notis-sw::after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .2s}' +
    '.notis-row[aria-checked="true"] .notis-sw{background:#FF6F61}.notis-row[aria-checked="true"] .notis-sw::after{transform:translateX(20px)}' +
    '';  /* sin colores fijos para modo oscuro: la tarjeta usa --panel/--ink, así sigue el tema de la app */
  var ask = null, row = null;
  function showAsk() {
    if (!platform || isOn() || g(K.asked) === '2') return;
    var L = T();
    if (!ask) {
      ask = document.createElement('div'); ask.id = 'notisAsk'; ask.hidden = true;
      ask.innerHTML = '<div class="na-card" role="dialog" aria-modal="true" aria-labelledby="naT"><div class="na-bell" aria-hidden="true">🔔</div><h3 id="naT"></h3><p id="naP"></p><button type="button" class="na-yes" id="naYes"></button><button type="button" class="na-no" id="naNo"></button></div>';
      document.body.appendChild(ask);
      ask.querySelector('#naYes').onclick = function () { ask.hidden = true; enable(); };
      ask.querySelector('#naNo').onclick = function () { ask.hidden = true; s(K.asked, g(K.asked) === '1' ? '2' : '1'); s('colorear.notis.noDesde', ds(new Date())); };
    }
    var t = L.ask;
    ask.querySelector('#naT').textContent = t[0].replace('🔔 ', ''); ask.querySelector('#naP').textContent = t[1];
    ask.querySelector('#naYes').textContent = t[2]; ask.querySelector('#naNo').textContent = t[3];
    ask.hidden = false; setTimeout(function () { try { ask.querySelector('#naYes').focus(); } catch (e) {} }, 50);
  }
  // Se pregunta (como mucho 2 veces) después de terminar el reto o guardar un dibujo; nunca al abrir por primera vez.
  function maybeAsk() {
    if (!platform || isOn() || g(K.asked) === '2') return;
    if (g(K.asked) === '1') { var since = g('colorear.notis.noDesde'); if (since && dnum(ds(new Date())) - dnum(since) < 3) return; }
    var pop = document.getElementById('retoPop');
    if (pop && !pop.hidden) { var mo = new MutationObserver(function () { if (pop.hidden) { mo.disconnect(); setTimeout(showAsk, 450); } }); mo.observe(pop, { attributes: true, attributeFilter: ['hidden'] }); }
    else setTimeout(showAsk, 900);
  }
  function renderRow() {
    if (!platform) return;
    var box = document.querySelector('#menuSheet .langbox'); if (!box) return;
    if (!row) {
      row = document.createElement('div'); row.className = 'notis-row'; row.id = 'notisRow'; row.setAttribute('role', 'switch'); row.tabIndex = 0;
      row.innerHTML = '<div class="nr-t"><b></b><small></small></div><span class="notis-sw" aria-hidden="true"></span>';
      row.onclick = function () { if (isOn()) disable(); else enable(); };
      row.onkeydown = function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); row.onclick(); } };
      box.parentNode.insertBefore(row, box);
    }
    var L = T(); row.querySelector('b').textContent = L.row[0]; row.querySelector('small').textContent = L.row[1];
    row.setAttribute('aria-checked', String(isOn())); row.setAttribute('aria-label', L.row[0]);
  }

  /* ---------- enganches (sin tocar el código de la app) ---------- */
  function hook(name, after) {
    var f = window[name]; if (typeof f !== 'function') return;
    window[name] = function () { var r = f.apply(this, arguments); try { after(r, arguments); } catch (e) {} return r; };
  }
  hook('retoComplete', function (n) { if (n > 0) { if (platform === 'ios') iosSchedule(); maybeAsk(); } });
  hook('setLang', function () { renderRow(); if (platform === 'ios') iosSchedule(); });
  var mSave = document.getElementById('mSave'); if (mSave) mSave.addEventListener('click', function () { if (!g('colorear.notis.guardo')) { s('colorear.notis.guardo', '1'); maybeAsk(); } });

  function openToday() {   // el aviso abre directo el reto de hoy
    var tries = 0;
    (function go() {
      if (!document.body.classList.contains('home-on') && tries++ < 30) return setTimeout(go, 100);
      try { homeHide(); retoStart(); } catch (e) { console.warn('notis reto', e); }
    })();
  }
  if (qs.get('reto') === 'hoy' || qs.has('bbn')) {
    if (qs.get('reto') === 'hoy') openToday();
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
  }
  if (LN) {
    try { LN.addListener('localNotificationActionPerformed', function (a) { if (a && a.notification && a.notification.extra && a.notification.extra.reto) openToday(); }); } catch (e) {}
  }
  function onOpen() { markOpen(); if (platform === 'ios' && isOn()) iosSchedule(); }
  document.head.appendChild(css);
  markOpen(); renderRow();
  if (platform === 'ios') LN.checkPermissions().then(function (p) { if (p.display !== 'granted' && isOn()) s(K.on, '0'); renderRow(); return iosSchedule(); }).catch(function () {});
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') onOpen(); });

  window.BBNotis = { messageFor: messageFor, plan: plan, TX: TX, get platform() { return platform; }, enable: enable, disable: disable, showAsk: showAsk, maybeAsk: maybeAsk, iosSchedule: iosSchedule, openToday: openToday };
})();
