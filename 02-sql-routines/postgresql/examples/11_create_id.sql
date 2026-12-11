CREATE OR REPLACE PROCEDURE lab.add_material_id(IN p_name VARCHAR,OUT p_id INTEGER)
LANGUAGE plpgsql AS $$ BEGIN
    INSERT INTO lab.materials(name,supplier_id,price,quantity) VALUES(p_name,1,0,0) RETURNING id INTO p_id;
END; $$;
CALL lab.add_material_id('Демо 11',NULL); -- OUT возвращается строкой
DELETE FROM lab.materials WHERE name='Демо 11';
