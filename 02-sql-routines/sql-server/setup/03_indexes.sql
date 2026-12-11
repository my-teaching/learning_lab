IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('lab.Products') AND name='IX_Products_Price') CREATE INDEX IX_Products_Price ON lab.Products(Price);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('lab.Materials') AND name='IX_Materials_Supplier') CREATE INDEX IX_Materials_Supplier ON lab.Materials(SupplierId);
