import { test } from "node:test";
import assert from "node:assert/strict";
import { ProductModel } from "../quickstart/mvc/model.mjs";
import { ProductService, ValidationError, NotFoundError } from "../quickstart/mvc/service.mjs";

const lamp = { name: "Лампа", price_cents: 250000, quantity: 5 };

test("Модель: отсутствие записи и пустой список — обычные результаты", () => {
    const model = new ProductModel();
    assert.equal(model.getById(99), null);
    assert.equal(model.update(99, lamp), null);
    assert.equal(model.remove(99), false);
    assert.equal(model.remove(1), true);
    assert.deepEqual(model.getAll(), []);
});

test("Сервис: Create, Read, частичный Update до нуля, Delete", () => {
    const service = new ProductService(new ProductModel());
    const created = service.create(lamp);
    assert.equal(created.id, 2);
    assert.deepEqual(service.getById(2), created);
    assert.deepEqual(service.update(2, { quantity: 0 }), { ...created, quantity: 0 });
    assert.equal(service.remove(2), true);
    assert.throws(() => service.getById(2), NotFoundError);
    assert.throws(() => service.remove(2), NotFoundError);
    assert.throws(() => service.update(2, { quantity: 1 }), NotFoundError);
});

test("Плохой ввод и попытка изменить ID не меняют данные", () => {
    const service = new ProductService(new ProductModel());
    const before = service.getAll();
    for (const price_cents of [NaN, Infinity, -1, "1", null]) {
        assert.throws(() => service.create({ ...lamp, price_cents }), ValidationError);
    }
    assert.throws(() => service.create({ ...lamp, name: "  " }), ValidationError);
    for (const change of [{ quantity: null }, { price_cents: -1 }, { id: 8 }]) {
        assert.throws(() => service.update(1, change), ValidationError);
    }
    assert.throws(() => service.getById(0), ValidationError);
    assert.deepEqual(service.getAll(), before);
    assert.equal(service.create(lamp).id, 2);
});

test("Возвращаемые карточки не дают случайно изменить хранилище", () => {
    const service = new ProductService(new ProductModel());
    service.getById(1).quantity = 99;
    service.getAll()[0].quantity = 99;
    assert.equal(service.getById(1).quantity, 3);
});

test("Технический сбой передаётся выше, а не превращается в false", () => {
    const error = new Error("Хранилище недоступно");
    const service = new ProductService({ getById() { throw error; } });
    assert.throws(() => service.getById(1), thrown => thrown === error);
});
