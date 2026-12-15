import { products, formatPrice, enableOrderProducts } from "./bruma-catalog.js";
import { createOrderStore, maxOrderQuantity, orderStorageKey } from "./bruma-order-store.js";

const dialog = document.querySelector("[data-order-dialog]");

if (dialog && typeof dialog.showModal === "function" && products.size) {
    initializeOrder(dialog);
}

function initializeOrder(dialog) {
    const title = dialog.querySelector("[data-order-title]");
    const views = [...dialog.querySelectorAll("[data-order-view]")];
    const productForm = dialog.querySelector("[data-order-product-form]");
    const productDescription = dialog.querySelector("[data-order-product-description]");
    const productPrice = dialog.querySelector("[data-order-product-price]");
    const image = dialog.querySelector("[data-order-product-image]");
    const photoFallback = dialog.querySelector("[data-order-product-photo-fallback]");
    const productOptions = dialog.querySelector("[data-order-product-options]");
    const productOption = dialog.querySelector("[data-order-product-option]");
    const productQuantity = dialog.querySelector("[data-order-product-quantity]");
    const productSubtotal = dialog.querySelector("[data-order-product-subtotal]");
    const lineList = dialog.querySelector("[data-order-lines]");
    const lineTemplate = dialog.querySelector("[data-order-line-template]");
    const cartEmpty = dialog.querySelector("[data-order-empty]");
    const cartTotal = dialog.querySelector("[data-order-total]");
    const checkout = dialog.querySelector("[data-order-checkout]");
    const receiptList = dialog.querySelector("[data-order-receipt-lines]");
    const receiptTemplate = dialog.querySelector("[data-order-receipt-template]");
    const receiptTotal = dialog.querySelector("[data-order-receipt-total]");
    const dialogStatus = dialog.querySelector("[data-order-cart-status]");
    const counts = document.querySelectorAll("[data-order-count]");
    const launchers = document.querySelectorAll("[data-open-order]");
    const menu = document.querySelector(".menu-section");

    const storage = readLocalStorage();
    const order = createOrderStore(products, storage);
    let activeView;
    let activeProduct;
    let opener;
    let photoRequest = 0;

    function announce(message) {
        const persistenceNote = order.summary().isPersistent ? "" : " El pedido se conserva durante esta visita.";
        dialogStatus.textContent = message + persistenceNote;
    }

    function showView(name, heading, launchButton) {
        const wasOpen = dialog.open;
        activeView = name;
        dialogStatus.textContent = "";
        title.textContent = heading;

        for (const view of views) {
            view.hidden = view.dataset.orderView !== name;
        }

        if (!wasOpen) {
            opener = launchButton;
            dialog.showModal();
        }
        const scroller = views.find((view) => !view.hidden)?.querySelector(".order-scroll");
        if (scroller) {
            scroller.scrollTop = 0;
        }
        title.focus({ preventScroll: true });
    }

    async function loadProductPhoto(product) {
        const request = ++photoRequest;
        image.hidden = true;
        image.removeAttribute("src");
        photoFallback.hidden = false;
        photoFallback.textContent = product.image ? "Cargando fotografía…" : "Fotografía pendiente";

        if (!product.image) {
            return;
        }

        image.alt = product.imageAlt ?? "Vista ilustrativa de " + product.name.toLocaleLowerCase("es");
        image.src = product.image;

        try {
            await image.decode();
            if (request === photoRequest) {
                image.hidden = false;
                photoFallback.hidden = true;
            }
        } catch {
            if (request === photoRequest) {
                image.removeAttribute("src");
                photoFallback.textContent = "Fotografía pendiente";
            }
        }
    }

    function updateProductSubtotal() {
        productQuantity.setCustomValidity("");
        const quantity = getQuantity(productQuantity);
        const option = activeProduct.options.find((entry) => entry.id === productOption.value);
        const unitPrice = activeProduct.price + (option?.price ?? 0);
        productSubtotal.textContent = quantity ? formatPrice(unitPrice * quantity) : "—";
        updateSteppers(productForm, "[data-order-step]", quantity);
    }

    function openProduct(product, launchButton) {
        activeProduct = product;
        productDescription.textContent = product.description;
        productPrice.textContent = formatPrice(product.price);
        productQuantity.value = "1";

        productOptions.hidden = product.options.length === 0;
        productOption.disabled = productOptions.hidden;
        productOption.replaceChildren(...product.options.map((option) => new Option(
            option.label + (option.price ? " · +" + formatPrice(option.price) : ""),
            option.id
        )));

        updateProductSubtotal();
        loadProductPhoto(product);
        showView("product", product.name, launchButton);
    }

    function renderCart() {
        const summary = order.summary();
        const existing = new Map([...lineList.children].map((element) => [element.dataset.orderLine, element]));

        for (const item of summary.rows) {
            const row = existing.get(item.key) ?? lineTemplate.content.firstElementChild.cloneNode(true);
            if (!existing.delete(item.key)) {
                row.dataset.orderLine = item.key;
                lineList.append(row);
            }

            const label = item.option ? item.name + " · " + item.option : item.name;
            const option = row.querySelector("[data-order-line-option]");
            const quantity = row.querySelector("[data-order-line-quantity]");
            row.querySelector("[data-order-line-name]").textContent = item.name;
            option.textContent = item.option;
            option.hidden = !item.option;
            if (quantity.valueAsNumber !== item.quantity) {
                quantity.value = String(item.quantity);
            }
            quantity.setAttribute("aria-label", "Cantidad de " + label);
            row.querySelector("[data-order-line-subtotal]").textContent = formatPrice(item.subtotal);
            row.querySelector("[data-order-line-remove]").setAttribute("aria-label", "Quitar " + label);
            for (const step of row.querySelectorAll("[data-order-line-step]")) {
                const verb = step.dataset.orderLineStep === "1" ? "Añadir" : "Restar";
                step.setAttribute("aria-label", verb + " una unidad de " + label);
            }
            updateSteppers(row, "[data-order-line-step]", item.quantity);
        }

        for (const row of existing.values()) {
            if (row.contains(document.activeElement) && dialog.open) {
                title.focus({ preventScroll: true });
            }
            row.remove();
        }

        cartEmpty.hidden = summary.rows.length > 0;
        checkout.disabled = summary.rows.length === 0;
        cartTotal.textContent = formatPrice(summary.total);
        for (const count of counts) {
            count.textContent = String(summary.count);
        }
        return summary;
    }

    function openCart(launchButton) {
        order.sync();
        const summary = renderCart();
        showView("cart", "Tu pedido", launchButton);
        if (!summary.isPersistent) {
            announce("Pedido de demostración.");
        }
    }

    function showReceipt() {
        const receipt = order.complete();
        renderCart();
        if (!receipt) {
            announce("El pedido cambió. Revisa los productos y el total.");
            return;
        }

        receiptList.replaceChildren(...receipt.rows.map((item) => {
            const row = receiptTemplate.content.firstElementChild.cloneNode(true);
            const label = item.quantity + " × " + item.name;
            row.querySelector("[data-order-receipt-name]").textContent = item.option ? label + " · " + item.option : label;
            row.querySelector("[data-order-receipt-subtotal]").textContent = formatPrice(item.subtotal);
            return row;
        }));
        receiptTotal.textContent = formatPrice(receipt.total);
        showView("receipt", "Comanda de pedido");
    }

    productForm.addEventListener("input", updateProductSubtotal);
    productForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const quantity = getQuantity(productQuantity);
        if (!quantity) {
            productQuantity.reportValidity();
            return;
        }

        if (!order.add(activeProduct.id, productOption.value, quantity)) {
            const message = "Puedes pedir hasta " + maxOrderQuantity + " unidades por producto y opción.";
            productQuantity.setCustomValidity(message);
            productQuantity.reportValidity();
            announce(message);
            return;
        }

        openCart();
        announce("Agregado al pedido. " + activeProduct.name + ", " + quantity + (quantity === 1 ? " unidad." : " unidades."));
    });

    lineList.addEventListener("input", (event) => {
        const quantity = getQuantity(event.target);
        if (quantity) {
            order.setQuantity(event.target.closest("[data-order-line]").dataset.orderLine, quantity);
            renderCart();
        }
    });

    lineList.addEventListener("focusout", (event) => {
        if (event.target.matches("[data-order-line-quantity]") && !getQuantity(event.target)) {
            renderCart();
            announce("La cantidad se mantiene entre 1 y " + maxOrderQuantity + ".");
        }
    });

    dialog.addEventListener("click", (event) => {
        const button = event.target.closest("button");
        if (!button || button.getAttribute("aria-disabled") === "true") {
            return;
        }

        if (button.matches("[data-order-close]")) {
            dialog.close();
        } else if (button.matches("[data-order-step]")) {
            const quantity = getQuantity(productQuantity);
            productQuantity.value = String(quantity ? quantity + Number(button.dataset.orderStep) : 1);
            updateProductSubtotal();
        } else if (button.matches("[data-order-line-step]")) {
            const row = button.closest("[data-order-line]");
            const item = order.summary().rows.find((entry) => entry.key === row.dataset.orderLine);
            if (item) {
                order.setQuantity(item.key, item.quantity + Number(button.dataset.orderLineStep));
                const summary = renderCart();
                announce("Total del pedido: " + formatPrice(summary.total) + ".");
            }
        } else if (button.matches("[data-order-line-remove]")) {
            const row = button.closest("[data-order-line]");
            const neighbor = row.nextElementSibling ?? row.previousElementSibling;
            order.setQuantity(row.dataset.orderLine, 0);
            neighbor?.querySelector("[data-order-line-remove]")?.focus({ preventScroll: true });
            const summary = renderCart();
            announce(summary.rows.length ? "Producto retirado del pedido." : "Tu pedido está vacío.");
        } else if (button === checkout) {
            showReceipt();
        }
    });

    dialog.addEventListener("close", () => {
        if (dialog.open) {
            return;
        }

        photoRequest++;
        if (opener?.isConnected) {
            opener.focus({ preventScroll: true });
        }
        opener = undefined;
    });

    const pairingAdd = menu.querySelector("[data-pairing-add]");
    if (pairingAdd) {
        pairingAdd.hidden = false;
        menu.addEventListener("bruma:add-pairing", (event) => {
            const { entries, button } = event.detail;
            if (!order.addMany(entries)) {
                menu.querySelector("[data-pairing-feedback]").textContent = "No se pudo añadir el maridaje. Revisa el límite de 99 unidades por producto y opción.";
                return;
            }
            menu.querySelector("[data-pairing-feedback]").textContent = "";
            openCart(button);
            announce("Maridaje añadido al pedido.");
        });
    }

    menu.addEventListener("click", (event) => {
        const button = event.target.closest("[data-order-product]")
            ?? event.target.closest("[data-menu-product]")?.querySelector("[data-order-product]");
        const product = button && products.get(button.dataset.orderProduct);
        if (product) {
            openProduct(product, button);
        }
    });

    for (const button of launchers) {
        button.addEventListener("click", () => openCart(button));
        button.hidden = false;
    }

    window.addEventListener("storage", (event) => {
        if (event.storageArea === storage && (event.key === orderStorageKey || event.key === null)) {
            order.sync();
            renderCart();
            if (dialog.open && activeView === "cart") {
                announce("Pedido actualizado desde otra pestaña.");
            }
        }
    });

    enableOrderProducts();
    renderCart();
}

function readLocalStorage() {
    try {
        return window.localStorage;
    } catch {
        return null;
    }
}

function getQuantity(input) {
    const value = input.valueAsNumber;
    return Number.isInteger(value) && value >= 1 && value <= maxOrderQuantity ? value : null;
}

function updateSteppers(container, selector, quantity) {
    for (const step of container.querySelectorAll(selector)) {
        const direction = step.dataset.orderStep ?? step.dataset.orderLineStep;
        const limited = direction === "1" ? quantity === maxOrderQuantity : quantity === 1;
        step.setAttribute("aria-disabled", String(limited));
    }
}
