CREATE OR ALTER PROCEDURE lab.RemoveMaterial @Id INT,@Success BIT OUTPUT
AS BEGIN
    SET NOCOUNT ON;
    DELETE FROM lab.Materials WHERE Id=@Id;
    SET @Success=CASE WHEN @@ROWCOUNT>0 THEN 1 ELSE 0 END;
END;
GO
INSERT INTO lab.Materials(Name,SupplierId,Price,Quantity) VALUES(N'Демо 15',1,0,0);
DECLARE @Id INT=CONVERT(INT,SCOPE_IDENTITY()),@Success BIT;
EXEC lab.RemoveMaterial @Id,@Success OUTPUT;
SELECT @Success AS Success; -- 1
EXEC lab.RemoveMaterial @Id,@Success OUTPUT;
SELECT @Success AS Success; -- 0
