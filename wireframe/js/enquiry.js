/* The enquiry form. Every page shares this file (and css/enquiry.css), so
   there is one form to look after and it opens on whichever page the button
   was clicked.

   To open it from a button or link, use either of these:
     <a class="btn" href="#book" data-route="book">
     <a class="btn" href="#book" data-route="book" data-interest="First Shoot">
   data-interest answers the package question on the way in, so it's skipped.
   It has to match one of the interest values below.

   One question per screen: the qualifying ones first, then where to reach
   them. #book in the address opens it too, for old links. js/offer.js has to
   load before this, and shows the First Shoot choice while the offer runs. */
(function () {
  'use strict';

  var MARKUP = `
<dialog> over the page rather than a page of its own. Every booking
     button (data-route="book"), and any link to #book, opens it. One
     question per screen: the qualifying ones first, then where to reach
     them. A tap on a choice moves on by itself; typed answers use Next
     or Enter. -->
<dialog class="ask" data-ask aria-label="Book a free call" data-lenis-prevent>
  <div class="ask-top">
    <p class="ask-count" data-ask-count aria-live="polite"></p>
    <button class="ask-close" type="button" data-ask-close aria-label="Close"></button>
  </div>
  <div class="ask-bar" aria-hidden="true"><i data-ask-bar></i></div>

  <form data-form novalidate>
    <div class="ask-step" data-step="sell">
      <h2 class="ask-q" id="q-sell" tabindex="-1">What does your business do?</h2>
      <div class="field">
        <input id="f-sell" name="sell" type="text" aria-labelledby="q-sell" placeholder="Type your answer" required>
      </div>
    </div>
    <fieldset class="ask-step" data-step="interest" hidden>
      <legend class="ask-q" id="q-interest" tabindex="-1">Which package are you leaning towards?</legend>
      <div class="field ask-opts">
        <label class="ask-opt"><input type="radio" name="interest" value="Start package" required><span>Start<small>$1,200 a month</small></span></label>
        <label class="ask-opt"><input type="radio" name="interest" value="Grow package"><span>Grow<small>$1,800 a month</small></span></label>
        <label class="ask-opt"><input type="radio" name="interest" value="Scale package"><span>Scale<small>$2,800 a month</small></span></label>
        <label class="ask-opt" data-offer-live hidden><input type="radio" name="interest" value="First Shoot"><span>First Shoot<small>$600, one-off</small></span></label>
        <label class="ask-opt"><input type="radio" name="interest" value="Not sure yet"><span>Not sure yet</span></label>
      </div>
    </fieldset>

    <fieldset class="ask-step" data-step="when" hidden>
      <legend class="ask-q" id="q-when" tabindex="-1">When do you want to start?</legend>
      <div class="field ask-opts">
        <label class="ask-opt"><input type="radio" name="when" value="Within a month" required><span>Within a month</span></label>
        <label class="ask-opt"><input type="radio" name="when" value="Next quarter"><span>Next quarter</span></label>
        <label class="ask-opt"><input type="radio" name="when" value="Just researching"><span>Just researching</span></label>
      </div>
    </fieldset>

    <div class="ask-step" data-step="who" hidden>
      <h2 class="ask-q" tabindex="-1">Your details</h2>
      <div class="field field--float">
        <input id="f-name" name="name" type="text" placeholder=" " autocomplete="name" required>
        <label for="f-name">Your name</label>
      </div>
      <div class="field field--float">
        <input id="f-business" name="business" type="text" placeholder=" " autocomplete="organization" required>
        <label for="f-business">Business name</label>
      </div>
    </div>

    <div class="ask-step" data-step="reach" hidden>
      <h2 class="ask-q" tabindex="-1">Contact details</h2>
      <div class="field field--float">
        <input id="f-phone" name="phone" type="tel" placeholder=" " autocomplete="tel" required>
        <label for="f-phone">Phone</label>
      </div>
      <div class="field field--float">
        <input id="f-email" name="email" type="email" placeholder=" " autocomplete="email" required>
        <label for="f-email">Email</label>
      </div>
      <div class="field field--float">
        <textarea id="f-notes" name="notes" placeholder=" "></textarea>
        <label for="f-notes">Anything else? (optional)</label>
      </div>
      <div class="hp" aria-hidden="true">
        <label for="f-website">Website</label>
        <input id="f-website" name="website" type="text" tabindex="-1" autocomplete="off">
      </div>

      <p class="field-error" data-submit-error hidden role="alert"><span>Something went wrong sending that. Try again, or <a href="mailto:hello@tuimedia.nz" data-submit-mail>email it to hello@tuimedia.nz</a> instead. Your answers will already be in the email.</span></p>
    </div>

    <div class="ask-actions">
      <button class="btn outline" type="button" data-back>
        <span class="btn-label"><span>Back</span><span aria-hidden="true">Back</span></span>
      </button>
      <button class="btn" type="submit" data-next>
        <span class="btn-label"><span data-next-text>Next</span><span aria-hidden="true" data-next-text>Next</span></span>
      </button>
    </div>
  </form>

  <div class="done" data-done hidden tabindex="-1" aria-live="polite">
    <h2 class="done-head"><span class="done-tick" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 12.5l3.5 3.5 7.5-8"/></svg></span>Received</h2>
    <p class="lede">We'll give you a call within the hour.</p>
    <button class="btn outline" type="button" data-ask-close>
      <span class="btn-label"><span>Back to the site</span><span aria-hidden="true">Back to the site</span></span>
    </button>
  </div>
</dialog>`;

  var holder = document.createElement('div');
  holder.innerHTML = MARKUP;
  var ask = holder.querySelector('[data-ask]');
  document.body.appendChild(ask);

  /* Conversion events for Vercel Web Analytics: the form being opened and an
     enquiry going through. window.va is the queue Vercel's script reads when
     it loads, so an event fired before then still counts. (Custom events only
     show on a Vercel Pro plan; on Hobby this does nothing.) */
  window.va = window.va || function () { (window.vaq = window.vaq || []).push([].slice.call(arguments)); };
  function track(name, data) {
    try { window.va('event', data ? { name: name, data: data } : { name: name }); } catch (err) {}
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var link = e.target && e.target.closest ? e.target.closest('[data-route="book"], a[href="#book"]') : null;
    if (!link) return;
    e.preventDefault();
    openAsk(link.getAttribute('data-interest'));
  });

  /* ---------- the enquiry popup ------------------------------------------
     One question per screen. Validates the screen it's on before moving
     on, checks the lot again before sending, then posts to /api/enquiry,
     which emails the details through Resend. */

  var pageOpenedAt = Date.now();
  var bookForm     = ask.querySelector('[data-form]');
  var done         = ask.querySelector('[data-done]');
  var submitError  = ask.querySelector('[data-submit-error]');
  var submitMail   = ask.querySelector('[data-submit-mail]');
  var countEl      = ask.querySelector('[data-ask-count]');
  var barEl        = ask.querySelector('[data-ask-bar]');
  var backBtn      = bookForm.querySelector('[data-back]');
  var nextBtn      = bookForm.querySelector('[data-next]');
  var nextTexts    = [].slice.call(bookForm.querySelectorAll('[data-next-text]'));
  var allSteps     = [].slice.call(bookForm.querySelectorAll('[data-step]'));

  /* the package question is skipped once a package button has answered it */
  var skipInterest = false;
  function steps() {
    return allSteps.filter(function (s) { return !(skipInterest && s.getAttribute('data-step') === 'interest'); });
  }
  var cur = allSteps[0];

  var MISSING = {
    name:     'Add your name.',
    business: 'Add your business name.',
    email:    'Add your email.',
    phone:    'Add a phone number so we can call you back.',
    sell:     'Tell us what your business does, in a sentence.'
  };

  function messageFor(el) {
    if (el.type === 'radio') return 'Pick one to keep going.';
    if (el.validity.valueMissing) return MISSING[el.name] || 'This one is needed.';
    if (el.type === 'email') return 'That email address does not look right.';
    if (el.type === 'tel') return 'That does not look like a phone number. Try something like 021 123 4567.';
    return MISSING[el.name] || 'This one is needed.';
  }

  /* The browser's own email check lets "sam@gmail" through, and a tel field
     takes any text at all. These catch typos before they cost a lead: an
     email needs a dot and an ending after the @, and a phone number has to
     be a New Zealand one (021 123 4567, 03 548 1234, +64 21 123 4567) or a
     full international number starting with +. Spaces, dashes, dots and
     brackets are fine. Keep in step with api/enquiry.js. */
  function emailOk(v) { return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[a-z]{2,}$/i.test(v.trim()); }
  function phoneOk(v) {
    var d = v.replace(/[\s\-().]/g, '');
    return /^0[2-9]\d{6,9}$/.test(d) || /^\+?64[2-9]\d{6,9}$/.test(d) || /^\+[1-9]\d{7,14}$/.test(d);
  }
  function setFormatError(el) {
    if (!el.value.trim()) { el.setCustomValidity(''); return; }
    var ok = el.type === 'email' ? emailOk(el.value) : el.type === 'tel' ? phoneOk(el.value) : true;
    el.setCustomValidity(ok ? '' : 'bad format');
  }

  /* a set of choices carries its error on the group, not on one option */
  function keyOf(el) { return el.type === 'radio' ? 'f-' + el.name : el.id; }
  function targetsOf(el) {
    if (el.type !== 'radio') return [el];
    return [el.closest('.ask-opts'), el.closest('fieldset')].filter(Boolean);
  }

  function clearError(el) {
    var id = keyOf(el) + '-error';
    var msg = document.getElementById(id);
    if (msg && msg.parentNode) msg.parentNode.removeChild(msg);
    targetsOf(el).forEach(function (t) {
      t.removeAttribute('aria-invalid');
      var rest = (t.getAttribute('aria-describedby') || '').split(/\s+/).filter(function (x) {
        return x && x !== id;
      });
      if (rest.length) t.setAttribute('aria-describedby', rest.join(' '));
      else t.removeAttribute('aria-describedby');
    });
  }

  /* the message is written text with its own marker, tied to the field by
     aria-describedby, so the red border is never the only thing carrying it */
  function showError(el, text) {
    clearError(el);
    var id = keyOf(el) + '-error';
    var p = document.createElement('p');
    p.className = 'field-error';
    p.id = id;
    p.textContent = text;
    (el.closest('.field') || el.parentElement).appendChild(p);
    targetsOf(el).forEach(function (t) {
      t.setAttribute('aria-invalid', 'true');
      var described = t.getAttribute('aria-describedby');
      t.setAttribute('aria-describedby', described ? described + ' ' + id : id);
    });
  }

  function controls(scope) {
    return [].slice.call((scope || bookForm).querySelectorAll('input, textarea'));
  }

  /* checks every field on a screen, marks the ones that are wrong, and
     hands back the first of them (or null when they're all fine) */
  function firstInvalid(scope) {
    var firstBad = null, seen = {};
    controls(scope).forEach(function (el) {
      if (el.name === 'website') return;
      if (el.type === 'radio') { if (seen[el.name]) return; seen[el.name] = true; }
      setFormatError(el);
      clearError(el);
      if (!el.checkValidity()) {
        showError(el, messageFor(el));
        if (!firstBad) firstBad = el;
      }
    });
    return firstBad;
  }

  function focusEl(el) {
    if (!el || !el.focus) return;
    try { el.focus({ preventScroll: true }); } catch (err) { el.focus(); }
  }

  /* a typed answer puts the cursor in the box; a set of choices puts focus
     on the question, so a screen reader reads it before the options */
  function focusStep(step) {
    focusEl(step.querySelector('input:not([type="radio"]):not([tabindex="-1"]), textarea') || step.querySelector('.ask-q'));
  }

  var contactSeen = false;
  function goTo(step, moveFocus) {
    var list = steps();
    var i = list.indexOf(step);
    if (i < 0) { step = list[0]; i = 0; }
    allSteps.forEach(function (s) { s.hidden = s !== step; });
    cur = step;
    var last = i === list.length - 1;
    countEl.textContent = 'Question ' + (i + 1) + ' of ' + list.length;
    barEl.style.width = ((i + 1) / list.length * 100) + '%';
    backBtn.hidden = i === 0;
    nextTexts.forEach(function (t) { t.textContent = last ? 'Send' : 'Next'; });
    ask.scrollTop = 0;
    if (moveFocus !== false) focusStep(step);
    if (step.getAttribute('data-step') === 'who' && !contactSeen) { contactSeen = true; track('Form contact details'); }
  }

  function setChoice(name, value) {
    var r = [].slice.call(bookForm.querySelectorAll('input[name="' + name + '"]'))
      .filter(function (x) { return x.value === value; })[0];
    if (r) { r.checked = true; clearError(r); }
    return !!r;
  }

  /* ---------- opening and closing ---------- */

  /* the popup is in the browser's history, so a phone's Back button shuts
     it instead of taking the visitor off the site */
  var pushedHash = false;
  var openedOnce = false;

  function canUseHistory() { return location.protocol !== 'data:' && location.protocol !== 'about:'; }

  function openAsk(interest) {
    if (interest && setChoice('interest', interest)) skipInterest = true;
    /* opened again after sending: the thank-you shows again instead */
    if (done.hidden) goTo(cur, false);
    if (!ask.open) {
      if (ask.showModal) ask.showModal(); else ask.setAttribute('open', '');
      if (window.__lenis && window.__lenis.stop) window.__lenis.stop();
      if (location.hash !== '#book' && canUseHistory()) {
        try { history.pushState(null, '', '#book'); pushedHash = true; } catch (err) {}
      }
      if (!openedOnce) { openedOnce = true; track('Form opened'); }
    }
    if (!done.hidden) focusEl(done); else focusStep(cur);
  }

  function closeAsk() {
    if (!ask.open) return;
    if (ask.close) ask.close(); else { ask.removeAttribute('open'); onClosed(); }
  }

  function onClosed() {
    if (window.__lenis && window.__lenis.start) window.__lenis.start();
    if (location.hash === '#book' && canUseHistory()) {
      if (pushedHash) { pushedHash = false; history.back(); }
      else { try { history.replaceState(null, '', location.pathname + location.search); } catch (err) {} }
    }
  }
  ask.addEventListener('close', onClosed);

  [].slice.call(ask.querySelectorAll('[data-ask-close]')).forEach(function (b) {
    b.addEventListener('click', closeAsk);
  });
  /* a click on the dimmed page around the popup closes it. Answers are kept,
     so opening it again carries on from the same question. */
  ask.addEventListener('click', function (e) {
    if (e.target !== ask) return;
    var r = ask.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeAsk();
  });

  window.addEventListener('hashchange', function () {
    if (location.hash === '#book') { if (!ask.open) openAsk(null); }
    else if (ask.open) { pushedHash = false; closeAsk(); }
  });

  /* ---------- moving through the questions ---------- */

  function next() {
    var bad = firstInvalid(cur);
    if (bad) { focusEl(bad); return; }
    var list = steps(), i = list.indexOf(cur);
    if (i < list.length - 1) { goTo(list[i + 1]); return; }
    send(list);
  }

  bookForm.addEventListener('submit', function (e) { e.preventDefault(); next(); });
  backBtn.addEventListener('click', function () {
    var list = steps(), i = list.indexOf(cur);
    if (i > 0) goTo(list[i - 1]);
  });

  /* Choosing an option only selects it. The person moves on with Next
     (Arlo, 17 Dec: no auto-advance), so a mis-tap can be changed first. */
  bookForm.addEventListener('click', function (e) {
    var r = e.target;
    if (r && r.type === 'radio') clearError(r);
  });

  function send(list) {
    for (var n = 0; n < list.length; n++) {
      var bad = firstInvalid(list[n]);
      if (bad) { goTo(list[n]); focusEl(bad); return; }
    }

    var data = {};
    controls().forEach(function (el) {
      if (el.type === 'radio') { if (el.checked) data[el.name] = el.value; }
      else data[el.name] = el.value;
    });
    /* how long the page had been open when this was sent. A person cannot
       fill this in under a few seconds; a script posting it can, and the
       API drops anything that fast as spam */
    data._t = Date.now() - pageOpenedAt;

    submitError.hidden = true;
    sending(true);

    fetch('/api/enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (res) {
      if (!res.ok) throw new Error('send failed');

      track('Enquiry sent', { interest: data.interest || 'Not given', when: data.when || 'Not given' });
      bookForm.hidden = true;
      countEl.textContent = '';
      barEl.style.width = '100%';
      done.hidden = false;
      ask.scrollTop = 0;
      focusEl(done);
    }).catch(function () {
      /* the email fallback carries everything they just typed, so a failed
         send costs them one more tap instead of the whole form again */
      if (submitMail) submitMail.href = mailtoFor(data);
      submitError.hidden = false;
    }).then(function () {
      sending(false);
    });
  }

  /* The API waits on the email and the CRM before it answers, which can take
     a few seconds. A button that just goes dead for that long reads as
     broken, so it says what it's doing. */
  function sending(on) {
    nextBtn.disabled = on;
    backBtn.disabled = on;
    bookForm.setAttribute('aria-busy', on ? 'true' : 'false');
    nextTexts.forEach(function (s) { s.textContent = on ? 'Sending…' : 'Send'; });
  }

  var MAIL_LABELS = {
    name: 'Name:', business: 'Business:', email: 'Email:', phone: 'Phone:',
    sell: 'What does your business do?',
    interest: 'Which package?', when: 'When do you want to start?',
    notes: 'Anything else?'
  };
  function mailtoFor(d) {
    var lines = Object.keys(MAIL_LABELS).filter(function (k) { return d[k]; })
      .map(function (k) { return MAIL_LABELS[k] + ' ' + d[k]; });
    return 'mailto:hello@tuimedia.nz?subject=' + encodeURIComponent('Enquiry: ' + (d.business || d.name || 'from the website'))
         + '&body=' + encodeURIComponent(lines.join('\n'));
  }

  /* clear a message the moment the field it belongs to is put right */
  function recheck(e) {
    var el = e.target;
    if (!el || !el.closest) return;
    var t = targetsOf(el)[0];
    if (!t || t.getAttribute('aria-invalid') !== 'true') return;
    setFormatError(el);
    if (el.checkValidity()) clearError(el);
  }
  bookForm.addEventListener('input', recheck);
  bookForm.addEventListener('change', recheck);

  /* Old links to the packages page sent ?package=grow (and so on), which
     answers the package question. */
  (function () {
    /* the First Shoot page sends people here with ?package=first-shoot */
    if (/[?&]package=first-shoot\b/.test(location.search) && window.TUI_OFFER && window.TUI_OFFER.state !== 'closed') {
      if (setChoice('interest', 'First Shoot')) { skipInterest = true; return; }
    }
    var pk = /[?&]package=(start|grow|scale)\b/.exec(location.search);
    if (pk && setChoice('interest', pk[1].charAt(0).toUpperCase() + pk[1].slice(1) + ' package')) skipInterest = true;
  })();

  goTo(allSteps[0], false);
  if (location.hash === '#book') openAsk(null);
})();
