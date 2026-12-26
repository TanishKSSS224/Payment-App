ALTER TABLE public.sandbox_orders

ADD COLUMN IF NOT EXISTS simulated_method TEXT

CHECK (

    simulated_method IN (

        'UPI',

        'CARD'

    )

);