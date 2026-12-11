-- Сначала выполните optimization/01_dataset.sql.
CREATE OR REPLACE FUNCTION lab.add_markup(p_price INTEGER) RETURNS INTEGER LANGUAGE SQL IMMUTABLE AS $$ SELECT p_price+100 $$;
CREATE OR REPLACE FUNCTION lab.big_by_price(p_price INTEGER) RETURNS TABLE(id INTEGER,price INTEGER) LANGUAGE SQL STABLE AS $$ SELECT p.id,p.price FROM lab.perf_products p WHERE p.price>=p_price $$;
EXPLAIN (ANALYZE,BUFFERS) SELECT id,price FROM lab.perf_products WHERE price>=9990;
EXPLAIN (ANALYZE,BUFFERS) SELECT id,price FROM lab.perf_products WHERE price+100>=10090;
EXPLAIN (ANALYZE,BUFFERS) SELECT id,price FROM lab.perf_products WHERE lab.add_markup(price)>=10090;
EXPLAIN (ANALYZE,BUFFERS) SELECT * FROM lab.big_by_price(9990);
-- Одинаковые 50 строк, различия плана зависят от оптимизатора.
