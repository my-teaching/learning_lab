-- Выполнять после 01_scalar и 11_create_id.
EXEC sys.sp_help N'lab.Products';
EXEC sys.sp_helptext N'lab.CalculateTotal';
EXEC sys.sp_helpindex N'lab.Products';
EXEC sys.sp_columns @table_name=N'Products',@table_owner=N'lab';
EXEC sys.sp_tables @table_owner=N'lab';
EXEC sys.sp_stored_procedures @sp_owner=N'lab';
EXEC sys.sp_spaceused N'lab.Products';
SELECT DB_NAME() AS DatabaseName,@@VERSION AS Version,OBJECT_ID('lab.Products') AS ObjectId;
SELECT OBJECT_DEFINITION(OBJECT_ID('lab.CalculateTotal')) AS Definition;
EXEC sys.sp_executesql N'SELECT * FROM lab.Products WHERE Id=@Id',N'@Id INT',@Id=1; -- Стол
