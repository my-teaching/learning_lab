CREATE OR REPLACE FUNCTION lab.set_price(p_id INTEGER,p_price NUMERIC)
RETURNS SETOF lab.products LANGUAGE plpgsql VOLATILE AS $$ BEGIN
    IF p_price IS NULL OR p_price<0 OR p_price='NaN'::numeric THEN RAISE EXCEPTION 'Некорректная цена'; END IF;
    RETURN QUERY UPDATE lab.products p SET price=p_price WHERE p.id=p_id RETURNING p.*;
END; $$;
SELECT * FROM lab.set_price(1,7000); -- Новая строка
SELECT * FROM lab.set_price(1,6500); -- Возвращаем исходную цену после reset
