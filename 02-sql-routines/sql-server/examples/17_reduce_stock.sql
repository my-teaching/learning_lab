CREATE OR ALTER PROCEDURE lab.ReduceMaterial @Id INT,@Quantity INT
AS BEGIN
    SET NOCOUNT ON;
    IF @Quantity IS NULL OR @Quantity<=0 THROW 50001,N'Некорректное количество',1;
    UPDATE lab.Materials SET Quantity=Quantity-@Quantity OUTPUT INSERTED.Quantity AS Remaining WHERE Id=@Id AND Quantity>=@Quantity;
    IF @@ROWCOUNT=0 THROW 50002,N'Нет материала или недостаточно остатка',1;
END;
GO
EXEC lab.ReduceMaterial 1,3; -- 117 на исходных данных
UPDATE lab.Materials SET Quantity=Quantity+3 WHERE Id=1;
