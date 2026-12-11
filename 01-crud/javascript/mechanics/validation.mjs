// Правило: название не пустое, количество — целое число от нуля.
const products = [];
class ValidationError extends Error {}

function createProduct(name, quantity) {
    if (typeof name !== "string" || name.trim() === "") {
        throw new ValidationError("Введите название");
    }
    if (!Number.isInteger(quantity) || quantity < 0) {
        throw new ValidationError("Количество должно быть целым и неотрицательным");
    }
    const product = { name: name.trim(), quantity };
    products.push(product);
    return { ...product };
}

// Сначала преобразуем ввод, затем проверяем число. Number("") даёт 0!
function parseQuantity(text) {
    if (text.trim() === "") {
        throw new ValidationError("Введите количество");
    }
    return Number(text);
}

// Здесь ловим ошибку: мы знаем, как сообщить о ней пользователю.
for (const input of ["5", "0", "-2", "abc", "", "2.5"]) {
    try {
        const product = createProduct("Клавиатура", parseQuantity(input));
        console.log(JSON.stringify(input), "→", product);
    } catch (error) {
        if (!(error instanceof ValidationError)) {
            throw error;
        }
        console.log(JSON.stringify(input), "→", error.message);
    }
}
console.log("NaN:", Number.isNaN(Number("abc")));
console.log("Сохранено товаров:", products.length); // 2
