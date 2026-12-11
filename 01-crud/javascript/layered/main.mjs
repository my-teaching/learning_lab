import { ProductRepository } from "./repository.mjs";
import { ProductService, BusinessError, NotFoundError } from "./service.mjs";

// Собираем два слоя вручную. Никаких контейнеров не нужно.
const repository = new ProductRepository();
const service = new ProductService(repository);
const product = service.create({ name: "Стол", price_cents: 500000, quantity: 2 });
console.log("Создано:", product);
console.log("Прочитано:", service.getById(product.id));
try {
    service.remove(product.id);
} catch (error) {
    if (!(error instanceof BusinessError)) throw error;
    console.log("Отказ:", error.message);
}
service.update(product.id, { ...product, quantity: 0 });
service.remove(product.id);
try {
    service.getById(product.id);
} catch (error) {
    if (!(error instanceof NotFoundError)) throw error;
    console.log("После удаления:", error.message);
}
console.table(service.getAll());
