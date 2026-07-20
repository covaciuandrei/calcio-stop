-- Migration: add `track_stock_alerts` to products
--
-- Products with track_stock_alerts = FALSE are excluded from the
-- Low Stock Alert and Out of Stock dashboard alerts / counts
-- (e.g. items you're phasing out and don't want to restock).
--
-- Existing products default to TRUE (i.e. they are tracked).
-- Run this once against your Supabase database.

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS track_stock_alerts BOOLEAN NOT NULL DEFAULT TRUE;
