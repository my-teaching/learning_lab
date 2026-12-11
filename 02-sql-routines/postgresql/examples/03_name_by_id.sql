CREATE OR REPLACE FUNCTION lab.product_name(p_id INTEGER)
RETURNS VARCHAR LANGUAGE SQL STABLE AS $$ SELECT name FROM lab.products WHERE id=p_id $$;
SELECT lab.product_name(1),lab.product_name(999999); -- Стол, NULL
