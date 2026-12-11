CREATE OR REPLACE PROCEDURE lab.reduce_material(IN p_id INTEGER,IN p_quantity INTEGER,OUT p_remaining INTEGER)
LANGUAGE plpgsql AS $$ BEGIN
    IF p_quantity IS NULL OR p_quantity<=0 THEN RAISE EXCEPTION 'Некорректное количество'; END IF;
    UPDATE lab.materials SET quantity=quantity-p_quantity WHERE id=p_id AND quantity>=p_quantity RETURNING quantity INTO p_remaining;
    IF NOT FOUND THEN RAISE EXCEPTION 'Нет материала или недостаточно остатка'; END IF;
END; $$;
CALL lab.reduce_material(1,3,NULL); -- 117
UPDATE lab.materials SET quantity=quantity+3 WHERE id=1;
