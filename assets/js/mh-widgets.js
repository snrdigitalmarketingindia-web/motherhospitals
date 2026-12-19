/* Mother Hospitals — small tools inside blog posts (Dec 2026).
 * Each tool is a <section class="mhw" data-mhw="NAME"> in the page; this file fills in the form.
 * Everything runs in the browser. Nothing typed here is saved or sent anywhere — the only
 * exception is the tick-box checklist, which remembers its ticks in this browser (localStorage).
 * GA4 gets one anonymous `tool_used` event with the tool name (same event as the tool pages,
 * see tool-tracker.js). The WhatsApp button text names the topic only, never the values entered.
 * Telugu: add data-lang="te" on the <section class="mhw"> for Telugu labels and results (amh, hcg, grade,
 * which-scan; the other tools stay in English). Dates stay in the en-IN format.
 */
(function () {
  var WA = 'https://wa.me/919052074999?text=';
  var TEL = 'tel:+919705993366';
  var NOTE = 'General information, not a diagnosis. Please discuss your result with your doctor.';
  var NOTE_TE = 'ఇది general information మాత్రమే, diagnosis కాదు. మీ result గురించి మీ doctor తో మాట్లాడండి.';
  /* L(root) returns a picker: t(english, telugu) gives the Telugu text when the tool is marked data-lang="te" */
  function L(root) { var te = root.getAttribute('data-lang') === 'te'; return function (en, tel) { return te ? tel : en; }; }
  var DAY = 864e5;

  function h(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in (attrs || {})) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }
  function used(name) { if (typeof window.gtag === 'function') window.gtag('event', 'tool_used', { tool_name: name }); }
  function parseDate(v) { if (!v) return null; var p = v.split('-'); var d = new Date(+p[0], p[1] - 1, +p[2]); return isNaN(d) ? null : d; }
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function add(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function fmt(d) { return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); }
  function range(a, b) { return fmt(a) + ' – ' + fmt(b); }
  function wd(days) { var w = Math.floor(days / 7), d = days % 7; return w + ' week' + (w === 1 ? '' : 's') + (d ? ' ' + d + ' day' + (d === 1 ? '' : 's') : ''); }
  function wdTe(days) { var w = Math.floor(days / 7), d = days % 7; return w + ' weeks' + (d ? ' ' + d + ' రోజులు' : ''); }
  var uid = 0;
  function id(p) { uid += 1; return 'mhw-' + p + '-' + uid; }

  /* Shared parts: result box, note and the WhatsApp + Call buttons (shown with the result) */
  function shell(root, topic) {
    var t = L(root);
    root.setAttribute('data-clarity-mask', 'true');
    var form = h('form', { 'class': 'mhw-form', novalidate: '' });
    var err = h('p', { 'class': 'mhw-err', role: 'alert', hidden: '' });
    var out = h('div', { 'class': 'mhw-out', role: 'status', 'aria-live': 'polite', hidden: '' });
    var cta = h('div', { 'class': 'mhw-cta', hidden: '' },
      '<p class="mhw-cta-t">' + t('Discuss your result with our team', 'మీ result గురించి మా team తో మాట్లాడండి') + '</p>' +
      '<div class="mhw-btns"><a class="mhw-wa" href="' + WA + encodeURIComponent(t('Hi, I used the ' + topic + ' on your website and would like to ask about my result.',
        'Hi, మీ website లో ' + topic + ' use చేశాను. నా result గురించి అడగాలి.')) +
      '" target="_blank" rel="noopener noreferrer">💬 WhatsApp 90520 74999</a><a class="mhw-call" href="' + TEL + '">📞 Call 97059 93366</a></div>');
    var note = h('p', { 'class': 'mhw-note' }, t(NOTE, NOTE_TE));
    root.appendChild(form); root.appendChild(err); root.appendChild(out); root.appendChild(cta); root.appendChild(note);
    return {
      form: form,
      fail: function (msg) { err.textContent = msg; err.hidden = false; out.hidden = true; },
      show: function (html, name) { err.hidden = true; out.innerHTML = html; out.hidden = false; cta.hidden = false; used(name); }
    };
  }
  function field(label, inner, hint) {
    return '<div class="mhw-f"><label>' + label + (hint ? ' <span class="mhw-hint">' + hint + '</span>' : '') + inner + '</label></div>';
  }
  function btn(text) { return '<button type="submit" class="mhw-go">' + text + '</button>'; }

  /* 1. When is my scan? — after embryo transfer */
  function scanDates(root) {
    var s = shell(root, 'scan date tool'), a = id('et'), b = id('ed');
    s.form.innerHTML =
      field('Embryo transfer date', '<input type="date" id="' + a + '" required>') +
      field('Embryo transferred on', '<select id="' + b + '"><option value="19">Day 5 (blastocyst)</option><option value="17">Day 3</option></select>') +
      btn('Show my scan dates');
    s.form.addEventListener('submit', function (e) {
      e.preventDefault();
      var t = parseDate(document.getElementById(a).value);
      if (!t) return s.fail('Please choose your embryo transfer date.');
      if ((t - today()) / DAY > 60) return s.fail('Please check the date — it is more than two months ahead.');
      var lmp = add(t, -parseInt(document.getElementById(b).value, 10));
      var ga = Math.round((today() - lmp) / DAY);
      var html = '<ul class="mhw-list">' +
        '<li><strong>Heartbeat scan (6–7 weeks):</strong> ' + range(add(lmp, 42), add(lmp, 49)) + '</li>' +
        '<li><strong>NT scan (11 weeks – 13 weeks 6 days):</strong> ' + range(add(lmp, 77), add(lmp, 97)) + '</li></ul>';
      if (ga >= 14 && ga <= 300) html += '<p>Today you are about <strong>' + wd(ga) + '</strong> pregnant (counted the way doctors count, from a date 2 weeks before conception).</p>';
      html += '<p class="mhw-small">These are the usual windows. Your IVF team will give you the exact date for each scan.</p>';
      s.show(html, 'Scan Date Finder');
    });
  }

  /* 2. AMH checker — uses the age chart on amh-levels-explained.html */
  var AMH = [
    [0, 24, 'under 25', 2.0, 6.8], [25, 29, '25–30', 1.5, 4.0], [30, 34, '30–35', 1.0, 3.5],
    [35, 37, '35–37', 0.7, 2.5], [38, 40, '38–40', 0.5, 1.5], [41, 43, '40–43', 0.2, 1.0], [44, 99, '43+', 0, 0.5]
  ];
  function amh(root) {
    var t = L(root), s = shell(root, 'AMH checker'), v = id('av'), u = id('au'), g = id('ag');
    s.form.innerHTML =
      '<div class="mhw-row">' + field(t('Your AMH value', 'మీ AMH value'), '<input type="number" id="' + v + '" min="0" step="0.01" inputmode="decimal" required>') +
      field('Unit', '<select id="' + u + '"><option value="ng">ng/mL</option><option value="pmol">pmol/L</option></select>') + '</div>' +
      field(t('Your age', 'మీ age'), '<input type="number" id="' + g + '" min="18" max="55" inputmode="numeric" required>') +
      btn(t('Check my AMH', 'నా AMH check చేయండి'));
    s.form.addEventListener('submit', function (e) {
      e.preventDefault();
      var val = parseFloat(document.getElementById(v).value), age = parseInt(document.getElementById(g).value, 10);
      if (!(val >= 0)) return s.fail(t('Please enter your AMH value from the report.', 'Report లో ఉన్న AMH value enter చేయండి.'));
      if (!(age >= 18 && age <= 55)) return s.fail(t('Please enter an age between 18 and 55.', '18 నుండి 55 మధ్య age enter చేయండి.'));
      var ng = document.getElementById(u).value === 'pmol' ? val / 7.14 : val;
      var r = AMH.filter(function (x) { return age >= x[0] && age <= x[1]; })[0];
      var band = ng < r[3] ? 'below' : ng > r[4] ? 'above' : 'within';
      var rng = '<strong>' + (r[3] ? r[3].toFixed(1) + '–' : t('up to ', '') ) + r[4].toFixed(1) + ' ng/mL' + (r[3] ? '' : t('', ' వరకు')) + '</strong>';
      var bandTe = { below: 'కంటే తక్కువగా', within: 'లోపలే', above: 'కంటే ఎక్కువగా' }[band];
      var html = t('<p>Your AMH: <strong>' + ng.toFixed(2) + ' ng/mL</strong>' + (ng !== val ? ' (' + val + ' pmol/L)' : '') + '.</p>' +
        '<p>The general range in our age chart for <strong>' + r[2] + '</strong> is ' + rng + '. ' +
        'Your value is <strong class="mhw-band mhw-' + band + '">' + band + '</strong> this range.</p>',
        '<p>మీ AMH: <strong>' + ng.toFixed(2) + ' ng/mL</strong>' + (ng !== val ? ' (' + val + ' pmol/L)' : '') + '.</p>' +
        '<p>మా age chart లో <strong>' + r[2] + '</strong> age వాళ్ళకి general range ' + rng + '. ' +
        'మీ value ఈ range <strong class="mhw-band mhw-' + band + '">' + bandTe + '</strong> ఉంది.</p>');
      if (band === 'above' && ng > 3.5) html += t('<p>A higher AMH is often seen with PCOS. It can also mean a stronger response to IVF medicines.</p>',
        '<p>AMH ఎక్కువగా ఉండటం PCOS లో చాలా సార్లు కనిపిస్తుంది. IVF medicines కి response కూడా ఎక్కువగా ఉండొచ్చు.</p>');
      if (band === 'below') html += t('<p>A lower AMH means fewer eggs in reserve for your age. It does not mean you cannot get pregnant, and it says nothing about egg quality.</p>',
        '<p>AMH తక్కువ అంటే మీ age కి ఉండాల్సిన దానికంటే reserve లో eggs తక్కువ ఉన్నాయి అని. Pregnancy రాదు అని కాదు. Egg quality గురించి AMH ఏమీ చెప్పదు.</p>');
      var q = band === 'below'
        ? t(['What does my antral follicle count (AFC) scan show along with this AMH?', 'Should we avoid waiting, and which treatment plan suits a low AMH?', 'Is it worth repeating the test at the same lab?'],
            ['ఈ AMH తో పాటు నా AFC (antral follicle count) scan లో ఏం వచ్చింది?', 'ఇంకా wait చేయకూడదా? Low AMH కి ఏ treatment plan సరిపోతుంది?', 'Same lab లో test మళ్ళీ చేయించాలా?'])
        : band === 'above'
          ? t(['Could this be linked to PCOS, and do I need other tests?', 'If IVF is planned, how will the medicine dose be adjusted to keep me safe?', 'What does my AFC scan show?'],
              ['ఇది PCOS వల్లనా? ఇంకా ఏమైనా tests కావాలా?', 'IVF చేస్తే, safe గా ఉండేలా medicine dose ఎలా మారుస్తారు?', 'నా AFC scan లో ఏం వచ్చింది?'])
          : t(['What does my AFC scan show along with this AMH?', 'Are my tubes, ovulation and my partner\'s semen test also checked?', 'How long can we try naturally before the next step?'],
              ['ఈ AMH తో పాటు నా AFC scan లో ఏం వచ్చింది?', 'నా tubes, ovulation, మా husband semen test కూడా check చేశారా?', 'Next step కి వెళ్ళే ముందు natural గా ఎంత కాలం try చేయొచ్చు?']);
      html += '<p><strong>' + t('Questions to ask your doctor:', 'Doctor ని అడగాల్సిన questions:') + '</strong></p><ul class="mhw-list">' + q.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
        '<p class="mhw-small">' + t('Labs use different methods, and many Hyderabad lab reports print a much wider normal range than this chart. Your report can say normal even if this tool says above or below. Go by your lab\'s range and your doctor, who reads AMH with your age and AFC scan.',
          'ఒక్కో lab ఒక్కో method వాడుతుంది. Hyderabad లో చాలా lab reports లో normal range ఈ chart కంటే చాలా ఎక్కువ wide గా ఉంటుంది. అందుకే ఈ tool ఎక్కువ లేదా తక్కువ అని చూపించినా, మీ report లో normal అని ఉండొచ్చు. మీ lab range నే చూడండి; doctor AMH ని మీ age, AFC scan తో కలిపి చూస్తారు.') + '</p>';
      s.show(html, 'AMH Checker (blog)');
    });
  }

  /* 3. Bleeding in early IVF pregnancy — should I call now? */
  var BQ = [
    ['heavy', 'Is the bleeding heavy — soaking a pad in an hour, or passing clots or tissue?', 1],
    ['pain', 'Do you have severe pain, pain on one side, or shoulder-tip pain?', 1],
    ['dizzy', 'Do you feel dizzy, faint or very weak?', 1],
    ['fever', 'Do you have a fever or feel feverish?', 1],
    ['any', 'Do you have any bleeding or spotting right now, even light pink or brown?', 2]
  ];
  function bleeding(root) {
    var s = shell(root, 'bleeding check');
    s.form.innerHTML = BQ.map(function (q) {
      var n = id(q[0]);
      return '<fieldset class="mhw-yn"><legend>' + q[1] + '</legend>' +
        '<label><input type="radio" name="' + n + '" value="1" data-q="' + q[0] + '"> Yes</label>' +
        '<label><input type="radio" name="' + n + '" value="0" data-q="' + q[0] + '"> No</label></fieldset>';
    }).join('') + btn('What should I do?');
    s.form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ans = {};
      [].forEach.call(s.form.querySelectorAll('input:checked'), function (i) { ans[i.getAttribute('data-q')] = i.value === '1'; });
      if (Object.keys(ans).length < BQ.length) return s.fail('Please answer every question with Yes or No.');
      var html;
      if (ans.heavy || ans.pain || ans.dizzy || ans.fever) {
        html = '<p class="mhw-level mhw-now">Call now / go to emergency</p>' +
          '<p>Heavy bleeding, severe or one-sided pain, dizziness or fainting, or fever need to be seen <strong>straight away</strong>. ' +
          'Go to the nearest emergency department, or call us now.</p>' +
          '<p><a class="mhw-call mhw-big" href="' + TEL + '">📞 Call 97059 93366 now</a></p>';
      } else if (ans.any) {
        html = '<p class="mhw-level mhw-today">Call your IVF team today</p>' +
          '<p>Light spotting is common in early IVF pregnancy and many such pregnancies continue normally, but tell your IVF team <strong>the same day</strong>. ' +
          'Keep taking progesterone unless your doctor tells you otherwise. If the bleeding gets heavy or pain starts, go to emergency at once.</p>';
      } else {
        html = '<p class="mhw-level mhw-later">Mention it at your next visit</p>' +
          '<p>No bleeding and none of the warning signs right now. Note anything you noticed and mention it at your next visit. ' +
          'If bleeding starts, call your IVF team the same day; if it is heavy or with severe pain, go to emergency.</p>';
      }
      s.show(html, 'Bleeding Check (blog)');
    });
  }

  /* 4. hCG doubling time */
  function hcg(root) {
    var tx = L(root), s = shell(root, 'hCG doubling calculator'), a = id('h1'), b = id('h2'), t = id('hh');
    s.form.innerHTML =
      '<div class="mhw-row">' + field(tx('First hCG (mIU/mL)', 'మొదటి hCG (mIU/mL)'), '<input type="number" id="' + a + '" min="1" step="any" inputmode="decimal" required>') +
      field(tx('Second hCG (mIU/mL)', 'రెండో hCG (mIU/mL)'), '<input type="number" id="' + b + '" min="1" step="any" inputmode="decimal" required>') + '</div>' +
      field(tx('Hours between the two tests', 'రెండు tests మధ్య ఎన్ని గంటలు'), '<input type="number" id="' + t + '" min="12" max="240" value="48" inputmode="numeric" required>', tx('(2 days = 48)', '(2 రోజులు = 48)')) +
      btn(tx('Work out doubling time', 'Doubling time చూడండి'));
    s.form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v1 = parseFloat(document.getElementById(a).value), v2 = parseFloat(document.getElementById(b).value), hrs = parseFloat(document.getElementById(t).value);
      if (!(v1 > 0 && v2 > 0)) return s.fail(tx('Please enter both hCG values.', 'రెండు hCG values enter చేయండి.'));
      if (!(hrs >= 12 && hrs <= 240)) return s.fail(tx('Please enter the hours between the tests (12 to 240).', 'రెండు tests మధ్య గంటలు enter చేయండి (12 నుండి 240).'));
      var rise = Math.round((v2 / v1 - 1) * 100), html;
      if (v2 <= v1) {
        html = tx('<p>The second value is <strong>not higher</strong> than the first (' + rise + '%).</p>' +
          '<p>An hCG that is flat or falling needs your doctor\'s review. Please call your IVF team today and share both reports.</p>',
          '<p>రెండో value మొదటి దానికంటే <strong>పెరగలేదు</strong> (' + rise + '%).</p>' +
          '<p>hCG పెరగకుండా అలాగే ఉన్నా, తగ్గినా doctor చూడాలి. ఈ రోజే మీ IVF team కి call చేసి, రెండు reports చూపించండి.</p>');
      } else {
        var dt = hrs * Math.LN2 / Math.log(v2 / v1);
        html = tx('<p>Doubling time: <strong>about ' + Math.round(dt) + ' hours</strong> (a rise of ' + rise + '% in ' + hrs + ' hours).</p>',
          '<p>Doubling time: <strong>సుమారు ' + Math.round(dt) + ' గంటలు</strong> (' + hrs + ' గంటల్లో ' + rise + '% పెరిగింది).</p>') +
          (dt <= 72
            ? tx('<p>This is within the commonly quoted guide: in early pregnancy hCG often doubles about every 48–72 hours.</p>',
              '<p>ఇది సాధారణంగా చెప్పే guide లోపలే ఉంది: early pregnancy లో hCG చాలా సార్లు 48–72 గంటలకి ఒకసారి double అవుతుంది.</p>')
            : tx('<p>This is slower than the commonly quoted 48–72 hour guide. A slower rise can still happen in a healthy pregnancy, but it needs checking. Please share both reports with your IVF team today; they may repeat the test or advise a scan.</p>',
              '<p>ఇది సాధారణంగా చెప్పే 48–72 గంటల guide కంటే slow గా ఉంది. Healthy pregnancy లో కూడా కొన్నిసార్లు slow గా పెరుగుతుంది, కానీ check చేయించాలి. ఈ రోజే రెండు reports మీ IVF team కి చూపించండి. వాళ్ళు test మళ్ళీ చేయమనొచ్చు, లేదా scan చెప్పొచ్చు.</p>'));
      }
      html += tx('<p><strong>Severe or one-sided tummy pain, shoulder-tip pain, heavy bleeding, dizziness or fainting: go to emergency now, whatever the hCG value.</strong> hCG alone cannot rule out a pregnancy outside the uterus (ectopic).</p>',
        '<p><strong>కడుపులో బాగా నొప్పి లేదా ఒక వైపే నొప్పి, shoulder దగ్గర నొప్పి, heavy bleeding, కళ్ళు తిరగడం లేదా స్పృహ తప్పడం ఉంటే: hCG value ఎంత ఉన్నా వెంటనే emergency కి వెళ్ళండి.</strong> Ectopic pregnancy (uterus బయట pregnancy) లేదని hCG ఒక్కటే చెప్పలేదు.</p>');
      html += '<p class="mhw-small">' + tx('The trend over several tests and the scan matter more than any single number. At higher levels hCG naturally rises more slowly.',
        'ఒక్క number కంటే, కొన్ని tests లో hCG ఎలా పెరుగుతుందో, scan లో ఏం కనిపిస్తుందో అదే important. hCG ఎక్కువ levels కి వెళ్ళాక సహజంగానే slow గా పెరుగుతుంది.') + '</p>';
      s.show(html, 'hCG Doubling Calculator');
    });
  }

  /* 5. Embryo grade decoder (Gardner scale) — wording from the embryo grading article */
  var EXP_TE = { 1: 'Early blastocyst — లోపల fluid cavity embryo లో సగం కంటే తక్కువ.', 2: 'Blastocyst — cavity embryo లో సగం లేదా అంతకంటే ఎక్కువ.',
    3: 'Full blastocyst — cavity embryo మొత్తం నిండింది.', 4: 'Expanded blastocyst — cavity పెద్దగా ఉంది, బయటి shell (zona) పలుచబడుతోంది.',
    5: 'Hatching blastocyst — బయటి cells shell నుండి బయటకు రావడం మొదలైంది.', 6: 'Hatched blastocyst — embryo shell నుండి పూర్తిగా బయటకు వచ్చేసింది.' };
  var ICM_TE = { A: 'cells చాలా ఉన్నాయి, దగ్గర దగ్గరగా గట్టిగా ఉన్నాయి', B: 'కొన్ని cells ఉన్నాయి, కొంచెం loose గా ఉన్నాయి', C: 'cells చాలా తక్కువ' };
  var TE_TE = { A: 'చాలా cells కలిసి ఒకే లాగా, దగ్గరగా layer లా ఉన్నాయి', B: 'cells కొంచెం తక్కువ, layer loose గా ఉంది', C: 'cells చాలా తక్కువ, పెద్దగా ఉన్నాయి' };
  var EXP = { 1: 'Early blastocyst — the fluid cavity is less than half the embryo.', 2: 'Blastocyst — the cavity is half or more of the embryo.',
    3: 'Full blastocyst — the cavity fills the embryo.', 4: 'Expanded blastocyst — the cavity is large and the outer shell (zona) is thinning.',
    5: 'Hatching blastocyst — the outer cells are starting to come out of the shell.', 6: 'Hatched blastocyst — the embryo has fully come out of the shell.' };
  var ICM = { A: 'many cells, tightly packed', B: 'several cells, loosely grouped', C: 'very few cells' };
  var TE = { A: 'many cells forming an even, close layer', B: 'fewer cells forming a looser layer', C: 'very few, large cells' };
  function grade(root) {
    var t = L(root), s = shell(root, 'embryo grade decoder'), e1 = id('ge'), e2 = id('gi'), e3 = id('gt');
    var X = t(EXP, EXP_TE), I = t(ICM, ICM_TE), T = t(TE, TE_TE);
    function opts(o) { return o.map(function (x) { return '<option>' + x + '</option>'; }).join(''); }
    s.form.innerHTML = '<div class="mhw-row mhw-row3">' +
      field(t('Number (expansion)', 'Number (expansion)'), '<select id="' + e1 + '">' + opts([1, 2, 3, 4, 5, 6]).replace('<option>4</option>', '<option selected>4</option>') + '</select>') +
      field(t('1st letter (ICM)', 'మొదటి letter (ICM)'), '<select id="' + e2 + '">' + opts(['A', 'B', 'C']) + '</select>') +
      field(t('2nd letter (TE)', 'రెండో letter (TE)'), '<select id="' + e3 + '">' + opts(['A', 'B', 'C']) + '</select>') + '</div>' +
      btn(t('Explain this grade', 'ఈ grade అర్థం చూపించండి'));
    s.form.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = document.getElementById(e1).value, i = document.getElementById(e2).value, c = document.getElementById(e3).value;
      var html = '<p class="mhw-code">' + n + i + c + '</p><ul class="mhw-list">' +
        '<li><strong>' + n + ' = </strong>' + X[n] + '</li>' +
        '<li><strong>' + i + t(' (inner cell mass, which becomes the baby) = ', ' (inner cell mass — ఇదే baby అవుతుంది) = ') + '</strong>' + I[i] + '.</li>' +
        '<li><strong>' + c + t(' (trophectoderm, the outer layer that becomes the placenta) = ', ' (trophectoderm — బయటి layer, ఇది placenta అవుతుంది) = ') + '</strong>' + T[c] + '.</li></ul>';
      if (+n <= 2) html += t('<p>At stages 1–2 the embryo is still early, and the two letters are often not given yet.</p>',
        '<p>Stage 1–2 లో embryo ఇంకా early stage లో ఉంటుంది, అందుకే ఆ రెండు letters చాలా సార్లు ఇంకా ఇవ్వరు.</p>');
      if (i === 'C' || c === 'C') html += t('<p>A C in either letter means lower quality on appearance, but not zero chance.</p>',
        '<p>ఏ letter లో అయినా C ఉంటే, చూడటానికి quality తక్కువ అని అర్థం. కానీ chance zero అని కాదు.</p>');
      html += '<p class="mhw-small">' + t('A grade describes how the embryo looks under the microscope. It does not show whether its chromosomes are normal, and it is only one part of the picture along with age and the uterine lining.',
        'Grade అంటే microscope లో embryo ఎలా కనిపిస్తుందో మాత్రమే. Chromosomes normal గా ఉన్నాయో లేదో grade చెప్పదు. Age, uterus lining తో పాటు ఇది ఒక్క భాగం మాత్రమే.') + '</p>';
      s.show(html, 'Embryo Grade Decoder');
    });
  }

  /* 6. Which scan this week? — usual antenatal scan windows in India */
  var SCANS_TE = ['Dating / viability scan', 'NT scan (double marker blood test తో పాటు)', 'Anomaly scan (TIFFA / level II)', 'Growth scan',
    'Doppler scan — doctor చెప్తే (చాలా సార్లు growth scan తో పాటే)'];
  var SCANS = [
    [42, 70, 'Dating / viability scan', '6–10 weeks'],
    [77, 97, 'NT scan (with double marker blood test)', '11 weeks – 13 weeks 6 days'],
    [126, 154, 'Anomaly scan (TIFFA / level II)', '18–22 weeks'],
    [196, 252, 'Growth scan', '28–36 weeks'],
    [196, 252, 'Doppler scan, if your doctor advises it (often with the growth scan)', '28–36 weeks']
  ];
  function whichScan(root) {
    var t = L(root), s = shell(root, 'scan schedule tool'), m = id('wm'), l = id('wl'), w = id('ww'), d = id('wd');
    var W = t(wd, wdTe);
    function nm(x) { return t(x[2], SCANS_TE[SCANS.indexOf(x)]); }
    s.form.innerHTML =
      field(t('I know my', 'నాకు తెలిసింది'), '<select id="' + m + '"><option value="lmp">' + t('Last period date (LMP)', 'Last period date (LMP)') + '</option><option value="wk">' + t('Weeks of pregnancy', 'Pregnancy ఎన్ని weeks') + '</option></select>') +
      '<div data-mode="lmp">' + field(t('First day of last period', 'Last period మొదలైన రోజు'), '<input type="date" id="' + l + '">') + '</div>' +
      '<div data-mode="wk" class="mhw-row" hidden>' + field('Weeks', '<input type="number" id="' + w + '" min="4" max="42" inputmode="numeric">') +
      field(t('Days', 'రోజులు'), '<input type="number" id="' + d + '" min="0" max="6" value="0" inputmode="numeric">') + '</div>' +
      btn(t('Show my scans', 'నా scans చూపించండి'));
    var sel = document.getElementById(m);
    sel.addEventListener('change', function () {
      [].forEach.call(s.form.querySelectorAll('[data-mode]'), function (x) { x.hidden = x.getAttribute('data-mode') !== sel.value; });
    });
    s.form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ga;
      if (sel.value === 'lmp') {
        var lmp = parseDate(document.getElementById(l).value);
        if (!lmp) return s.fail(t('Please choose the first day of your last period.', 'Last period మొదలైన date select చేయండి.'));
        ga = Math.round((today() - lmp) / DAY);
      } else {
        var wk = parseInt(document.getElementById(w).value, 10), dy = parseInt(document.getElementById(d).value || '0', 10);
        if (!(wk >= 4 && wk <= 42) || !(dy >= 0 && dy <= 6)) return s.fail(t('Please enter weeks (4–42) and days (0–6).', 'Weeks (4–42), రోజులు (0–6) enter చేయండి.'));
        ga = wk * 7 + dy;
      }
      if (ga < 28 || ga > 294) return s.fail(t('That works out to ' + (ga < 0 ? 'a date in the future' : wd(Math.max(ga, 0))) + '. Please check the date or weeks (4 to 42 weeks).',
        'దీని ప్రకారం ' + (ga < 0 ? 'ఇది future date' : W(Math.max(ga, 0)) + ' అవుతుంది') + '. Date లేదా weeks ఒకసారి check చేయండి (4 నుండి 42 weeks).'));
      var t0 = today();
      function when(x) { return range(add(t0, x[0] - ga), add(t0, x[1] - ga)); }
      var now = SCANS.filter(function (x) { return ga >= x[0] && ga <= x[1]; });
      var next = SCANS.filter(function (x) { return x[0] > ga; });
      if (next.length) next = next.filter(function (x) { return x[0] === next[0][0]; });
      var html = t('<p>You are about <strong>' + wd(ga) + '</strong> pregnant.</p>', '<p>మీరు సుమారు <strong>' + W(ga) + '</strong> pregnant.</p>');
      html += '<p><strong>' + t('Due now:', 'ఇప్పుడు చేయించాల్సినవి:') + '</strong></p>' + (now.length
        ? '<ul class="mhw-list">' + now.map(function (x) { return '<li>' + nm(x) + t(' — usual window ' + x[3] + ' (until ' + fmt(add(t0, x[1] - ga)) + ')', ' — usual window ' + x[3] + ' (' + fmt(add(t0, x[1] - ga)) + ' వరకు)') + '</li>'; }).join('') + '</ul>'
        : t('<p>No routine scan window this week.</p>', '<p>ఈ week routine scan ఏదీ లేదు.</p>'));
      html += '<p><strong>' + t('Next:', 'తర్వాత:') + '</strong></p>' + (next.length
        ? '<ul class="mhw-list">' + next.map(function (x) { return '<li>' + nm(x) + ' — ' + x[3] + ': ' + when(x) + '</li>'; }).join('') + '</ul>'
        : t('<p>No more routine scans in this list. From 36 weeks your doctor plans check-ups and any further scans with you.</p>',
          '<p>ఈ list లో ఇంకా routine scans లేవు. 36 weeks నుండి check-ups, అవసరమైన scans doctor మీతో కలిసి plan చేస్తారు.</p>'));
      html += '<p class="mhw-small">' + t('These are usual windows. Your doctor may add scans or change timing for your pregnancy (for example with high BP, diabetes, twins or an IVF pregnancy).',
        'ఇవి సాధారణంగా చేసే timings. మీ pregnancy ని బట్టి doctor ఇంకా scans add చేయొచ్చు, timing మార్చొచ్చు (ఉదాహరణకి BP, sugar, twins, IVF pregnancy ఉంటే).') + '</p>';
      s.show(html, 'Which Scan This Week');
    });
  }

  /* 7. Tick-box checklist: items are in the page HTML; ticks are kept in this browser only */
  function checklist(root) {
    root.setAttribute('data-clarity-mask', 'true');
    var key = 'mhw-check-' + root.getAttribute('data-key'), name = root.getAttribute('data-tool') || 'Checklist';
    var boxes = [].slice.call(root.querySelectorAll('input[type=checkbox]')), status = root.querySelector('.mhw-status'), fired = false;
    var saved = [];
    try { saved = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) {}
    boxes.forEach(function (b, i) { b.checked = saved.indexOf(i) > -1; });
    function save() {
      var on = []; boxes.forEach(function (b, i) { if (b.checked) on.push(i); });
      try { localStorage.setItem(key, JSON.stringify(on)); } catch (e) {}
    }
    root.addEventListener('change', function () { save(); if (!fired) { fired = true; used(name); } });
    var copy = root.querySelector('[data-copy]'), clear = root.querySelector('[data-clear]');
    copy.addEventListener('click', function () {
      var text = (root.querySelector('h2') || {}).textContent + '\n';
      [].forEach.call(root.querySelectorAll('fieldset'), function (f) {
        text += '\n' + f.querySelector('legend').textContent + '\n';
        [].forEach.call(f.querySelectorAll('label'), function (lb) { text += (lb.querySelector('input').checked ? '[x] ' : '[ ] ') + lb.textContent.trim() + '\n'; });
      });
      text += '\nFrom motherhospitals.co.in — general information, not medical advice.';
      function done(ok) { status.textContent = ok ? 'List copied. Paste it into your notes or a message.' : 'Could not copy automatically — please select the list and copy it.'; }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      else done(false);
      if (!fired) { fired = true; used(name); }
    });
    clear.addEventListener('click', function () { boxes.forEach(function (b) { b.checked = false; }); save(); status.textContent = 'Ticks cleared.'; });
  }

  var MAP = { 'scan-dates': scanDates, 'amh': amh, 'bleeding': bleeding, 'hcg': hcg, 'grade': grade, 'which-scan': whichScan, 'checklist': checklist };
  function init() {
    [].forEach.call(document.querySelectorAll('.mhw[data-mhw]'), function (root) {
      var fn = MAP[root.getAttribute('data-mhw')];
      if (fn && !root.getAttribute('data-ready')) { root.setAttribute('data-ready', '1'); fn(root); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
