(() => {
    const chapters = [...document.querySelectorAll("[data-motion-chapter]")];
    const sectionLinks = new Map();

    for (const link of document.querySelectorAll('.home-header .nav-link[href^="#"]')) {
        const section = document.getElementById(link.hash.slice(1));
        if (section) {
            sectionLinks.set(section, link);
        }
    }

    if (sectionLinks.size && "IntersectionObserver" in window) {
        const sections = [...document.querySelectorAll("main > section[id]")];
        let observer;

        function observeReadingPosition() {
            observer?.disconnect();
            const readingLine = Math.floor(window.innerHeight * .36);
            const bottomInset = window.innerHeight - readingLine - 1;

            observer = new IntersectionObserver(() => {
                const current = sections.findLast((section) => section.getBoundingClientRect().top <= readingLine);

                for (const [section, link] of sectionLinks) {
                    if (section === current) {
                        link.setAttribute("aria-current", "location");
                    } else {
                        link.removeAttribute("aria-current");
                    }
                }
            }, { rootMargin: "-" + readingLine + "px 0px -" + bottomInset + "px 0px" });

            for (const section of sections) {
                observer.observe(section);
            }
        }

        observeReadingPosition();
        window.addEventListener("resize", observeReadingPosition);
    }

    const { gsap, ScrollTrigger } = window;
    if (!chapters.length || !gsap || !ScrollTrigger) {
        return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const media = gsap.matchMedia();
    const revealed = new WeakSet();

    media.add({
        allowsMotion: "(prefers-reduced-motion: no-preference)",
        desktop: "(min-width: 992px)",
    }, ({ conditions }) => {
        if (!conditions.allowsMotion) {
            return;
        }

        const linkedElement = document.getElementById(window.location.hash.slice(1));

        for (const chapter of chapters) {
            const rule = chapter.querySelector("[data-chapter-rule]");
            const title = chapter.querySelector("[data-chapter-title]");
            const label = rule.parentElement;
            const lines = title.querySelectorAll("[data-motion-text]");

            // El texto enlazado o ya visible al cargar conserva su posición de lectura.
            if (!revealed.has(chapter) && !chapter.contains(linkedElement)
                && label.getBoundingClientRect().top >= window.innerHeight) {
                const reveal = gsap.timeline({
                    defaults: { ease: "power3.out", immediateRender: false },
                    scrollTrigger: {
                        id: "bruma-heading-" + chapter.id,
                        trigger: label,
                        start: "top bottom",
                        once: true,
                        onEnter: () => revealed.add(chapter),
                    },
                });

                reveal.from(rule, { scaleX: .12, duration: .5 }, 0);
                reveal.from(lines, { yPercent: 108, duration: .76, stagger: .1 }, .085);
            }

            const cut = chapter.querySelector("[data-chapter-cut]");
            if (cut) {
                gsap.fromTo(cut, { scaleX: .12 }, {
                    scaleX: 1,
                    ease: "none",
                    scrollTrigger: {
                        id: "bruma-cut-" + chapter.id,
                        trigger: chapter,
                        start: "top bottom",
                        end: "top 46%",
                        scrub: .34,
                    },
                });
            }
        }

        if (conditions.desktop) {
            const photos = document.querySelectorAll("[data-parallax-frame] > [data-parallax-image]");

            photos.forEach((photo, index) => {
                // El pequeño margen de escala cubre los bordes durante el desplazamiento.
                gsap.fromTo(photo, { yPercent: -3.25, scale: 1.08 }, {
                    yPercent: 3.25,
                    scale: 1.08,
                    ease: "none",
                    scrollTrigger: {
                        id: "bruma-parallax-" + index,
                        trigger: photo.parentElement,
                        start: "top bottom",
                        end: "bottom top",
                        scrub: .55,
                    },
                });
            });
        }
    });
})();
