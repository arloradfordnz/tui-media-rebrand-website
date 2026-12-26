/* The client videos on /first-shoot and /tradies. They work like the row on
   the home page: a still picture until the mouse is over one, then a light
   muted preview plays. A click, or a tap on a phone, plays the full video
   with sound, and another turns it off. One at a time. */
(function () {
  'use strict';
  var reels = [].slice.call(document.querySelectorAll('.shots .reel'));
  var hovered = null, loud = null;

  function go(v) { var p = v.play(); if (p) p.catch(function () {}); }
  function preview(reel) { return reel.querySelector('video:not(.reel-full)'); }

  function hush(reel) {
    var f = reel.querySelector('.reel-full');
    if (f) { f.pause(); f.removeAttribute('src'); f.load(); f.remove(); }
    reel.classList.remove('is-full', 'is-loud');
    preview(reel).muted = true;
    label(reel, false);
    if (loud === reel) loud = null;
  }
  function rest(reel) {
    if (reel === loud) hush(reel);
    preview(reel).pause();
    reel.classList.remove('is-live');
  }
  function show(reel) {
    var v = preview(reel);
    if (!v.getAttribute('src')) v.src = v.getAttribute('data-src');
    go(v);
  }
  function label(reel, on) {
    var b = reel.querySelector('.reel-btn'), name = reel.querySelector('.reel-name').textContent;
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.setAttribute('aria-label', on ? 'Turn off sound for the ' + name + ' video' : 'Play the ' + name + ' video with sound');
  }
  function sound(reel) {
    if (loud) rest(loud);
    var v = preview(reel), at = v.currentTime < 7.6 ? v.currentTime : 0;
    var f = document.createElement('video');
    f.className = 'reel-full';
    f.setAttribute('playsinline', ''); f.loop = true; f.preload = 'auto';
    /* the preview is the full video's first 8 seconds, so it carries on from
       the same moment, and stays up until the full one is moving */
    f.src = v.getAttribute('data-full') + (at ? '#t=' + at.toFixed(2) : '');
    f.addEventListener('playing', function () { reel.classList.add('is-full'); v.pause(); });
    v.insertAdjacentElement('afterend', f);
    reel.classList.add('is-loud');
    loud = reel;
    label(reel, true);
    show(reel);
    go(f);
  }

  reels.forEach(function (reel) {
    var v = preview(reel);
    reel.style.backgroundImage = 'url("' + v.getAttribute('poster') + '")';
    v.addEventListener('playing', function () { if (!v.paused) reel.classList.add('is-live'); });
    reel.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse') return;
      hovered = reel;
      if (reel !== loud) show(reel);
    });
    reel.addEventListener('pointerleave', function (e) {
      if (e.pointerType !== 'mouse') return;
      if (hovered === reel) hovered = null;
      if (reel !== loud) rest(reel);
    });
    reel.querySelector('.reel-btn').addEventListener('click', function () {
      if (reel !== loud) { sound(reel); return; }
      hush(reel);
      if (reel === hovered) show(reel); else rest(reel);
    });
  });

  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) rest(e.target); });
    });
    reels.forEach(function (r) { seen.observe(r); });
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) reels.forEach(rest); });
})();
