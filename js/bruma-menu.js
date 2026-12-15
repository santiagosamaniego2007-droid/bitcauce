import { products, formatPrice } from "./bruma-catalog.js";

// Sugerencias editoriales: un café y un acompañamiento, usando precios del catálogo.
const suggestions = [
    { ids: ["espresso", "croissant"], note: "La intensidad del espresso contrasta con la mantequilla del hojaldre." },
    { ids: ["cappuccino", "tarta"], note: "La espuma cremosa suaviza las notas intensas del chocolate." },
    { ids: ["cold-brew", "bizcocho"], note: "La frescura del café equilibra el dulzor del banano y la canela." },
    { ids: ["americano", "tostada"], note: "Un café ligero acompaña la textura cremosa del aguacate." },
    { ids: ["latte", "sandwich"], note: "La suavidad del latte acompaña el queso y los vegetales." },
];

const menu = document.querySelector(".menu-section");
if (menu && products.size) initializeMenu(menu);

function initializeMenu(menu) {
    const filters = menu.querySelector("[data-menu-filters]");
    const buttons = [...filters.querySelectorAll("[data-menu-filter]")];
    const groups = [...menu.querySelectorAll(".menu-category")];
    const rows = [...menu.querySelectorAll("[data-menu-product]")];
    const count = filters.querySelector("[data-menu-count]");
    const grid = menu.querySelector("[data-menu-categories]");
    const pairing = menu.querySelector("[data-menu-pairing]");
    const next = pairing.querySelector("[data-pairing-next]");
    const show = pairing.querySelector("[data-pairing-show]");
    const add = pairing.querySelector("[data-pairing-add]");
    const optionWrap = pairing.querySelector("[data-pairing-option-wrap]");
    const option = pairing.querySelector("[data-pairing-option]");
    const total = pairing.querySelector("[data-pairing-total]");
    const feedback = pairing.querySelector("[data-pairing-feedback]");
    const available = suggestions.filter(({ ids }) => ids.every(id => products.has(id)));
    let active = "all";
    let current;
    let pool = available;

    function renderTotal() {
        if (!current) return;
        const [drink, food] = current.ids.map(id => products.get(id));
        const extra = drink.options.find(entry => entry.id === option.value)?.price ?? 0;
        total.textContent = formatPrice(drink.price + food.price + extra);
    }

    function renderPair(animate) {
        if (!current) return;
        const [drink, food] = current.ids.map(id => products.get(id));
        pairing.querySelector("[data-pairing-result]").textContent = `${drink.name} + ${food.name}`;
        pairing.querySelector("[data-pairing-description]").textContent = current.note;
        const previousOption = option.value;
        option.replaceChildren(...drink.options.map(entry => new Option(
            entry.label + (entry.price ? " · +" + formatPrice(entry.price) : ""), entry.id
        )));
        if (drink.options.some(entry => entry.id === previousOption)) option.value = previousOption;
        optionWrap.hidden = !drink.options.length;
        option.disabled = optionWrap.hidden;
        for (const row of rows) {
            const paired = current.ids.includes(row.dataset.menuProduct);
            row.classList.toggle("is-paired", paired);
            row.classList.remove("is-pairing-animated");
            if (paired && animate && !row.hidden) row.classList.add("is-pairing-animated");
        }
        show.hidden = active === "all";
        next.disabled = pool.length < 2;
        feedback.textContent = "";
        renderTotal();
    }

    function setFilter(category, preservePair = false) {
        active = category;
        for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset.menuFilter === active));
        const visible = rows.filter(row => active === "all" || row.dataset.menuCategory === active);
        for (const row of rows) row.hidden = !visible.includes(row);
        for (const group of groups) group.hidden = !visible.some(row => group.contains(row));
        const foodHeading = menu.querySelector("#menu-acompanar-title");
        foodHeading.textContent = active === "sweet" ? "Dulces" : active === "savory" ? "Salados" : "Para acompañar";
        grid.classList.toggle("is-filtered", active !== "all");
        count.textContent = `${visible.length} ${visible.length === 1 ? "producto" : "productos"} · ${buttons.find(button => button.dataset.menuFilter === active).textContent}`;
        pool = available.filter(({ ids }) => active === "all" || ids.some(id => products.get(id).category === active));
        if (!preservePair || !pool.includes(current)) current = pool[0];
        pairing.hidden = !current;
        if (current) renderPair(false);
        if (visible.length) menu.dispatchEvent(new CustomEvent("bruma:preview-product", { detail: { id: visible[0].dataset.menuProduct } }));
        window.requestAnimationFrame(() => window.ScrollTrigger?.refresh());
    }

    for (const button of buttons) button.addEventListener("click", () => setFilter(button.dataset.menuFilter, true));
    next.addEventListener("click", () => {
        current = pool[(pool.indexOf(current) + 1) % pool.length];
        renderPair(true);
    });
    show.addEventListener("click", () => {
        setFilter("all", true);
        // El botón se oculta al restaurar la carta; conserva un foco visible.
        buttons[0].focus({ preventScroll: true });
        buttons[0].scrollIntoView({ block: "nearest" });
    });
    option.addEventListener("change", renderTotal);
    add.addEventListener("click", () => {
        if (!current) return;
        const [drink, food] = current.ids.map(id => products.get(id));
        const entries = [
            { productId: drink.id, optionId: drink.options.length ? option.value : "", quantity: 1 },
            { productId: food.id, optionId: "", quantity: 1 },
        ];
        menu.dispatchEvent(new CustomEvent("bruma:add-pairing", { detail: { entries, button: add } }));
    });
    filters.hidden = false;
    menu.querySelector(".menu-jumps").hidden = true;
    setFilter("all");
}
