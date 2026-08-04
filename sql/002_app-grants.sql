-- Execute como proprietário do banco no SQL Editor do Supabase.
-- Crie o usuário olx_app separadamente e nunca versione sua senha.

GRANT USAGE ON SCHEMA iphone_poc TO olx_app;

GRANT SELECT, INSERT, UPDATE
    ON iphone_poc.collection_runs, iphone_poc.olx_ads
    TO olx_app;

GRANT USAGE, SELECT
    ON ALL SEQUENCES IN SCHEMA iphone_poc
    TO olx_app;
