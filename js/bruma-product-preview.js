import { products } from "./bruma-catalog.js";

const preview = document.querySelector(".menu-preview");

if (preview && products.size) {
    const layers = [...preview.querySelectorAll(".menu-preview__layer")];
    const caption = preview.querySelector("[data-preview-caption]");
    const desktop = window.matchMedia("(min-width: 992px)");
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const photos = new Map();
    let activeLayer = 0;
    let current = preview.dataset.previewProduct;
    let revision = 0;
    let pending;
    let transition = Promise.resolve();
    let revealAnimation;
    let scaleAnimation;

    const first = layers[0].querySelector("img");
    function firstImageFailed() {
        if (first.parentElement !== layers[activeLayer] || current !== first.dataset.previewId) {
            return;
        }
        first.hidden = true;
        preview.dataset.previewProduct = "";
        current = "";
    }
    first.dataset.previewId = current;
    first.addEventListener("error", firstImageFailed, { once: true });
    if (first.complete && !first.naturalWidth) {
        firstImageFailed();
    }

    function readPhoto(product) {
        if (!photos.has(product.id)) {
            const photo = new Image(704, 704);
            photo.alt = "";
            photo.decoding = "async";
            photo.dataset.previewImage = "";
            photo.src = product.image;
            const decoded = photo.decode().then(() => photo).catch(() => {
                photos.delete(product.id);
                return null;
            });
            photos.set(product.id, decoded);
        }
        return photos.get(product.id);
    }

    async function swapPhoto(product, request) {
        const photo = await readPhoto(product);
        await transition;
        if (!photo || request !== revision || !desktop.matches || product.id === current) {
            return;
        }

        const previous = layers[activeLayer];
        const nextLayer = 1 - activeLayer;
        const incoming = layers[nextLayer];
        incoming.replaceChildren(photo);
        incoming.hidden = false;
        incoming.classList.add("is-entering");

        // La foto anterior permanece opaca detrás de la máscara hasta el último fotograma.
        function commit() {
            previous.hidden = true;
            previous.classList.remove("is-visible");
            incoming.classList.remove("is-entering");
            incoming.classList.add("is-visible");
            activeLayer = nextLayer;
            current = product.id;
            preview.dataset.previewProduct = current;
            caption.textContent = product.name;
            revealAnimation?.cancel();
            scaleAnimation?.cancel();
            revealAnimation = scaleAnimation = undefined;
        }

        if (!motion.matches || typeof incoming.animate !== "function") {
            commit();
            return;
        }

        const timing = { duration: 380, easing: "cubic-bezier(.22, 1, .36, 1)", fill: "both" };
        revealAnimation = incoming.animate([{ clipPath: "inset(100% 0 0)" }, { clipPath: "inset(0)" }], timing);
        scaleAnimation = photo.animate([{ transform: "scale(1.075)" }, { transform: "scale(1)" }], timing);
        transition = revealAnimation.finished.then(commit, commit);
    }

    function selectProduct(id) {
        const product = products.get(id);
        if (!desktop.matches || !product) {
            return;
        }
        const request = ++revision;
        window.clearTimeout(pending);
        if (id !== current || revealAnimation) {
            pending = window.setTimeout(() => swapPhoto(product, request), 40);
        }
    }

    for (const row of document.querySelectorAll(".menu-block[data-menu-product]")) {
        function show() {
            selectProduct(row.dataset.menuProduct);
        }
        row.addEventListener("pointerenter", (event) => {
            if (event.pointerType !== "touch") {
                show();
            }
        });
        row.addEventListener("focusin", show);
    }

    preview.closest(".menu-section").addEventListener("bruma:preview-product", (event) => {
        selectProduct(event.detail.id);
    });

    motion.addEventListener("change", () => {
        if (!motion.matches) {
            revealAnimation?.finish();
            scaleAnimation?.finish();
        }
    });
}
