export class ValidationError extends Error {}

// ID относится к конкретной сохранённой записи.
export function checkId(id) {
    if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
        throw new ValidationError("Некорректный ID");
    }
}

// Правила товара не зависят от того, где он хранится.
export function productFields(data) {
    if (!data || typeof data.name !== "string") {
        throw new ValidationError("Требуется название товара");
    }
    const name = data.name.trim();
    if (!name || [...name].length > 100) {
        throw new ValidationError("Название: от 1 до 100 символов");
    }
    const price = data.price_cents;
    if (!Number.isInteger(price) || price < 0 || price > 1000000000) {
        throw new ValidationError("Некорректная цена в копейках");
    }
    const quantity = data.quantity;
    if (!Number.isInteger(quantity) || quantity < 0 || quantity > 1000000) {
        throw new ValidationError("Некорректный остаток");
    }
    return { name, price_cents: price, quantity };
}

// Сущность: поля и правила. Здесь нет SQL или HTTP.
export class Product {
    constructor(id, data) {
        checkId(id);
        const fields = productFields(data);
        this.id = id;
        this.name = fields.name;
        this.price_cents = fields.price_cents;
        this.quantity = fields.quantity;
    }
}
