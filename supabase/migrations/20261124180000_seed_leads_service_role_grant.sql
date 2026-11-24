-- Tabelas criadas no SQL Editor não recebem grants da Data API automaticamente
-- (ver 20260917160000_data_api_grants.sql). Sem isto, a Vercel Function
-- api/seed-capture.ts recebe "permission denied" ao gravar o lead.
grant select, insert, update, delete on table public.seed_leads to service_role;
