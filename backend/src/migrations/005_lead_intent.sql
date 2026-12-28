ALTER TABLE leads
  ADD COLUMN IF NOT EXISTS intent varchar(120);
