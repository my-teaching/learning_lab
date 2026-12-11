import { model } from "./model.mjs";
import { showProducts, showMessage } from "./view.mjs";

// Controller принимает действие, обращается к модели, обновляет представление.
export function createProduct(data) {
    const product = model.create(data);
    showMessage(`Создан товар #${product.id}`);
    return product.id;
}
export function listProducts() {
    showProducts(model.getAll());
}
export function readProduct(id) {
    const product = model.getById(id);
    if (product === null) {
        showMessage("Товар не найден");
    } else {
        showProducts([product]);
    }
}
export function updateProduct(id, data) {
    const updated = model.update(id, data);
    showMessage(updated ? "Товар изменён" : "Товар не найден");
}
export function deleteProduct(id) {
    const deleted = model.remove(id);
    showMessage(deleted ? "Товар удалён" : "Товар не найден");
}
