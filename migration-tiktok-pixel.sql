-- Adiciona o TikTok Pixel por mentorado (idempotente).
-- Aplicar no Supabase SQL Editor caso o deploy rode antes da coluna existir.
ALTER TABLE "Mentorado" ADD COLUMN IF NOT EXISTS "tiktokPixelId" TEXT;
