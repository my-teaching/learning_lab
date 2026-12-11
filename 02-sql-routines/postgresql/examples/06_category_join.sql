CREATE OR REPLACE FUNCTION lab.products_by_category(p_category_id INTEGER)
RETURNS TABLE(id INTEGER,name VARCHAR,category_name VARCHAR,price NUMERIC)
LANGUAGE SQL STABLE AS $$ SELECT p.id,p.name,c.name,p.price FROM lab.products p JOIN lab.categories c ON c.id=p.category_id WHERE c.id=p_category_id $$;
SELECT * FROM lab.products_by_category(1) ORDER BY id; -- Стол, Стул
