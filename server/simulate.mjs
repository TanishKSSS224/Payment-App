import { sql } from './configs/neon.js'

// ========================================
// PAYMENT SIMULATION CONTROLLER
// ========================================

export async function simulate(req, res, next) {

    // Extract Order ID

    const { id } = req.params

    // Extract payment method and scenario

    const {

        method,

        scenario

    } = req.body ?? {}

    // Validate payment method and scenario

    if (

        !['UPI', 'CARD'].includes(method) ||

        !['APPROVE', 'DECLINE'].includes(scenario)

    ) {

        return res.status(400).json({

            message: 'Invalid test choice.'

        })

    }

    // Determine payment status

    const status =

        scenario === 'APPROVE'

            ? 'SUCCESS'

            : 'FAILED'

    try {

        // Update only pending orders

        const [saved] = await sql`

            UPDATE public.sandbox_orders

            SET

                status = ${status},

                simulated_method = ${method},

                updated_at = NOW()

            WHERE id = ${id}

            AND status = 'PENDING'

            RETURNING

                id,

                status,

                total_paise AS "totalPaise",

                simulated_method AS method

        `

        // Order successfully updated

        if (saved) {

            return res.status(200).json({

                order: saved

            })

        }

        // Check whether order exists

        const [current] = await sql`

            SELECT

                id,

                status,

                total_paise AS "totalPaise",

                simulated_method AS method

            FROM public.sandbox_orders

            WHERE id = ${id}

        `

        // Order does not exist

        if (!current) {

            return res.status(404).json({

                message: 'Order not found.'

            })

        }

        // Order has already been processed

        return res.status(409).json({

            message: 'Order already processed.',

            order: current

        })

    } catch (error) {

        console.error(

            'Payment simulation error:',

            error.code || error.name

        )

        next(error)

    }

}