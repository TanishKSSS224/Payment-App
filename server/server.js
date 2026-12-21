import express from 'express'
import cors from 'cors'
import 'dotenv/config'

import { preview } from './checkout.mjs'

// Create Express application
const app = express()

// Port configuration
const PORT = process.env.PORT || 3000

// CORS configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173'
  })
)

// Parse incoming JSON data
app.use(express.json())

// Home route
app.get('/', (req, res) => {

  res.status(200).json({

    success: true,

    message: "Welcome to TANSI Pay",

    version: "1.0.0"

  })

})

// Health check API
app.get('/api/health', (req, res) => {

  res.status(200).json({

    success: true,

    message: "TANSI Pay backend is running",

    status: "ONLINE"

  })

})

// Checkout preview API
app.post('/api/checkout/preview', preview)

// Handle unknown routes
app.use((req, res) => {

  res.status(404).json({

    success: false,

    message: "API route not found"

  })

})

// Handle unexpected errors
app.use((err, req, res, next) => {

  if (res.headersSent) {
    return next(err)
  }

  if (err.type === 'entity.parse.failed') {

    return res.status(400).json({

      success: false,

      message: "Invalid JSON format"

    })

  }

  console.error(err.message)

  res.status(500).json({

    success: false,

    message: "Internal server error"

  })

})

// Start server
app.listen(PORT, () => {

  console.log('--------------------------------')
  console.log('       TANSI PAY SERVER')
  console.log('--------------------------------')

  console.log(`Server running on port ${PORT}`)

  console.log(`Backend: http://localhost:${PORT}`)

  console.log('Health API: Ready')

  console.log('Checkout API: Ready')

  console.log('Mode: Development')

  console.log('--------------------------------')

})