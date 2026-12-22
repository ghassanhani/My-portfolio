// Menu, sticky header, lightbox (keyboard + swipe) and reel sound. No right-click blocking.
(function () {
  var top = document.querySelector('.ph-top');
  function onScroll() { if (top) top.classList.toggle('scrolled', window.scrollY > 4); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Reveal sections as they enter the screen.
  var rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });
  // Remove the intro once it has played.
  var intro = document.querySelector('.intro');
  if (intro) setTimeout(function () { intro.remove(); }, 3400);

  var btn = document.querySelector('.menu-btn'), nav = document.querySelector('.ph-nav');
  if (btn && nav) btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // Reel: muted autoplay loop, with a button to play with sound.
  document.querySelectorAll('[data-sound]').forEach(function (b) {
    var v = document.getElementById(b.getAttribute('data-sound'));
    if (!v) return;
    b.addEventListener('click', function () {
      v.muted = !v.muted; if (!v.muted) { v.currentTime = 0; v.play(); }
      b.textContent = v.muted ? 'Play with sound' : 'Mute';
    });
  });

  // Lightbox over every gallery tile on the page.
  var tiles = Array.prototype.slice.call(document.querySelectorAll('.tile[data-full]'));
  if (!tiles.length) return;
  var lb = document.createElement('div');
  lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Photo viewer');
  lb.innerHTML = '<div class="lb-bar"><span class="lb-count"></span><button type="button" class="close" aria-label="Close">✕</button></div>' +
    '<div class="lb-stage"><button type="button" class="prev" aria-label="Previous photo">←</button><img alt=""><button type="button" class="next" aria-label="Next photo">→</button></div>' +
    '<div class="lb-cap"></div>';
  document.body.appendChild(lb);
  var img = lb.querySelector('img'), cap = lb.querySelector('.lb-cap'), count = lb.querySelector('.lb-count');
  var i = 0, last = null;
  function show(n) {
    i = (n + tiles.length) % tiles.length;
    var t = tiles[i];
    img.src = t.getAttribute('data-full');
    img.srcset = t.getAttribute('data-srcset') || '';
    img.sizes = '100vw';
    img.alt = t.getAttribute('data-title') || '';
    cap.innerHTML = '<b>' + (t.getAttribute('data-title') || '') + '</b>' + (t.getAttribute('data-loc') ? ' · ' + t.getAttribute('data-loc') : '');
    count.textContent = (i + 1) + ' / ' + tiles.length;
  }
  function open(n) { last = document.activeElement; show(n); lb.classList.add('open'); document.body.style.overflow = 'hidden'; lb.querySelector('.close').focus(); }
  function close() { lb.classList.remove('open'); document.body.style.overflow = ''; img.removeAttribute('src'); if (last) last.focus(); }
  tiles.forEach(function (t, n) { t.addEventListener('click', function () { open(n); }); });
  lb.querySelector('.close').addEventListener('click', close);
  lb.querySelector('.prev').addEventListener('click', function () { show(i - 1); });
  lb.querySelector('.next').addEventListener('click', function () { show(i + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb-stage')) close(); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') show(i + 1);
    else if (e.key === 'ArrowLeft') show(i - 1);
    else if (e.key === 'Tab') { e.preventDefault(); lb.querySelector('.close').focus(); }
  });
  var x0 = null;
  lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 45) show(i + (dx < 0 ? 1 : -1));
  });
})();
