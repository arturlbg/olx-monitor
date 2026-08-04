CREATE SCHEMA IF NOT EXISTS iphone_poc;

CREATE TABLE IF NOT EXISTS iphone_poc.collection_runs (
    run_id              UUID PRIMARY KEY,
    started_at          TIMESTAMPTZ NOT NULL,
    finished_at         TIMESTAMPTZ,
    status              TEXT NOT NULL CHECK (status IN ('running', 'success', 'empty', 'failed')),
    request_url         TEXT NOT NULL,
    api_request_id      UUID,
    api_sort            TEXT,
    api_results         INTEGER,
    delivery_true       INTEGER,
    rows_received       INTEGER,
    rows_inserted       INTEGER,
    error_message       TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS iphone_poc.olx_ads (
    id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    run_id              UUID NOT NULL REFERENCES iphone_poc.collection_runs(run_id),
    listing_url         TEXT NOT NULL,
    title               TEXT NOT NULL,
    price               NUMERIC(12, 2),
    model               TEXT,
    internal_storage    TEXT,
    color               TEXT,
    battery_health      TEXT,
    condition           TEXT,
    description         TEXT,
    published_at        TIMESTAMPTZ,
    delivery             BOOLEAN NOT NULL,
    city                TEXT,
    state               VARCHAR(2),
    observed_at         TIMESTAMPTZ NOT NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT olx_ads_run_listing_unique UNIQUE (run_id, listing_url),
    CONSTRAINT olx_ads_state_code_check CHECK (state IS NULL OR state ~ '^[A-Z]{2}$')
);

CREATE INDEX IF NOT EXISTS idx_olx_ads_listing_observed
    ON iphone_poc.olx_ads (listing_url, observed_at DESC);

CREATE INDEX IF NOT EXISTS idx_olx_ads_observed_at
    ON iphone_poc.olx_ads (observed_at DESC);

CREATE INDEX IF NOT EXISTS idx_olx_ads_product_price
    ON iphone_poc.olx_ads (model, internal_storage, battery_health, price);

CREATE INDEX IF NOT EXISTS idx_collection_runs_started_at
    ON iphone_poc.collection_runs (started_at DESC);

COMMENT ON TABLE iphone_poc.collection_runs IS 'Execuções horárias da coleta GeckoAPI/OLX';
COMMENT ON TABLE iphone_poc.olx_ads IS 'Snapshots de anúncios da OLX para histórico de preços';
COMMENT ON COLUMN iphone_poc.olx_ads.listing_url IS 'URL pública do anúncio na OLX';
COMMENT ON COLUMN iphone_poc.olx_ads.observed_at IS 'Momento em que o anúncio foi observado pela GeckoAPI';
COMMENT ON COLUMN iphone_poc.olx_ads.description IS 'Não retornada pela PLP; fica nula até eventual enriquecimento PDP';
