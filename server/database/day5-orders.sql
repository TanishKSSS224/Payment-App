CREATE TABLE IF NOT EXISTS public.sandbox_orders (

    id TEXT PRIMARY KEY,

    quantity INTEGER NOT NULL,

    unit_paise INTEGER NOT NULL,

    total_paise INTEGER NOT NULL,

    currency VARCHAR(3) NOT NULL DEFAULT 'INR',

    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',

    idempotency_key TEXT UNIQUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_quantity
        CHECK (quantity BETWEEN 1 AND 5),

    CONSTRAINT valid_unit_price
        CHECK (unit_paise > 0),

    CONSTRAINT valid_total
        CHECK (total_paise = quantity * unit_paise),

    CONSTRAINT valid_currency
        CHECK (currency = 'INR'),

    CONSTRAINT valid_order_status
        CHECK (
            status IN (
                'PENDING',
                'PROCESSING',
                'SUCCESS',
                'FAILED',
                'CANCELLED',
                'REFUNDED'
            )
        )

);

CREATE INDEX IF NOT EXISTS idx_sandbox_orders_created_at
ON public.sandbox_orders (created_at DESC);