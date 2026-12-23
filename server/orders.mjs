import { randomUUID } from 'node:crypto'

// Temporary order storage

const orders = new Map()

// Temporary idempotency key storage

const requests = new Map()

// ==================================
// CREATE ORDER CONTROLLER
// ==================================

export function createOrder(req, res) {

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

  // Check whether request already exists

  if (key && requests.has(key)) {

    const previousOrderId = requests.get(key)

    const previousOrder = orders.get(previousOrderId)

    // Check whether quantity was changed

    if (previousOrder.quantity !== quantity) {

      return res.status(409).json({

        success: false,

        message: "Use a new key for a new quantity."

      })

    }

    // Return existing order

    return res.status(200).json({

      success: true,

      message: "Existing order returned.",

      order: previousOrder

    })

  }

  // Product price in paise

  const unitPaise = 50000

  // Calculate total amount

  const totalPaise = unitPaise * quantity

  // Generate unique order ID

  const orderId = 'ord_' + randomUUID()

  // Create order object

  const order = {

    id: orderId,

    quantity: quantity,

    unitPaise: unitPaise,

    totalPaise: totalPaise,

    currency: "INR",

    status: "PENDING",

    createdAt: new Date().toISOString()

  }

  // Store order in Map

  orders.set(orderId, order)

  // Store idempotency key

  if (key) {

    requests.set(key, orderId)

  }

  // Display development information

  console.log('----------------------------------------')

  console.log('NEW ORDER CREATED')

  console.log('Order ID:', order.id)

  console.log('Quantity:', order.quantity)

  console.log('Amount:', order.totalPaise / 100, 'INR')

  console.log('Status:', order.status)

  console.log('Created At:', order.createdAt)

  console.log('----------------------------------------')

  // Return successful response

  return res.status(201).json({

    success: true,

    message: "Order created successfully.",

    order: order

  })

}