-- Minimum schema the script expects.
-- Adapt column names if your existing `orders` table differs.

CREATE TABLE IF NOT EXISTS orders (
    id              SERIAL PRIMARY KEY,
    buyer_email     TEXT NOT NULL,
    buyer_name      TEXT,
    product_name    TEXT NOT NULL,
    quantity        INTEGER NOT NULL DEFAULT 1,
    total_amount    NUMERIC(10, 2) NOT NULL DEFAULT 0,
    status          TEXT NOT NULL DEFAULT 'Pending',  -- Pending | Shipped | Delivered | Cancelled
    delivered_at    TIMESTAMPTZ,
    notified_at     TIMESTAMPTZ,                      -- set by the script after emailing
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Speeds up the polling query
CREATE INDEX IF NOT EXISTS idx_orders_pending_notify
    ON orders (status)
    WHERE status = 'Delivered' AND notified_at IS NULL;
