import { createProduct, listProducts, readProduct, updateProduct, deleteProduct } from "./controller.mjs";

// Имитируем действия пользователя в консоли.
try {
    const id = createProduct({ name: "Стол", price_cents: 500000, quantity: 2 });
    readProduct(id);
    updateProduct(id, { name: "Стол", price_cents: 550000, quantity: 1 });
    listProducts();
    deleteProduct(id);
    readProduct(id);
} catch (error) {
    console.error(error.message);
}
