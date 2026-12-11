CREATE OR REPLACE PROCEDURE lab.raise_category_prices(IN p_category_id INTEGER,IN p_percent NUMERIC,OUT p_rows BIGINT)
LANGUAGE plpgsql AS $$ BEGIN
    IF p_percent IS NULL OR p_percent<0 OR p_percent>100 THEN RAISE EXCEPTION 'Некорректный процент'; END IF;
    UPDATE lab.products SET price=round(price*(1+p_percent/100),2) WHERE category_id=p_category_id;
    GET DIAGNOSTICS p_rows=ROW_COUNT;
END; $$;
CALL lab.raise_category_prices(1,0,NULL); -- 2
