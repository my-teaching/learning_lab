import { ProductModel } from "./model.mjs";
import { ProductService } from "./service.mjs";
import { ProductController } from "./controller.mjs";

// Связываем три части программы.
const model = new ProductModel();
const service = new ProductService(model);
const controller = new ProductController(service);

// Начальный ID — 1. Новая лампа получает ID 2.
controller.create({ name: "Лампа", price_cents: 250000, quantity: 5 });
controller.getById(2);
controller.update(2, { quantity: 0 });
controller.remove(2);
controller.getById(2); // Сервис превращает null в понятную ошибку.
controller.remove(2);  // Сервис превращает false в понятную ошибку.
controller.create({ name: "Лампа", price_cents: NaN, quantity: 5 });
controller.update(1, { price_cents: -1 });
controller.getAll(); // Осталась исходная мышь без изменений.
