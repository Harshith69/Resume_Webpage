// ===================================
// Scroll Progress
// ===================================
const scrollProgress = document.getElementById('scrollProgress');
window.addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    scrollProgress.style.width = (window.scrollY / h * 100) + '%';
});

// ===================================
// Cursor Follower
// ===================================
const dot = document.getElementById('cursorDot');
if (window.matchMedia('(hover:hover)').matches) {
    document.addEventListener('mousemove', e => {
        dot.style.left = e.clientX + 'px';
        dot.style.top = e.clientY + 'px';
    });
    document.querySelectorAll('a, button, .project-row').forEach(el => {
        el.addEventListener('mouseenter', () => dot.style.transform = 'translate(-50%,-50%) scale(3)');
        el.addEventListener('mouseleave', () => dot.style.transform = 'translate(-50%,-50%) scale(1)');
    });
}

// ===================================
// Navigation
// ===================================
const navbar = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('section[id]');
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');

window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);

    let current = '';
    sections.forEach(s => {
        if (window.pageYOffset >= s.offsetTop - 120) current = s.id;
    });
    navLinks.forEach(l => {
        l.classList.toggle('active', l.getAttribute('href').substring(1) === current);
    });
});

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
});
navLinks.forEach(l => l.addEventListener('click', () => {
    hamburger.classList.remove('active');
    navMenu.classList.remove('active');
}));

// ===================================
// Scroll Animations (IntersectionObserver)
// ===================================
const animEls = document.querySelectorAll('[data-anim]');
const animObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
        if (e.isIntersecting) e.target.classList.add('in-view');
    });
}, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
animEls.forEach(el => animObs.observe(el));

// =========================================================
// =========================================================
// =========================================================
// Reliable section-to-section torn-paper wipe
// Fires once when each incoming section enters the viewport.
// =========================================================
(() => {
  const sceneSections = [...document.querySelectorAll('section:not(.hero)')];
  if (!sceneSections.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const wipe = document.createElement('div');
  wipe.className = 'scene-transition-wipe';
  wipe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(wipe);

  let animationTimer = 0;
  function playWipe(section) {
    const nextBackground = getComputedStyle(section).backgroundColor;
    wipe.style.setProperty('--wipe-color', nextBackground || '#f0f3f1');
    wipe.classList.remove('is-running');
    void wipe.offsetWidth;
    wipe.classList.add('is-running');

    window.clearTimeout(animationTimer);
    animationTimer = window.setTimeout(() => {
      wipe.classList.remove('is-running');
    }, 1100);
  }

  if (!('IntersectionObserver' in window)) {
    // Scroll fallback for older browsers.
    let lastSection = null;
    const checkSections = () => {
      const triggerY = window.innerHeight * 0.72;
      const current = sceneSections.find(section => {
        const rect = section.getBoundingClientRect();
        return rect.top <= triggerY && rect.bottom > triggerY;
      });
      if (current && current !== lastSection) {
        lastSection = current;
        playWipe(current);
      }
    };
    window.addEventListener('scroll', checkSections, { passive: true });
    checkSections();
    return;
  }

  const seenSections = new WeakSet();
  const sceneObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting || seenSections.has(entry.target)) return;
      seenSections.add(entry.target);
      entry.target.classList.add('scene-section');
      playWipe(entry.target);
      sceneObserver.unobserve(entry.target);
    });
  }, {
    threshold: 0.01
    // Deliberately keep the default viewport root: no percentage margins
    // or viewport-height calculations that can collapse the trigger area.
  });

  sceneSections.forEach(section => sceneObserver.observe(section));
})();

// Stat Counter Animation
// ===================================
const statNums = document.querySelectorAll('.stat-num');
let statsAnimated = false;

function animateNum(el) {
    const target = +el.dataset.target;
    const dur = 2000;
    const inc = target / (dur / 16);
    let cur = 0;
    const tick = () => {
        cur += inc;
        if (cur < target) { el.textContent = Math.floor(cur); requestAnimationFrame(tick); }
        else el.textContent = target;
    };
    tick();
}

const statsObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting && !statsAnimated) {
            statNums.forEach(animateNum);
            statsAnimated = true;
        }
    });
}, { threshold: 0.3 });
const heroSection = document.querySelector('.hero');
if (heroSection) statsObs.observe(heroSection);

// ===================================
// Contact Form (AJAX via FormSubmit)
// ===================================
const contactForm = document.getElementById('contactForm');
contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = contactForm.querySelector('.btn-submit');
    const orig = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    btn.disabled = true;

    fetch('https://formsubmit.co/ajax/harshithnchandan@gmail.com', {
        method: 'POST',
        body: new FormData(contactForm),
        headers: { 'Accept': 'application/json' }
    }).then(r => {
        if (r.ok) {
            contactForm.reset();
            btn.innerHTML = '<i class="fas fa-check"></i> Sent!';
            setTimeout(() => { btn.innerHTML = orig; btn.disabled = false; }, 3000);
        } else throw new Error();
    }).catch(() => {
        btn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Failed';
        btn.disabled = false;
        setTimeout(() => { btn.innerHTML = orig; }, 3000);
    });
});

// ===================================
// Hero Scroll Parallax  (photo + name move at different rates)
// ===================================
const heroPhotoLayer = document.querySelector('.hero-photo-layer');
const heroName = document.querySelector('.hero-name');
let latestScroll = 0, parallaxTicking = false;

function applyParallax() {
    const y = latestScroll;
    if (y < window.innerHeight) {
        if (heroPhotoLayer) heroPhotoLayer.style.transform = `translateY(${y * 0.15}px) scale(${1 + y * 0.0003})`;
        if (heroName) heroName.style.transform = `translateY(${y * -0.1}px)`;
    }
    parallaxTicking = false;
}
window.addEventListener('scroll', () => {
    latestScroll = window.scrollY;
    if (!parallaxTicking) { requestAnimationFrame(applyParallax); parallaxTicking = true; }
}, { passive: true });

// ===================================
// 3D Tilt on cards & interactive blocks
// ===================================
const tiltEls = document.querySelectorAll('.project-card, .edu-card, .stat, .skill-group, [data-tilt]');
tiltEls.forEach(el => {
    el.style.transformStyle = 'preserve-3d';
    el.style.transition = 'transform .2s cubic-bezier(.16,1,.3,1), box-shadow .2s ease';
    el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${py * -8}deg) rotateY(${px * 10}deg) translateZ(12px)`;
    });
    el.addEventListener('mouseleave', () => {
        el.style.transform = 'perspective(900px) rotateX(0) rotateY(0) translateZ(0)';
    });
});

// ===================================
// 3D Click Pop
// ===================================
document.querySelectorAll('.project-card, .edu-card, .stat, .skill-pills span, .btn-hire, .contact-socials a').forEach(el => {
    el.addEventListener('click', () => {
        el.classList.remove('tilt-pop');
        void el.offsetWidth;            // reflow to restart animation
        el.classList.add('tilt-pop');
    });
});

// ===================================
// Hero photo subtle mouse-follow (depth)
// ===================================
const heroSec = document.getElementById('home');
if (heroSec && window.matchMedia('(hover:hover)').matches) {
    heroSec.addEventListener('mousemove', e => {
        if (window.scrollY > window.innerHeight) return;
        const cx = e.clientX / window.innerWidth - 0.5;
        const cy = e.clientY / window.innerHeight - 0.5;
        const photo = document.getElementById('heroPhoto');
        if (photo) photo.style.transform = `translate(${cx * 14}px, ${cy * 10}px)`;
    });
}

// ===================================
// Back to Top
// ===================================
const btt = document.getElementById('backToTop');
window.addEventListener('scroll', () => btt.classList.toggle('visible', window.scrollY > 400));
btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// ===================================
// Smooth Scroll
// ===================================
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function(e) {
        e.preventDefault();
        const t = document.querySelector(this.getAttribute('href'));
        if (t) {
            window.scrollTo({
                top: t.getBoundingClientRect().top + window.pageYOffset - 80,
                behavior: 'smooth'
            });
        }
    });
});

// ===================================
// Inline Resume (PDF.js — also works on phones, where browsers
// cannot show an embedded PDF)
// ===================================
(async () => {
    const viewer = document.getElementById('resumeViewer');
    if (!viewer) return;
    const url = viewer.dataset.pdf;
    const cdn = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/';

    try {
        const pdfjs = await import(cdn + 'pdf.min.mjs');
        pdfjs.GlobalWorkerOptions.workerSrc = cdn + 'pdf.worker.min.mjs';
        const pdf = await pdfjs.getDocument({ url, isEvalSupported: false }).promise;
        const pages = [];

        for (let n = 1; n <= pdf.numPages; n++) {
            const page = await pdf.getPage(n);
            const base = page.getViewport({ scale: 1 });
            // Render at 1800px wide so text stays sharp on high-density screens
            const viewport = page.getViewport({ scale: 1800 / base.width });

            const holder = document.createElement('div');
            holder.className = 'resume-page';
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(viewport.width);
            canvas.height = Math.round(viewport.height);
            canvas.setAttribute('role', 'img');
            canvas.setAttribute('aria-label', `Resume page ${n} of ${pdf.numPages}`);
            holder.appendChild(canvas);
            await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;

            // Keep the PDF's own links clickable
            for (const note of await page.getAnnotations()) {
                if (note.subtype !== 'Link' || !note.url) continue;
                const [x1, y1, x2, y2] = viewport.convertToViewportRectangle(note.rect);
                const link = document.createElement('a');
                link.href = note.url;
                link.target = '_blank';
                link.rel = 'noopener';
                link.setAttribute('aria-label', note.url);
                link.style.left = Math.min(x1, x2) / viewport.width * 100 + '%';
                link.style.top = Math.min(y1, y2) / viewport.height * 100 + '%';
                link.style.width = Math.abs(x2 - x1) / viewport.width * 100 + '%';
                link.style.height = Math.abs(y2 - y1) / viewport.height * 100 + '%';
                holder.appendChild(link);
            }
            pages.push(holder);
        }
        viewer.replaceChildren(...pages);
    } catch (error) {
        // PDF.js unavailable: fall back to the browser's built-in viewer
        console.warn('Inline resume fallback:', error);
        const frame = document.createElement('iframe');
        frame.src = url;
        frame.title = 'Resume of Harshith Narasimhamurthy';
        viewer.replaceChildren(frame);
    }
})();

// ===================================
// Page Load
// ===================================
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity .6s ease';
        document.body.style.opacity = '1';
    }, 50);
});


// =========================================================
// Cinematic intro + continuous ambient soundscape + UI sounds
// =========================================================
(() => {
  const curtain = document.getElementById('introCurtain');
  const soundButton = document.getElementById('soundToggle');
  const soundLabel = soundButton?.querySelector('.sound-label');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (curtain) {
    if (reducedMotion || sessionStorage.getItem('portfolioIntroSeen')) {
      curtain.classList.add('is-gone');
    } else {
      window.addEventListener('load', () => {
        window.setTimeout(() => {
          curtain.classList.add('is-gone');
          sessionStorage.setItem('portfolioIntroSeen', '1');
        }, 1450);
      }, { once: true });
    }
  }

  // User-selected 60-second ambient track. Playback starts only after an explicit click.
  const ambientAudio = new Audio('./assets/ambient.mp3');
  ambientAudio.preload = 'auto';
  ambientAudio.loop = true;
  ambientAudio.volume = 0.65;
  let soundEnabled = false;

  function syncSoundButton() {
    soundButton?.setAttribute('aria-pressed', String(soundEnabled));
    soundButton?.setAttribute('aria-label', soundEnabled ? 'Turn ambient sound off' : 'Turn ambient sound on');
    if (soundLabel) soundLabel.textContent = soundEnabled ? 'AMBIENCE ON' : 'SOUND OFF';
  }

  soundButton?.addEventListener('click', async () => {
    if (!soundEnabled) {
      try {
        await ambientAudio.play();
        soundEnabled = true;
        syncSoundButton();
      } catch (error) {
        soundEnabled = false;
        syncSoundButton();
        console.warn('Ambient audio could not be started:', error);
      }
    } else {
      soundEnabled = false;
      ambientAudio.pause();
      ambientAudio.currentTime = 0;
      syncSoundButton();
    }
  });

  // Do not play audio while the page is in the background.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (!ambientAudio.paused) ambientAudio.pause();
    } else if (soundEnabled) {
      ambientAudio.play().catch(() => {
        soundEnabled = false;
        syncSoundButton();
      });
    }
  });

  syncSoundButton();
})();
