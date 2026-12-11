import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { makeService } from "../composition.mjs";

// Сборка приложения и ввод с клавиатуры.
const service = makeService(process.argv[2] ?? "memory");
const rl = createInterface({ input: stdin, output: stdout });

async function integer(prompt) {
    const text = (await rl.question(prompt)).trim();
    if (!/^\d+$/.test(text) || !Number.isSafeInteger(Number(text))) {
        throw new Error("Введите целое число");
    }
    return Number(text);
}

async function fields() {
    return {
        name: await rl.question("Название: "),
        price_cents: await integer("Цена в копейках: "),
        quantity: await integer("Количество: ")
    };
}

// Каждый пункт меню вызывает одну прикладную операцию.
try {
    while (true) {
        const action = await rl.question("\n1 Список | 2 По ID | 3 Создать | 4 Обновить | 5 Удалить | 6 Поиск | 0 Выход: ");
        if (action === "0") break;
        try {
            if (action === "1") {
                console.table(service.getAll());
            } else if (action === "2") {
                console.log(service.getById(await integer("ID: ")));
            } else if (action === "3") {
                console.log(service.create(await fields()));
            } else if (action === "4") {
                const id = await integer("ID: ");
                service.update(id, await fields());
                console.log("Обновлено");
            } else if (action === "5") {
                const id = await integer("ID: ");
                if (await rl.question("Удалить? y/N: ") === "y") {
                    service.remove(id);
                    console.log("Удалено");
                }
            } else if (action === "6") {
                console.table(service.search(await rl.question("Поиск: ")));
            } else {
                console.log("Неизвестная команда");
            }
        } catch (error) {
            console.error(error.constructor.name, error.message);
        }
    }
} finally {
    rl.close();
}
