CREATE OR REPLACE FUNCTION lab.add_material_row(p_name VARCHAR)
RETURNS SETOF lab.materials LANGUAGE SQL VOLATILE AS $$
    INSERT INTO lab.materials(name,supplier_id,price,quantity) VALUES(p_name,1,0,0) RETURNING *
$$;
SELECT * FROM lab.add_material_row('Демо 12'); -- SELECT здесь меняет данные!
DELETE FROM lab.materials WHERE name='Демо 12';
