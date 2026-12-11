CREATE OR REPLACE PROCEDURE lab.check_quantity(p_quantity INTEGER)
LANGUAGE plpgsql AS $$ BEGIN
    IF p_quantity IS NULL OR p_quantity<0 THEN RAISE EXCEPTION 'Количество должно быть неотрицательным' USING ERRCODE='P1001'; END IF;
    RAISE NOTICE 'Quantity: %',p_quantity;
END; $$;
CALL lab.check_quantity(0);
DO $$ BEGIN
    CALL lab.check_quantity(-1);
EXCEPTION WHEN SQLSTATE 'P1001' THEN RAISE NOTICE 'Код: %, причина: %',SQLSTATE,SQLERRM;
END $$;
