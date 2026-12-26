ALTER TABLE public.sandbox_orders

ADD COLUMN IF NOT EXISTS attempt_no INTEGER

NOT NULL DEFAULT 0;


CREATE TABLE IF NOT EXISTS public.sandbox_attempts (

    id TEXT PRIMARY KEY,

    order_id TEXT NOT NULL

        REFERENCES public.sandbox_orders(id),

    attempt_no INTEGER NOT NULL

        CHECK (attempt_no > 0),

    method TEXT NOT NULL

        CHECK (

            method IN (

                'UPI',

                'CARD'

            )

        ),

    status TEXT NOT NULL

        CHECK (

            status IN (

                'PROCESSING',

                'SUCCESS',

                'FAILED'

            )

        ),

    started_at TIMESTAMPTZ NOT NULL

        DEFAULT NOW(),

    finished_at TIMESTAMPTZ,

    UNIQUE (order_id, attempt_no)

);