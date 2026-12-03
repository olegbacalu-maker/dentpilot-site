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
    text: 'Мы используем Google Analytics, чтобы видеть, сколько посетителей у сайта, и Google Ads, чтобы знать, какая реклама приводит клиники к регистрации. Их cookie ставятся только с вашего согласия.',
    yes: 'Принять', no: 'Отказаться', more: 'Подробнее'
  } : {
    text: 'Folosim Google Analytics, ca să vedem câți vizitatori are site-ul, și Google Ads, ca să aflăm ce reclame ne aduc clinici înregistrate. Cookie-urile lor se pun doar cu acordul dvs.',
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
      '.dp-cc{position:fixed;left:16px;right:16px;bottom:16px;z-index:1000;max-width:520px;box-sizing:border-box;background:#FFFFFF;border:1px solid #E6EDEB;border-radius:14px;box-shadow:0 2px 6px rgba(11,43,38,.06),0 24px 60px -16px rgba(11,43,38,.28);padding:18px 20px;font-family:inherit;color:#16232B}' +
      '.dp-cc[hidden]{display:none}' +
      '.dp-cc p{margin:0;font-size:14.5px;line-height:1.55;color:#384850}' +
      '.dp-cc a{color:#0B7F70}' +
      '.dp-cc div{display:flex;gap:10px;margin-top:14px}' +
      // equal size on purpose: saying no must be as easy as saying yes
      '.dp-cc button{flex:1;font:inherit;font-size:15px;font-weight:600;padding:11px 16px;border-radius:10px;cursor:pointer;border:1px solid #0E9F8A}' +
      '.dp-cc button[data-v=denied]{background:#FFFFFF;color:#0B7F70}' +
      '.dp-cc button[data-v=granted]{background:#0E9F8A;color:#FFFFFF}' +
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

  if (!GA_ID && !ADS_ID) return;
  function init() {
    var links = document.querySelectorAll('[data-dp-consent]');
    for (var i = 0; i < links.length; i++) {
      links[i].hidden = false;
      links[i].addEventListener('click', function (e) { e.preventDefault(); banner(); });
    }
    var v = get();
    if (v === 'granted') load();
    else if (v === 'denied') wipe(); // leftovers of an earlier yes, if any
    else banner();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
