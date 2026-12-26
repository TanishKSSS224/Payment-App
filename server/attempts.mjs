import { Router } from 'express'

import { randomUUID } from 'node:crypto'

import { sql } from './configs/neon.js'

const router = Router()

// ======================================
// GET PAYMENT ATTEMPT HISTORY
// ======================================

router.get('/:id/attempts', async (req, res, next) => {

    try {

        const [row] = await sql`

            SELECT

                o.id,

                o.status,

                o.attempt_no AS version,

                o.total_paise AS "totalPaise",

                COALESCE(

                    (

                        SELECT json_agg(

                            a ORDER BY a.attempt_no DESC

                        )

                        FROM public.sandbox_attempts a

                        WHERE a.order_id = o.id

                    ),

                    '[]'::json

                ) AS attempts

            FROM public.sandbox_orders o

            WHERE o.id = ${req.params.id}

        `

        if (!row) {

            return res.status(404).json({

                message: 'Order not found'

            })

        }

        return res.status(200).json(row)

    } catch (error) {

        next(error)

    }

})

// ======================================
// START PAYMENT ATTEMPT
// ======================================

router.post('/:id/attempts', async (req, res, next) => {

    const {

        method,

        version

    } = req.body ?? {}

    // Validate request

    if (

        !['UPI', 'CARD'].includes(method) ||

        !Number.isInteger(version) ||

        version < 0 ||

        version > 2147483646

    ) {

        return res.status(400).json({

            message: 'Invalid method or version'

        })

    }

    try {

        const [attempt] = await sql`

            WITH claimed AS (

                UPDATE public.sandbox_orders

                SET

                    status = 'PROCESSING',

                    attempt_no = attempt_no + 1,

                    simulated_method = ${method},

                    updated_at = NOW()

                WHERE id = ${req.params.id}

                AND attempt_no = ${version}

                AND status IN (

                    'PENDING',

                    'FAILED'

                )

                RETURNING

                    id,

                    attempt_no,

                    simulated_method

            )

            INSERT INTO public.sandbox_attempts (

                id,

                order_id,

                attempt_no,

                method,

                status

            )

            SELECT

                ${'txn_' + randomUUID()},

                id,

                attempt_no,

                simulated_method,

                'PROCESSING'

            FROM claimed

            RETURNING *

        `

        if (!attempt) {

            return res.status(409).json({

                message: 'Reload order'

            })

        }

        return res.status(201).json(attempt)

    } catch (error) {

        next(error)

    }

})

// ======================================
// COMPLETE PAYMENT ATTEMPT
// ======================================

router.post(

    '/:id/attempts/:txn/finish',

    async (req, res, next) => {

        const { scenario } = req.body ?? {}

        if (

            !['APPROVE', 'DECLINE'].includes(scenario)

        ) {

            return res.status(400).json({

                message: 'Invalid test outcome'

            })

        }

        const status =

            scenario === 'APPROVE'

                ? 'SUCCESS'

                : 'FAILED'

        try {

            const [attempt] = await sql`

                WITH finished AS (

                    UPDATE public.sandbox_orders o

                    SET

                        status = ${status},

                        updated_at = NOW()

                    FROM public.sandbox_attempts a

                    WHERE o.id = ${req.params.id}

                    AND a.id = ${req.params.txn}

                    AND a.order_id = o.id

                    AND a.attempt_no = o.attempt_no

                    AND o.status = 'PROCESSING'

                    AND a.status = 'PROCESSING'

                    RETURNING a.id AS txn

                )

                UPDATE public.sandbox_attempts

                SET

                    status = ${status},

                    finished_at = NOW()

                WHERE id IN (

                    SELECT txn FROM finished

                )

                RETURNING *

            `

            if (!attempt) {

                return res.status(409).json({

                    message: 'No active attempt'

                })

            }

            return res.status(200).json(attempt)

        } catch (error) {

            next(error)

        }

    }

)

export default router