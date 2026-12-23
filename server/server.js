import express from 'express'
import cors from 'cors'
import 'dotenv/config'

import { preview } from './checkout.mjs'
import { createOrder } from './orders.mjs'

// Create Express application

const app = express()

// Port configuration

const PORT = process.env.PORT || 3000

// CORS configuration

app.use(

  cors({

    origin:
      process.env.CLIENT_URL ||
      'http://localhost:5173',

    methods: [
      'GET',
      'POST',
      'OPTIONS'
    ],

    allowedHeaders: [
      'Content-Type',
      'Idempotency-Key'
    ]

  })

)

// Parse incoming JSON data

app.use(express.json())

// ==================================
// HOME API
// ==================================

app.get('/', (req, res) => {

  res.status(200).json({

    success: true,

    message: "Welcome to TANSI Pay",

    version: "1.0.0",

    mode: "SANDBOX"

  })

})

// ==================================
// HEALTH CHECK API
// ==================================

app.get('/api/health', (req, res) => {

  res.status(200).json({

    success: true,

    message: "TANSI Pay backend is running",

    status: "ONLINE",

    timestamp: new Date().toISOString()

  })

})

// ==================================
// DAY 3 - CHECKOUT PREVIEW API
// ==================================

app.post(
  '/api/checkout/preview',
  preview
)

// ==================================
// DAY 4 - ORDER CREATION API
// ==================================

app.post(
  '/api/orders',
  createOrder
)

// ==================================
// HANDLE UNKNOWN ROUTES
// ==================================

app.use((req, res) => {

  res.status(404).json({

    success: false,

    message: "API route not found"

  })

})

// ==================================
// GLOBAL ERROR HANDLER
// ==================================

app.use((err, req, res, next) => {

  if (res.headersSent) {

    return next(err)

  }

  // Handle invalid JSON

  if (err.type === 'entity.parse.failed') {

    return res.status(400).json({

      success: false,

      message: "Invalid JSON format"

    })

  }

  // Handle unexpected errors

  console.error("Server Error:", err.message)

  return res.status(500).json({

    success: false,

    message: "Internal server error"

  })

})

// ==================================
// START SERVER
// ==================================

app.listen(PORT, () => {

  console.log('----------------------------------------')

  console.log('          TANSI PAY SERVER')

  console.log('----------------------------------------')

  console.log(`Server running on port ${PORT}`)

  console.log(`Backend: http://localhost:${PORT}`)

  console.log('Health API: Ready')

  console.log('Checkout Preview API: Ready')

  console.log('Order Creation API: Ready')

  console.log('Storage: In-Memory Map')

  console.log('Payment Mode: Sandbox')

  console.log('Environment: Development')

  console.log('----------------------------------------')

})