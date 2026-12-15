export const orderStorageKey = "bruma-cafe:order:v1";
export const maxOrderQuantity = 99;

function lineKey(productId, optionId) {
    return productId + ":" + optionId;
}

function findOption(product, optionId) {
    return product.options.find((option) => option.id === optionId);
}

function isValidLine(products, { productId, optionId, quantity }) {
    const product = products.get(productId);
    return Boolean(product)
        && Number.isInteger(quantity)
        && quantity >= 1
        && quantity <= maxOrderQuantity
        && (product.options.length ? Boolean(findOption(product, optionId)) : optionId === "");
}

function readLines(products, stored) {
    try {
        const order = JSON.parse(stored);
        if (order?.version !== 1 || !Array.isArray(order.lines)) {
            return [];
        }

        const validLines = new Map();
        for (const line of order.lines) {
            if (!line || !isValidLine(products, line)) {
                continue;
            }

            const { productId, optionId, quantity } = line;
            const key = lineKey(productId, optionId);
            const previous = validLines.get(key)?.quantity ?? 0;
            validLines.set(key, {
                productId,
                optionId,
                quantity: Math.min(previous + quantity, maxOrderQuantity)
            });
        }

        return [...validLines.values()];
    } catch {
        return [];
    }
}

export function createOrderStore(products, storage) {
    let lines = [];
    let isPersistent = Boolean(storage);

    function sync() {
        if (isPersistent) {
            try {
                lines = readLines(products, storage.getItem(orderStorageKey));
            } catch {
                isPersistent = false;
            }
        }
    }

    function save() {
        if (isPersistent) {
            try {
                if (lines.length) {
                    storage.setItem(orderStorageKey, JSON.stringify({ version: 1, lines }));
                } else {
                    storage.removeItem(orderStorageKey);
                }
            } catch {
                isPersistent = false;
            }
        }
    }

    function summary() {
        const rows = lines.map(({ productId, optionId, quantity }) => {
            const product = products.get(productId);
            const option = findOption(product, optionId);
            const unitPrice = product.price + (option?.price ?? 0);
            return {
                key: lineKey(productId, optionId),
                name: product.name,
                option: option?.label ?? "",
                quantity,
                unitPrice,
                subtotal: unitPrice * quantity
            };
        });

        return {
            rows,
            count: rows.reduce((total, row) => total + row.quantity, 0),
            total: rows.reduce((total, row) => total + row.subtotal, 0),
            isPersistent
        };
    }

    // Valida el lote completo antes de guardar; nunca deja un maridaje a medias.
    function addMany(entries) {
        sync();
        if (!Array.isArray(entries) || !entries.length) return false;
        const next = lines.map((line) => ({ ...line }));
        for (const entry of entries) {
            if (!entry || !isValidLine(products, entry)) return false;
            const { productId, optionId, quantity } = entry;
            const existing = next.find((line) => line.productId === productId && line.optionId === optionId);
            if (existing) {
                if (existing.quantity + quantity > maxOrderQuantity) return false;
                existing.quantity += quantity;
            } else {
                next.push({ productId, optionId, quantity });
            }
        }
        lines = next;
        save();
        return true;
    }

    function add(productId, optionId, quantity) {
        return addMany([{ productId, optionId, quantity }]);
    }

    function setQuantity(key, quantity) {
        sync();
        const existing = lines.find((line) => lineKey(line.productId, line.optionId) === key);
        if (!existing || !Number.isInteger(quantity) || quantity < 0 || quantity > maxOrderQuantity) {
            return;
        }

        if (quantity === 0) {
            lines.splice(lines.indexOf(existing), 1);
        } else {
            existing.quantity = quantity;
        }
        save();
    }

    function complete() {
        const previousLines = JSON.stringify(lines);
        sync();
        if (JSON.stringify(lines) !== previousLines || lines.length === 0) {
            return null;
        }

        const receipt = summary();
        lines = [];
        save();
        return receipt;
    }

    sync();
    return { summary, sync, add, addMany, setQuantity, complete };
}
