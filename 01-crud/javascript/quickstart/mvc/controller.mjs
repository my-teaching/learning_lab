import { ValidationError, NotFoundError } from "./service.mjs";

// Controller принимает действие. View в этом примере — обычная консоль.
export class ProductController {
    constructor(service) {
        this.service = service;
    }

    // Общая обработка ожидаемых ошибок для всех операций.
    run(label, action) {
        try {
            console.log(label + ":", action());
        } catch (error) {
            if (error instanceof ValidationError || error instanceof NotFoundError) {
                console.log(label + ":", error.message);
            } else {
                throw error; // Не выдаём сбой программы за неверный ввод.
            }
        }
    }

    create(data) {
        this.run("Create", () => this.service.create(data));
    }
    getAll() {
        this.run("Read all", () => this.service.getAll());
    }
    getById(id) {
        this.run("Read", () => this.service.getById(id));
    }
    update(id, data) {
        this.run("Update", () => this.service.update(id, data));
    }
    remove(id) {
        this.run("Delete", () => this.service.remove(id));
    }
}
