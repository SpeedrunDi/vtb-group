/* ============================================
   VTB GROUP — Main JS
   Navigation, Smooth Scroll, Mobile Menu
   ============================================ */

(function () {
    'use strict';

    /* --- Lenis Smooth Scroll --- */
    let lenis;

    function initLenis() {
        lenis = new Lenis({
            duration: 1.2,
            easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
            smooth: true,
        });

        lenis.on('scroll', function () {
            if (typeof ScrollTrigger !== 'undefined') {
                ScrollTrigger.update();
            }
        });

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
    }

    /* --- Header Scroll Effect --- */
    function initHeader() {
        const header = document.getElementById('header');
        if (!header) return;

        function onScroll() {
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }

        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    /* --- Active Nav Link on Scroll --- */
    function initActiveNav() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.header__nav-link');

        if (!sections.length || !navLinks.length) return;

        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute('id');
                    navLinks.forEach(function (link) {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === '#' + id) {
                            link.classList.add('active');
                        }
                    });
                }
            });
        }, {
            rootMargin: '-20% 0px -60% 0px',
            threshold: 0
        });

        sections.forEach(function (section) {
            observer.observe(section);
        });
    }

    /* --- Smooth Scroll for Anchor Links --- */
    function initSmoothLinks() {
        document.querySelectorAll('a[href^="#"]').forEach(function (link) {
            link.addEventListener('click', function (e) {
                const href = this.getAttribute('href');
                if (href === '#') return;

                const target = document.querySelector(href);
                if (!target) return;

                e.preventDefault();

                if (lenis) {
                    lenis.scrollTo(target, { offset: -80 });
                } else {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }

                // Close mobile menu if open
                closeMobileMenu();
            });
        });
    }

    /* --- Mobile Menu --- */
    function initMobileMenu() {
        const burger = document.getElementById('burger');
        const nav = document.getElementById('nav');
        if (!burger || !nav) return;

        // Create overlay
        const overlay = document.createElement('div');
        overlay.classList.add('nav-overlay');
        document.body.appendChild(overlay);

        burger.addEventListener('click', function () {
            const isOpen = nav.classList.contains('open');
            if (isOpen) {
                closeMobileMenu();
            } else {
                openMobileMenu();
            }
        });

        overlay.addEventListener('click', closeMobileMenu);
    }

    function openMobileMenu() {
        const burger = document.getElementById('burger');
        const nav = document.getElementById('nav');
        const overlay = document.querySelector('.nav-overlay');

        if (nav) nav.classList.add('open');
        if (burger) {
            burger.classList.add('active');
            burger.setAttribute('aria-expanded', 'true');
        }
        if (overlay) overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeMobileMenu() {
        const burger = document.getElementById('burger');
        const nav = document.getElementById('nav');
        const overlay = document.querySelector('.nav-overlay');

        if (nav) nav.classList.remove('open');
        if (burger) {
            burger.classList.remove('active');
            burger.setAttribute('aria-expanded', 'false');
        }
        if (overlay) overlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    /* --- Swiper Init --- */
    function initSwiper() {
        if (typeof Swiper === 'undefined') return;

        new Swiper('.reviews__swiper', {
            slidesPerView: 1,
            spaceBetween: 20,
            grabCursor: true,
            pagination: {
                el: '.swiper-pagination',
                clickable: true,
            },
            breakpoints: {
                640: {
                    slidesPerView: 2,
                    spaceBetween: 24,
                },
                1024: {
                    slidesPerView: 3,
                    spaceBetween: 24,
                },
            },
        });
    }

    /* --- GLightbox Init --- */
    function initLightbox() {
        if (typeof GLightbox === 'undefined') return;

        GLightbox({
            selector: '.glightbox',
            touchNavigation: true,
            loop: true,
        });
    }

    /* --- Init Everything --- */
    function init() {
        initLenis();
        initHeader();
        initActiveNav();
        initSmoothLinks();
        initMobileMenu();
        initSwiper();
        initLightbox();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
