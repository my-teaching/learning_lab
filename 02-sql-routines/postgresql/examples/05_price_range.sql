CREATE OR REPLACE FUNCTION lab.products_by_price(p_min NUMERIC,p_max NUMERIC)
RETURNS TABLE(id INTEGER,name VARCHAR,price NUMERIC,quantity INTEGER)
LANGUAGE SQL STABLE AS $$ SELECT p.id,p.name,p.price,p.quantity FROM lab.products p WHERE p.price BETWEEN p_min AND p_max $$;
SELECT * FROM lab.products_by_price(1000,3000) ORDER BY id; -- Стул
SELECT * FROM lab.products_by_price(1,2); -- Пустая таблица
