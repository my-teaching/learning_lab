import { MemoryRepository } from "../classes/memory.mjs";

// На этом шаге источник данных — память. Позже заменим его на SQLite.
export class ProductRepository extends MemoryRepository {}
