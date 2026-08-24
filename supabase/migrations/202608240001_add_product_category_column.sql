-- Add the missing 'category' column to the products table.
-- This column is required by the frontend but was not included in the
-- original table definition.

ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'Uncategorized';
