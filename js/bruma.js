const wideViewport = window.matchMedia("(min-width: 992px)");
const navigation = document.querySelector("#navbarNav");
const menuToggle = document.querySelector('[aria-controls="navbarNav"]');

if (navigation && menuToggle && window.bootstrap?.Collapse) {
    navigation.addEventListener("click", (event) => {
        const link = event.target.closest("a[href]");
        if (!link || wideViewport.matches || !navigation.classList.contains("show")
            || event.defaultPrevented || event.button !== 0
            || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
            return;
        }

        const href = link.getAttribute("href");
        const target = href.startsWith("#") ? document.getElementById(href.slice(1)) : null;
        if (target) {
            event.preventDefault();
            // Espera a que el menú termine de cambiar la altura de la página.
            navigation.addEventListener("hidden.bs.collapse", () => {
                if (!target.hasAttribute("tabindex")) {
                    target.tabIndex = -1;
                }

                if (window.location.hash === href) {
                    target.scrollIntoView();
                } else {
                    window.location.hash = href;
                }
                target.focus({ preventScroll: true });
            }, { once: true });
        }

        window.bootstrap.Collapse.getOrCreateInstance(navigation, { toggle: false }).hide();
    });

    navigation.parentElement.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || wideViewport.matches || !navigation.classList.contains("show")) {
            return;
        }

        event.preventDefault();
        menuToggle.focus({ preventScroll: true });
        window.bootstrap.Collapse.getOrCreateInstance(navigation, { toggle: false }).hide();
    });
}

const form = document.querySelector("#booking");

if (form) {
    const dateInput = form.querySelector("#date");
    const timeInput = form.querySelector("#time");
    const peopleInput = form.querySelector("#people");
    const timeHint = form.querySelector("#booking-time-hint");
    const initialTimeHint = timeHint.textContent.trim();
    const result = form.querySelector("#booking-result");
    const resultTitle = form.querySelector("#booking-result-title");
    const resultDate = form.querySelector("#booking-result-date");
    const resultTime = form.querySelector("#booking-result-time");
    const resultPeople = form.querySelector("#booking-result-people");
    const dateFormat = new Intl.DateTimeFormat("es-EC", { dateStyle: "long", timeZone: "UTC" });

    function setTimeHint(message) {
        if (timeHint.textContent.trim() !== message) {
            timeHint.textContent = message;
        }
    }

    function updateAvailability() {
        const now = new Date();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const dayOfMonth = String(now.getDate()).padStart(2, "0");
        dateInput.min = `${now.getFullYear()}-${month}-${dayOfMonth}`;
        timeInput.setCustomValidity("");

        const selectedDate = dateInput.valueAsDate;
        if (!selectedDate) {
            setTimeHint(initialTimeHint);
            return;
        }

        // El selector de fecha representa el día elegido a medianoche UTC.
        const weekday = selectedDate.getUTCDay();
        const opensAt = weekday === 0 || weekday === 6 ? "09:00" : "08:00";
        const closesAt = weekday === 0 ? "15:00" : "19:00";
        setTimeHint(`Horario de ejemplo: de ${opensAt} a ${closesAt}.`);

        const time = timeInput.value.slice(0, 5);
        if (!time) {
            return;
        }

        if (time < opensAt || time >= closesAt) {
            timeInput.setCustomValidity(`Elige una hora desde las ${opensAt} y antes de las ${closesAt}.`);
            return;
        }

        const localTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
        if (dateInput.value === dateInput.min && time <= localTime) {
            timeInput.setCustomValidity("Elige una fecha y hora futuras.");
        }
    }

    form.addEventListener("input", (event) => {
        result.hidden = true;
        if (event.target === dateInput || event.target === timeInput) {
            updateAvailability();
        }
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        updateAvailability();
        if (!form.reportValidity()) {
            return;
        }

        resultDate.textContent = dateFormat.format(dateInput.valueAsDate);
        resultTime.textContent = timeInput.value.slice(0, 5);
        resultPeople.textContent = peopleInput.value;
        result.hidden = false;
        resultTitle.focus();
    });

    updateAvailability();
    form.querySelector('button[type="submit"]').disabled = false;
}
