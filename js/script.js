document.addEventListener('DOMContentLoaded', function() {
    // Helper to safely render *bold* markers in localized text
    function formatLocalizedText(text, isPricingText) {
        if (!text) return '';
        if (isPricingText) {
            return text.replace(/\*(PLUS|MÓIDE)\*/g, '<span class="highlight">$1</span>')
                       .replace(/\*(.*?)\*/g, '<strong>$1</strong>');
        }
        return text.replace(/\*(.*?)\*/g, '<strong>$1</strong>');
    }

    // Mobile menu functionality
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const header = document.querySelector('header');
    const mobileNav = document.createElement('div');
    mobileNav.className = 'mobile-nav';
    mobileNav.innerHTML = `
        <div class="close-menu" role="button" tabindex="0" aria-label="Close menu"></div>
        <ul>
            ${document.querySelector('nav ul').innerHTML}
        </ul>
    `;
    document.body.appendChild(mobileNav);

    function closeMobileMenu() {
        mobileNav.classList.remove('active');
        mobileMenuBtn.classList.remove('active');
        document.body.style.overflow = '';
    }

    mobileMenuBtn.addEventListener('click', function() {
        mobileNav.classList.add('active');
        mobileMenuBtn.classList.add('active');
        document.body.style.overflow = 'hidden';
    });

    const closeMenuBtn = mobileNav.querySelector('.close-menu');
    closeMenuBtn.addEventListener('click', closeMobileMenu);
    closeMenuBtn.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            closeMobileMenu();
        }
    });

    mobileNav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', closeMobileMenu);
    });

    // Info tooltip positioning functionality (mouse + keyboard accessible)
    const infoIcons = document.querySelectorAll('.info-icon');

    infoIcons.forEach(icon => {
        const tooltip = icon.querySelector('.info-tooltip');
        if (!tooltip) return;

        function showTooltip() {
            const iconRect = icon.getBoundingClientRect();
            tooltip.style.top = (window.scrollY + iconRect.top - tooltip.offsetHeight - 10) + 'px';
            tooltip.style.left = (window.scrollX + iconRect.left + (iconRect.width / 2)) + 'px';
            tooltip.classList.add('visible');
        }

        function hideTooltip() {
            tooltip.classList.remove('visible');
        }

        icon.addEventListener('mouseenter', showTooltip);
        icon.addEventListener('mouseleave', hideTooltip);
        icon.addEventListener('focus', showTooltip);
        icon.addEventListener('blur', hideTooltip);
    });

    // Gallery and Lightbox functionality
    const galleryGrid = document.querySelector('.gallery-grid');
    const galleryImages = [
        'IMG-20250326-WA0001.jpg', 'IMG-20250326-WA0002.jpg', 'IMG-20250326-WA0003.jpg',
        'IMG-20250326-WA0004.jpg', 'IMG-20250326-WA0005.jpg', 'IMG-20250326-WA0006.jpg',
        'IMG-20250326-WA0007.jpg', 'IMG-20250326-WA0008.jpg', 'IMG-20250326-WA0009.jpg',
        'IMG-20250326-WA0010.jpg', 'IMG-20250326-WA0011.jpg', 'IMG-20250326-WA0012.jpg',
        'IMG-20250326-WA0013.jpg', 'IMG-20250326-WA0014.jpg', 'IMG-20250326-WA0015.jpg',
        'IMG-20250326-WA0016.jpg', 'IMG-20250326-WA0017.jpg', 'IMG-20250326-WA0018.jpg',
        'IMG-20250326-WA0019.jpg', 'IMG-20250326-WA0020.jpg', 'IMG-20250326-WA0021.jpg',
        'IMG-20250326-WA0022.jpg', 'IMG-20250326-WA0023.jpg', 'IMG-20250326-WA0024.jpg'
    ];

    const lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.innerHTML = `
        <div class="lightbox-content">
            <img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==" alt="Enlarged hand car wash and valeting photo from PoshWash ODI Sandyford" class="lightbox-img" width="800" height="600">
            <button type="button" class="lightbox-close" aria-label="Close gallery">&times;</button>
            <div class="lightbox-nav">
                <button type="button" class="lightbox-prev" aria-label="Previous photo">&lt;</button>
                <button type="button" class="lightbox-next" aria-label="Next photo">&gt;</button>
            </div>
            <div class="lightbox-counter">1 / ${galleryImages.length}</div>
        </div>
    `;
    document.body.appendChild(lightbox);

    const lightboxImg = lightbox.querySelector('.lightbox-img');
    const lightboxClose = lightbox.querySelector('.lightbox-close');
    const lightboxPrev = lightbox.querySelector('.lightbox-prev');
    const lightboxNext = lightbox.querySelector('.lightbox-next');
    const lightboxCounter = lightbox.querySelector('.lightbox-counter');

    let currentImageIndex = 0;

    if (galleryGrid) {
        galleryImages.forEach((image, index) => {
            const galleryItem = document.createElement('div');
            galleryItem.className = 'gallery-item';
            const altText = `Hand car wash and valeting result at PoshWash ODI Sandyford, Dublin (vehicle ${index + 1})`;
            const thumbWebp = image.replace(/\.jpg$/i, '.webp');
            galleryItem.innerHTML = `<picture><source srcset="images/gallery/thumbs/${thumbWebp}" type="image/webp"><img src="images/gallery/${image}" alt="${altText}" loading="lazy" decoding="async" width="400" height="300"></picture>`;

            galleryItem.addEventListener('click', () => {
                currentImageIndex = index;
                updateLightboxImage();
                lightbox.classList.add('active');
                document.body.style.overflow = 'hidden';
            });

            galleryGrid.appendChild(galleryItem);
        });
    }

    function updateLightboxImage() {
        lightboxImg.src = `images/gallery/${galleryImages[currentImageIndex]}`;
        lightboxImg.alt = `Hand car wash and valeting result at PoshWash ODI Sandyford, Dublin (vehicle ${currentImageIndex + 1})`;
        lightboxCounter.textContent = `${currentImageIndex + 1} / ${galleryImages.length}`;
    }

    lightboxClose.addEventListener('click', () => {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    });

    lightboxPrev.addEventListener('click', () => {
        currentImageIndex = (currentImageIndex - 1 + galleryImages.length) % galleryImages.length;
        updateLightboxImage();
    });

    lightboxNext.addEventListener('click', () => {
        currentImageIndex = (currentImageIndex + 1) % galleryImages.length;
        updateLightboxImage();
    });

    // Touch swipe functionality for lightbox and gallery
    let touchStartX = 0;
    let touchEndX = 0;
    let touchStartY = 0;
    let touchEndY = 0;

    lightbox.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    lightbox.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        touchEndY = e.changedTouches[0].screenY;
        const horizontalDistance = touchEndX - touchStartX;
        const verticalDistance = touchEndY - touchStartY;
        if (Math.abs(horizontalDistance) > Math.abs(verticalDistance)) {
            if (horizontalDistance < -30) lightboxNext.click();
            if (horizontalDistance > 30) lightboxPrev.click();
        }
    }, { passive: true });

    if (galleryGrid) {
        galleryGrid.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            touchStartY = e.changedTouches[0].screenY;
        }, { passive: true });

        galleryGrid.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            touchEndY = e.changedTouches[0].screenY;
            const horizontalDistance = touchEndX - touchStartX;
            const verticalDistance = touchEndY - touchStartY;
            if (Math.abs(horizontalDistance) > Math.abs(verticalDistance) && Math.abs(horizontalDistance) > 50) {
                galleryGrid.scrollBy({
                    left: -horizontalDistance * 2,
                    behavior: 'smooth'
                });
            }
        }, { passive: true });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox.classList.contains('active')) {
            lightbox.classList.remove('active');
            document.body.style.overflow = '';
        } else if (e.key === 'ArrowLeft' && lightbox.classList.contains('active')) {
            lightboxPrev.click();
        } else if (e.key === 'ArrowRight' && lightbox.classList.contains('active')) {
            lightboxNext.click();
        }
    });

    // Set current year in footer
    const yearEl = document.getElementById('year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // Language switcher functionality (queried after mobileNav is mounted so mobile links update too)
    const langBtns = document.querySelectorAll('.lang-btn');
    const elementsWithLang = document.querySelectorAll('[data-en][data-ga]');

    function applyLanguage(lang) {
        document.documentElement.lang = lang === 'ga' ? 'ga-IE' : 'en-IE';
        langBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-lang') === lang));

        elementsWithLang.forEach(el => {
            const raw = el.getAttribute(`data-${lang}`);
            if (raw === null) return;
            if (raw.includes('*')) {
                const isPricing = Boolean(el.closest('.pricing-service'));
                el.innerHTML = formatLocalizedText(raw, isPricing);
            } else {
                el.textContent = raw;
            }
        });

        try {
            localStorage.setItem('poshwash-language', lang);
        } catch (err) {
            // Ignore storage restrictions
        }
    }

    langBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            applyLanguage(this.getAttribute('data-lang'));
        });
    });

    try {
        const savedLang = localStorage.getItem('poshwash-language');
        if (savedLang && (savedLang === 'en' || savedLang === 'ga')) {
            applyLanguage(savedLang);
        }
    } catch (err) {
        // Ignore storage restrictions
    }

    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (!href || href === '#') return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                window.scrollTo({
                    top: target.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Header scroll effect and active navigation link
    const sections = document.querySelectorAll('section[id]');
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            header.style.background = 'rgba(0, 154, 62, 0.95)';
            header.style.boxShadow = '0 5px 20px rgba(0, 0, 0, 0.1)';
        } else {
            header.style.background = 'rgba(1, 190, 74, 0.1)';
            header.style.boxShadow = 'none';
        }

        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100;
            const sectionHeight = section.offsetHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        document.querySelectorAll('nav ul li a, .mobile-nav ul li a').forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
        });
    }, { passive: true });

    // Contact form mailto submission
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const formData = new FormData(contactForm);
            const mailtoLink = `mailto:kristiansokoli84@gmail.com?subject=${encodeURIComponent(formData.get('subject'))}&body=${encodeURIComponent('Name: ' + formData.get('name') + '\n\n' + formData.get('message'))}`;

            window.location.href = mailtoLink;

            contactForm.innerHTML = `
                <div class="success-message">
                    <i class="fas fa-check-circle" aria-hidden="true"></i>
                    <h3 data-en="Email Client Opened!" data-ga="Cliant Ríomhphoist Oscailte!">Email Client Opened!</h3>
                    <p data-en="Please send the email from your email client to complete the process." data-ga="Seol an ríomhphost ó do chliant ríomhphoist chun an próiseas a chríochnú.">Please send the email from your email client to complete the process.</p>
                </div>
            `;
        });
    }

    // Lazy-load Leaflet CSS + JS reliably when #location approaches the viewport
    const mapContainer = document.getElementById('mapid');
    if (mapContainer) {
        let mapLoaded = false;

        function loadStylesheet(href) {
            return new Promise((resolve) => {
                const link = document.createElement('link');
                link.rel = 'stylesheet';
                link.href = href;
                link.crossOrigin = '';
                link.onload = resolve;
                link.onerror = resolve;
                document.head.appendChild(link);
            });
        }

        function loadScript(src) {
            return new Promise((resolve, reject) => {
                const script = document.createElement('script');
                script.src = src;
                script.crossOrigin = '';
                script.onload = resolve;
                script.onerror = reject;
                document.body.appendChild(script);
            });
        }

        function initLeafletMap() {
            if (typeof L === 'undefined') return;
            const lat = 53.2754605;
            const lng = -6.2132627;
            const map = L.map('mapid', {
                attributionControl: false
            }).setView([lat, lng], 16);

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                maxZoom: 19,
                attribution: ''
            }).addTo(map);

            const marker = L.marker([lat, lng]).addTo(map);
            marker.bindPopup('<b>PoshWash ODI</b><br>Sandyford Industrial Estate, Dublin 18, D18 TX38').openPopup();

            setTimeout(() => map.invalidateSize(), 250);
        }

        function loadLeafletResources() {
            if (mapLoaded) return;
            mapLoaded = true;

            Promise.all([
                loadStylesheet('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'),
                loadStylesheet('css/map-styles.min.css'),
                loadScript('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js')
                    .catch(() => loadScript('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'))
            ]).then(() => {
                initLeafletMap();
            }).catch(() => {
                // Keep Google Maps button accessible if map CDN is unreachable
            });
        }

        if (window.location.hash === '#location') {
            loadLeafletResources();
        } else if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                if (entries.some(entry => entry.isIntersecting)) {
                    observer.disconnect();
                    loadLeafletResources();
                }
            }, { rootMargin: '600px 0px' });
            observer.observe(mapContainer);
        } else {
            loadLeafletResources();
        }

        document.querySelectorAll('a[href="#location"]').forEach(link => {
            link.addEventListener('click', loadLeafletResources);
        });
    }
});
