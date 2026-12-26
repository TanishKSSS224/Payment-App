import { sql } from './configs/neon.js'

export async function getReceipt(req, res, next) {

  try {

    const orderId = req.params.id

    const validId =
      /^ord_[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

    if (!validId.test(orderId)) {

      return res.status(400).json({

        success: false,

        message: 'Invalid order ID.'

      })
    }

    const result = await sql`

      SELECT

        o.id AS "orderId",

        o.quantity,

        o.unit_paise AS "unitPaise",

        o.total_paise AS "totalPaise",

        o.currency,

        o.status,

        a.id AS "transactionId",

        a.method,

        a.finished_at AS "paidAt"

      FROM public.sandbox_orders o

      JOIN public.sandbox_attempts a

      ON o.id = a.order_id

      WHERE o.id = ${orderId}

      AND o.status = 'SUCCESS'

      AND a.status = 'SUCCESS'

      AND a.attempt_no = o.attempt_no

      AND a.finished_at IS NOT NULL

      LIMIT 1

    `

    if (result.length === 0) {

      return res.status(404).json({

        success: false,

        message: 'Successful payment receipt unavailable.'

      })
    }

    const payment = result[0]

    const receipt = {

      receiptId: 'RCP-' + payment.transactionId.slice(4),

      merchant: 'Studio Supply',

      product: 'Design Toolkit',

      orderId: payment.orderId,

      transactionId: payment.transactionId,

      quantity: payment.quantity,

      totalPaise: payment.totalPaise,

      unitPaise: payment.unitPaise,

      currency: payment.currency,

      method: payment.method,

      status: payment.status,

      paidAt: payment.paidAt,

      mode: 'SANDBOX'

    }

    res.set('Cache-Control', 'no-store')

    return res.status(200).json({

      success: true,

      receipt: receipt

    })

  } catch (error) {

    next(error)

  }
}