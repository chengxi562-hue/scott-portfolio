/* Folio homepage. Each enhancement is optional; native content stays available. */
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];
  const projectIds = new Set(['research', 'knowledge', 'collaboration', 'viralcut']);
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const reducedMotion = () => !!motionQuery.matches;
  const FLUID_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const disclosureState = new WeakMap();
  let language = 'zh';
  let languageReady = false;
  let closeMenu = () => {};
  let themeTimer = null;
  let copyTimer = null;
  const text = (zh, en) => language === 'en' ? en : zh;
  function stored(key) { try { return localStorage.getItem(key); } catch (_) { return null; } }
  function save(key, value) { try { localStorage.setItem(key, value); } catch (_) {} }
  function state() { return history.state && typeof history.state === 'object' ? history.state : {}; }
  function rememberLanguage(url = location.href) {
    try { history.replaceState({ ...state(), siteLanguage: language }, '', url); } catch (_) {}
  }
  function updateThemeLabel() {
    const dark = root.dataset.theme === 'dark';
    const button = $('.theme-toggle');
    if (button) {
      button.textContent = dark ? text('浅色', 'Light') : text('深色', 'Dark');
      button.setAttribute('aria-label', dark ? text('切换到浅色模式', 'Switch to light mode') : text('切换到深色模式', 'Switch to dark mode'));
      button.setAttribute('aria-pressed', String(dark));
    }
    const themeColor = $('meta[name="theme-color"]');
    if (themeColor) themeColor.content = dark ? '#171d28' : '#f7f1e6';
  }
  function updateNavigationLabel() {
    const toggle = $('.nav-toggle');
    if (!toggle) return;
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.textContent = open ? text('关闭', 'Close') : text('菜单', 'Menu');
    toggle.setAttribute('aria-label', open ? text('关闭主导航', 'Close main navigation') : text('打开主导航', 'Open main navigation'));
  }
  function resetCopy() {
    if (copyTimer) { clearTimeout(copyTimer); copyTimer = null; }
    const status = $('.copy-status');
    if (status) status.textContent = '';
    $$('.copy[data-email]').forEach(button => {
      button.classList.remove('copied');
      button.style.minWidth = '';
      if (languageReady && button.dataset.t && window.SITE_TRANSLATIONS?.[language]?.[button.dataset.t]) {
        button.textContent = window.SITE_TRANSLATIONS[language][button.dataset.t];
      } else {
        button.textContent = text('复制邮箱', 'Copy email');
      }
    });
    $$('.copy-fallback').forEach(field => field.remove());
  }
  function applyLanguage(next, animate = false) {
    if (!languageReady) return;
    language = next === 'en' ? 'en' : 'zh';
    const dictionary = window.SITE_TRANSLATIONS[language];
    root.lang = language === 'en' ? 'en' : 'zh-CN';
    root.dataset.language = language;
    $$('[data-t]').forEach(element => { element.textContent = dictionary[element.dataset.t]; });
    ['alt', 'aria-label', 'title'].forEach(attribute => {
      $$('[data-t-' + attribute + ']').forEach(element => {
        element.setAttribute(attribute, dictionary[element.getAttribute('data-t-' + attribute)]);
      });
    });
    const button = $('.language-toggle');
    if (button) {
      button.textContent = language === 'en' ? '中文' : 'EN';
      button.setAttribute('aria-label', language === 'en' ? '切换到中文' : 'Switch to English');
    }
    document.title = dictionary.metaTitle;
    const metadata = {
      'meta[name="description"]': dictionary.metaDescription,
      'meta[property="og:title"]': dictionary.metaTitle,
      'meta[property="og:description"]': dictionary.metaDescription,
      'meta[name="twitter:title"]': dictionary.metaTitle,
      'meta[name="twitter:description"]': dictionary.metaDescription,
      'meta[property="og:image:alt"]': dictionary.fImageAlt,
      'meta[name="twitter:image:alt"]': dictionary.fImageAlt,
      'meta[property="og:locale"]': language === 'en' ? 'en_US' : 'zh_CN',
      'meta[property="og:locale:alternate"]': language === 'en' ? 'zh_CN' : 'en_US'
    };
    Object.entries(metadata).forEach(([selector, value]) => { const element = $(selector); if (element) element.content = value; });
    updateThemeLabel();
    updateNavigationLabel();
    resetCopy();
    save('site-language', language);
    if (animate && !reducedMotion()) {
      const mainEl = $('#main');
      if (mainEl?.animate) {
        mainEl.animate([{ opacity: 0.78 }, { opacity: 1 }], { duration: 180, easing: FLUID_EASE });
      }
    }
  }
  function setupLanguage() {
    const keys = new Set(['metaTitle', 'metaDescription', 'fImageAlt']);
    ['data-t', 'data-t-alt', 'data-t-aria-label', 'data-t-title'].forEach(attribute => {
      $$('[' + attribute + ']').forEach(element => keys.add(element.getAttribute(attribute)));
    });
    languageReady = ['zh', 'en'].every(code => {
      const dictionary = window.SITE_TRANSLATIONS?.[code];
      return dictionary && [...keys].every(key => typeof dictionary[key] === 'string');
    });
    if (!languageReady) return;
    const requested = new URL(location.href).searchParams.get('lang');
    applyLanguage(requested === 'en' || requested === 'zh' ? requested : stored('site-language'), false);
    rememberLanguage();
    const button = $('.language-toggle');
    if (!button) return;
    button.addEventListener('click', () => {
      applyLanguage(language === 'en' ? 'zh' : 'en', true);
      const url = new URL(location.href);
      url.searchParams.set('lang', language);
      rememberLanguage(url);
    });
    button.hidden = false;
  }
  function setupTheme() {
    const preference = matchMedia('(prefers-color-scheme: dark)');
    let choice = stored('site-theme');
    function apply(animate = false) {
      if (animate && !reducedMotion()) {
        if (themeTimer) clearTimeout(themeTimer);
        root.classList.add('theme-transitioning');
        themeTimer = setTimeout(() => { root.classList.remove('theme-transitioning'); themeTimer = null; }, 260);
      }
      root.dataset.theme = choice === 'dark' || choice === 'light' ? choice : preference.matches ? 'dark' : 'light';
      updateThemeLabel();
    }
    apply(false);
    const button = $('.theme-toggle');
    if (button) {
      button.addEventListener('click', () => {
        choice = root.dataset.theme === 'dark' ? 'light' : 'dark';
        save('site-theme', choice);
        apply(true);
      });
      button.hidden = false;
    }
    preference.addEventListener?.('change', () => { if (choice !== 'dark' && choice !== 'light') apply(true); });
  }
  function setupNavigation() {
    const nav = $('#site-nav');
    const button = $('.nav-toggle');
    if (!nav || !button) return;
    const mobile = matchMedia('(max-width:820px)');
    const controls = button.closest('.header-controls');
    let navAnim = null;
    let navRunId = 0;
    function placeNavigation() {
      if (!controls || controls.parentElement !== nav.parentElement) return;
      // Keep the source order aligned with the visible disclosure on mobile:
      // toggle, navigation links, then page content. Desktop keeps its own order.
      if (mobile.matches) controls.after(nav);
      else controls.before(nav);
    }
    function setOpen(open, animate = true) {
      const shouldShow = !mobile.matches || open;
      const runId = ++navRunId;
      const cs = getComputedStyle(nav);
      const curOpacity = nav.hidden ? 0 : parseFloat(cs.opacity || '1');
      const curTransform = nav.hidden ? 'translate3d(0, -6px, 0)' : (cs.transform && cs.transform !== 'none' ? cs.transform : 'translate3d(0, 0, 0)');
      if (navAnim) { navAnim.cancel(); navAnim = null; }
      button.setAttribute('aria-expanded', String(open && mobile.matches));
      updateNavigationLabel();
      if (!mobile.matches || !animate || reducedMotion() || !nav.animate) {
        nav.style.pointerEvents = '';
        nav.hidden = !shouldShow;
        return;
      }
      if (open) {
        nav.hidden = false;
        nav.style.pointerEvents = '';
        navAnim = nav.animate(
          [{ opacity: curOpacity, transform: curTransform }, { opacity: 1, transform: 'translate3d(0, 0, 0)' }],
          { duration: 200, easing: FLUID_EASE }
        );
        navAnim.onfinish = () => { if (navRunId === runId) navAnim = null; };
      } else if (!nav.hidden) {
        nav.style.pointerEvents = 'none';
        navAnim = nav.animate(
          [{ opacity: curOpacity, transform: curTransform }, { opacity: 0, transform: 'translate3d(0, -4px, 0)' }],
          { duration: 150, easing: 'ease-out', fill: 'forwards' }
        );
        navAnim.onfinish = () => {
          if (navRunId !== runId) return;
          nav.hidden = true;
          nav.style.pointerEvents = '';
          navAnim?.cancel();
          navAnim = null;
        };
      } else {
        nav.style.pointerEvents = '';
        nav.hidden = true;
      }
    }
    closeMenu = (animate = true) => setOpen(false, animate);
    button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true', true));
    nav.addEventListener('click', event => {
      const anchor = event.target.closest('a');
      if (!anchor) return;
      const returnFocus = mobile.matches && anchor.hasAttribute('download') && button.getAttribute('aria-expanded') === 'true';
      closeMenu(true);
      if (returnFocus) button.focus({ preventScroll: true });
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
        closeMenu(true);
        button.focus();
      }
    });
    document.addEventListener('click', event => {
      if (button.getAttribute('aria-expanded') === 'true' && !nav.contains(event.target) && !button.contains(event.target)) closeMenu(true);
    });
    mobile.addEventListener?.('change', () => {
      const previousFocus = document.activeElement;
      const focusWasInMenu = nav.contains(previousFocus);
      placeNavigation();
      closeMenu(false);
      if (mobile.matches && focusWasInMenu) button.focus();
      else if (focusWasInMenu) previousFocus.focus({ preventScroll: true });
    });
    placeNavigation();
    button.hidden = false;
    closeMenu(false);
  }
  function forceOpenDetails(details) {
    if (!details || details.tagName !== 'DETAILS') return;
    const st = disclosureState.get(details);
    if (st) {
      st.runId += 1;
      if (st.anim) { st.anim.cancel(); st.anim = null; }
      if (st.contentAnim) { st.contentAnim.cancel(); st.contentAnim = null; }
    }
    details.classList.remove('is-closing');
    details.style.height = '';
    details.style.overflow = '';
    details.open = true;
  }
  function setupDisclosures() {
    $$('details.experience-notes, details.practice').forEach(details => {
      const summary = $('summary', details);
      const panel = $('.experience-content, .practice-body', details);
      if (!summary || !panel || !details.animate) return;
      const st = { anim: null, contentAnim: null, runId: 0 };
      disclosureState.set(details, st);

      summary.addEventListener('click', event => {
        if (reducedMotion()) {
          details.classList.remove('is-closing');
          details.style.height = '';
          details.style.overflow = '';
          return;
        }
        event.preventDefault();
        const startH = details.getBoundingClientRect().height;
        const startOpacity = parseFloat(getComputedStyle(panel).opacity || '1');
        const myRun = ++st.runId;
        if (st.anim) { st.anim.cancel(); st.anim = null; }
        if (st.contentAnim) { st.contentAnim.cancel(); st.contentAnim = null; }

        const expanding = !details.open || details.classList.contains('is-closing');
        if (expanding) {
          details.classList.remove('is-closing');
          details.open = true;
          details.style.overflow = 'hidden';
          details.style.height = 'auto';
          const endH = details.offsetHeight;
          details.style.height = startH + 'px';
          const fromOpacity = startH <= summary.offsetHeight + 4 ? 0 : startOpacity;
          st.anim = details.animate(
            [{ height: startH + 'px' }, { height: endH + 'px' }],
            { duration: 280, easing: FLUID_EASE }
          );
          st.contentAnim = panel.animate(
            [{ opacity: fromOpacity, transform: 'translate3d(0, -4px, 0)' }, { opacity: 1, transform: 'translate3d(0, 0, 0)' }],
            { duration: 240, easing: FLUID_EASE }
          );
          st.anim.onfinish = () => {
            if (st.runId !== myRun) return;
            details.style.height = '';
            details.style.overflow = '';
            st.anim = null;
            st.contentAnim = null;
          };
        } else {
          const cs = getComputedStyle(details);
          const endH = summary.offsetHeight
            + parseFloat(cs.paddingTop || '0')
            + parseFloat(cs.paddingBottom || '0')
            + parseFloat(cs.borderTopWidth || '0')
            + parseFloat(cs.borderBottomWidth || '0');
          details.classList.add('is-closing');
          details.style.overflow = 'hidden';
          details.style.height = startH + 'px';
          st.anim = details.animate(
            [{ height: startH + 'px' }, { height: endH + 'px' }],
            { duration: 240, easing: FLUID_EASE }
          );
          st.contentAnim = panel.animate(
            [{ opacity: startOpacity }, { opacity: 0 }],
            { duration: 150, easing: 'ease-out', fill: 'forwards' }
          );
          st.anim.onfinish = () => {
            if (st.runId !== myRun) return;
            details.open = false;
            details.classList.remove('is-closing');
            details.style.height = '';
            details.style.overflow = '';
            if (st.contentAnim) { st.contentAnim.cancel(); st.contentAnim = null; }
            st.anim = null;
          };
        }
      });
    });
  }
  function readRoute(hash = location.hash) {
    let fragment;
    try { fragment = decodeURIComponent(hash.replace(/^#/, '')); } catch (_) { return null; }
    if (fragment === 'tools' || fragment === 'tool-start') return { id: 'work' };
    if (fragment === 'approach') return { id: 'practice' };
    if (/^(?:(?:project-)?xuanshu|case-xuanshu-[012]|xuanshu-part-[012])$/.test(fragment)) return { id: 'practice' };
    const project = fragment.match(/^(?:project-)?(research|knowledge|collaboration|viralcut)$/);
    if (project) return { id: project[1], project: project[1] };
    const part = fragment.match(/^(?:case-(research|knowledge|collaboration|viralcut)-([012])|(research|knowledge|collaboration|viralcut)-part-([012]))$/);
    if (part) {
      const name = part[1] || part[3];
      return { id: name + '-part-' + (part[2] || part[4]), project: name };
    }
    return fragment ? { id: fragment } : null;
  }
  function routeTarget(hash = location.hash) {
    const route = readRoute(hash);
    if (!route) return null;
    if (route.project && projectIds.has(route.project)) {
      forceOpenDetails(document.getElementById(route.project));
    }
    const element = document.getElementById(route.id);
    if (!element) return null;
    let parent = element.parentElement;
    while (parent) {
      if (parent.tagName === 'DETAILS') forceOpenDetails(parent);
      parent = parent.parentElement;
    }
    return element;
  }
  function isMappedRoute(target, hash = location.hash) {
    let fragment;
    try { fragment = decodeURIComponent(hash.replace(/^#/, '')); } catch (_) { return false; }
    return target.id !== fragment;
  }
  function focusTarget(element) {
    const focusable = element.tagName === 'DETAILS' ? $('summary', element) : element;
    if (!focusable) return;
    if (!focusable.hasAttribute('tabindex') && focusable.tagName !== 'SUMMARY') focusable.setAttribute('tabindex', '-1');
    focusable.focus({ preventScroll: true });
  }
  let locationFrame = null;
  function restoreLocation() {
    if (languageReady) {
      const requested = new URL(location.href).searchParams.get('lang');
      const next = requested === 'zh' || requested === 'en' ? requested : state().siteLanguage;
      if ((next === 'zh' || next === 'en') && next !== language) applyLanguage(next, false);
    }
    if (locationFrame !== null) {
      cancelAnimationFrame(locationFrame);
      locationFrame = null;
    }
    const target = routeTarget();
    if (target && (readRoute()?.project || isMappedRoute(target))) {
      locationFrame = requestAnimationFrame(() => {
        locationFrame = null;
        target.scrollIntoView({ behavior: 'instant', block: 'start' });
      });
    }
    rememberLanguage();
  }
  function setupRouting() {
    document.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target.closest('a[href^="#"]');
      if (!anchor) return;
      const target = routeTarget(anchor.hash);
      if (!target) return;
      rememberLanguage();
      closeMenu(true);
      if (isMappedRoute(target, anchor.hash)) {
        if (anchor.hash !== location.hash) {
          const url = new URL(location.href);
          url.hash = anchor.hash;
          try { history.pushState({ ...state(), siteLanguage: language }, '', url); } catch (_) { return; }
        }
        event.preventDefault();
        focusTarget(target);
        target.scrollIntoView({ behavior: reducedMotion() ? 'instant' : 'smooth', block: 'start' });
        return;
      }
      focusTarget(target);
      // Opening a native details element before the browser follows the hash
      // keeps both ordinary anchors and historical project links usable.
      if (anchor.hash === location.hash && readRoute(anchor.hash)?.project) {
        requestAnimationFrame(() => target.scrollIntoView({ behavior: 'instant', block: 'start' }));
      }
    });
    addEventListener('hashchange', restoreLocation);
    addEventListener('popstate', restoreLocation);
    const startupHash = location.hash;
    restoreLocation();
    // Web-font reflow can move a saved deep link after its first restoration.
    // Correct it once after fonts settle, unless the visitor has taken control.
    if (startupHash && document.fonts?.ready) {
      let pending = true;
      const cancel = () => { pending = false; };
      const inputEvents = ['pointerdown', 'wheel', 'keydown'];
      inputEvents.forEach(event => addEventListener(event, cancel, { passive: true }));
      document.fonts.ready.then(() => {
        inputEvents.forEach(event => removeEventListener(event, cancel));
        if (pending && location.hash === startupHash) restoreLocation();
      });
    }
  }
  function setupCopy() {
    const status = $('.copy-status');
    if (!status) return;
    $$('.copy[data-email]').forEach(button => {
      button.addEventListener('click', async () => {
        resetCopy();
        try {
          await navigator.clipboard.writeText(button.dataset.email);
          const w = Math.ceil(button.getBoundingClientRect().width);
          if (w > 0) button.style.minWidth = w + 'px';
          button.classList.add('copied');
          button.textContent = text('已复制', 'Copied');
          status.textContent = text('邮箱已复制：' + button.dataset.email, 'Email copied: ' + button.dataset.email);
          copyTimer = setTimeout(() => {
            button.classList.remove('copied');
            button.style.minWidth = '';
            if (languageReady && button.dataset.t && window.SITE_TRANSLATIONS?.[language]?.[button.dataset.t]) {
              button.textContent = window.SITE_TRANSLATIONS[language][button.dataset.t];
            } else {
              button.textContent = text('复制邮箱', 'Copy email');
            }
            copyTimer = null;
          }, 2200);
        } catch (_) {
          status.textContent = text('已选中邮箱，请手动复制。', 'Email selected. Please copy it manually.');
          const field = document.createElement('input');
          field.className = 'copy-fallback';
          field.readOnly = true;
          field.value = button.dataset.email;
          field.setAttribute('aria-label', text('待复制邮箱', 'Email address to copy'));
          status.after(field);
          field.focus();
          field.select();
        }
      });
      button.hidden = false;
    });
  }
  function enhance(setup, fallback) {
    try { setup(); } catch (_) { fallback?.(); }
  }
  enhance(setupLanguage, () => {
    languageReady = false;
    root.lang = 'zh-CN';
    const button = $('.language-toggle');
    if (button) button.hidden = true;
  });
  enhance(setupTheme, () => { const button = $('.theme-toggle'); if (button) button.hidden = true; });
  enhance(setupNavigation, () => {
    const nav = $('#site-nav'), button = $('.nav-toggle');
    if (nav) nav.hidden = false;
    if (button) button.hidden = true;
    closeMenu = () => {};
  });
  enhance(setupDisclosures);
  enhance(setupRouting);
  function setupScrollMasthead() {
    const header = $('.masthead.on-hero');
    const hero = $('.opening.hero-b');
    if (!header || !hero) return;
    let ticking = false;
    function sync() {
      ticking = false;
      const threshold = Math.max(120, hero.offsetHeight - 110);
      header.classList.toggle('is-scrolled', window.scrollY > threshold);
    }
    addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(sync); }
    }, { passive: true });
    addEventListener('resize', sync, { passive: true });
    sync();
  }
  enhance(setupCopy);
  function setupReveal() {
    if (reducedMotion() || !('IntersectionObserver' in window)) return;
    const targets = $$('.proof-card, .work-feature, .practice, .pub-card, .interests li, .contact-card');
    if (!targets.length) return;
    const pending = new Set();
    const reveal = (el) => {
      el.classList.add('is-visible');
      pending.delete(el);
      io.unobserve(el);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) reveal(entry.target);
      });
    }, { rootMargin: '120px 0px 120px 0px', threshold: 0.01 });
    const revealInView = () => {
      if (!pending.size) return;
      const vh = window.innerHeight || 900;
      const atBottom = window.scrollY + vh >= document.documentElement.scrollHeight - 80;
      pending.forEach((el) => {
        if (atBottom || el.getBoundingClientRect().top <= vh + 100) reveal(el);
      });
    };
    const vh = window.innerHeight || 900;
    targets.forEach((el) => {
      if (el.getBoundingClientRect().top > vh * 0.96) {
        el.classList.add('reveal-ready');
        pending.add(el);
        io.observe(el);
      }
    });
    let revealTick = false;
    const scheduleReveal = () => {
      if (revealTick || !pending.size) return;
      revealTick = true;
      requestAnimationFrame(() => {
        revealTick = false;
        revealInView();
      });
    };
    addEventListener('scroll', scheduleReveal, { passive: true });
    addEventListener('resize', scheduleReveal, { passive: true });
    addEventListener('hashchange', revealInView, { passive: true });
  }
  enhance(setupScrollMasthead);
  enhance(setupReveal);
  function setupVizTabs() {
    $$('[data-viz-group]').forEach((group) => {
      const tabs = $$('[role="tab"]', group);
      const panels = $$('[data-viz-panel]', group);
      if (!tabs.length) return;
      const activate = (id) => {
        tabs.forEach((t) => {
          const on = t.dataset.vizTab === id;
          t.setAttribute('aria-selected', String(on));
          t.tabIndex = on ? 0 : -1;
        });
        panels.forEach((p) => { p.hidden = p.dataset.vizPanel !== id; });
      };
      tabs.forEach((tab, idx) => {
        tab.addEventListener('click', () => activate(tab.dataset.vizTab));
        tab.addEventListener('keydown', (e) => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
          e.preventDefault();
          const next = tabs[(idx + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
          activate(next.dataset.vizTab);
          next.focus();
        });
      });
    });
  }
  enhance(setupVizTabs);
  function setupScrollSpy() {
    const links = $$('#site-nav a[href^="#"]');
    const sections = links.map((a) => ({ a, el: document.getElementById(a.getAttribute('href').slice(1)) })).filter((x) => x.el);
    let ticking = false;
    const sync = () => {
      ticking = false;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      root.style.setProperty('--scroll-p', p.toFixed(4));
      if (!sections.length) return;
      const probe = window.scrollY + Math.min(260, window.innerHeight * 0.32);
      let active = null;
      sections.forEach((s) => { if (s.el.offsetTop <= probe) active = s; });
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40) active = sections[sections.length - 1];
      sections.forEach((s) => {
        if (s === active && window.scrollY > 180) s.a.setAttribute('aria-current', 'true');
        else s.a.removeAttribute('aria-current');
      });
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(sync); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll, { passive: true });
    sync();
  }
  enhance(setupScrollSpy);
})();
