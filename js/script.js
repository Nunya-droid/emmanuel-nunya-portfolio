/* ==========================================================================
   Emmanuel Nunya | Personal Portfolio
   Scripts (vanilla JavaScript, no libraries)

   CONTENTS
   00. Configuration
   01. Helpers
   02. Header state, scroll progress & back-to-top
   03. Mobile navigation
   04. Smooth scrolling for in-page links
   05. Active navigation link highlighting
   06. Scroll reveal animations
   07. Hero: typed code editor & terminal
   08. Hero: "currently learning" rotator
   09. Project cards: touch-screen animations
   10. Journey timeline progress
   11. Contact form validation & (optional) sending
   ========================================================================== */

(function () {
  'use strict';

  /* ========================================================================
     00. CONFIGURATION
     ------------------------------------------------------------------------
     CONTACT FORM DELIVERY
     The form validates input out of the box, but it can only SEND messages
     once you connect it to a service. To enable sending:

       1. Create a free form endpoint, for example at https://formspree.io
          (or Getform, Basin, or your own backend that accepts POST requests).
       2. Paste the endpoint URL below, e.g.
            formEndpoint: 'https://formspree.io/f/abcdwxyz'
       3. Save and redeploy. The "not connected" note disappears automatically.

     While formEndpoint is empty, the form NEVER claims a message was sent.
     ======================================================================== */
  const CONFIG = {
    formEndpoint: '',

    // Items shown in the hero's "Currently learning" indicator
    learning: [
      'JavaScript & the DOM',
      'UI/UX principles',
      'Git & GitHub workflows',
      'Responsive layouts',
      'PHP fundamentals'
    ]
  };


  /* ========================================================================
     01. HELPERS
     ======================================================================== */
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const supportsIO = 'IntersectionObserver' in window;

  const header = $('#site-header');
  const navToggle = $('#nav-toggle');
  const navMenu = $('#nav-menu');
  const backToTop = $('#back-to-top');
  const ringBar = $('#ring-bar');
  const timeline = $('#timeline');


  /* ========================================================================
     02. HEADER STATE, SCROLL PROGRESS & BACK-TO-TOP
     One rAF-throttled scroll handler keeps everything in sync.
     ======================================================================== */
  let scrollTicking = false;

  function onScrollFrame() {
    const y = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? clamp(y / maxScroll, 0, 1) : 0;

    header.classList.toggle('is-scrolled', y > 12);
    backToTop.classList.toggle('is-visible', y > window.innerHeight * 0.8);
    ringBar.style.strokeDashoffset = String(100 - progress * 100);

    updateTimeline();
    scrollTicking = false;
  }

  function requestScrollFrame() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(onScrollFrame);
    }
  }

  window.addEventListener('scroll', requestScrollFrame, { passive: true });
  window.addEventListener('resize', requestScrollFrame);

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    history.replaceState(null, '', window.location.pathname + window.location.search);
  });


  /* ========================================================================
     03. MOBILE NAVIGATION
     ======================================================================== */
  const mobileNavQuery = window.matchMedia('(max-width: 900px)');

  function isMenuOpen() {
    return header.classList.contains('is-open');
  }

  function setMenu(open, { returnFocus = false } = {}) {
    header.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');

    if (open) {
      // Move focus into the menu for keyboard and screen reader users
      const firstLink = $('a', navMenu);
      if (firstLink) window.setTimeout(() => firstLink.focus({ preventScroll: true }), 50);
    } else if (returnFocus) {
      navToggle.focus();
    }
  }

  navToggle.addEventListener('click', () => setMenu(!isMenuOpen()));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isMenuOpen()) setMenu(false, { returnFocus: true });
  });

  // Keep keyboard focus inside the open menu (focus trap)
  header.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab' || !isMenuOpen()) return;
    const focusable = [navToggle, ...$$('a', navMenu)];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  // Close the menu if the viewport grows past the mobile breakpoint
  const onBreakpointChange = (event) => { if (!event.matches && isMenuOpen()) setMenu(false); };
  if (mobileNavQuery.addEventListener) mobileNavQuery.addEventListener('change', onBreakpointChange);
  else mobileNavQuery.addListener(onBreakpointChange); // older Safari


  /* ========================================================================
     04. SMOOTH SCROLLING FOR IN-PAGE LINKS
     CSS handles basic smooth scrolling; JS adds menu closing, history
     updates and focus management for accessibility.
     ======================================================================== */
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    const hash = link.getAttribute('href');
    if (hash.length < 2) return;

    const target = document.getElementById(hash.slice(1));
    if (!target) return;

    event.preventDefault();
    if (isMenuOpen()) setMenu(false);

    // Sections include generous top padding, so they can align to the very top.
    // Anything else is offset by the fixed header height.
    let top = 0;
    if (target.id !== 'home') {
      const offset = target.classList.contains('section') ? 0 : header.offsetHeight + 16;
      top = target.getBoundingClientRect().top + window.scrollY - offset;
    }

    window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
    history.pushState(null, '', hash);

    // Move focus to the target without jumping, so keyboard users continue from there
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });


  /* ========================================================================
     05. ACTIVE NAVIGATION LINK HIGHLIGHTING
     ======================================================================== */
  const navLinks = $$('.nav-link');
  const observedSections = $$('#home, main section[id]');

  function setActiveLink(id) {
    navLinks.forEach((link) => {
      const isActive = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', isActive);
      if (isActive) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  if (supportsIO) {
    // A thin band across the middle of the viewport decides which section is "current"
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveLink(entry.target.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    observedSections.forEach((section) => sectionObserver.observe(section));
  }


  /* ========================================================================
     06. SCROLL REVEAL ANIMATIONS
     ======================================================================== */
  const revealEls = $$('[data-reveal]');

  if (!supportsIO || reduceMotion) {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        // Cards in a swipeable row (phones) reveal together, so the ones
        // still off to the side are ready when they are swiped into view
        const row = entry.target.parentElement;
        const group = row && row.matches('.skills-grid, .why-grid')
          ? $$(':scope > [data-reveal]', row)
          : [entry.target];
        group.forEach((el) => {
          el.classList.add('is-revealed');
          observer.unobserve(el);
        });
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    revealEls.forEach((el) => revealObserver.observe(el));
  }


  /* ========================================================================
     07. HERO: TYPED CODE EDITOR & TERMINAL
     Each line is a list of [tokenType, text] pairs so the code can be
     "typed" character by character while keeping syntax colours.
     ======================================================================== */
  const CODE = [
    [['kw', 'const '], ['var', 'developer'], ['op', ' = {']],
    [['prop', '  name'], ['op', ': '], ['str', '"Emmanuel Nunya"'], ['op', ',']],
    [['prop', '  studies'], ['op', ': '], ['str', '"Information Technology"'], ['op', ',']],
    [['prop', '  school'], ['op', ': '], ['str', '"UPSA"'], ['op', ',']],
    [['prop', '  level'], ['op', ': '], ['num', '200'], ['op', ',']],
    [['prop', '  learning'], ['op', ': ['], ['str', '"HTML"'], ['op', ', '], ['str', '"CSS"'], ['op', ', '], ['str', '"JS"'], ['op', '],']],
    [['prop', '  goal'], ['op', ': '], ['str', '"Frontend Developer"'], ['op', ',']],
    [['op', '};']],
    [],
    [['com', '// Turn ideas into useful products']],
    [['kw', 'function '], ['fn', 'build'], ['op', '('], ['var', 'idea'], ['op', ') {']],
    [['kw', '  return '], ['var', 'idea']],
    [['op', '    .'], ['fn', 'design'], ['op', '()']],
    [['op', '    .'], ['fn', 'develop'], ['op', '()']],
    [['op', '    .'], ['fn', 'improve'], ['op', '();']],
    [['op', '}']]
  ];

  const codeEl = $('#editor-code');
  const gutterEl = $('#editor-gutter');
  const posEl = $('#editor-pos');
  const terminalEl = $('#editor-terminal');

  function initEditor() {
    if (!codeEl || !gutterEl) return;

    // Line numbers
    gutterEl.innerHTML = CODE.map((_, i) => `<span>${i + 1}</span>`).join('');
    const gutterLines = $$('span', gutterEl);

    // One element per line
    const lineEls = CODE.map(() => {
      const line = document.createElement('span');
      line.className = 'code-line';
      codeEl.appendChild(line);
      return line;
    });

    const caret = document.createElement('span');
    caret.className = 'caret';

    const setPosition = (lineIndex, col) => {
      gutterLines.forEach((el, i) => el.classList.toggle('is-current', i === lineIndex));
      if (posEl) posEl.textContent = `Ln ${lineIndex + 1}, Col ${col + 1}`;
    };

    const finish = () => {
      if (terminalEl) terminalEl.classList.add('is-shown');
    };

    // Reduced motion: render everything instantly
    if (reduceMotion) {
      CODE.forEach((tokens, i) => {
        tokens.forEach(([type, text]) => {
          const span = document.createElement('span');
          span.className = `t-${type}`;
          span.textContent = text;
          lineEls[i].appendChild(span);
        });
      });
      const lastLine = lineEls[lineEls.length - 1];
      lastLine.appendChild(caret);
      setPosition(CODE.length - 1, lastLine.textContent.length);
      finish();
      return;
    }

    // Typing animation
    let lineIndex = 0;
    let tokenIndex = 0;
    let charIndex = 0;
    let currentSpan = null;

    lineEls[0].appendChild(caret);
    setPosition(0, 0);

    const typeNext = () => {
      if (lineIndex >= CODE.length) {
        finish();
        return;
      }

      const tokens = CODE[lineIndex];
      const lineEl = lineEls[lineIndex];

      // End of line: move to the next one
      if (tokenIndex >= tokens.length) {
        lineIndex += 1;
        tokenIndex = 0;
        charIndex = 0;
        currentSpan = null;
        if (lineIndex < CODE.length) {
          lineEls[lineIndex].appendChild(caret);
          setPosition(lineIndex, 0);
        }
        window.setTimeout(typeNext, tokens.length ? 110 : 60);
        return;
      }

      const [type, text] = tokens[tokenIndex];

      if (!currentSpan) {
        currentSpan = document.createElement('span');
        currentSpan.className = `t-${type}`;
        lineEl.insertBefore(currentSpan, caret);
      }

      // Type leading indentation instantly, then one character at a time
      if (charIndex === 0) {
        const indent = text.match(/^ */)[0].length;
        if (indent) {
          currentSpan.textContent = text.slice(0, indent);
          charIndex = indent;
        }
      }

      currentSpan.textContent = text.slice(0, charIndex + 1);
      charIndex += 1;
      setPosition(lineIndex, lineEl.textContent.length);

      if (charIndex >= text.length) {
        tokenIndex += 1;
        charIndex = 0;
        currentSpan = null;
      }

      window.setTimeout(typeNext, 12 + Math.random() * 22);
    };

    // Start once the hero entrance animation has settled
    window.setTimeout(typeNext, 1100);
  }

  initEditor();


  /* ========================================================================
     08. HERO: "CURRENTLY LEARNING" ROTATOR
     ======================================================================== */
  const learningEl = $('#learning-item');

  if (learningEl && CONFIG.learning.length > 1) {
    let learningIndex = 0;

    window.setInterval(() => {
      if (document.hidden) return;
      learningIndex = (learningIndex + 1) % CONFIG.learning.length;

      if (reduceMotion) {
        learningEl.textContent = CONFIG.learning[learningIndex];
        return;
      }

      learningEl.classList.add('is-changing');
      window.setTimeout(() => {
        learningEl.textContent = CONFIG.learning[learningIndex];
        learningEl.classList.remove('is-changing');
      }, 350);
    }, 3200);
  }


  /* ========================================================================
     09. PROJECT CARDS: TOUCH-SCREEN ANIMATIONS
     ======================================================================== */
  const projectCards = $$('.project-card');

  // Illustrations animate on hover (CSS). Touch screens have no hover,
  // so there they animate while the card is in view.
  if (!canHover && supportsIO && !reduceMotion) {
    const cardObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.target.classList.toggle('in-view', entry.isIntersecting));
    }, { threshold: 0.35 });

    projectCards.forEach((card) => cardObserver.observe(card));
  }


  /* ========================================================================
     10. JOURNEY TIMELINE PROGRESS
     The line fills as you scroll; each stage lights up as the line reaches it.
     ======================================================================== */
  const timelineItems = timeline ? $$('.timeline-item', timeline) : [];

  function updateTimeline() {
    if (!timeline) return;

    const rect = timeline.getBoundingClientRect();
    const trigger = window.innerHeight * 0.6;
    const progress = clamp((trigger - rect.top) / rect.height, 0, 1);
    timeline.style.setProperty('--progress', progress.toFixed(3));

    timelineItems.forEach((item) => {
      const marker = item.firstElementChild.getBoundingClientRect();
      item.classList.toggle('is-active', marker.top + marker.height / 2 <= trigger);
    });
  }

  // Initial paint
  onScrollFrame();


  /* ========================================================================
     11. CONTACT FORM VALIDATION & (OPTIONAL) SENDING
     ======================================================================== */
  const form = $('#contact-form');

  if (form) {
    const submitBtn = $('#form-submit', form);
    const submitLabel = $('.btn-label', submitBtn);
    const statusEl = $('#form-status', form);
    const noteEl = $('#form-note', form);
    const charCount = $('#char-count', form);
    const messageEl = $('#message', form);
    const honeypot = $('#website', form);
    const fields = $$('input[required], textarea[required]', form);

    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const MESSAGE_MAX = Number(messageEl.getAttribute('maxlength')) || 1000;

    // Let visitors know up front when sending isn't connected yet
    if (!CONFIG.formEndpoint) noteEl.hidden = false;

    // Validation rules: each returns an error message, or '' when valid
    const rules = {
      name(value) {
        if (!value) return 'Please enter your name.';
        if (value.length < 2) return 'Your name should be at least 2 characters.';
        return '';
      },
      email(value) {
        if (!value) return 'Please enter your email address.';
        if (!EMAIL_PATTERN.test(value)) return 'Please enter a valid email address, like name@example.com.';
        return '';
      },
      subject(value) {
        if (!value) return 'Please add a subject.';
        if (value.length < 3) return 'The subject should be at least 3 characters.';
        return '';
      },
      message(value) {
        if (!value) return 'Please write a message.';
        if (value.length < 10) return 'Your message is a little short. Please write at least 10 characters.';
        return '';
      }
    };

    const touched = new Set();

    function validateField(input) {
      const rule = rules[input.name];
      if (!rule) return true;

      const error = rule(input.value.trim());
      const field = input.closest('.field');
      const errorEl = $(`#${input.id}-error`, form);

      errorEl.textContent = error;
      input.setAttribute('aria-invalid', error ? 'true' : 'false');
      field.classList.toggle('is-invalid', Boolean(error));
      field.classList.toggle('is-valid', !error);
      return !error;
    }

    function resetField(input) {
      const field = input.closest('.field');
      field.classList.remove('is-invalid', 'is-valid');
      input.removeAttribute('aria-invalid');
      $(`#${input.id}-error`, form).textContent = '';
    }

    function updateCharCount() {
      const length = messageEl.value.length;
      charCount.textContent = `${length} / ${MESSAGE_MAX}`;
      charCount.classList.toggle('is-near', length > MESSAGE_MAX * 0.9);
    }

    function showStatus(type, message) {
      const icons = { success: 'check', info: 'info', error: 'alert' };
      statusEl.dataset.type = type;
      statusEl.innerHTML = `<svg class="icon" aria-hidden="true"><use href="#i-${icons[type]}"/></svg><span></span>`;
      $('span', statusEl).textContent = message;
      statusEl.hidden = false;
    }

    function hideStatus() {
      statusEl.hidden = true;
      statusEl.textContent = '';
    }

    function setLoading(isLoading) {
      submitBtn.disabled = isLoading;
      submitBtn.setAttribute('aria-busy', String(isLoading));
      submitLabel.textContent = isLoading ? 'Sending…' : 'Send Message';
    }

    // Validate on blur, then live as the visitor corrects a field
    fields.forEach((input) => {
      input.addEventListener('blur', () => {
        if (input.value.trim() || touched.has(input.name)) {
          touched.add(input.name);
          validateField(input);
        }
      });

      input.addEventListener('input', () => {
        if (touched.has(input.name)) validateField(input);
        if (!statusEl.hidden && statusEl.dataset.type === 'error') hideStatus();
      });
    });

    messageEl.addEventListener('input', updateCharCount);
    updateCharCount();

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      hideStatus();

      // Bots tend to fill every field, including the hidden honeypot
      if (honeypot && honeypot.value) return;

      fields.forEach((input) => touched.add(input.name));
      const results = fields.map(validateField);
      const firstInvalid = fields[results.indexOf(false)];

      if (firstInvalid) {
        showStatus('error', 'Please fix the highlighted fields and try again.');
        firstInvalid.focus();
        return;
      }

      // No delivery service configured: be honest, never fake a success
      if (!CONFIG.formEndpoint) {
        showStatus(
          'info',
          'Everything looks good, but this form isn’t connected to an email service yet, so your message has not been sent. Please reach out using the email link instead.'
        );
        console.info(
          '[Portfolio] Contact form is in validation-only mode. ' +
          'Set CONFIG.formEndpoint in js/script.js to enable sending.'
        );
        return;
      }

      // Send to the configured endpoint (e.g. Formspree)
      setLoading(true);
      try {
        const response = await fetch(CONFIG.formEndpoint, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: new FormData(form)
        });

        if (!response.ok) throw new Error(`Request failed with status ${response.status}`);

        showStatus('success', 'Thank you! Your message has been sent. I’ll get back to you as soon as I can.');
        form.reset();
        touched.clear();
        fields.forEach(resetField);
        updateCharCount();
      } catch (error) {
        console.error('[Portfolio] Contact form error:', error);
        showStatus('error', 'Sorry, your message could not be sent right now. Please try again later or use the email link.');
      } finally {
        setLoading(false);
      }
    });
  }
})();
