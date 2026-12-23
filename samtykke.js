/* Cookie-samtykke + Meta Pixel for venteliste.miingle.dk
 *
 * - Intet sker, før PIXEL_ID er udfyldt: ingen banner, ingen pixel, ingen cookies.
 * - Med PIXEL_ID: banner med "Accepter" og "Afvis" (lige lette). Pixlen indlæses KUN efter "Accepter".
 * - Valget gemmes i localStorage (nødvendigt for at huske valget) og spørges igen efter 12 måneder.
 * - window.miingleLead() kaldes ved en vellykket tilmelding → Meta-hændelsen "Lead" (kun ved samtykke).
 * - window.cookieIndstillinger() åbner banneret igen, så valget kan ændres/trækkes tilbage.
 */
(function () {
  var PIXEL_ID = '2915969848799151';            // ← indsættes, når pixlen er oprettet i Meta Events Manager
  var NØGLE = 'miingle_samtykke_v1';
  var GYLDIG_DAGE = 365;

  function læs() {
    try {
      var v = JSON.parse(localStorage.getItem(NØGLE) || 'null');
      if (!v || !v.valg || !v.tid) return null;
      if (Date.now() - v.tid > GYLDIG_DAGE * 864e5) return null;
      return v.valg;
    } catch (e) { return null; }
  }
  function gem(valg) {
    try { localStorage.setItem(NØGLE, JSON.stringify({ valg: valg, tid: Date.now() })); } catch (e) {}
  }
  function sletMetaCookies() {
    ['_fbp', '_fbc'].forEach(function (n) {
      var d = location.hostname.split('.');
      for (var i = 0; i < d.length - 1; i++) {
        var dom = d.slice(i).join('.');
        document.cookie = n + '=; Max-Age=0; path=/; domain=' + dom;
      }
      document.cookie = n + '=; Max-Age=0; path=/';
    });
  }
  function indlæsPixel() {
    if (window.fbq || !PIXEL_ID) return;
    /* Metas officielle basiskode */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', PIXEL_ID);
    window.fbq('track', 'PageView');
  }

  window.miingleLead = function () {
    if (læs() === 'ja' && window.fbq) window.fbq('track', 'Lead');
  };

  var css = '#samtykke.samtykke{display:block!important;flex-direction:column;position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:560px;margin:0 auto;background:#fff;' +
    'color:#2A211B;border:1px solid #DCCFBB;border-radius:18px;box-shadow:0 10px 40px rgba(42,33,27,.18);padding:20px 22px;' +
    'font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif}' +
    '#samtykke h2{display:block;font:500 20px/1.25 "Playfair Display",Georgia,serif;margin:0 0 6px}' +
    '#samtykke p{display:block;margin:0 0 14px;color:#6E6052}#samtykke a{color:#2A211B}' +
    '#samtykke .k{display:flex!important;flex-direction:row;gap:10px}#samtykke button{flex:1;font:600 15px/1 inherit;font-family:inherit;padding:13px 10px;' +
    'border-radius:12px;cursor:pointer;border:1.5px solid #2A211B}' +
    '#samtykke .ja{background:#2A211B;color:#fff}#samtykke .nej{background:#fff;color:#2A211B}';

  function visBanner() {
    if (!PIXEL_ID || document.getElementById('samtykke')) return;
    if (!document.getElementById('samtykke-css')) {
      var s = document.createElement('style'); s.id = 'samtykke-css'; s.textContent = css; document.head.appendChild(s);
    }
    var b = document.createElement('div');
    b.id = 'samtykke'; b.className = 'samtykke'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Cookies');
    // Engelsk på /en/ (venteliste.miingle.dk/en/ har <html lang="en">); cookiepolitikken findes kun på dansk
    b.innerHTML = document.documentElement.lang === 'en'
      ? '<h2>May we measure our ads?</h2>' +
        '<p>We would like to use Meta Pixel (from Facebook and Instagram) to see whether our ads bring new parents to the waiting list. ' +
        'It sets cookies and sends information about your visit to Meta. We only use it if you say yes. ' +
        '<a href="/privacy-policy.html">Read more</a></p>' +
        '<div class="k"><button type="button" class="nej">Decline</button><button type="button" class="ja">Accept</button></div>'
      : '<h2>Må vi måle vores annoncer?</h2>' +
        '<p>Vi vil gerne bruge Meta Pixel (fra Facebook og Instagram) til at se, om vores annoncer får nye forældre på ventelisten. ' +
        'Det sætter cookies og sender oplysninger om dit besøg til Meta. Vi bruger det kun, hvis du siger ja. ' +
        '<a href="/cookiepolitik.html">Læs mere</a></p>' +
        '<div class="k"><button type="button" class="nej">Afvis</button><button type="button" class="ja">Accepter</button></div>';
    document.body.appendChild(b);
    b.querySelector('.ja').onclick = function () { gem('ja'); b.remove(); indlæsPixel(); };
    b.querySelector('.nej').onclick = function () {
      var havdeJa = læs() === 'ja';
      gem('nej'); b.remove(); sletMetaCookies();
      if (havdeJa) location.reload();   // fjerner en allerede indlæst pixel
    };
  }

  window.cookieIndstillinger = function () {
    if (!PIXEL_ID) { location.href = 'cookiepolitik.html'; return; }
    visBanner();
  };

  function start() {
    if (!PIXEL_ID) return;
    var v = læs();
    if (v === 'ja') indlæsPixel();
    else if (v === null) visBanner();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
