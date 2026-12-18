/* Mother Hospitals — click-to-load YouTube embeds (Dec 2026).
 * Markup: <a class="lyt" href="https://www.youtube.com/watch?v=ID" data-id="ID" data-title="..."><img ...><span class="lyt-play"></span></a>
 * Nothing loads from YouTube until the visitor clicks; then the link is swapped for a
 * youtube-nocookie.com iframe. Without JavaScript the link simply opens YouTube.
 * GA4 gets one `video_play` event per click (video id only, no personal data).
 */
(function () {
  function play(e) {
    var a = e.currentTarget, id = a.getAttribute('data-id');
    if (!id || !/^[\w-]{11}$/.test(id)) return;
    e.preventDefault();
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1';
    f.title = a.getAttribute('data-title') || 'YouTube video';
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.setAttribute('allowfullscreen', '');
    f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    f.className = 'lyt-frame';
    a.parentNode.replaceChild(f, a);
    if (typeof window.gtag === 'function') window.gtag('event', 'video_play', { video_id: id });
  }
  function init() {
    var els = document.querySelectorAll('a.lyt[data-id]');
    for (var i = 0; i < els.length; i++) els[i].addEventListener('click', play);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
