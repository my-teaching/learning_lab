CREATE OR REPLACE FUNCTION lab.product_exists(p_id INTEGER)
RETURNS BOOLEAN LANGUAGE SQL STABLE AS $$ SELECT EXISTS(SELECT 1 FROM lab.products WHERE id=p_id) $$;
SELECT lab.product_exists(1),lab.product_exists(999999); -- true, false
