CREATE OR REPLACE FUNCTION lab.remove_material(p_id INTEGER)
RETURNS BOOLEAN LANGUAGE plpgsql VOLATILE AS $$ BEGIN
    DELETE FROM lab.materials WHERE id=p_id; RETURN FOUND;
END; $$;
DO $$ DECLARE v_id INTEGER; BEGIN
    INSERT INTO lab.materials(name,supplier_id,price,quantity) VALUES('Демо 15',1,0,0) RETURNING id INTO v_id;
    RAISE NOTICE 'Удалено: %',lab.remove_material(v_id);
    RAISE NOTICE 'Повторно: %',lab.remove_material(v_id);
END $$;
