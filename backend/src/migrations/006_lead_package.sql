ALTER TABLE leads
  ADD COLUMN IF NOT EXISTS product_package varchar(120);
