/* Google Analytics and Google Ads — ONLY after the visitor says yes (Legea 195/2024).
   Until "Accept" nothing is fetched from Google and no Google cookie is set.
   The choice lives in the dp_consent cookie on dentpilot.md: the clinic account
   (cloud.dentpilot.md) reads the same answer and does not ask twice; it loads
   the Ads tag only on its registration confirmation page.
   GA_ID and ADS_ID empty = this file does nothing: no banner, no "Setări cookie"
   link. A banner with no tracker behind it would tell the visitor a lie. */
(function () {
  var GA_ID = 'G-LQ7S2EG89M';
  var ADS_ID = 'AW-18609293874';
  var KEY = 'dp_consent';
  var OLD = 'dp-consent-v1'; // analytics only; a "yes" there did not cover ads
  var DAYS = 365;
  var ru = (document.documentElement.lang || '').indexOf('ru') === 0;
  var T = ru ? {
    text: 'Google Analytics (статистика посещений) и Google Ads (оценка рекламы) загружаются и ставят cookie только с вашего согласия.',
    yes: 'Принять', no: 'Отказаться', more: 'Подробнее'
  } : {
    text: 'Google Analytics (statistica vizitelor) și Google Ads (măsurarea reclamei) se încarcă și pun cookie-uri doar cu acordul dvs.',
    yes: 'Accept', no: 'Refuz', more: 'Detalii'
  };
  var host = location.hostname;
  var parent = /(^|\.)dentpilot\.md$/.test(host) ? 'dentpilot.md' : '';

  function put(v) {
    document.cookie = KEY + '=' + v + '; path=/; max-age=' + DAYS * 86400 + '; samesite=lax' +
      (parent ? '; domain=' + parent : '') + (location.protocol === 'https:' ? '; secure' : '');
    try { localStorage.removeItem(OLD); } catch (e) {}
  }
  function get() {
    var m = document.cookie.match(/(?:^|;\s*)dp_consent=(granted|denied)/);
    if (m) return m[1];
    var old = null;
    try { old = localStorage.getItem(OLD); } catch (e) {}
    // an earlier "no" stays a no; an earlier "yes" is asked again, ads are a new purpose
    if (old === 'denied') { put('denied'); return 'denied'; }
    return null;
  }

  function load() {
    if (window.dpGA) return;
    window.dpGA = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    // Consent Mode v2: the tag only ever loads after "Accept", and remarketing is never granted
    window.gtag('consent', 'default', {
      ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied'
    });
    window.gtag('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted', analytics_storage: 'granted' });
    window.gtag('js', new Date());
    if (GA_ID) {
      // privacy.html promises exactly this: no ad signals, cookies <= 13 months
      window.gtag('config', GA_ID, {
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        cookie_expires: 395 * 86400
      });
    }
    if (ADS_ID) window.gtag('config', ADS_ID, { allow_ad_personalization_signals: false });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + (GA_ID || ADS_ID);
    document.head.appendChild(s);
  }

  // Withdrawal must undo what was set: GA and Ads cookies sit on the bare domain
  function wipe() {
    var bare = host.replace(/^www\./, '');
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (n.indexOf('_ga') !== 0 && n.indexOf('_gcl') !== 0) return;
      ['', host, '.' + bare].forEach(function (d) {
        document.cookie = n + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  var box;
  function banner() {
    if (box) { box.hidden = false; return; }
    var css = document.createElement('style');
    css.textContent =
      // a thin strip at the bottom: on a phone the price line and the main button of the first screen stay visible
      '.dp-cc{position:fixed;left:0;right:0;bottom:0;z-index:1000;box-sizing:border-box;display:flex;flex-direction:column;gap:8px;padding:10px 16px;padding-bottom:calc(10px + env(safe-area-inset-bottom,0px));background:#FFFFFF;border-top:1px solid #E6EDEB;box-shadow:0 -12px 32px -16px rgba(11,43,38,.28);font-family:inherit;color:#16232B}' +
      '.dp-cc[hidden]{display:none}' +
      '.dp-cc p{margin:0;font-size:13px;line-height:1.4;color:#384850}' +
      '.dp-cc a{color:#0B7F70;text-decoration:underline;text-underline-offset:2px}' +
      // two equal grid columns on purpose: saying no must be as easy as saying yes
      '.dp-cc>div{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
      '.dp-cc button{font:inherit;font-size:14px;font-weight:600;min-height:38px;padding:6px 14px;border-radius:9px;cursor:pointer;border:1px solid #0E9F8A}' +
      '.dp-cc button[data-v=denied]{background:#FFFFFF;color:#0B7F70}' +
      // the site's main-button color: white on it is about 5:1, on #0E9F8A it was 3.3:1
      '.dp-cc button[data-v=granted]{background:#0f7b8a;border-color:#0f7b8a;color:#FFFFFF}' +
      '.dp-cc button[data-v=granted]:hover{background:#0c6a77;border-color:#0c6a77}' +
      // 1152px = the content width of the home page, so the text lines up with it
      '@media (min-width:640px){.dp-cc{flex-direction:row;align-items:center;gap:24px;padding:12px 24px;padding:12px max(24px,calc(50% - 576px)) calc(12px + env(safe-area-inset-bottom,0px))}' +
      '.dp-cc p{flex:1;font-size:14px;line-height:1.45}.dp-cc>div{flex:none}.dp-cc button{min-width:128px;min-height:40px}}' +
      // never on paper: the declaration is printed to PDF from this very page,
      // and a banner that is still open would land on top of the signature
      '@media print{.dp-cc{display:none}}';
    document.head.appendChild(css);
    box = document.createElement('div');
    box.className = 'dp-cc';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Cookie');
    box.innerHTML = '<p>' + T.text + ' <a href="privacy.html#cookie">' + T.more +
      '</a></p><div><button type="button" data-v="denied">' + T.no +
      '</button><button type="button" data-v="granted">' + T.yes + '</button></div>';
    box.addEventListener('click', function (e) {
      var v = e.target.getAttribute && e.target.getAttribute('data-v');
      if (!v) return;
      put(v);
      box.hidden = true;
      if (v === 'granted') load();
      else if (window.dpGA) {
        // switch gtag off FIRST: on unload it rewrites _ga_<ID> (seen 09-24)
        if (GA_ID) window['ga-disable-' + GA_ID] = true;
        window.gtag('consent', 'update', { ad_storage: 'denied', ad_user_data: 'denied', analytics_storage: 'denied' });
        wipe();
        location.reload();
      } else wipe();
    });
    document.body.appendChild(box);
  }

  // Download clicks: the program downloads without an account, so registrations alone miss them.
  // Analytics only (send_to) and only after "Accept"; privacy.html § 2 names this event.
  function downloads(e) {
    var a = e.target.closest && e.target.closest('a[href^="https://cloud.dentpilot.md/descarca"]');
    if (!a || !GA_ID || !window.dpGA || get() !== 'granted') return;
    window.gtag('event', 'descarcare', { send_to: GA_ID });
  }

  if (!GA_ID && !ADS_ID) return;
  function init() {
    var links = document.querySelectorAll('[data-dp-consent]');
    for (var i = 0; i < links.length; i++) {
      links[i].hidden = false;
      links[i].addEventListener('click', function (e) { e.preventDefault(); banner(); });
    }
    document.addEventListener('click', downloads);
    var v = get();
    if (v === 'granted') load();
    else if (v === 'denied') wipe(); // leftovers of an earlier yes, if any
    else banner();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
