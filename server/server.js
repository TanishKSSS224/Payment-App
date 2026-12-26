import express from 'express'

import cors from 'cors'

import 'dotenv/config'

import { preview } from './checkout.mjs'

import {
    createOrder,
    getOrderById
} from './orders.mjs'

import {
    checkDatabase
} from './configs/neon.js'

import { dashboard } from './dashboard.mjs'

import { simulate } from './simulate.mjs'

import attempts from './attempts.mjs'

import { getReceipt } from './receipt.mjs'

// ======================================
// EXPRESS APPLICATION
// ======================================

const app = express()

const PORT = Number(process.env.PORT) || 3000

const demoEnabled =
    process.env.NODE_ENV === 'development' &&
    process.env.ENABLE_PAYMENT_DEMO === 'true'

// ======================================
// CORS CONFIGURATION
// ======================================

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

// ======================================
// JSON BODY PARSER
// ======================================

app.use(

    express.json({

        limit: '20kb'

    })

)

// ======================================
// HOME ROUTE
// ======================================

app.get('/', (req, res) => {

    res.status(200).json({

        success: true,

        message: 'Welcome to TANSI Pay',

        version: '1.5.0',

        mode: 'SANDBOX'

    })

})

// ======================================
// HEALTH API
// ======================================

app.get('/api/health', (req, res) => {

    res.status(200).json({

        success: true,

        status: 'ONLINE',

        message: 'TANSI Pay backend is running',

        timestamp: new Date().toISOString()

    })

})

// ======================================
// DATABASE HEALTH API
// ======================================

app.get('/api/db-health', async (req, res) => {

    try {

        const database = await checkDatabase()

        if (!database.table_exists) {

            return res.status(503).json({

                success: false,

                message: 'Orders table unavailable.'

            })

        }

        return res.status(200).json({

            success: true,

            database: 'CONNECTED',

            ordersTable: 'AVAILABLE',

            timestamp: new Date().toISOString()

        })

    } catch (error) {

        console.error(error.code || error.name)

        return res.status(503).json({

            success: false,

            database: 'UNAVAILABLE'

        })

    }

})

// ======================================
// DAY 3 - CHECKOUT PREVIEW
// ======================================

app.post(

    '/api/checkout/preview',

    preview

)

// ======================================
// DAY 4 AND DAY 5 - ORDER MANAGEMENT
// ======================================

// Create a new order

app.post(

    '/api/orders',

    createOrder

)

// Get order using order ID

app.get(

    '/api/orders/:id',

    getOrderById

)

// ======================================
// DAY 6 - MERCHANT DASHBOARD
// ======================================

app.get(

    '/api/dashboard',

    dashboard

)

// ======================================
// DAY 7, DAY 8 AND DAY 9
// PAYMENT SANDBOX
// ======================================

if (demoEnabled) {

    // ----------------------------------
    // DAY 7 - PAYMENT SIMULATION
    // ----------------------------------

    app.post(

        '/api/sandbox/orders/:id',

        simulate

    )

    // ----------------------------------
    // DAY 8 - PAYMENT ATTEMPTS
    // ----------------------------------

    app.use(

        '/api/sandbox/orders',

        attempts

    )

    // ----------------------------------
    // DAY 9 - DIGITAL PAYMENT RECEIPT
    // ----------------------------------

    app.get(

        '/api/orders/:id/receipt',

        getReceipt

    )

}

// ======================================
// UNKNOWN ROUTES
// ======================================

app.use((req, res) => {

    res.status(404).json({

        success: false,

        message: 'API route not found.'

    })

})

// ======================================
// GLOBAL ERROR HANDLING
// ======================================

app.use((err, req, res, next) => {

    if (res.headersSent) {

        return next(err)

    }

    // Invalid JSON

    if (err.type === 'entity.parse.failed') {

        return res.status(400).json({

            success: false,

            message: 'Invalid JSON format.'

        })

    }

    // Request body too large

    if (err.type === 'entity.too.large') {

        return res.status(413).json({

            success: false,

            message: 'Request body too large.'

        })

    }

    console.error(

        'Server error:',

        err.code || err.name

    )

    return res.status(500).json({

        success: false,

        message: 'Internal server error.'

    })

})

// ======================================
// START SERVER
// ======================================

async function startServer() {

    try {

        console.log('Connecting to Neon PostgreSQL...')

        const database = await checkDatabase()

        if (!database.table_exists) {

            console.error('Orders table missing.')

            process.exitCode = 1

            return

        }

        app.listen(PORT, '127.0.0.1', () => {

            console.log('----------------------------------------')

            console.log('          TANSI PAY SERVER')

            console.log('----------------------------------------')

            console.log(`Server running on port ${PORT}`)

            console.log('Version: 1.5.0')

            console.log('Database: Neon PostgreSQL')

            console.log('Database connection: Successful')

            console.log('Health API: Ready')

            console.log('Checkout API: Ready')

            console.log('Order API: Ready')

            console.log('Dashboard API: Ready')

            console.log(

                'Payment Simulation:',

                demoEnabled ? 'Enabled' : 'Disabled'

            )

            console.log(

                'Payment Attempts:',

                demoEnabled ? 'Enabled' : 'Disabled'

            )

            console.log(

                'Digital Receipt API:',

                demoEnabled ? 'Enabled' : 'Disabled'

            )

            console.log('Payment Mode: Sandbox')

            console.log('----------------------------------------')

        })

    } catch (error) {

        console.error('DATABASE CONNECTION FAILED')

        console.error(error.code || error.name)

        process.exitCode = 1

    }

}

startServer()