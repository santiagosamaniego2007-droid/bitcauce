const milkOptions = [
    { id: "entera", label: "Leche entera", price: 0 },
    { id: "avena", label: "Bebida de avena", price: 50 },
];

const rows = new Map();
export const products = new Map();

// La carta HTML es la fuente de nombres, descripciones y precios.
for (const row of document.querySelectorAll(".menu-block[data-menu-product]")) {
    const id = row.dataset.menuProduct;
    const heading = row.querySelector("h4");
    const description = row.querySelector("p");
    const price = row.querySelector(".menu-item-line strong");
    const amount = price?.textContent.trim().match(/^\$(\d+),(\d{2})$/);

    if (!/^[a-z0-9-]+$/.test(id) || products.has(id) || !heading || !description || !amount) {
        continue;
    }

    rows.set(id, { heading, price });
    products.set(id, {
        id,
        category: row.dataset.menuCategory,
        name: heading.textContent.trim(),
        description: description.textContent.trim(),
        price: Number(amount[1]) * 100 + Number(amount[2]),
        image: "images/carta/" + id + ".webp",
        options: row.dataset.menuOptions === "milk" ? milkOptions : [],
    });
}

export function formatPrice(cents) {
    const dollars = Math.floor(cents / 100);
    const remainder = String(cents % 100).padStart(2, "0");
    return "$" + dollars + "," + remainder;
}

export function enableOrderProducts() {
    for (const [id, { heading, price }] of rows) {
        const button = document.createElement("button");
        const mark = document.createElement("span");
        button.type = "button";
        button.className = "menu-product-trigger";
        button.dataset.orderProduct = id;
        button.setAttribute("aria-haspopup", "dialog");
        button.setAttribute("aria-controls", "order-dialog");
        button.textContent = products.get(id).name;
        mark.className = "menu-product-trigger__mark";
        mark.setAttribute("aria-hidden", "true");
        button.append(mark);
        price.id = "menu-price-" + id;
        button.setAttribute("aria-describedby", price.id);
        heading.replaceChildren(button);
    }
}
