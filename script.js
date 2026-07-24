/* ============================================================
   ZAYED HMZA TEAM — Humanitarian Donation Site — script.js
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Navbar scroll state + mobile toggle ---------- */
  const navbar = document.querySelector('.navbar');
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');

  const onScroll = () => {
    if (window.scrollY > 40) navbar?.classList.add('scrolled');
    else navbar?.classList.remove('scrolled');
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  navToggle?.addEventListener('click', () => {
    navLinks?.classList.toggle('open');
  });
  navLinks?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => navLinks.classList.remove('open'));
  });

  /* ---------- Button ripple effect ---------- */
  document.querySelectorAll('.btn, .amount-btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
      const rect = this.getBoundingClientRect();
      const ripple = document.createElement('span');
      const size = Math.max(rect.width, rect.height);
      ripple.className = 'ripple';
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 650);
    });
  });

  /* ---------- Scroll reveal (fade-in) ---------- */
  const revealTargets = document.querySelectorAll('.fade-in');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealTargets.forEach(el => revealObserver.observe(el));

  /* ---------- Animated impact counters ---------- */
  const counters = document.querySelectorAll('.impact-item .num');
  const animateCounter = (el) => {
    const target = parseInt(el.dataset.count, 10) || 0;
    const duration = 1800;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString('en-IN');
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString('en-IN');
    };
    requestAnimationFrame(step);
  };
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });
  counters.forEach(c => counterObserver.observe(c));

  /* ---------- Video gallery: click-to-play ---------- */
  document.querySelectorAll('.video-card').forEach(card => {
    const video = card.querySelector('video');
    const playBtn = card.querySelector('.play-btn');
    if (!video) return;
    playBtn?.addEventListener('click', () => {
      if (video.paused) {
        video.muted = false;
        video.controls = true;
        video.play().catch(() => { /* file missing in this preview */ });
        playBtn.style.display = 'none';
      }
    });
    video.addEventListener('pause', () => { if (playBtn) playBtn.style.display = 'grid'; });
  });

  /* ---------- Photo gallery lightbox ---------- */
  const lightbox = document.querySelector('.lightbox');
  const lightboxImg = lightbox?.querySelector('img');
  const galleryFigures = Array.from(document.querySelectorAll('.photo-grid figure'));
  let currentIndex = 0;

  const openLightbox = (index) => {
    currentIndex = index;
    const img = galleryFigures[index].querySelector('img');
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightbox.classList.add('open');
  };
  galleryFigures.forEach((fig, i) => {
    fig.addEventListener('click', () => openLightbox(i));
  });
  lightbox?.querySelector('.lightbox-close')?.addEventListener('click', () => lightbox.classList.remove('open'));
  lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.classList.remove('open'); });
  lightbox?.querySelector('.next')?.addEventListener('click', () => openLightbox((currentIndex + 1) % galleryFigures.length));
  lightbox?.querySelector('.prev')?.addEventListener('click', () => openLightbox((currentIndex - 1 + galleryFigures.length) % galleryFigures.length));
  document.addEventListener('keydown', (e) => {
    if (!lightbox?.classList.contains('open')) return;
    if (e.key === 'Escape') lightbox.classList.remove('open');
    if (e.key === 'ArrowRight') openLightbox((currentIndex + 1) % galleryFigures.length);
    if (e.key === 'ArrowLeft') openLightbox((currentIndex - 1 + galleryFigures.length) % galleryFigures.length);
  });

  /* ---------- Donation amount selection ---------- */
  const amountBtns = document.querySelectorAll('.amount-btn');
  const customAmountInput = document.querySelector('#customAmount');
  const hiddenAmount = document.querySelector('#selectedAmount');

  amountBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      amountBtns.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      if (hiddenAmount) hiddenAmount.value = btn.dataset.amount;
      if (customAmountInput) customAmountInput.value = '';
    });
  });
  customAmountInput?.addEventListener('input', () => {
    amountBtns.forEach(b => b.classList.remove('selected'));
    if (hiddenAmount) hiddenAmount.value = customAmountInput.value;
  });

  /* ---------- Generic form validation + success toast ---------- */
  const toast = document.querySelector('.toast');
  const showToast = (title, message) => {
    if (!toast) return;
    toast.querySelector('h5').textContent = title;
    toast.querySelector('p').textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 4200);
  };

  const validators = {
    name: (v) => v.trim().length >= 2,
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
    phone: (v) => /^[0-9+\-\s]{7,15}$/.test(v.trim()),
    amount: (v) => Number(v) > 0,
  };

  document.querySelectorAll('form[data-validate]').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      form.querySelectorAll('[data-rule]').forEach(input => {
        const rule = input.dataset.rule;
        const fn = validators[rule];
        const wrapper = input.closest('.field');
        const ok = fn ? fn(input.value) : input.value.trim().length > 0;
        wrapper?.classList.toggle('error', !ok);
        if (!ok) valid = false;
      });
      if (!valid) return;

      const successTitle = form.dataset.successTitle || 'Thank you!';
      const successMsg = form.dataset.successMsg || 'Your submission was received.';
      showToast(successTitle, successMsg);
      form.reset();
      amountBtns.forEach(b => b.classList.remove('selected'));
    });

    form.querySelectorAll('[data-rule]').forEach(input => {
      input.addEventListener('input', () => input.closest('.field')?.classList.remove('error'));
    });
  });

  /* ---------- Active nav link highlight ---------- */
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    if (a.getAttribute('href') === page) a.classList.add('active');
  });

  /* ---------- Footer year ---------- */
  const yearEl = document.querySelector('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
