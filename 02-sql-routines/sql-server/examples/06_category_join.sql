CREATE OR ALTER FUNCTION lab.ProductsByCategory(@CategoryId INT)
RETURNS TABLE AS RETURN(SELECT p.Id,p.Name,c.Name AS CategoryName,p.Price FROM lab.Products p JOIN lab.Categories c ON c.Id=p.CategoryId WHERE c.Id=@CategoryId);
GO
SELECT * FROM lab.ProductsByCategory(1) ORDER BY Id; -- Стол, Стул
