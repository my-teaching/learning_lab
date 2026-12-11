CREATE OR REPLACE PROCEDURE lab.change_quantity(IN p_id INTEGER,IN p_quantity INTEGER,OUT p_rows BIGINT)
LANGUAGE plpgsql AS $$ BEGIN
    UPDATE lab.products SET quantity=p_quantity WHERE id=p_id;
    GET DIAGNOSTICS p_rows=ROW_COUNT;
END; $$;
CALL lab.change_quantity(999999,0,NULL); -- 0
CALL lab.change_quantity(1,10,NULL); -- 1
