(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");

    for (const gallery of document.querySelectorAll("[data-bruma-gallery]")) {
        const viewport = gallery.querySelector("[data-gallery-viewport]");
        const slides = Array.from(gallery.querySelectorAll("[data-gallery-slide]"));
        const previous = gallery.querySelector("[data-gallery-prev]");
        const next = gallery.querySelector("[data-gallery-next]");
        const marker = gallery.querySelector("[data-gallery-count]");
        const caption = gallery.querySelector("[data-gallery-caption]");
        const controls = gallery.querySelector("[data-gallery-controls]");
        const announcement = gallery.querySelector("[data-gallery-announcement]");
        let activeIndex;
        let destinationIndex = 0;
        let settleTimer;

        function updateControls(index) {
            previous.setAttribute("aria-disabled", String(index === 0));
            next.setAttribute("aria-disabled", String(index === slides.length - 1));
        }

        function showActiveSlide(index) {
            if (index === activeIndex) {
                return;
            }

            const label = slides[index].dataset.gallerySlide;
            const position = String(index + 1).padStart(2, "0");
            const total = String(slides.length).padStart(2, "0");
            marker.textContent = position + " / " + total;
            caption.textContent = label;

            if (activeIndex !== undefined) {
                announcement.textContent = "Foto " + (index + 1) + " de " + slides.length + ". " + label;
            }

            activeIndex = index;
        }

        function syncToScroll() {
            window.clearTimeout(settleTimer);
            const scrollPosition = viewport.scrollLeft;
            const closestSlide = slides.reduce((closest, slide) =>
                Math.abs(slide.offsetLeft - scrollPosition) < Math.abs(closest.offsetLeft - scrollPosition)
                    ? slide
                    : closest
            );
            destinationIndex = slides.indexOf(closestSlide);
            showActiveSlide(destinationIndex);
            updateControls(destinationIndex);
        }

        function scheduleScrollSync() {
            window.clearTimeout(settleTimer);
            settleTimer = window.setTimeout(syncToScroll, 120);
        }

        function goToSlide(index) {
            if (index < 0 || index >= slides.length || index === destinationIndex) {
                return;
            }

            destinationIndex = index;
            updateControls(index);
            viewport.scrollTo({
                left: slides[index].offsetLeft,
                behavior: motion.matches ? "smooth" : "auto"
            });

            if (motion.matches) {
                scheduleScrollSync();
            } else {
                syncToScroll();
            }
        }

        previous.addEventListener("click", () => goToSlide(destinationIndex - 1));
        next.addEventListener("click", () => goToSlide(destinationIndex + 1));
        viewport.addEventListener("keydown", (event) => {
            if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
                return;
            }

            const destinations = {
                ArrowLeft: destinationIndex - 1,
                ArrowRight: destinationIndex + 1,
                Home: 0,
                End: slides.length - 1
            };

            if (Object.hasOwn(destinations, event.key)) {
                event.preventDefault();
                goToSlide(destinations[event.key]);
            }
        });
        // Esperar el ajuste evita anunciar una foto mientras todavía se ve la anterior.
        viewport.addEventListener("scrollend", syncToScroll);
        viewport.addEventListener("scroll", scheduleScrollSync, { passive: true });

        syncToScroll();
        marker.hidden = false;
        controls.hidden = false;
    }
})();
