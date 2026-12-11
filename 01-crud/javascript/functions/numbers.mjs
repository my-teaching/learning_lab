// 1. Исходные данные. Индексы начинаются с нуля.
const numbers = [10, 20, 30];

// 2. CREATE — добавляем число в конец массива.
function create(value) {
    numbers.push(value);
}

// 3. READ — читаем всё или один элемент по индексу.
function getAll() {
    return [...numbers];
}

function getByIndex(index) {
    if (!Number.isInteger(index) || index < 0 || index >= numbers.length) {
        return undefined;
    }
    return numbers[index];
}

// 4. UPDATE — заменяем значение по индексу.
function update(index, value) {
    if (!Number.isInteger(index) || index < 0 || index >= numbers.length) {
        return false;
    }
    numbers[index] = value;
    return true;
}

// 5. DELETE — удаляем ровно один элемент.
function remove(index) {
    if (!Number.isInteger(index) || index < 0 || index >= numbers.length) {
        return false;
    }
    numbers.splice(index, 1);
    return true;
}

// 6. Проверяем каждую операцию по порядку.
console.log("До изменений:", getAll());             // [10, 20, 30]
create(40);
console.log("После Create:", getAll());             // [10, 20, 30, 40]
console.log("Read:", getByIndex(1));                 // 20
console.log("Update:", update(1, 25), getAll());     // true, [10, 25, 30, 40]
console.log("Delete:", remove(0), getAll());         // true, [25, 30, 40]
console.log("Нет индекса:", getByIndex(99));         // undefined
console.log("Удаление отсутствующего:", remove(99)); // false
