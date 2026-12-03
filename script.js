document.addEventListener('DOMContentLoaded', () => {
    const navbar = document.getElementById('navbar');

    // Navbar Scroll Effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Intersection Observer for Animations
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Apply animation classes to sections and cards
    const animatedElements = document.querySelectorAll('.member-card, .wp-card, .stat-card, section h2, .about-text');
    animatedElements.forEach(el => {
        el.classList.add('animate-on-scroll');
        observer.observe(el);
    });

    // Smooth scroll for nav links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const targetElement = document.querySelector(targetId);

            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
});

// Add CSS for fade-in animations dynamically
const style = document.createElement('style');
style.textContent = `
    .animate-on-scroll {
        opacity: 0;
        transform: translateY(30px);
        transition: all 0.8s cubic-bezier(0.165, 0.84, 0.44, 1);
    }
    .animate-on-scroll.visible {
        opacity: 1;
        transform: translateY(0);
    }
    .fade-in {
        animation: fadeIn 1s forwards cubic-bezier(0.165, 0.84, 0.44, 1);
    }
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
    }
    .hero h1.fade-in { animation-delay: 0.2s; }
    .hero .subtitle.fade-in { animation-delay: 0.4s; }
    .hero .hero-actions.fade-in { animation-delay: 0.6s; }
`;
document.head.appendChild(style);

// Figure lightbox for working-paper images
document.addEventListener('DOMContentLoaded', () => {
    const figs = document.querySelectorAll('.pub-fig');
    if (!figs.length) return;

    const box = document.createElement('div');
    box.className = 'fig-lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.innerHTML = `
        <button type="button" class="fig-lightbox-close" aria-label="Close">&times;</button>
        <div class="fig-lightbox-frame"><img alt=""></div>
        <p class="fig-lightbox-caption"></p>`;
    document.body.appendChild(box);

    const frame = box.querySelector('.fig-lightbox-frame');
    const img = frame.querySelector('img');
    const caption = box.querySelector('.fig-lightbox-caption');
    const closeBtn = box.querySelector('.fig-lightbox-close');
    let opener = null;

    const close = () => {
        box.classList.remove('open');
        document.body.style.overflow = '';
        if (opener) opener.focus();
    };

    figs.forEach(btn => {
        btn.addEventListener('click', () => {
            opener = btn;
            frame.classList.remove('tall');
            img.onload = () => frame.classList.toggle('tall', img.naturalHeight > img.naturalWidth * 1.2);
            img.src = btn.dataset.full;
            img.alt = btn.dataset.caption;
            caption.textContent = btn.dataset.caption;
            frame.scrollTop = 0;
            box.classList.add('open');
            document.body.style.overflow = 'hidden';
            closeBtn.focus();
        });
    });

    closeBtn.addEventListener('click', close);
    box.addEventListener('click', e => { if (e.target === box) close(); });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && box.classList.contains('open')) close();
    });
});

// Crossfading figure carousel
document.addEventListener('DOMContentLoaded', () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    document.querySelectorAll('.pub-figures--carousel').forEach(box => {
        const slides = [...box.querySelectorAll('.pub-fig')];
        if (slides.length < 2) return;

        const dotsWrap = document.createElement('div');
        dotsWrap.className = 'fig-dots';
        const dots = slides.map((_, i) => {
            const d = document.createElement('button');
            d.type = 'button';
            d.className = 'fig-dot';
            d.setAttribute('aria-label', `Show figure ${i + 1}`);
            d.addEventListener('click', () => { show(i); restart(); });
            dotsWrap.appendChild(d);
            return d;
        });
        box.appendChild(dotsWrap);

        let current = 0;
        let timer = null;
        const show = i => {
            current = i;
            slides.forEach((s, k) => s.classList.toggle('active', k === i));
            dots.forEach((d, k) => d.classList.toggle('active', k === i));
        };
        const stop = () => { clearInterval(timer); timer = null; };
        const restart = () => {
            stop();
            if (!reduceMotion) timer = setInterval(() => show((current + 1) % slides.length), 5000);
        };

        show(0);
        restart();
        box.addEventListener('mouseenter', stop);
        box.addEventListener('mouseleave', restart);
        box.addEventListener('focusin', stop);
        box.addEventListener('focusout', restart);
    });
});
