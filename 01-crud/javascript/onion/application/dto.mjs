// DTO — только поля, которые получает интерфейс. Не отдаём объект целиком.
export function toProductDto(product) {
    return {
        id: product.id,
        name: product.name,
        price_cents: product.price_cents,
        quantity: product.quantity
    };
}
