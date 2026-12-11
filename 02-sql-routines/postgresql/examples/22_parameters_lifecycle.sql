CREATE OR REPLACE PROCEDURE lab.increase_counter(INOUT p_value INTEGER,IN p_step INTEGER DEFAULT 1)
LANGUAGE plpgsql AS $$ BEGIN p_value:=p_value+p_step; END; $$;
CALL lab.increase_counter(p_value=>10,p_step=>2); -- 12
CREATE OR REPLACE FUNCTION lab.demo_overload(p_value INTEGER) RETURNS INTEGER LANGUAGE SQL IMMUTABLE AS $$ SELECT p_value+1 $$;
CREATE OR REPLACE FUNCTION lab.demo_overload(p_value TEXT) RETURNS TEXT LANGUAGE SQL IMMUTABLE AS $$ SELECT upper(p_value) $$;
SELECT lab.demo_overload(2),lab.demo_overload('abc'::text); -- 3, ABC
DROP FUNCTION lab.demo_overload(integer);
DROP FUNCTION lab.demo_overload(text);
