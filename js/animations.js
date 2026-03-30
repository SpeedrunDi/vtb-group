/* ============================================
   VTB GROUP — GSAP Animations
   ScrollTrigger reveal animations for all sections
   ============================================ */

(function () {
    'use strict';

    function initAnimations() {
        if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

        gsap.registerPlugin(ScrollTrigger);

        /* --- Hero (initial states then timeline) --- */
        gsap.set('.hero__title', { y: 40, opacity: 0 });
        gsap.set('.hero__subtitle', { y: 30, opacity: 0 });
        gsap.set('.hero__buttons', { y: 30, opacity: 0 });
        gsap.set('.hero__counters', { y: 30, opacity: 0 });

        const heroTl = gsap.timeline({ delay: 0.3 });

        heroTl
            .to('.hero__title', {
                opacity: 1, y: 0, duration: 0.8, ease: 'power3.out',
            })
            .to('.hero__subtitle', {
                opacity: 1, y: 0, duration: 0.8, ease: 'power3.out',
            }, '-=0.5')
            .to('.hero__buttons', {
                opacity: 1, y: 0, duration: 0.8, ease: 'power3.out',
            }, '-=0.5')
            .to('.hero__counters', {
                opacity: 1, y: 0, duration: 0.8, ease: 'power3.out',
            }, '-=0.4');

        /* --- Count-Up Counters --- */
        document.querySelectorAll('.hero__counter-number').forEach(function (counter) {
            const target = parseInt(counter.getAttribute('data-target'), 10);
            gsap.to(counter, {
                textContent: target,
                duration: 2,
                delay: 1,
                ease: 'power2.out',
                snap: { textContent: 1 },
                onUpdate: function () {
                    counter.textContent = Math.round(parseFloat(counter.textContent));
                },
            });
        });

        /* --- About --- */
        gsap.set('.about__content', { x: -40, opacity: 0 });
        gsap.set('.about__image', { x: 40, opacity: 0 });
        gsap.set('.about__advantage', { y: 20, opacity: 0 });

        gsap.to('.about__content', {
            scrollTrigger: { trigger: '.about', start: 'top 80%', once: true },
            opacity: 1, x: 0, duration: 0.8, ease: 'power3.out',
        });

        gsap.to('.about__image', {
            scrollTrigger: { trigger: '.about', start: 'top 80%', once: true },
            opacity: 1, x: 0, duration: 0.8, delay: 0.2, ease: 'power3.out',
        });

        gsap.to('.about__advantage', {
            scrollTrigger: { trigger: '.about__advantages', start: 'top 85%', once: true },
            opacity: 1, y: 0, duration: 0.6, stagger: 0.15, ease: 'power3.out',
        });

        /* --- Services --- */
        gsap.set('.services__card', { y: 30, opacity: 0 });

        gsap.to('.services__card', {
            scrollTrigger: { trigger: '.services__grid', start: 'top 80%', once: true },
            opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out',
        });

        /* --- Portfolio --- */
        gsap.set('.portfolio__item', { scale: 0.9, opacity: 0 });

        gsap.to('.portfolio__item', {
            scrollTrigger: { trigger: '.portfolio__grid', start: 'top 80%', once: true },
            opacity: 1, scale: 1, duration: 0.6, stagger: 0.1, ease: 'power3.out',
        });

        /* --- Team --- */
        gsap.set('.team__card', { y: 30, opacity: 0 });
        gsap.set('.team__tag', { y: 20, opacity: 0 });

        gsap.to('.team__card', {
            scrollTrigger: { trigger: '.team__grid', start: 'top 80%', once: true },
            opacity: 1, y: 0, duration: 0.6, stagger: 0.12, ease: 'power3.out',
        });

        gsap.to('.team__tag', {
            scrollTrigger: { trigger: '.team__brigades', start: 'top 85%', once: true },
            opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'power3.out',
        });

        /* --- Reviews --- */
        gsap.set('.reviews__swiper', { y: 30, opacity: 0 });

        gsap.to('.reviews__swiper', {
            scrollTrigger: { trigger: '.reviews', start: 'top 80%', once: true },
            opacity: 1, y: 0, duration: 0.8, ease: 'power3.out',
        });

        /* --- Contacts --- */
        gsap.set('.contacts__form', { x: -30, opacity: 0 });
        gsap.set('.contacts__info', { x: 30, opacity: 0 });

        gsap.to('.contacts__form', {
            scrollTrigger: { trigger: '.contacts__grid', start: 'top 80%', once: true },
            opacity: 1, x: 0, duration: 0.8, ease: 'power3.out',
        });

        gsap.to('.contacts__info', {
            scrollTrigger: { trigger: '.contacts__grid', start: 'top 80%', once: true },
            opacity: 1, x: 0, duration: 0.8, delay: 0.2, ease: 'power3.out',
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAnimations);
    } else {
        initAnimations();
    }
})();
