let translations = {};
let currentLang = 'ar';

async function loadTranslations(lang) {
    try {
        const response = await fetch('translations.json');
        translations = await response.json();
        switchLanguage(lang);
    } catch (error) {
        console.error('Failed to load translations:', error);
    }
}

function switchLanguage(lang) {
    if (!translations[lang]) return;
    
    currentLang = lang;
    const html = document.documentElement;
    
    html.setAttribute('data-lang', lang);
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.dataset.i18n;
        if (translations[lang][key]) {
            el.textContent = translations[lang][key];
        }
    });
    
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.lang === lang);
    });
    
    updateAccessibilityTitles();
    
    localStorage.setItem('lang', lang);
}

function updateAccessibilityTitles() {
    const titles = {
        'text-increase': translations[currentLang]?.['accessibility.text_increase'] || 'تكبير النص',
        'text-decrease': translations[currentLang]?.['accessibility.text_decrease'] || 'تصغير النص',
        'text-reset': translations[currentLang]?.['accessibility.reset'] || 'إعادة تعيين',
        'screen-reader': translations[currentLang]?.['accessibility.screen_reader'] || 'القارئ الصوتي'
    };
    
    Object.entries(titles).forEach(([id, title]) => {
        const btn = document.getElementById(id);
        if (btn) btn.title = title;
    });
}

document.addEventListener('DOMContentLoaded', async function() {
    const savedLang = localStorage.getItem('lang') || 'ar';
    await loadTranslations(savedLang);
    
    initThemeToggle();
    initMobileMenu();
    initScrollAnimations();
    initFAQAccordion();
    initGalleryFilter();
    initLightbox();
    initTextResize();
    initScreenReader();
    initSmoothScroll();
    
    initLangToggle();
});

function initLangToggle() {
    document.addEventListener('click', function(e) {
        if (e.target.matches('.lang-btn')) {
            const lang = e.target.dataset.lang;
            switchLanguage(lang);
        }
    });
}


function initThemeToggle() {
    const themeToggle = document.getElementById('theme-toggle');
    if (!themeToggle) return;

    const savedTheme = localStorage.getItem('lovinghomes-theme');
    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
    }

    themeToggle.addEventListener('click', function() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('lovinghomes-theme', newTheme);
        
        // Update icon
        this.textContent = newTheme === 'dark' ? '☀️' : '🌙';
    });
}


function initMobileMenu() {
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const navMenu = document.getElementById('nav-menu');
    
    if (!mobileBtn || !navMenu) return;

    mobileBtn.addEventListener('click', function() {
        navMenu.classList.toggle('active');
        
        const spans = this.querySelectorAll('span');
        if (navMenu.classList.contains('active')) {
            spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
            spans[1].style.opacity = '0';
            spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
        } else {
            spans[0].style.transform = 'none';
            spans[1].style.opacity = '1';
            spans[2].style.transform = 'none';
        }
    });

    document.addEventListener('click', function(e) {
        if (!mobileBtn.contains(e.target) && !navMenu.contains(e.target)) {
            navMenu.classList.remove('active');
            const spans = mobileBtn.querySelectorAll('span');
            spans[0].style.transform = 'none';
            spans[1].style.opacity = '1';
            spans[2].style.transform = 'none';
        }
    });
}


function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('.scroll-animate, .scroll-animate-left, .scroll-animate-right');
    
    if (animatedElements.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    animatedElements.forEach(el => observer.observe(el));
}


function initFAQAccordion() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        if (!question) return;
        
        question.addEventListener('click', function() {
            faqItems.forEach(otherItem => {
                if (otherItem !== item && otherItem.classList.contains('active')) {
                    otherItem.classList.remove('active');
                }
            });
            
            item.classList.toggle('active');
        });
    });
}


function initGalleryFilter() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');
    
    if (filterBtns.length === 0 || galleryItems.length === 0) return;

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const filter = this.getAttribute('data-filter');
            
            galleryItems.forEach(item => {
                const category = item.getAttribute('data-category');
                
                if (filter === 'all' || category === filter) {
                    item.style.display = 'block';
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'scale(1)';
                    }, 50);
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.8)';
                    setTimeout(() => {
                        item.style.display = 'none';
                    }, 300);
                }
            });
        });
    });
}


function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox) return;

    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightboxImage = document.getElementById('lightbox-image');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');

    let currentIndex = 0;
    let visibleItems = [];

    galleryItems.forEach((item, index) => {
        item.addEventListener('click', function() {
            visibleItems = Array.from(galleryItems).filter(i => i.style.display !== 'none');
            currentIndex = visibleItems.indexOf(item);
            
            updateLightboxImage();
            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });

    if (lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
    }

    lightbox.addEventListener('click', function(e) {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    if (lightboxPrev) {
        lightboxPrev.addEventListener('click', function() {
            currentIndex = (currentIndex - 1 + visibleItems.length) % visibleItems.length;
            updateLightboxImage();
        });
    }

    if (lightboxNext) {
        lightboxNext.addEventListener('click', function() {
            currentIndex = (currentIndex + 1) % visibleItems.length;
            updateLightboxImage();
        });
    }

    document.addEventListener('keydown', function(e) {
        if (!lightbox.classList.contains('active')) return;
        
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') {
            currentIndex = (currentIndex - 1 + visibleItems.length) % visibleItems.length;
            updateLightboxImage();
        }
        if (e.key === 'ArrowRight') {
            currentIndex = (currentIndex + 1) % visibleItems.length;
            updateLightboxImage();
        }
    });

    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }

    function updateLightboxImage() {
        const placeholder = visibleItems[currentIndex].querySelector('.gallery-placeholder');
        if (placeholder && lightboxImage) {
            lightboxImage.alt = placeholder.getAttribute('data-title') || 'Image';
        }
    }
}


function initTextResize() {
    const increaseBtn = document.getElementById('text-increase');
    const decreaseBtn = document.getElementById('text-decrease');
    const resetBtn = document.getElementById('text-reset');
    const body = document.body;

    let currentSize = 16;

    if (increaseBtn) {
        increaseBtn.addEventListener('click', function() {
            if (currentSize < 24) {
                currentSize += 2;
                updateTextSize();
            }
        });
    }

    if (decreaseBtn) {
        decreaseBtn.addEventListener('click', function() {
            if (currentSize > 12) {
                currentSize -= 2;
                updateTextSize();
            }
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', function() {
            currentSize = 16;
            body.classList.remove('text-large', 'text-larger');
            updateTextSize();
        });
    }

    function updateTextSize() {
        document.documentElement.style.fontSize = currentSize + 'px';
        
        body.classList.remove('text-large', 'text-larger');
        if (currentSize >= 20) {
            body.classList.add('text-larger');
        } else if (currentSize >= 18) {
            body.classList.add('text-large');
        }

        localStorage.setItem('lovinghomes-fontsize', currentSize);
    }

    const savedSize = localStorage.getItem('lovinghomes-fontsize');
    if (savedSize) {
        currentSize = parseInt(savedSize);
        document.documentElement.style.fontSize = currentSize + 'px';
        if (currentSize >= 20) {
            body.classList.add('text-larger');
        } else if (currentSize >= 18) {
            body.classList.add('text-large');
        }
    }
}


function initScreenReader() {
    const screenReaderBtn = document.getElementById('screen-reader');
    
    if (!screenReaderBtn) return;

    let isSpeaking = false;
    let currentUtterance = null;

    screenReaderBtn.addEventListener('click', function() {
        if (isSpeaking) {
            window.speechSynthesis.cancel();
            isSpeaking = false;
            this.textContent = '🔊';
            updateAccessibilityTitles();
        } else {
            const pageContent = getPageContent();
            speakText(pageContent);
            isSpeaking = true;
            this.textContent = '⏹️';
            updateAccessibilityTitles();
        }
    });

    function getPageContent() {
        let text = '';
        
        const heroTitle = document.querySelector('.hero-title, h1');
        if (heroTitle) text += heroTitle.textContent + '. ';

        const sections = document.querySelectorAll('.section-header, .service-card h3, .package-card h3, .testimonial-card h4, .testimonial-text');
        sections.forEach(el => {
            if (el.textContent.trim() && el.closest('footer, header, nav') === null) {
                const content = el.textContent.trim().replace(/\s+/g, ' ').substring(0, 200); // Limit per item
                text += content + '. ';
            }
        });

        const paras = document.querySelectorAll('p:not(.section-subtitle):not(.testimonial-text):not(.service-desc):not(.package-features li)');
        for (let i = 0; i < Math.min(3, paras.length); i++) {
            const p = paras[i];
            if (p.textContent.trim() && p.closest('footer, header') === null) {
                text += p.textContent.trim().substring(0, 150) + '. ';
            }
        }

        return text.trim();
    }

    function speakText(text) {
        if (!window.speechSynthesis) {
            alert(translations[currentLang]?.['accessibility.no_support'] || 'Browser does not support screen reader');
            return;
        }

        currentUtterance = new SpeechSynthesisUtterance(text);
        
        currentUtterance.lang = currentLang === 'ar' ? 'ar-SA' : 'en-US';
        currentUtterance.rate = window.innerWidth < 768 ? 0.85 : 0.9; 
        currentUtterance.pitch = 1.1; 
        currentUtterance.volume = 0.9;

        speechSynthesis.getVoices().forEach(voice => {
            if (currentLang === 'ar' && voice.lang.includes('ar')) {
                currentUtterance.voice = voice;
            } else if (currentLang !== 'ar' && !voice.lang.includes('ar') && voice.lang.includes('en')) {
                currentUtterance.voice = voice;
            }
        });

        currentUtterance.onend = () => {
            isSpeaking = false;
            screenReaderBtn.textContent = '🔊';
            updateAccessibilityTitles();
        };

        currentUtterance.onerror = (e) => {
            console.error('Speech error:', e);
            isSpeaking = false;
            screenReaderBtn.textContent = '🔊';
        };

        speechSynthesis.speak(currentUtterance);
    }

    document.addEventListener('click', (e) => {
        if (isSpeaking && !screenReaderBtn.contains(e.target)) {
            speechSynthesis.pause();
            isSpeaking = false;
            screenReaderBtn.textContent = '⏸️';
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === ' ' && document.activeElement === screenReaderBtn) {
            e.preventDefault();
            screenReaderBtn.click();
        }
    });
}


function initSmoothScroll() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                e.preventDefault();
                
                const headerHeight = document.querySelector('.header')?.offsetHeight || 70;
                const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}


function initFAQSearch() {
    const searchInput = document.getElementById('faq-search-input');
    const faqItems = document.querySelectorAll('.faq-item');
    
    if (!searchInput || faqItems.length === 0) return;

    searchInput.addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase().trim();
        
        faqItems.forEach(item => {
            const question = item.querySelector('.faq-question');
            const answer = item.querySelector('.faq-answer');
            
            if (!question) return;
            
            const questionText = question.textContent.toLowerCase();
            const answerText = answer ? answer.textContent.toLowerCase() : '';
            
            if (searchTerm === '' || questionText.includes(searchTerm) || answerText.includes(searchTerm)) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    });
}


function initFAQCategoryFilter() {
    const categoryBtns = document.querySelectorAll('.faq-category-btn');
    const faqItems = document.querySelectorAll('.faq-item');
    
    if (categoryBtns.length === 0 || faqItems.length === 0) return;

    categoryBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            categoryBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const category = this.getAttribute('data-category');
            
            faqItems.forEach(item => {
                const itemCategory = item.getAttribute('data-category');
                
                if (category === 'all' || itemCategory === category) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });
}


function initContactForm() {
    const contactForm = document.getElementById('contact-form');
    
    if (!contactForm) return;

    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const data = Object.fromEntries(formData.entries());
        
        if (!data.name || !data.phone || !data.message) {
            alert('يرجى ملء جميع الحقول المطلوبة');
            return;
        }
        
        alert('شكراً لتواصلك معنا! سنتواصل معك قريباً.');
        this.reset();
    });
}


function initBookingForm() {
    const bookingForm = document.getElementById('booking-form');
    
    if (!bookingForm) return;

    bookingForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const data = Object.fromEntries(formData.entries());
        
        if (!data.name || !data.phone || !data.date || !data.days) {
            alert('يرجى ملء جميع الحقول المطلوبة');
            return;
        }
        
        alert('شكراً لحجزك! سنتواصل معك لتأكيد الحجز.');
        this.reset();
    });
}


function initAnimatedCounters() {
    const counters = document.querySelectorAll('.stat-number[data-count]');
    
    if (counters.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseInt(counter.getAttribute('data-count'));
                const suffix = counter.getAttribute('data-suffix') || '';
                const duration = 2000;
                const step = target / (duration / 16);
                let current = 0;
                
                const updateCounter = () => {
                    current += step;
                    if (current < target) {
                        counter.textContent = Math.floor(current) + suffix;
                        requestAnimationFrame(updateCounter);
                    } else {
                        counter.textContent = target + suffix;
                    }
                };
                
                updateCounter();
                observer.unobserve(counter);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
}


function initVideoPlayers() {
    const videoItems = document.querySelectorAll('.video-item');
    
    videoItems.forEach(item => {
        item.addEventListener('click', function() {
            const thumbnail = this.querySelector('.video-thumbnail');
            const title = thumbnail ? thumbnail.getAttribute('data-title') : 'فيديو';
            alert('سيتم تشغيل الفيديو: ' + title);
        });
    });
}


function initHeaderScroll() {
    const header = document.querySelector('.header');
    
    if (!header) return;

    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            header.style.boxShadow = 'var(--shadow-medium)';
        } else {
            header.style.boxShadow = 'var(--shadow-soft)';
        }
    });
}


function initLoadMore() {
    const loadMoreBtn = document.getElementById('load-more');
    const galleryItems = document.querySelectorAll('.gallery-item.hidden');
    
    if (!loadMoreBtn || galleryItems.length === 0) return;

    let visibleCount = 8;

    loadMoreBtn.addEventListener('click', function() {
        const itemsToShow = Array.from(galleryItems).slice(visibleCount, visibleCount + 8);
        
        itemsToShow.forEach(item => {
            item.classList.remove('hidden');
        });
        
        visibleCount += 8;
        
        if (visibleCount >= galleryItems.length) {
            loadMoreBtn.style.display = 'none';
        }
    });
}


function initPDFDownload() {
    const downloadBtn = document.getElementById('download-guide');
    
    if (!downloadBtn) return;

    downloadBtn.addEventListener('click', function(e) {
        e.preventDefault();
        alert('سيتم تحميل دليل العناية الشامل قريباً');
    });
}


function initParallax() {
    const hero = document.querySelector('.hero');
    
    if (!hero) return;

    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const rate = scrolled * 0.5;
        
        hero.style.backgroundPositionY = rate + 'px';
    });
}


function initDropdownMenu() {
    const dropdownToggles = document.querySelectorAll('.nav-dropdown-toggle');
    
    dropdownToggles.forEach(toggle => {
        toggle.addEventListener('click', function(e) {
            e.preventDefault();
            const parent = this.parentElement;
            const dropdown = parent.querySelector('.nav-dropdown');
            
            if (dropdown) {
                dropdown.classList.toggle('active');
            }
        });
    });
}


function initActiveNavLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.classList.add('active');
        }
    });
}


function initTooltips() {
    const buttons = document.querySelectorAll('[data-tooltip]');
    
    buttons.forEach(btn => {
        btn.addEventListener('mouseenter', function() {
            const tooltip = document.createElement('div');
            tooltip.className = 'tooltip';
            tooltip.textContent = this.getAttribute('data-tooltip');
            document.body.appendChild(tooltip);
            
            const rect = this.getBoundingClientRect();
            tooltip.style.top = (rect.top - tooltip.offsetHeight - 10) + 'px';
            tooltip.style.left = (rect.left + rect.width / 2 - tooltip.offsetWidth / 2) + 'px';
            
            this._tooltip = tooltip;
        });
        
        btn.addEventListener('mouseleave', function() {
            if (this._tooltip) {
                this._tooltip.remove();
                this._tooltip = null;
            }
        });
    });
}


function initKeyboardNavigation() {
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Tab' && e.shiftKey === false) {
            const focusableElements = document.querySelectorAll(
                'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])'
            );
            
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];
            
            if (document.activeElement === lastElement && !e.shiftKey) {
                e.preventDefault();
                firstElement.focus();
            }
        }
    });
}


function initLazyLoad() {
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.removeAttribute('data-src');
                    }
                    imageObserver.unobserve(img);
                }
            });
        });

        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }
}


function initCookieConsent() {
    const consentKey = 'lovinghomes-cookie-consent';
    
    if (localStorage.getItem(consentKey)) return;
    
    setTimeout(() => {
        localStorage.setItem(consentKey, 'accepted');
    }, 1000);
}


window.addEventListener('load', function() {
    initFAQSearch();
    initFAQCategoryFilter();
    initContactForm();
    initBookingForm();
    initAnimatedCounters();
    initVideoPlayers();
    initHeaderScroll();
    initLoadMore();
    initPDFDownload();
    initDropdownMenu();
    initActiveNavLink();
    initKeyboardNavigation();
    initLazyLoad();
    initCookieConsent();
});

