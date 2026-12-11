-- Выполнять после 01_scalar и 11_create_id.
SELECT version(),current_database(),current_schema(),current_user,pg_typeof(1);
SELECT pg_get_functiondef('lab.calculate_total(numeric,integer)'::regprocedure);
SELECT pg_get_functiondef('lab.add_material_id(character varying)'::regprocedure);
SELECT indexname,indexdef FROM pg_indexes WHERE schemaname='lab';
SELECT pg_get_indexdef(indexrelid) FROM pg_index WHERE indrelid='lab.products'::regclass;
SELECT pg_relation_size('lab.products'),pg_size_pretty(pg_total_relation_size('lab.products'));
SELECT routine_name,routine_type,data_type FROM information_schema.routines WHERE routine_schema='lab' ORDER BY routine_name;
SELECT proname,prokind FROM pg_proc WHERE pronamespace='lab'::regnamespace ORDER BY proname;
