-- PL/pgSQL с двумя RETURN QUERY. Это не отдельный тип MSTVF в PostgreSQL.
CREATE OR REPLACE FUNCTION lab.stock_labels(p_threshold INTEGER)
RETURNS TABLE(id INTEGER,name VARCHAR,stock_label TEXT)
LANGUAGE plpgsql STABLE AS $$ BEGIN
    RETURN QUERY SELECT p.id,p.name,'Мало'::text FROM lab.products p WHERE p.quantity<p_threshold;
    RETURN QUERY SELECT p.id,p.name,'Достаточно'::text FROM lab.products p WHERE p.quantity>=p_threshold;
END; $$;
SELECT * FROM lab.stock_labels(15) ORDER BY id;
