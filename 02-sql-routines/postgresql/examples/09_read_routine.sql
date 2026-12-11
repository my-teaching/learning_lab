-- Для набора строк удобнее функция, а не CALL.
CREATE OR REPLACE FUNCTION lab.list_suppliers(p_prefix VARCHAR DEFAULT '')
RETURNS SETOF lab.suppliers LANGUAGE SQL STABLE AS $$ SELECT * FROM lab.suppliers WHERE name LIKE p_prefix||'%' $$;
SELECT * FROM lab.list_suppliers('Лес') ORDER BY id; -- ЛесПром
