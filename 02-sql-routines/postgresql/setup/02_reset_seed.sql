-- ВНИМАНИЕ: сбрасывает учебные таблицы.
DO $$ BEGIN
    IF current_database() <> 'database_learning_lab' THEN RAISE EXCEPTION 'Не учебная БД'; END IF;
    TRUNCATE lab.product_materials, lab.products, lab.materials, lab.categories, lab.suppliers RESTART IDENTITY;
    INSERT INTO lab.categories(id,name) VALUES
    (1,'Мебель'),
    (2,'Аксессуары');
    PERFORM setval(pg_get_serial_sequence('lab.categories','id'), 2, true);
    INSERT INTO lab.suppliers(id,name,phone) VALUES
    (1,'ЛесПром','+7 000 000-01'),
    (2,'МеталлСнаб','+7 000 000-02');
    PERFORM setval(pg_get_serial_sequence('lab.suppliers','id'), 2, true);
    INSERT INTO lab.products(id,name,category_id,price,quantity) VALUES
    (1,'Стол',1,6500,10),
    (2,'Стул',1,2500,20),
    (3,'Подставка',2,800,15);
    PERFORM setval(pg_get_serial_sequence('lab.products','id'), 3, true);
    INSERT INTO lab.materials(id,name,supplier_id,price,quantity) VALUES
    (1,'Древесина',1,500,120),
    (2,'Металл',2,250,35),
    (3,'Крепёж',2,10,8),
    (4,'Стекло',2,450,15),
    (5,'Краска',1,300,4),
    (6,'Пластик',2,120,8);
    PERFORM setval(pg_get_serial_sequence('lab.materials','id'), 6, true);
    INSERT INTO lab.product_materials(product_id,material_id,quantity) VALUES
    (1,1,4),
    (1,2,2),
    (1,3,12),
    (1,5,1),
    (2,1,2),
    (2,3,4),
    (3,6,2);

    -- Ожидается 3 продукта, 6 материалов, 7 строк состава.

END $$;
