/* The limited offer (First Shoot): its dates, its spots and the popup.

   EVERYTHING YOU'D CHANGE IS IN THIS ONE BLOCK.
   - taken:  add one each time a spot is booked. The site then says
             "3 of 5 spots left". At 5 the offer closes itself.
   - opens:  the popup and the links on the home page appear from here.
   - closes: after this the popup and links go, and /first-shoot changes
             to "closed for now" with the free content plan instead.
   To run it again, set new dates, put taken back to 0 and change the id
   (so people who closed the last popup see the new one). The dates are also
   written out in first-shoot/index.html for anyone without script, and in
   its structured data (priceValidUntil), so change them there too.

   Only put true numbers in here. The limit works because it's real.

   To see it before it opens, add ?offer=on to the home page address. */
(function () {
  'use strict';

  var OFFER = {
    id: 'first-shoot-2027-01',
    opens: '2027-01-11T00:00:00+13:00',
    closes: '2027-02-12T23:59:59+13:00',
    closesText: 'Friday 12 February',
    closesShort: 'Fri 12 Feb',
    spots: 5,
    taken: 0
  };

  var now = Date.now();
  var forced = /[?&]offer=on\b/.test(location.search);
  var left = Math.max(0, OFFER.spots - OFFER.taken);
  var over = now > Date.parse(OFFER.closes) || left === 0;
  var state = over ? 'closed' : (forced || now >= Date.parse(OFFER.opens)) ? 'live' : 'soon';

  window.TUI_OFFER = { id: OFFER.id, state: state, left: left };
  document.documentElement.setAttribute('data-offer', state);

  function spotsText() {
    if (OFFER.taken === 0) return 'Only ' + OFFER.spots + ' spots';
    return left === 1 ? 'Last spot' : left + ' of ' + OFFER.spots + ' spots left';
  }
  /* whole days to go, counted in New Zealand whatever the visitor's clock */
  function closesText(short) {
    var days = Math.floor((Date.parse(OFFER.closes) - now) / 86400000);
    if (days < 1) return 'Closes tonight';
    if (days <= 7) return 'Closes in ' + days + (days === 1 ? ' day' : ' days');
    return 'Closes ' + (short ? OFFER.closesShort : OFFER.closesText);
  }

  function each(sel, fn) { [].forEach.call(document.querySelectorAll(sel), fn); }

  function apply() {
    each('[data-offer-spots]', function (el) { el.textContent = spotsText(); });
    each('[data-offer-closes]', function (el) { el.textContent = closesText(el.getAttribute('data-offer-closes') === 'short'); });
    /* hidden in the markup, shown only while the offer is running */
    if (state === 'live') each('[data-offer-live]', function (el) { el.hidden = false; });
    if (state === 'closed') {
      each('[data-offer-open]', function (el) { el.hidden = true; });
      each('[data-offer-closed]', function (el) { el.hidden = false; });
    }
    popup();
  }

  /* ---------- the popup ----------
     A card in the corner, not a box over the page, so nobody is stopped
     from reading. It comes in once, as someone moves on from the prices
     (data-offer-popup-after names the section), which is when "is there a
     smaller way to start?" is the question. Closing it keeps it away for
     two weeks. */
  function popup() {
    var after = document.querySelector('[data-offer-popup-after]');
    if (!after || state !== 'live') return;

    var KEY = 'tui-offer', QUIET = 14 * 86400000;
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && saved.id === OFFER.id && now - saved.at < QUIET && !forced) return;
    } catch (err) {}
    function remember() {
      try { localStorage.setItem(KEY, JSON.stringify({ id: OFFER.id, at: Date.now() })); } catch (err) {}
    }

    var style = document.createElement('style');
    style.textContent = ''
      + '.offer-pop{position:fixed;z-index:45;right:var(--frame);bottom:var(--frame);width:min(380px,calc(100vw - 2*var(--frame)));'
      +   'padding:28px;border-radius:28px;color:var(--ink);opacity:0;transform:translateY(24px);'
      +   'transition:opacity 320ms ease,transform 520ms cubic-bezier(.23,1,.32,1)}'
      + '.offer-pop[hidden]{display:none}'
      + '.offer-pop.is-on{opacity:1;transform:none}'
      /* drawn on a pseudo-element because Safari on iOS paints a solid band
         behind its toolbar if a fixed element there has its own background */
      + '.offer-pop::before{content:"";position:absolute;inset:0;z-index:-1;border-radius:inherit;background:#15213D;'
      +   'box-shadow:0 0 0 1px rgba(239,242,248,.16),0 24px 60px -12px rgba(0,0,0,.75)}'
      + '.offer-pop-tag{margin:0 44px 14px 0;color:var(--accent);font-size:.75rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;line-height:1.4}'
      + '.offer-pop h2{margin:0;font-size:1.625rem;font-weight:500;letter-spacing:-.03em;line-height:1.08;text-wrap:balance}'
      + '.offer-pop p.offer-pop-text{margin:12px 0 0;font-size:.9375rem;line-height:1.55;color:#A9B4CB}'
      + '.offer-pop .btn{width:100%;height:48px;margin-top:20px}'
      + '.offer-pop-x{position:absolute;top:14px;right:14px;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:transparent;color:var(--ink);cursor:pointer;display:grid;place-items:center}'
      + '.offer-pop-x svg{width:18px;height:18px}'
      + '.offer-pop-x:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}'
      + '@media (hover:hover) and (pointer:fine){.offer-pop-x:hover{color:var(--accent)}}'
      + '@media (max-width:620px){.offer-pop{padding:22px;border-radius:24px}.offer-pop h2{font-size:1.4375rem}.offer-pop-tag{margin-bottom:10px}.offer-pop .btn{margin-top:16px}}'
      + '@media (prefers-reduced-motion:reduce){.offer-pop{transition:none}}';
    document.head.appendChild(style);

    var box = document.createElement('aside');
    box.className = 'offer-pop';
    box.hidden = true;
    box.setAttribute('aria-label', 'New year offer');
    box.innerHTML = ''
      + '<p class="offer-pop-tag"></p>'
      + '<h2>Get your first two videos for $600</h2>'
      + '<p class="offer-pop-text">Not ready for monthly content yet? Start with one shoot. If you keep going, the $600 comes off your first month.</p>'
      + '<a class="btn" href="/first-shoot"><span class="btn-label"><span>See the offer</span><span aria-hidden="true">See the offer</span></span></a>'
      + '<button class="offer-pop-x" type="button" aria-label="Close"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 4l12 12M16 4 4 16"/></svg></button>';
    box.querySelector('.offer-pop-tag').textContent = spotsText() + ' · ' + closesText(true);
    document.body.appendChild(box);

    var shown = false;
    function track(name) { try { window.va && window.va('event', { name: name }); } catch (err) {} }
    function show() {
      shown = true;
      window.removeEventListener('scroll', check);
      box.hidden = false;
      box.offsetWidth; /* so the slide starts from its first position */
      box.classList.add('is-on');
      track('Offer popup shown');
    }
    function hide() {
      if (box.hidden) return;
      remember();
      box.classList.remove('is-on');
      setTimeout(function () { box.hidden = true; }, 340);
    }
    function check() {
      if (shown) return;
      if (document.querySelector('dialog[open]')) return;
      if (after.getBoundingClientRect().top < window.innerHeight * 0.6) show();
    }
    window.addEventListener('scroll', check, { passive: true });

    box.querySelector('.offer-pop-x').addEventListener('click', hide);
    box.querySelector('.btn').addEventListener('click', function () { remember(); track('Offer popup clicked'); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && shown && !document.querySelector('dialog[open]')) hide();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();
})();
