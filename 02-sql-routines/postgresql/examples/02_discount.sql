CREATE OR REPLACE FUNCTION lab.discount_price(p_price NUMERIC,p_percent NUMERIC DEFAULT 10)
RETURNS NUMERIC LANGUAGE plpgsql IMMUTABLE AS $$
BEGIN
    IF p_price<0 OR p_percent<0 OR p_percent>100 THEN RETURN NULL; END IF;
    RETURN round(p_price*(1-p_percent/100),2);
END; $$;
SELECT lab.discount_price(1000); -- 900.00
SELECT lab.discount_price(1000,110); -- NULL
