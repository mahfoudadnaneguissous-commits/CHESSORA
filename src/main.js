
import { gsap } from 'gsap';
import { createChess3D } from './chess3d.js';

// ═══════════════════════════════════════════
// 3D CHESS ENVIRONMENT
// ═══════════════════════════════════════════

const chessContainer = document.getElementById('explore');

if (chessContainer) {
    try {
        const experience = createChess3D(chessContainer);

        if (experience) {
            chessContainer.querySelector('.scene-loading')?.remove();
            console.log('CHESSORA: 3D environment initialized.');
        }
    } catch (error) {
        console.error('CHESSORA 3D initialization failed:', error);

        chessContainer.innerHTML = `
      <div class="scene-loading">
        <span class="loading-symbol">♟</span>
        <span>Unable to initialize the 3D environment.</span>
      </div>
    `;
    }
}

// Remove any old camera controls
document.querySelector('.scene-controls')?.remove();


// ═══════════════════════════════════════════
// 3D SCENE INTERACTION FEEDBACK
// ═══════════════════════════════════════════

if (chessContainer) {
    chessContainer.addEventListener('pointerdown', () => {
        chessContainer.classList.add('is-interacting');
    });

    const removeInteracting = () => {
        chessContainer.classList.remove('is-interacting');
    };

    chessContainer.addEventListener('pointerup', removeInteracting);
    chessContainer.addEventListener('pointerleave', removeInteracting);
}


// ═══════════════════════════════════════════
// PERSISTENT LOGO — SMOOTH SCROLL HOME
// ═══════════════════════════════════════════

const siteLogo = document.querySelector('.site-logo');

if (siteLogo) {
    siteLogo.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// Footer brand also scrolls home
const footerBrand = document.querySelector('.footer-brand');
if (footerBrand) {
    footerBrand.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}


// ═══════════════════════════════════════════
// REDUCED MOTION CHECK
// ═══════════════════════════════════════════

const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
).matches;


// ═══════════════════════════════════════════
// SCROLL PROGRESS BAR
// ═══════════════════════════════════════════

const scrollProgress = document.querySelector('.scroll-progress');

if (scrollProgress && !prefersReducedMotion) {
    let scrollTicking = false;
    let scrollTimeout;

    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            requestAnimationFrame(() => {
                const docHeight = document.documentElement.scrollHeight - window.innerHeight;
                const progress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
                scrollProgress.style.width = progress + '%';

                // Add glow effect while actively scrolling
                scrollProgress.classList.add('is-scrolling');
                clearTimeout(scrollTimeout);
                scrollTimeout = setTimeout(() => {
                    scrollProgress.classList.remove('is-scrolling');
                }, 150);

                scrollTicking = false;
            });
            scrollTicking = true;
        }
    }, { passive: true });
}


// ═══════════════════════════════════════════
// HERO ENTRANCE ANIMATIONS
// ═══════════════════════════════════════════

if (!prefersReducedMotion) {
    const heroTimeline = gsap.timeline({
        defaults: {
            ease: 'power3.out'
        }
    });

    heroTimeline
        .from('.hero-content .eyebrow', {
            y: 20,
            opacity: 0,
            duration: 0.7
        })
        .from('.hero h1', {
            y: 35,
            opacity: 0,
            duration: 1
        }, '-=0.35')
        .from('.hero-description', {
            y: 20,
            opacity: 0,
            duration: 0.8
        }, '-=0.5')
        .from('.hero-actions', {
            y: 15,
            opacity: 0,
            duration: 0.7
        }, '-=0.4')
        .from('.scroll-indicator', {
            opacity: 0,
            y: 10,
            duration: 0.9
        }, '-=0.3');
}


// ═══════════════════════════════════════════
// SCROLL REVEAL — Enhanced Staggered Entrances
// ═══════════════════════════════════════════

if (!prefersReducedMotion) {
    // Standard reveals
    const revealElements = document.querySelectorAll(
        '.intro-content, .journey-heading, .closing-section'
    );

    const revealObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;

                gsap.fromTo(
                    entry.target,
                    { y: 35, opacity: 0 },
                    {
                        y: 0,
                        opacity: 1,
                        duration: 0.9,
                        ease: 'power3.out'
                    }
                );

                observer.unobserve(entry.target);
            });
        },
        { threshold: 0.10 }
    );

    revealElements.forEach((el) => revealObserver.observe(el));

    // Staggered card reveals — cards enter one after another
    const cards = document.querySelectorAll('.destination-card');

    const cardObserver = new IntersectionObserver(
        (entries, observer) => {
            const visible = entries.filter((e) => e.isIntersecting);
            if (visible.length === 0) return;

            // Get all cards that became visible in this batch
            visible.forEach((entry, i) => {
                gsap.fromTo(
                    entry.target,
                    { y: 40, opacity: 0 },
                    {
                        y: 0,
                        opacity: 1,
                        duration: 0.85,
                        delay: i * 0.12,
                        ease: 'power3.out'
                    }
                );
                observer.unobserve(entry.target);
            });
        },
        { threshold: 0.08 }
    );

    cards.forEach((card) => cardObserver.observe(card));

    // History paragraphs — staggered reveal
    const historyParagraphs = document.querySelectorAll('.history-copy p');

    const historyObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;

                // Find this paragraph's index among siblings
                const siblings = Array.from(entry.target.parentNode.children);
                const index = siblings.indexOf(entry.target);

                gsap.fromTo(
                    entry.target,
                    { y: 25, opacity: 0 },
                    {
                        y: 0,
                        opacity: 1,
                        duration: 0.8,
                        delay: index * 0.08,
                        ease: 'power3.out'
                    }
                );

                observer.unobserve(entry.target);
            });
        },
        { threshold: 0.15 }
    );

    historyParagraphs.forEach((p) => historyObserver.observe(p));

    // Intro mark — subtle brightening when in view
    const introMark = document.querySelector('.intro-mark');
    if (introMark) {
        const markObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    introMark.classList.toggle('is-visible', entry.isIntersecting);
                });
            },
            { threshold: 0.3 }
        );
        markObserver.observe(introMark);
    }
}


// ═══════════════════════════════════════════
// SITE LOGO — Scroll Opacity Behaviour
// ═══════════════════════════════════════════

if (!prefersReducedMotion && siteLogo) {
    let logoTicking = false;

    window.addEventListener('scroll', () => {
        if (!logoTicking) {
            requestAnimationFrame(() => {
                const scrollY = window.scrollY;

                if (scrollY > 200) {
                    siteLogo.style.opacity = '0.45';
                } else if (scrollY > 50) {
                    // Smooth fade between 50-200px
                    const t = (scrollY - 50) / 150;
                    siteLogo.style.opacity = String(1 - t * 0.55);
                } else {
                    siteLogo.style.opacity = '1';
                }

                logoTicking = false;
            });
            logoTicking = true;
        }
    }, { passive: true });
}


// ═══════════════════════════════════════════
// CLOSING SECTION — Parallax-like effect
// ═══════════════════════════════════════════

if (!prefersReducedMotion) {
    const closingSection = document.querySelector('.closing-section');

    if (closingSection) {
        const closingObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;

                    // Fade in the section label and tagline with slight stagger
                    const label = closingSection.querySelector('.section-label');
                    const h2 = closingSection.querySelector('h2');
                    const tagline = closingSection.querySelector('.closing-tagline');

                    if (label) {
                        gsap.fromTo(label,
                            { y: 15, opacity: 0 },
                            { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }
                        );
                    }

                    if (h2) {
                        gsap.fromTo(h2,
                            { y: 30, opacity: 0 },
                            { y: 0, opacity: 1, duration: 0.9, delay: 0.1, ease: 'power3.out' }
                        );
                    }

                    if (tagline) {
                        gsap.fromTo(tagline,
                            { y: 15, opacity: 0 },
                            { y: 0, opacity: 1, duration: 0.8, delay: 0.25, ease: 'power3.out' }
                        );
                    }

                    closingObserver.unobserve(entry.target);
                });
            },
            { threshold: 0.2 }
        );

        closingObserver.observe(closingSection);
    }
}


// ═══════════════════════════════════════════
// EYEBROW LINE — Animated width on load
// ═══════════════════════════════════════════

if (!prefersReducedMotion) {
    const eyebrowLine = document.querySelector('.eyebrow-line');
    if (eyebrowLine) {
        gsap.fromTo(eyebrowLine,
            { width: 0 },
            { width: 28, duration: 0.8, delay: 0.3, ease: 'power2.out' }
        );
    }
}


// ═══════════════════════════════════════════
// CONSOLE SIGNATURE
// ═══════════════════════════════════════════

console.log(
    '%cCHESSORA',
    'color: #b68b45; font-size: 25px; font-weight: bold;'
);

console.log(
    '%cThe Art of Chess.',
    'color: #e9e5db; font-size: 12px;'
);
