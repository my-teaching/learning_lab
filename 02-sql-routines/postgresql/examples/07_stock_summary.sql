CREATE OR REPLACE FUNCTION lab.stock_summary()
RETURNS TABLE(product_count BIGINT,units BIGINT,stock_value NUMERIC)
LANGUAGE SQL STABLE AS $$ SELECT count(*),coalesce(sum(quantity),0),coalesce(sum(price*quantity),0) FROM lab.products $$;
SELECT * FROM lab.stock_summary(); -- 3, 45, 127000
