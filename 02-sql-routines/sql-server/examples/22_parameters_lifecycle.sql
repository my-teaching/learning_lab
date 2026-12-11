CREATE OR ALTER PROCEDURE lab.IncreaseCounter @Value INT OUTPUT,@Step INT=1
AS BEGIN SET @Value=@Value+@Step; END;
GO
DECLARE @V INT=10;
EXEC lab.IncreaseCounter @Value=@V OUTPUT,@Step=2;
SELECT @V AS Value; -- 12
GO
CREATE OR ALTER PROCEDURE lab.StatusDemo @Id INT AS BEGIN IF EXISTS(SELECT 1 FROM lab.Products WHERE Id=@Id) RETURN 0; RETURN 1; END;
GO
DECLARE @Status INT; EXEC @Status=lab.StatusDemo 999999; SELECT @Status AS Status; -- 1
DROP PROCEDURE lab.StatusDemo;
