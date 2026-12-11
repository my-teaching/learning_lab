CREATE OR REPLACE FUNCTION lab.calculate_total(p_price NUMERIC,p_quantity INTEGER)
RETURNS NUMERIC LANGUAGE SQL IMMUTABLE AS $$ SELECT p_price*p_quantity $$;
SELECT lab.calculate_total(1500,5); -- 7500
SELECT lab.calculate_total(1500,0); -- 0
SELECT lab.calculate_total(NULL,5); -- NULL
