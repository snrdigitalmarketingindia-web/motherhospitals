/* Mother Hospitals — "Ask a question" 2-step WhatsApp form (Dec 2026).
 * Step 1: name + what it is about + optional question. Step 2: shows the message and opens
 * WhatsApp (90520 74999) with it filled in. Nothing is sent from this page and nothing is saved:
 * the visitor decides whether to press send inside WhatsApp.
 * GA4: `generate_lead` (method whatsapp) when the WhatsApp button is pressed, with the topic only.
 * The link's own href stays the plain wa.me address, so the name and message never appear in
 * analytics (GA4 records outbound link addresses); the filled-in address is opened on click.
 */
(function () {
  var NUM = '919052074999';
  var T = {
    en: { hi: 'Hi, my name is ', about: 'My question is about: ', errName: 'Please enter your name.', errTopic: 'Please choose what your question is about.' },
    te: { hi: 'Hi, నా పేరు ', about: 'నా question దీని గురించి: ', errName: 'మీ పేరు enter చేయండి.', errTopic: 'మీ question దేని గురించో select చేయండి.' }
  };
  function pageName() {
    var t = (document.title || '').split(/\s[|–—-]\s/)[0].trim();
    return t.length > 45 ? t.slice(0, 44) + '…' : (t || location.pathname);
  }
  function setup(form) {
    var L = T[form.getAttribute('data-lang')] || T.en;
    var q = function (s) { return form.querySelector(s); };
    var s1 = q('[data-step="1"]'), s2 = q('[data-step="2"]'), err = q('.mh-ask-err'), prev = q('.mh-ask-preview'), wa = q('.mh-ask-wa');
    var msg = '';
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = q('.mh-ask-name').value.trim(), topic = q('.mh-ask-topic'), extra = q('.mh-ask-msg').value.trim();
      if (!name) { err.textContent = L.errName; err.hidden = false; q('.mh-ask-name').focus(); return; }
      if (!topic.value) { err.textContent = L.errTopic; err.hidden = false; topic.focus(); return; }
      err.hidden = true;
      var label = topic.options[topic.selectedIndex].text;
      msg = L.hi + name + '. ' + L.about + label + '.' + (extra ? '\n' + extra : '') +
        (window.MH_REF ? '\n(Ref ' + window.MH_REF + ' · ' + pageName() + ')' : '');
      prev.textContent = msg;
      s1.hidden = true; s2.hidden = false;
      wa.focus();
    });
    q('.mh-ask-back').addEventListener('click', function () { s2.hidden = true; s1.hidden = false; q('.mh-ask-name').focus(); });
    wa.addEventListener('click', function (e) {
      e.preventDefault();
      var topic = q('.mh-ask-topic').value;
      if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead', { method: 'whatsapp', form_type: 'whatsapp_form', concern: topic, page: location.pathname, enquiry_ref: window.MH_REF || '' });
      var w = window.open('https://wa.me/' + NUM + '?text=' + encodeURIComponent(msg), '_blank');
      if (w) { try { w.opener = null; } catch (x) {} } else location.href = 'https://wa.me/' + NUM + '?text=' + encodeURIComponent(msg);
    });
  }
  function init() {
    [].forEach.call(document.querySelectorAll('form[data-mh-ask]'), function (f) {
      if (!f.getAttribute('data-ready')) { f.setAttribute('data-ready', '1'); setup(f); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
