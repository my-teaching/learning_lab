DO $$ BEGIN
    IF current_database() <> 'database_learning_lab' THEN RAISE EXCEPTION 'Не учебная БД'; END IF;
    DROP TABLE IF EXISTS lab.perf_products;
    CREATE TABLE lab.perf_products(id INTEGER PRIMARY KEY,price INTEGER NOT NULL);
    INSERT INTO lab.perf_products SELECT n,n%10000 FROM generate_series(1,50000) AS n;
    CREATE INDEX ix_perf_price ON lab.perf_products(price);
    ANALYZE lab.perf_products;
END $$;
SELECT count(*) FROM lab.perf_products; -- 50000
