/* ==========================================================================
   Brisbane Movie Nights: shared behaviour for every page (pass 67)

   Loaded once per page, in <head>:  <script src="assets/js/bmn.js" defer></script>
   "defer" runs it after the HTML is parsed (before DOMContentLoaded), and the browser caches it between pages, so
   these parts are no longer pasted into every page. Each part below is independent and guarded: a page without
   that feature (no sticky bar, no video, no fold) is untouched, and an error in one part cannot stop the others.

   Still inline in the pages, on purpose: the Sophiie loader (bmn-sophiie-js, a WordPress mount point); the lazy
   backgrounds (bmn-lazybg-js with <style id="bmn-lazybg-css"> and its <noscript>): keep them at the end of <body>,
   after the last .bmn-lazybg box (WordPress: wp_footer, or Elementor Custom Code with the location "</body> - End").
   The script looks for the boxes once, when it runs, so in <head> or at the start of <body> it finds none and no
   lazy photo ever loads; the photo swaps <style id="bmn-phone-sm-css"> (--bg-sm, the phone crop, below 47.5em) and
   <style id="bmn-hd-css"> (--bg-2x on wide high-density screens, packages only); the planner print button
   (bmn-planner-js); and each page's own script (menu button, lane picker, package picker, FAQ search, footer year,
   measurement).

   WordPress / Elementor: enqueue this file once from the theme, for example
     wp_enqueue_script( 'bmn', get_stylesheet_directory_uri() . '/assets/js/bmn.js', array(), '67',
                        array( 'strategy' => 'defer', 'in_footer' => false ) );
   Every part says what markup it expects and how to rebuild it in Elementor.
   Enqueue it once. A part's "snippet" note is for a site that does not load this file; never do both.

   Parts
     1. Phone menu: a click outside, Escape or tabbing past the last link closes it   (was bmn-navout-js, bmn-navkeys-js)
     2. Desktop submenu: Escape hides a panel that hover opened (WCAG 1.4.13)
     3. Sticky booking bar: hidden while a [data-stickybar-hide] block is on screen; keeps --stickybar-h
     4. Photo lightbox                                                                  (was bmn-media-js)
     5. Click-to-play YouTube; focus moves to the player                                (was bmn-media-js)
     6. Background films: fetched only when shown and near the screen; pause button     (was bmn-vidlater-js, bmn-media-js)
     7. Swipe rows: a card that gets keyboard focus scrolls fully into view
     8. Print: every <details> opens for printing, then goes back                       (was bmn-print-js)
     9. Phone folds (.mfold): closed on phones, open on wide screens, in print and when a link points into them
                                                                                        (was bmn-mfold-js)
    10. Scroll regions: a Tab stop only while the box really scrolls                    (was bmn-scrollregion-js)
   ========================================================================== */
(function () {
  'use strict';
  if (window.bmnShared) return;   // pass 67: one run per page, even if the file is enqueued and also pasted in
  window.bmnShared = true;

  function part(name, fn) {
    try { fn(); } catch (e) { if (window.console) console.error('bmn.js (' + name + '):', e); }
  }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  var reduceMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reduced() { return !!(reduceMQ && reduceMQ.matches); }
  /* Every scripted scroll uses this: "auto" follows the stylesheet (html { scroll-behavior }), which is already
     instant for people who ask for reduced motion. An explicit "smooth" would override that (WCAG 2.3.3). */
  function motion() { return reduced() ? 'auto' : 'smooth'; }

  /* ------------------------------------------------------------------------
     1. Phone menu (pass 46 + pass 67)
     Markup: <button class="bmn-nav__toggle" aria-controls="mobile-menu" aria-expanded="false"> in the header and
     <nav class="bmn-nav__menu" id="mobile-menu" aria-label="Main" data-open="false"> for the panel. The page's own
     script opens and closes the panel when the button is clicked; this part adds the ways out:
     - a click or tap outside the panel closes it;
     - Escape closes it from anywhere on the page and puts focus back on the menu button;
     - tabbing past the last link closes it, so the next control on the page is never hidden under the panel.
     Elementor: the Nav Menu widget's dropdown does the first two; add the Escape + focus return in a snippet.
     ------------------------------------------------------------------------ */
  part('menu', function () {
    var toggle = document.querySelector('.bmn-nav__toggle');
    var menu = document.getElementById('mobile-menu');
    if (!toggle || !menu) return;
    var nav = toggle.closest('.bmn-nav');
    function isOpen() { return menu.getAttribute('data-open') === 'true'; }
    /* pass 68 (DESK-3, after review): a menu whose button is not on the screen is closed.
       The six links now come in at 1,000px, between an iPad held upright (768 to 834px) and one on its side (1,024 to
       1,194px), so a window can cross the header breakpoint with the panel open. The stylesheet hides the button and
       the panel there, but the open state stayed on both. The next click anywhere then "closed" a menu nobody could
       see: toggle.click() below bubbles to the page's own click handler, which shuts every package list, so the first
       tap or Enter on the "Parties at Home" arrow did nothing and the second one worked.
       stale() puts the state back by hand, with no click: the three attributes the page's script sets, and the
       panel's own package list folded, as every other way of closing leaves it. It runs when the window changes size
       and at the start of each way out below (bigger browser text moves the breakpoint with no resize event).
       No breakpoint number here: the stylesheet decides whether the button shows. On a phone the button always
       shows, so nothing changes there. */
    function stale() {
      if (!isOpen() || toggle.getClientRects().length) return false;
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
      menu.setAttribute('data-open', 'false');
      each(menu.querySelectorAll('[data-nav-item]'), function (item) {
        item.setAttribute('data-open', 'false');
        var b = item.querySelector('.bmn-nav__caret');
        if (b) b.setAttribute('aria-expanded', 'false');
      });
      return true;
    }
    window.addEventListener('resize', stale);
    document.addEventListener('click', function (e) {
      if (stale() || !isOpen() || menu.contains(e.target) || toggle.contains(e.target)) return;
      toggle.click();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || stale() || !isOpen() || e.defaultPrevented) return;
      if (e.target && e.target.closest && e.target.closest('dialog[open]')) return;   // the lightbox handles its own Escape
      toggle.click();
      toggle.focus();
    });
    if (nav) nav.addEventListener('focusout', function (e) {
      if (!stale() && isOpen() && e.relatedTarget && !nav.contains(e.relatedTarget)) toggle.click();
    });
  });

  /* ------------------------------------------------------------------------
     2. Desktop submenu: Escape dismisses it (pass 67, WCAG 1.4.13 Content on Hover or Focus)
     Markup: <span class="bmn-nav__item" data-nav-item> in <nav class="bmn-nav__links">, with its caret button and
     <ul class="bmn-nav__sub">. Hover opens the panel in CSS and the page's nav script handles the caret; neither
     could hide a hover-opened panel while the pointer rested on it. Escape now sets data-dismissed="true" on any
     open item (design-system.css hides its panel) and closes it; the mark clears when the pointer leaves the item,
     when focus leaves it (unless the pointer is still on it), or when the caret is used to open it again.
     Elementor: Nav Menu widget dropdowns need the same snippet (document keydown, mouseleave reset).
     ------------------------------------------------------------------------ */
  part('submenu', function () {
    var items = document.querySelectorAll('.bmn-nav__links [data-nav-item]');
    if (!items.length) return;
    function clear(item) { item.removeAttribute('data-dismissed'); }
    function hovered(item) { try { return item.matches(':hover'); } catch (e) { return false; } }
    each(items, function (item) {
      item.addEventListener('mouseleave', function () { clear(item); });
      item.addEventListener('focusout', function (e) {
        if (!item.contains(e.relatedTarget) && !hovered(item)) clear(item);
      });
      var caret = item.querySelector('.bmn-nav__caret');
      if (caret) caret.addEventListener('click', function () { clear(item); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      each(items, function (item) {
        if (!hovered(item) && item.getAttribute('data-open') !== 'true') return;   // only a panel that is showing
        item.setAttribute('data-dismissed', 'true');
        item.setAttribute('data-open', 'false');
        var b = item.querySelector('.bmn-nav__caret');
        if (b) b.setAttribute('aria-expanded', 'false');
      });
    });
  });

  /* ------------------------------------------------------------------------
     3. Sticky booking bar (pass 67; replaces home's pass-48 controller and the per-page copies)
     Markup, shipped hidden so it can never take focus before this runs:
       <div class="bmn-stickybar" data-hidden="true" inert role="region" aria-label="Quick actions">
         <div class="bmn-stickybar__price">Parties from $350<small>$100 holds the date</small></div>
         <a class="bmn-btn bmn-btn--primary" href="book-now.html">Pick a date</a>
       </div>
     Put data-stickybar-hide on every block that already offers the same action: a hero with its own button, the
     booking ticket (#book), the quote card (#quote) and a closing call-to-action band. While any of them is on
     screen the bar is hidden (data-hidden="true" plus inert, so it leaves the Tab order and the landmarks list);
     otherwise it shows. With no targets, or no IntersectionObserver, it simply shows. The first state is applied
     without the slide. A bar holding keyboard focus is not hidden until focus leaves it. While the phone menu is
     open, design-system.css hides the bar (the height below then reads 0 and is ignored).
     --stickybar-h on <html> follows the bar's real height (71px at the standard text size, taller at large text),
     for the page's bottom padding and scroll-padding in design-system.css; while the bar is hidden that bottom room is
     painted footer navy, so it never shows as a grey strip under the footer (pass 67).
     Elementor: one global sticky-bar template (shown below 1000px) plus this part as a snippet; add the
     data-stickybar-hide attribute to the matching sections under Advanced > Attributes.
     ------------------------------------------------------------------------ */
  part('stickybar', function () {
    var bar = document.querySelector('.bmn-stickybar');
    if (!bar) return;
    var root = document.documentElement;
    var first = true, want = null;
    function apply(hidden) {
      var instant = first;
      first = false;
      if (instant) bar.style.transition = 'none';
      bar.setAttribute('data-hidden', hidden ? 'true' : 'false');
      if (hidden) bar.setAttribute('inert', ''); else bar.removeAttribute('inert');
      if (instant) {
        void bar.offsetHeight;
        requestAnimationFrame(function () {
          bar.style.removeProperty('transition');
          if (!bar.getAttribute('style')) bar.removeAttribute('style');
        });
      }
    }
    function keyboardInside() {
      try { return !!bar.querySelector(':focus-visible'); } catch (e) { return bar.contains(document.activeElement); }
    }
    function update(hidden) {
      want = hidden;
      if (hidden && !first && keyboardInside()) return;   // hide once focus moves on, never from under it
      apply(hidden);
    }
    bar.addEventListener('focusout', function (e) {
      if (want !== null && !bar.contains(e.relatedTarget)) apply(want);
    });

    var targets = document.querySelectorAll('[data-stickybar-hide]');
    if (!targets.length || !('IntersectionObserver' in window)) {
      update(false);
    } else {
      var seen = [];
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { seen[Array.prototype.indexOf.call(targets, e.target)] = e.isIntersecting; });
        update(seen.indexOf(true) !== -1);
      });
      each(targets, function (t) { io.observe(t); });
    }

    if ('ResizeObserver' in window) {
      var last = 0;
      new ResizeObserver(function (entries) {
        var box = entries[0] && entries[0].borderBoxSize;
        var h = Math.ceil(box && box[0] ? box[0].blockSize : bar.offsetHeight);
        if (!h || h === last) return;   // 0 while the menu or a wide screen hides the bar: keep the last height
        last = h;
        root.style.setProperty('--stickybar-h', h + 'px');
      }).observe(bar);
    }
  });

  /* ------------------------------------------------------------------------
     4. Photo lightbox (pass 27)
     Markup: <figure class="bmn-gal__item"><a href="large.jpg" data-lightbox><img alt="..."></a><figcaption>...
     inside a .bmn-gal. A click opens the large photo in a <dialog class="bmn-lightbox">; previous / next buttons,
     arrow keys and swipe browse the whole gallery, "Photo 2 of 4" is read out on each change, focus stays in the
     dialog, and closing returns it to the photo.
     Elementor: the Gallery widget's lightbox does this (turn on "Lightbox" and the gallery navigation). Check that
     its close and arrow buttons show a focus ring on the dark overlay.
     ------------------------------------------------------------------------ */
  part('lightbox', function () {
    var links = document.querySelectorAll('a[data-lightbox]');
    if (!links.length || !window.HTMLDialogElement) return;
    var d = document.createElement('dialog');
    d.className = 'bmn-lightbox'; d.setAttribute('aria-label', 'Photo');
    d.innerHTML = '<button type="button" class="bmn-lightbox__close" aria-label="Close photo">&times;</button>' +
      '<button type="button" class="bmn-lightbox__nav bmn-lightbox__prev" aria-label="Previous photo">&#8249;</button>' +
      '<button type="button" class="bmn-lightbox__nav bmn-lightbox__next" aria-label="Next photo">&#8250;</button>' +
      '<img alt=""><p class="bmn-lightbox__cap"></p><p class="bmn-lightbox__count" aria-live="polite"></p>';
    document.body.appendChild(d);
    var img = d.querySelector('img'), cap = d.querySelector('.bmn-lightbox__cap'), count = d.querySelector('.bmn-lightbox__count');
    var prev = d.querySelector('.bmn-lightbox__prev'), next = d.querySelector('.bmn-lightbox__next');
    var group = [], at = 0;
    function setOf(a) {
      var g = a.closest('.bmn-gal');
      return g ? Array.prototype.slice.call(g.querySelectorAll('a[data-lightbox]')) : [a];
    }
    function show(i) {
      at = (i + group.length) % group.length;
      var a = group[at], im = a.querySelector('img'), fc = a.closest('figure');
      img.src = a.getAttribute('href'); img.alt = im ? im.alt : '';
      var c = fc && fc.querySelector('figcaption') ? fc.querySelector('figcaption').textContent : '';
      cap.textContent = c;
      var many = group.length > 1;
      prev.hidden = next.hidden = !many;
      count.textContent = many ? 'Photo ' + (at + 1) + ' of ' + group.length : '';
      d.setAttribute('aria-label', (many ? 'Photo ' + (at + 1) + ' of ' + group.length : 'Photo') + (c ? ': ' + c : ''));
      if (many) { [at - 1, at + 1].forEach(function (k) { var n = group[(k + group.length) % group.length]; (new Image()).src = n.getAttribute('href'); }); }
    }
    d.querySelector('.bmn-lightbox__close').addEventListener('click', function () { d.close(); });
    prev.addEventListener('click', function () { show(at - 1); });
    next.addEventListener('click', function () { show(at + 1); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    d.addEventListener('keydown', function (e) {
      if (group.length < 2) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(at - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); show(at + 1); }
    });
    var x0 = null, y0 = null;
    d.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    d.addEventListener('touchend', function (e) {
      if (x0 === null || group.length < 2) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(at + (dx < 0 ? 1 : -1));
    });
    each(links, function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        group = setOf(a); show(group.indexOf(a));
        d.showModal();
      });
    });
  });

  /* ------------------------------------------------------------------------
     5. Click-to-play YouTube
     Markup: <a class="..." href="https://www.youtube.com/watch?v=ID" data-yt="ID" aria-label="Play: ...">poster</a>.
     A click swaps the poster for a privacy-enhanced (youtube-nocookie) player that starts at once. pass 67: focus
     moves to the new player, so keyboard and screen-reader users are not dropped back to the top of the page
     (WCAG 2.4.3). Preview sandboxes block embeds, so there the link simply opens YouTube.
     Elementor: Video widget with "Image overlay" and "Privacy mode" on.
     ------------------------------------------------------------------------ */
  part('youtube', function () {
    var links = document.querySelectorAll('a[data-yt]');
    if (!links.length) return;
    var sandbox = location.protocol === 'file:' || /claude|anthropic|usercontent/.test(location.hostname);
    each(links, function (a) {
      a.addEventListener('click', function (e) {
        if (sandbox) return;
        e.preventDefault();
        var wrap = document.createElement('div'); wrap.className = a.className;
        var f = document.createElement('iframe');
        f.src = 'https://www.youtube-nocookie.com/embed/' + a.getAttribute('data-yt') + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
        f.title = (a.getAttribute('aria-label') || 'Video').replace(/^Screen blurred\.\s*/i, '').replace(/^Play video:\s*/i, 'Video: ');   // pass 67: the player is named for what it shows, not for the poster's "Play video"
        f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
        wrap.appendChild(f); a.parentNode.replaceChild(wrap, a);
        f.focus({ preventScroll: true });
      });
    });
  });

  /* ------------------------------------------------------------------------
     6. Background films (pass 53 + pass 67)
     Markup: <video class="bmn-bgvideo" autoplay muted loop playsinline preload="none" aria-hidden="true">
               <source data-src="assets/video/clip.webm" type="video/webm"><source data-src="...mp4" type="video/mp4">
             </video>  inside the film box (.hero-film, role="img").
     - Data saver or a 2G connection: the clips are decoration, so nothing loads and the poster photo stays.
     - Reduced motion: nothing plays on its own.
     - Otherwise, once the page has loaded and the browser is idle, a clip is fetched only when its box is shown
       (it has a layout box) and comes within 200px of the screen. Today every film box hides its <video>
       (design-system.css: .bmn-ph.has-photo > * { display: none }), so no clip is downloaded at all; showing the
       films is the owner's call. A clip that scrolls off screen pauses and resumes when it comes back.
     - Any autoplaying, looping video that is actually visible gets a round pause / play button in its top right
       corner (WCAG 2.2.2 Pause, Stop, Hide). The button sits outside the role="img" box, which hides its children
       from screen readers, so the box is wrapped in <div class="bmn-film">; the button's styles are added with it.
       Turning reduced motion on while a film plays pauses it.
     Elementor: background video with "Play on Mobile" off; add a pause button (HTML widget) over any film shown
     (for a YouTube background, one that hides it: see the home-a.html hero note).
     ------------------------------------------------------------------------ */
  part('films', function () {
    var vids = document.querySelectorAll('video.bmn-bgvideo, video[autoplay]');
    if (!vids.length) return;
    var net = navigator.connection;
    if (net && (net.saveData || /(^|-)2g$/.test(net.effectiveType || ''))) {
      each(document.querySelectorAll('video.bmn-bgvideo'), function (v) {
        v.removeAttribute('autoplay'); v.pause();
        each(v.querySelectorAll('source'), function (s) { s.parentNode.removeChild(s); });
        v.load();
      });
      return;
    }
    if (reduced()) {
      each(document.querySelectorAll('video[autoplay]'), function (v) { v.removeAttribute('autoplay'); v.pause(); });
      return;
    }

    var store = typeof WeakMap === 'function' ? new WeakMap() : null;
    function state(v) {
      if (!store) return v;   // very old browsers: keep the flags on the element
      var s = store.get(v);
      if (!s) { s = {}; store.set(v, s); }
      return s;
    }
    function shown(v) { return v.getClientRects().length > 0; }
    function lazy(v) { return !!v.querySelector('source[data-src]'); }
    function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    function start(v) {
      toggleFor(v);
      each(v.querySelectorAll('source[data-src]'), function (s) { s.src = s.getAttribute('data-src'); s.removeAttribute('data-src'); });
      v.preload = 'auto'; v.load();
      play(v);
    }

    var cssAdded = false;
    function addCss() {
      if (cssAdded) return;
      cssAdded = true;
      var s = document.createElement('style');
      s.id = 'bmn-film-css';
      s.textContent =
        '.bmn-film{position:relative}' +
        '.bmn-film-toggle{position:absolute;top:var(--sp-3);right:var(--sp-3);z-index:2;display:inline-flex;align-items:center;' +
        'justify-content:center;width:44px;height:44px;padding:0;border-radius:50%;border:1.5px solid rgba(255,255,255,.7);' +
        'background:rgba(7,11,34,.6);color:var(--ink-on-dark,#fff);cursor:pointer}' +
        '.bmn-film-toggle[hidden]{display:none}' +
        '.bmn-film-toggle svg{width:18px;height:18px}' +
        '.bmn-film-toggle:focus-visible{outline:3px solid var(--focus-on-dark);outline-offset:2px}' +
        '@media print{.bmn-film-toggle{display:none}}';
      document.head.appendChild(s);
    }
    var ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M7 5h3.5v14H7zm6.5 0H17v14h-3.5z"/></svg>';
    var ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M8 5.5v13l11-6.5z"/></svg>';
    function sync(v) {
      var b = state(v).btn;
      if (!b) return;
      var on = !v.paused;
      b.setAttribute('aria-label', on ? 'Pause the video' : 'Play the video');
      b.innerHTML = on ? ICON_PAUSE : ICON_PLAY;
    }
    function toggleFor(v) {
      var st = state(v);
      if (st.btn || v.controls) return st.btn;
      addCss();
      var film = v.closest('[role="img"]') || v.parentNode;
      var wrap = document.createElement('div');
      wrap.className = 'bmn-film';
      film.parentNode.insertBefore(wrap, film);
      wrap.appendChild(film);
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'bmn-film-toggle'; btn.hidden = true;
      wrap.appendChild(btn);
      // the corner follows the film even where the film is narrower than its column (tablet portrait cap)
      function place() {
        btn.style.marginTop = film.offsetTop + 'px';
        btn.style.marginRight = Math.max(0, wrap.clientWidth - film.offsetLeft - film.offsetWidth) + 'px';
      }
      place();
      if ('ResizeObserver' in window) new ResizeObserver(place).observe(wrap);
      btn.addEventListener('click', function () {
        if (v.paused) { st.userPaused = false; play(v); } else { st.userPaused = true; v.pause(); }
      });
      v.addEventListener('play', function () { sync(v); });
      v.addEventListener('pause', function () { sync(v); });
      st.btn = btn;
      sync(v);
      return btn;
    }
    // the button shows once a visible clip that runs over 5 seconds is really playing (never over a still poster)
    function offer(v) {
      if (!shown(v) || v.controls || !(v.loop || v.duration > 5)) return;
      var b = toggleFor(v);
      if (b) b.hidden = false;
    }
    each(vids, function (v) { v.addEventListener('playing', function () { offer(v); }); });

    function seen(entries) {
      entries.forEach(function (e) {
        var v = e.target, st = state(v);
        if (e.isIntersecting && shown(v)) {
          if (lazy(v)) start(v);
          else if (v.paused && v.autoplay && !st.userPaused) play(v);
        } else if (!v.paused) {
          v.pause();   // off screen: save the battery; it resumes on the way back unless the visitor paused it
        }
      });
    }
    function begin() {
      each(vids, function (v) {
        if (lazy(v) || !shown(v)) return;
        if (v.autoplay) toggleFor(v);    // wrap before the observer, which restarts a clip the move paused
        if (!v.paused) offer(v);         // already playing before this script ran
      });
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(seen, { rootMargin: '200px' });
        each(vids, function (v) { io.observe(v); });
      } else {
        each(vids, function (v) { if (shown(v)) { if (lazy(v)) start(v); else if (v.autoplay && v.paused) play(v); } });
      }
    }
    function later() { (window.requestIdleCallback || function (f) { setTimeout(f, 200); })(begin, { timeout: 1500 }); }
    if (document.readyState === 'complete') later(); else window.addEventListener('load', later);

    if (reduceMQ) {
      var onReduce = function (e) {
        if (!e.matches) return;
        each(vids, function (v) { state(v).userPaused = true; v.pause(); });
      };
      if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', onReduce);
      else if (reduceMQ.addListener) reduceMQ.addListener(onReduce);
    }
  });

  /* ------------------------------------------------------------------------
     7. Swipe rows: keyboard focus brings the whole card into view (pass 67)
     On phones the video row, the galleries (.bmn-gal--2/3/4) and the other-packages row (.pd-xsell) scroll
     sideways, and Tab could land on a card that was only 14-19% visible. When something gets keyboard focus inside
     any box that scrolls sideways, the card holding it (or, in a wide table, the control itself) scrolls fully
     into view, the nearest way, without moving the page more than needed. Taps never move the row. Smooth unless
     reduced motion is on. design-system.css gives the rows room for the focus ring.
     Elementor: a small snippet; Loop Carousel widgets already move to the focused slide.
     ------------------------------------------------------------------------ */
  part('swipe-focus', function () {
    document.addEventListener('focusin', function (e) {
      var t = e.target;
      if (!t || !t.parentElement || t === document.body) return;
      try { if (!t.matches(':focus-visible')) return; } catch (err) { /* older browsers: treat as keyboard */ }
      for (var row = t.parentElement; row && row !== document.body; row = row.parentElement) {
        if (row.scrollWidth <= row.clientWidth + 1) continue;
        var ox = getComputedStyle(row).overflowX;
        if (ox !== 'auto' && ox !== 'scroll') continue;
        var item = t;
        while (item.parentElement && item.parentElement !== row) item = item.parentElement;
        (item.offsetWidth <= row.clientWidth ? item : t).scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: motion() });
        return;
      }
    });
  });

  /* ------------------------------------------------------------------------
     8. Print: open every <details> (FAQ answers, folds), then put the page back as the reader left it.
     Must stay before part 9, so it records the folds that were closed and closes them again after printing.
     Elementor: the same snippet; Accordion and Toggle widgets need it too.
     ------------------------------------------------------------------------ */
  part('print', function () {
    var opened = [];
    window.addEventListener('beforeprint', function () {
      each(document.querySelectorAll('details:not([open])'), function (d) { d.open = true; opened.push(d); });
    });
    window.addEventListener('afterprint', function () {
      opened.forEach(function (d) { d.open = false; });
      opened = [];
    });
  });

  /* ------------------------------------------------------------------------
     9. Phone folds (pass 47 + pass 67)
     Markup, shipped open so it reads without this script:
       <details class="mfold" open><summary>Show the timeline</summary> ...the block... </details>
     Below 44em every fold starts closed (a 52px "Show the ..." row, styled in design-system.css); from 44em and in
     print the folds are open with no row. pass 67: a link must not land on a closed fold. On load, on hashchange
     and on every same-page link click (before the browser scrolls), the fold that holds the link's target opens,
     and so do folds inside the target when the target is a section (#planner, #checklist). After the folds are
     set on load, the page is put back on the URL's #target, because closing the folds above it moved it.
     Elementor: a Toggle widget per fold plus this snippet (or a CSS-only <details> in an HTML widget).
     ------------------------------------------------------------------------ */
  part('folds', function () {
    var folds = document.querySelectorAll('details.mfold');
    if (!folds.length) return;
    var mq = window.matchMedia ? window.matchMedia('(max-width: 43.6875em)') : null;
    function setAll(open) { each(folds, function (d) { if (open) d.setAttribute('open', ''); else d.removeAttribute('open'); }); }
    function targetOf(hash) {
      if (!hash || hash.length < 2) return null;
      try { return document.getElementById(decodeURIComponent(hash.slice(1))); } catch (e) { return null; }
    }
    // open the folds around the target, and inside it when it is a section; true when something opened
    function reveal(t) {
      if (!t) return false;
      var changed = false;
      for (var d = t.closest('details.mfold'); d; d = d.parentElement && d.parentElement.closest('details.mfold')) {
        if (!d.open) { d.open = true; changed = true; }
      }
      if (!/^(MAIN|BODY|HTML)$/.test(t.tagName)) {
        each(t.querySelectorAll('details.mfold:not([open])'), function (d) { d.open = true; changed = true; });
      }
      return changed;
    }

    if (mq && mq.matches) setAll(false);
    var t0 = targetOf(location.hash);
    if (t0) {
      reveal(t0);
      // not on back/forward or reload, where the browser puts the reader back where they were
      var nav = window.performance && performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
      if (mq && mq.matches && !(nav && (nav.type === 'back_forward' || nav.type === 'reload'))) {
        try { t0.scrollIntoView({ block: 'start', behavior: 'instant' }); } catch (e) { t0.scrollIntoView(true); }
      }
    }
    window.addEventListener('hashchange', function () {
      var t = targetOf(location.hash);
      if (reveal(t)) t.scrollIntoView({ block: 'start', behavior: motion() });
    });
    // capture phase: runs before the browser's jump and before page scripts that scroll by hand
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href*="#"]') : null;
      if (!a || !a.hash || a.hash.length < 2) return;
      if (a.pathname.replace(/^\//, '') !== location.pathname.replace(/^\//, '') || a.host !== location.host) return;
      reveal(targetOf(a.hash));
    }, true);

    var onChange = function (e) { if (!e.matches) setAll(true); };
    if (mq) { if (mq.addEventListener) mq.addEventListener('change', onChange); else if (mq.addListener) mq.addListener(onChange); }
    window.addEventListener('beforeprint', function () { setAll(true); });
  });

  /* ------------------------------------------------------------------------
     10. Scroll regions
     Markup: <div class="..." data-scroll-region="Package comparison table"> around a wide table.
     A scroll box is a Tab stop (tabindex="0", "..., scrolls sideways") only while it really scrolls. On phones
     the package comparison is a table you swipe, so it keeps its Tab stop; from 700 to 1,099px (and at very large
     text) it becomes cards, and a Tab stop there would land on a 1,700px box with nothing to scroll.
     Without JavaScript every box keeps its Tab stop.
     Elementor: an HTML widget with the same attribute and this snippet.
     ------------------------------------------------------------------------ */
  part('scroll-regions', function () {
    var els = document.querySelectorAll('[data-scroll-region]');
    if (!els.length) return;
    function check() {
      each(els, function (el) {
        var scrolls = el.scrollWidth > el.clientWidth + 1, base = el.getAttribute('data-scroll-region');
        if (scrolls) { el.setAttribute('tabindex', '0'); el.setAttribute('aria-label', base + ', scrolls sideways'); }
        else { el.removeAttribute('tabindex'); el.setAttribute('aria-label', base); }
      });
    }
    check();
    window.addEventListener('resize', check);
  });
})();
