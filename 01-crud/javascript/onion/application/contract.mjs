// В JavaScript нет interface. Проверяем, что объект имеет нужные методы.
export function checkRepository(repository) {
    const methods = ["create", "getAll", "getById", "search", "update", "remove"];
    for (const name of methods) {
        if (typeof repository?.[name] !== "function") {
            throw new TypeError(`Репозиторий не реализует ${name}`);
        }
    }
    return repository;
}
