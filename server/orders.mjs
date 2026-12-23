import { randomUUID } from 'node:crypto'

import { sql } from './configs/neon.js'

// ========================================
// FORMAT DATABASE ORDER
// ========================================

function formatOrder(row) {

    return {

        id: row.id,

        quantity: row.quantity,

        unitPaise: row.unit_paise,

        totalPaise: row.total_paise,

        currency: row.currency,

        status: row.status,

        createdAt: row.created_at,

        updatedAt: row.updated_at

    }

}

// ========================================
// CREATE ORDER
// ========================================

export async function createOrder(req, res) {

    try {

        // Extract quantity

        const quantity = req.body?.quantity

        // Validate quantity

        if (

            !Number.isInteger(quantity) ||

            quantity < 1 ||

            quantity > 5

        ) {

            return res.status(400).json({

                success: false,

                message: "Enter a whole number from 1 to 5."

            })

        }

        // Read idempotency key

        const key = req.get('Idempotency-Key')

        // Validate key if supplied

        if (

            key !== undefined &&

            (
                key.trim().length === 0 ||

                key.length > 128
            )

        ) {

            return res.status(400).json({

                success: false,

                message: "Invalid idempotency key."

            })

        }

        // Product price in paise

        const unitPaise = 50000

        // Calculate total amount

        const totalPaise = unitPaise * quantity

        // Generate unique order ID

        const orderId = 'ord_' + randomUUID()

        // Insert order into PostgreSQL

        const inserted = await sql`

            INSERT INTO public.sandbox_orders (

                id,

                quantity,

                unit_paise,

                total_paise,

                currency,

                status,

                idempotency_key

            )

            VALUES (

                ${orderId},

                ${quantity},

                ${unitPaise},

                ${totalPaise},

                'INR',

                'PENDING',

                ${key ?? null}

            )

            ON CONFLICT (idempotency_key)

            DO NOTHING

            RETURNING *

        `

        // New order created

        if (inserted.length > 0) {

            const order = formatOrder(inserted[0])

            console.log('----------------------------------------')

            console.log('NEW ORDER SAVED IN DATABASE')

            console.log('Order ID:', order.id)

            console.log('Quantity:', order.quantity)

            console.log('Amount:', order.totalPaise / 100)

            console.log('Status:', order.status)

            console.log('----------------------------------------')

            return res.status(201).json({

                success: true,

                message: "Order created successfully.",

                order: order

            })

        }

        // Retrieve previous order for duplicate request

        const existing = await sql`

            SELECT *

            FROM public.sandbox_orders

            WHERE idempotency_key = ${key}

            LIMIT 1

        `

        // Handle unexpected missing order

        if (existing.length === 0) {

            return res.status(503).json({

                success: false,

                message: "Unable to retrieve order. Retry with the same key."

            })

        }

        const previousOrder = existing[0]

        // Check conflicting quantity

        if (previousOrder.quantity !== quantity) {

            return res.status(409).json({

                success: false,

                message: "Use a new key for a new quantity."

            })

        }

        // Return previously created order

        return res.status(200).json({

            success: true,

            message: "Existing order returned.",

            order: formatOrder(previousOrder)

        })

    } catch (error) {

        console.error(
            "Create order database error:",
            error.code || error.name
        )

        return res.status(500).json({

            success: false,

            message: "Unable to create order. Please retry."

        })

    }

}

// ========================================
// GET ORDER BY ID
// ========================================

export async function getOrderById(req, res) {

    try {

        const orderId = req.params.id

        // Validate order ID format

        const pattern =
            /^ord_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

        if (!pattern.test(orderId)) {

            return res.status(400).json({

                success: false,

                message: "Invalid order ID format."

            })

        }

        // Find order in PostgreSQL

        const result = await sql`

            SELECT *

            FROM public.sandbox_orders

            WHERE id = ${orderId}

            LIMIT 1

        `

        // Order does not exist

        if (result.length === 0) {

            return res.status(404).json({

                success: false,

                message: "Order not found."

            })

        }

        // Return order details

        return res.status(200).json({

            success: true,

            message: "Order retrieved successfully.",

            order: formatOrder(result[0])

        })

    } catch (error) {

        console.error(
            "Get order database error:",
            error.code || error.name
        )

        return res.status(500).json({

            success: false,

            message: "Unable to retrieve order."

        })

    }

}