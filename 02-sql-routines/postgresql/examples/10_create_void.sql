CREATE OR REPLACE PROCEDURE lab.add_demo_material(p_name VARCHAR,p_supplier_id INTEGER,p_price NUMERIC,p_quantity INTEGER)
LANGUAGE SQL AS $$ INSERT INTO lab.materials(name,supplier_id,price,quantity) VALUES(p_name,p_supplier_id,p_price,p_quantity) $$;
CALL lab.add_demo_material('Демо 10',1,12,0);
SELECT * FROM lab.materials WHERE name='Демо 10';
DELETE FROM lab.materials WHERE name='Демо 10';
