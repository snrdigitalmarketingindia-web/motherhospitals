/* Language switcher in the top bar: English | తెలుగు | हिंदी.
   Uses the page's own hreflang pair when one exists, otherwise the main page in that language. */
(function(){
  if(document.getElementById('mh-lang')) return;
  if(document.body.classList.contains('mh-tool')) return; /* tool pages have their own EN|తెలుగు switch */
  var bar=document.querySelector('.top-bar'); if(!bar) return;
  var HUB={en:'/',te:'/ivf-center-hyderabad-telugu.html',hi:'/baccha-nahi-ho-raha-kya-kare.html'};
  var cur=(document.documentElement.lang||'en').slice(0,2).toLowerCase();
  function alt(l){var a=document.querySelector('link[rel="alternate"][hreflang^="'+l+'"]');return a?a.getAttribute('href'):null}
  var box=document.createElement('span'); box.id='mh-lang'; box.setAttribute('role','navigation'); box.setAttribute('aria-label','Language');
  [['en','English'],['te','తెలుగు'],['hi','हिंदी']].forEach(function(p){
    var a=document.createElement('a'); a.textContent=p[1]; a.lang=p[0]; a.href=alt(p[0])||HUB[p[0]];
    if(p[0]===cur){a.className='on'; a.setAttribute('aria-current','true'); a.href=location.pathname}
    box.appendChild(a);
  });
  bar.appendChild(box);
  var s=document.createElement('style');
  s.textContent='.top-bar{display:flex;align-items:center;flex-wrap:wrap}#mh-lang{display:inline-flex;gap:2px;margin-left:auto;padding-left:12px;font-size:.78rem}#mh-lang a{color:#fff;opacity:.8;text-decoration:none;padding:0 9px;min-height:32px;display:inline-flex;align-items:center;border-radius:99px;font-weight:500}#mh-lang a.on{opacity:1;background:rgba(255,255,255,.2);font-weight:700}#mh-lang a:hover{opacity:1}@media(max-width:768px){.top-bar{justify-content:space-between!important}#mh-lang{margin-left:0;padding-left:0}}';
  document.head.appendChild(s);
})();
