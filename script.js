document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Global State & DOM Selections ---
    const cursor = document.getElementById('custom-cursor');
    const mouseGlow = document.getElementById('mouse-glow');
    const yashiLoader = document.getElementById('yashi-loader');
    const loaderLetters = yashiLoader ? yashiLoader.querySelectorAll('.loader-letter') : [];
    const loaderProgress = yashiLoader ? yashiLoader.querySelector('.loader-progress') : null;
    const btnEnter = document.getElementById('btn-enter');
    const themeToggle = document.getElementById('theme-toggle');
    const hamburger = document.querySelector('.hamburger');
    const mobileMenu = document.getElementById('mobile-menu');
    const menuLinks = document.querySelectorAll('.mobile-nav-links a');
    const deckOverlay = document.querySelector('.deck-overlay');
    const ambientCanvas = document.getElementById('ambient-canvas');
    
    let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2, targetX: window.innerWidth / 2, targetY: window.innerHeight / 2 };

    // Register GSAP ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);

    // --- 2. Custom Interactive Custom Cursor & Spotlight ---
    if (cursor) {
        document.addEventListener('mousemove', (e) => {
            mouse.targetX = e.clientX;
            mouse.targetY = e.clientY;
            
            // Set mouse spotlight position
            if (mouseGlow) {
                mouseGlow.style.left = `${e.clientX}px`;
                mouseGlow.style.top = `${e.clientY}px`;
                mouseGlow.style.opacity = '1';
            }
        });

        // Smooth cursor lag (Interpolation)
        const updateCursor = () => {
            const dx = mouse.targetX - mouse.x;
            const dy = mouse.targetY - mouse.y;
            
            mouse.x += dx * 0.12; // Softer, smoother drag follow
            mouse.y += dy * 0.12;
            
            cursor.style.left = `${mouse.x}px`;
            cursor.style.top = `${mouse.y}px`;
            
            requestAnimationFrame(updateCursor);
        };
        updateCursor();

        // Mouse hover interactions on buttons and interactive items
        const interactiveSelectors = 'a, button, .tilt-element, .chip-btn, .nav-link-item';
        document.querySelectorAll(interactiveSelectors).forEach(item => {
            item.addEventListener('mouseenter', () => cursor.classList.add('hover'));
            item.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
        });
    }

    // Set mouse position variables on tilt elements for spot lighting
    document.addEventListener('mousemove', (e) => {
        document.querySelectorAll('.tilt-element, .skill-card').forEach(el => {
            const rect = el.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            el.style.setProperty('--mouse-x', `${(x / rect.width) * 100}%`);
            el.style.setProperty('--mouse-y', `${(y / rect.height) * 100}%`);
        });
    });


    // --- 3. Interactive Background Canvas Particle System ---
    if (ambientCanvas) {
        const ctx = ambientCanvas.getContext('2d');
        let particles = [];
        let numParticles = window.innerWidth < 768 ? 30 : 65; // Airier particle density

        const resizeCanvas = () => {
            ambientCanvas.width = window.innerWidth;
            ambientCanvas.height = window.innerHeight;
            numParticles = window.innerWidth < 768 ? 30 : 65;
            initParticles();
        };

        class Particle {
            constructor() {
                this.x = Math.random() * ambientCanvas.width;
                this.y = Math.random() * ambientCanvas.height;
                this.size = Math.random() * 1.8 + 1;
                this.speedX = Math.random() * 0.2 - 0.1;
                this.speedY = Math.random() * 0.2 - 0.1;
                this.color = Math.random() > 0.5 ? 'rgba(139, 92, 246, 0.35)' : 'rgba(236, 72, 153, 0.35)';
                this.originalAlpha = Math.random() * 0.4 + 0.15;
                this.alpha = this.originalAlpha;
            }

            update() {
                this.x += this.speedX;
                this.y += this.speedY;

                // Infinite wrap around screen boundaries
                if (this.x < 0) this.x = ambientCanvas.width;
                if (this.x > ambientCanvas.width) this.x = 0;
                if (this.y < 0) this.y = ambientCanvas.height;
                if (this.y > ambientCanvas.height) this.y = 0;

                // Mouse interaction: attract or repel based on distance
                const dx = mouse.targetX - this.x;
                const dy = mouse.targetY - this.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < 180) { // Slightly larger interaction range
                    const force = (180 - distance) / 180;
                    this.x += (dx / distance) * force * 0.6;
                    this.y += (dy / distance) * force * 0.6;
                    this.alpha = Math.min(0.9, this.originalAlpha + force * 0.4);
                } else {
                    this.alpha = this.originalAlpha;
                }
            }

            draw() {
                ctx.save();
                ctx.globalAlpha = this.alpha;
                ctx.shadowBlur = 8;
                ctx.shadowColor = this.color;
                ctx.fillStyle = this.color;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        }

        const initParticles = () => {
            particles = [];
            for (let i = 0; i < numParticles; i++) {
                particles.push(new Particle());
            }
        };

        const animateParticles = () => {
            ctx.clearRect(0, 0, ambientCanvas.width, ambientCanvas.height);
            particles.forEach(p => {
                p.update();
                p.draw();
            });
            requestAnimationFrame(animateParticles);
        };

        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();
        animateParticles();
    }


    // --- 4. Ultra‑Premium Cinematic YASHI Loader ---
    // Disable body scroll during loading
    document.body.style.overflow = 'hidden';

    // GSAP timeline for loader sequence
    const loaderTimeline = gsap.timeline({
        onComplete: () => {
            // Hide loader, re‑enable scrolling, start main site animation
            if (yashiLoader) yashiLoader.style.display = 'none';
            document.body.style.overflow = '';
            initUniverseAnimation();
        }
    });

    // Animate letters one‑by‑one with glow and upward motion
    loaderTimeline.fromTo(loaderLetters, {
        opacity: 0,
        y: 30,
        filter: 'drop-shadow(0 0 8px var(--accent-cyan))'
    }, {
        opacity: 1,
        y: 0,
        filter: 'drop-shadow(0 0 12px var(--accent-cyber))',
        duration: 0.6,
        ease: 'power2.out',
        stagger: 0.15
    }, 0);

    // Progress bar sweep
    if (loaderProgress) {
        loaderTimeline.fromTo(loaderProgress, { width: '0%' }, { width: '100%', duration: 1.4, ease: 'power2.out' }, '+=0.3');
    }

    // Fade out loader after animation
    loaderTimeline.to(yashiLoader, { opacity: 0, duration: 0.8, ease: 'power2.inOut' }, '+=0.4');

    // --- 5. Init Universe Animation (GSAP Entrance) ---
    function initUniverseAnimation() {
        // Ensure any remaining fallback timers are cleared (none in new flow)
        gsap.set('.glass-nav', { opacity: 0, y: -40 });
        gsap.set('.hero-text-content', { opacity: 0, y: 30 });
        gsap.set('.hero-visual-wrapper', { opacity: 0, scale: 0.88 });

        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        tl.to('.glass-nav', { opacity: 1, y: 0, duration: 1.1 })
          .to('.hero-text-content', { opacity: 1, y: 0, duration: 1.3 }, '-=0.6')
          .to('.hero-visual-wrapper', { opacity: 1, scale: 1, duration: 1.5 }, '-=1')
          .add(() => {
              scrambleText(document.querySelector('.hero-name'), 900);
          }, '-=0.6');
        initTypewriterCode();
    }


    // --- 6. Text Scrambler / Code Glitch Utility ---
    const scrambleSymbols = '!@#$%^&*()_+{}:"<>?[];,./';
    
    function scrambleText(element, duration = 1000) {
        if (!element) return;
        const originalText = element.getAttribute('data-text') || element.textContent;
        const length = originalText.length;
        let start = null;

        element.classList.add('glitching-scramble');

        const step = (timestamp) => {
            if (!start) start = timestamp;
            const progress = timestamp - start;
            const percent = Math.min(1, progress / duration);

            let result = '';
            for (let i = 0; i < length; i++) {
                if (originalText[i] === ' ') {
                    result += ' ';
                    continue;
                }
                if (i / length < percent) {
                    result += originalText[i];
                } else {
                    result += scrambleSymbols[Math.floor(Math.random() * scrambleSymbols.length)];
                }
            }

            element.textContent = result;

            if (percent < 1) {
                requestAnimationFrame(step);
            } else {
                element.textContent = originalText;
                element.classList.remove('glitching-scramble');
            }
        };

        requestAnimationFrame(step);
    }

    document.querySelectorAll('.text-scrambler').forEach(item => {
        const text = item.getAttribute('data-scramble') || item.textContent;
        item.setAttribute('data-text', text);
        
        item.addEventListener('mouseenter', () => {
            scrambleText(item, 550);
        });
    });


    // --- 7. Typewriter About Snippet Terminal ---
    function initTypewriterCode() {
        const codeElement = document.getElementById('typewriter-code');
        if (!codeElement) return;

        const codeString = `const yashi = {
  role: 'Front-End Designer',
  skills: ['UI/UX', 'Animation', 'Design'],
  passion: 'Creating beautiful webs',
  isAwesome: true
};

animate(yashi);`;

        let i = 0;
        codeElement.innerHTML = '';

        const formatCode = (text) => {
            return text
                .replace(/(const|let|var|true|false)/g, '<span class="code-keyword">$1</span>')
                .replace(/(yashi|role|skills|passion|isAwesome)/g, '<span class="code-variable">$1</span>')
                .replace(/('[^']*')/g, '<span class="code-string">$1</span>')
                .replace(/(animate)/g, '<span class="code-function">$1</span>')
                .replace(/(\/\/[^\n]*)/g, '<span class="code-comment">$1</span>');
        };

        const type = () => {
            if (i < codeString.length) {
                codeElement.innerHTML = formatCode(codeString.substring(0, i + 1));
                i++;
                setTimeout(type, 25 + Math.random() * 20);
            }
        };

        ScrollTrigger.create({
            trigger: '#about',
            start: 'top 75%',
            onEnter: () => {
                type();
            },
            once: true
        });
    }


    // --- 8. Premium Heavy 3D Tilt Hover Effects ---
    const tiltElements = document.querySelectorAll('.tilt-element');

    tiltElements.forEach(card => {
        // Soft tilt response values to make it feel expensive/heavy
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            // Reduce tilt angle range to max 12 degrees for premium weight
            const rx = -((y / rect.height) - 0.5) * 12;
            const ry = ((x / rect.width) - 0.5) * 12;

            card.style.transition = 'transform 0.1s ease-out'; // Soft easing follow
            card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(1.015, 1.015, 1.015)`;

            const shine = card.querySelector('.glass-card-shine');
            if (shine) {
                shine.style.transform = `translate(${(x / rect.width) * 100 - 50}%, ${(y / rect.height) * 100 - 50}%)`;
            }
        });

        card.addEventListener('mouseleave', () => {
            card.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)'; // Return smoothly
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
            const shine = card.querySelector('.glass-card-shine');
            if (shine) {
                shine.style.transform = 'translate(-50%, -50%)';
            }
        });
    });


    // --- 9. Lenis Momentum Scroll & GSAP Scroll Parallax ---
    const lenis = new Lenis({
        duration: 1.3, // Soft scrolling length
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        mouseMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2.2,
        infinite: false,
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    lenis.on('scroll', ScrollTrigger.update);

    // Custom GSAP Parallax Drift for Floating Background Labels
    document.querySelectorAll('.bg-floating-text').forEach(label => {
        const speed = parseFloat(label.getAttribute('data-speed')) || 1;
        const direction = label.getAttribute('data-direction') || 'left';
        
        gsap.to(label, {
            x: direction === 'left' ? -250 * speed : 250 * speed,
            y: -120 * speed,
            ease: 'none',
            scrollTrigger: {
                trigger: 'body',
                start: 'top top',
                end: 'bottom bottom',
                scrub: true
            }
        });
    });

    // Shrink and blend Nav on scroll
    window.addEventListener('scroll', () => {
        const nav = document.getElementById('main-nav');
        if (window.scrollY > 80) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }
    });


    // --- 10. Stat Counter Animation Observer ---
    const counters = document.querySelectorAll('.counter-element');
    const skillCards = document.querySelectorAll('.skill-card');

    const observerOptions = {
        threshold: 0.25,
        rootMargin: '0px'
    };

    const counterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const endValue = parseInt(target.getAttribute('data-target'));
                
                let startValue = 0;
                const duration = 2200;
                let startTime = null;

                const counterStep = (currentTime) => {
                    if (!startTime) startTime = currentTime;
                    const progress = currentTime - startTime;
                    const percent = Math.min(1, progress / duration);
                    const currentVal = Math.floor(percent * (endValue - startValue) + startValue);
                    
                    target.textContent = currentVal;

                    if (percent < 1) {
                        requestAnimationFrame(counterStep);
                    } else {
                        target.textContent = endValue;
                    }
                };

                requestAnimationFrame(counterStep);
                observer.unobserve(target);
            }
        });
    }, observerOptions);

    counters.forEach(c => counterObserver.observe(c));

    // Stagger fill Skill progress bars
    const skillObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
            }
        });
    }, observerOptions);

    skillCards.forEach(card => skillObserver.observe(card));


    // --- 11. Theme Controller (Light vs Dark Matrix) ---
    // --- 11. Theme Controller (Light vs Dark with OS Preference) ---
    const applyTheme = (theme) => {
        if (theme === 'light') {
            document.documentElement.setAttribute('data-theme', 'light');
            localStorage.setItem('theme', 'light');
            themeToggle.querySelector('i').className = 'fas fa-sun';
        } else {
            document.documentElement.removeAttribute('data-theme');
            localStorage.setItem('theme', 'dark');
            themeToggle.querySelector('i').className = 'fas fa-moon';
        }
    };

    // Determine initial theme: saved preference or OS preference
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme ? savedTheme : (prefersDark ? 'dark' : 'light');
    applyTheme(initialTheme);

    // Listen for OS theme changes and update if no manual override
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
        if (!localStorage.getItem('theme')) {
            applyTheme(e.matches ? 'dark' : 'light');
        }
    });

    themeToggle.addEventListener('click', () => {
        const isCurrentLight = document.documentElement.getAttribute('data-theme') === 'light';
        // Morph colors sweep animation
        gsap.fromTo('body', { filter: 'hue-rotate(90deg)' }, { filter: 'hue-rotate(0deg)', duration: 0.65 });
        applyTheme(isCurrentLight ? 'dark' : 'light');
    });


    // --- 12. Responsive Hamburger Menu Deck ---
    const toggleMobileMenu = () => {
        hamburger.classList.toggle('active');
        mobileMenu.classList.toggle('active');
        
        const bars = hamburger.querySelectorAll('.bar');
        if (hamburger.classList.contains('active')) {
            bars[0].style.transform = 'translateY(8px) rotate(45deg)';
            bars[1].style.opacity = '0';
            bars[2].style.transform = 'translateY(-8px) rotate(-45deg)';
        } else {
            bars[0].style.transform = 'none';
            bars[1].style.opacity = '1';
            bars[2].style.transform = 'none';
        }
    };

    if (hamburger) {
        hamburger.addEventListener('click', toggleMobileMenu);
        deckOverlay.addEventListener('click', toggleMobileMenu);
        
        menuLinks.forEach(link => {
            link.addEventListener('click', () => {
                toggleMobileMenu();
                const targetId = link.getAttribute('href');
                const targetSection = document.querySelector(targetId);
                if (targetSection) {
                    lenis.scrollTo(targetSection);
                }
            });
        });
    }

    // Scroll to anchor links smoothly using Lenis
    document.querySelectorAll('.nav-link-item, .logo-link, .btn-cyber').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    lenis.scrollTo(target);
                }
            }
        });
    });


    // --- 13. Contact Matrix Form Submission ---
    const contactForm = document.getElementById('contactForm');
    const sendBtn = document.getElementById('send-btn');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btnText = sendBtn.querySelector('.btn-send-text');
            const originalHTML = sendBtn.innerHTML;

            sendBtn.style.pointerEvents = 'none';
            btnText.textContent = 'TRANSMITTING...';
            
            setTimeout(() => {
                sendBtn.innerHTML = `
                    <span class="btn-send-inner" style="background: linear-gradient(135deg, #10b981, #059669); border-radius: 50px;">
                        <span>TRANSMISSION ENCRYPTED & SENT</span>
                        <i class="fas fa-check"></i>
                    </span>`;
                
                contactForm.reset();

                setTimeout(() => {
                    sendBtn.innerHTML = originalHTML;
                    sendBtn.style.pointerEvents = 'auto';
                }, 3500);
            }, 1200);
        });
    }


    // --- 14. Advanced AI deck Chatbot Console ---
    const chatbotToggle = document.getElementById('chatbotToggle');
    const chatbotWindow = document.getElementById('chatbotWindow');
    const chatbotClose = document.getElementById('chatbotClose');
    const chatbotInput = document.getElementById('chatbotInput');
    const chatbotSend = document.getElementById('chatbotSend');
    const chatbotMessages = document.getElementById('chatbotMessages');
    const chatbotChips = document.getElementById('chatbotChips');
    const chatbotVisualDeck = document.getElementById('chatbotVisualDeck');

    const yashiKnowledge = {
        name: "Yashi",
        role: "Front-End Designer & UI/UX Specialist",
        skills: ["HTML5 / CSS3", "JavaScript (ES6+)", "UI/UX Design in Figma", "GSAP & Web Animations", "Ambient Canvas", "Responsive Frameworks"],
        experience: "She represents fresh talent ready to disrupt industry interfaces, specializing in beautiful layouts and smooth interactives.",
        philosophy: "She believes websites must be experienced, not just seen. Design requires emotion; code requires stability.",
        process: "Her process spans interactive analysis, custom grid building, asset creation, and animating layouts via script keys.",
        stack: "She prefers semantic HTML, vanilla styling parameters, and performance optimization APIs like GSAP and Lenis.",
        contact: "Connect with Yashi via LinkedIn (linkedin.com/in/shreya-dubey-7a4187325), GitHub (github.com/Shreya-180106), or the transmit terminal below."
    };

    const replyMap = {
        skills: `Yashi's skills include: ${yashiKnowledge.skills.join(", ")}. She bridges high-end styling with solid code logic.`,
        experience: `Experience Log: ${yashiKnowledge.experience}`,
        philosophy: `Philosophy: ${yashiKnowledge.philosophy}`,
        contact: yashiKnowledge.contact
    };

    const chatIntents = [
        { keywords: ["hi", "hello", "hey", "greet", "console", "sys_deck"], reply: "Welcome to Yashi's visual AI deck assistant. Input deck requests." },
        { keywords: ["skill", "expert", "code", "what can", "stack", "language", "html", "css", "js"], reply: replyMap.skills },
        { keywords: ["experience", "fresh", "job", "work", "history"], reply: replyMap.experience },
        { keywords: ["philosophy", "creative", "style", "view"], reply: replyMap.philosophy },
        { keywords: ["contact", "email", "link", "reach", "hire", "linkedin"], reply: replyMap.contact },
        { keywords: ["who are you", "what is this"], reply: "I am YS_DECK virtual twin assistant, active console for visitor logs." }
    ];

    const fallbackReplies = [
        "Transmission acknowledged. Query is complex. Initiate direct coordinate reach using the transmission form.",
        "Aesthetic index high. Check Yashi's Project Archives for visual outputs.",
        "Computing. Yashi focuses on high-end interactivity. Message her directly below."
    ];

    const toggleChat = () => {
        chatbotWindow.classList.toggle('active');
        if (chatbotWindow.classList.contains('active')) {
            chatbotInput.focus();
        }
    };

    if (chatbotToggle) chatbotToggle.addEventListener('click', toggleChat);
    if (chatbotClose) chatbotClose.addEventListener('click', toggleChat);

    const addChatMessage = (text, isBot = false) => {
        const msg = document.createElement('div');
        msg.className = `message ${isBot ? 'bot-message' : 'user-message'}`;
        msg.textContent = text;
        chatbotMessages.appendChild(msg);
        chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    };

    const processReply = (query) => {
        const normalized = query.toLowerCase();
        
        if (chatbotVisualDeck) chatbotVisualDeck.style.display = 'flex';
        
        setTimeout(() => {
            if (chatbotVisualDeck) chatbotVisualDeck.style.display = 'none';

            let response = "";
            for (const intent of chatIntents) {
                if (intent.keywords.some(k => normalized.includes(k))) {
                    response = intent.reply;
                    break;
                }
            }

            if (!response) {
                response = fallbackReplies[Math.floor(Math.random() * fallbackReplies.length)];
            }

            addChatMessage(response, true);
        }, 1100);
    };

    const handleSend = () => {
        const val = chatbotInput.value.trim();
        if (!val) return;
        addChatMessage(val, false);
        chatbotInput.value = "";
        processReply(val);
    };

    if (chatbotSend) chatbotSend.addEventListener('click', handleSend);
    if (chatbotInput) {
        chatbotInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleSend();
        });
    }

    if (chatbotChips) {
        chatbotChips.addEventListener('click', (e) => {
            const btn = e.target.closest('.chip-btn');
            if (!btn) return;
            const queryKey = btn.getAttribute('data-query');
            const queryText = btn.textContent;
            
            addChatMessage(queryText, false);
            
            if (replyMap[queryKey]) {
                if (chatbotVisualDeck) chatbotVisualDeck.style.display = 'flex';
                setTimeout(() => {
                    if (chatbotVisualDeck) chatbotVisualDeck.style.display = 'none';
                    addChatMessage(replyMap[queryKey], true);
                }, 800);
            }
        });
    }
});
