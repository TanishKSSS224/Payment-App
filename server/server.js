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

// ========================================
// CREATE EXPRESS APPLICATION
// ========================================

const app = express()

const PORT = Number(process.env.PORT) || 3000

const demoEnabled =

    process.env.NODE_ENV === 'development' &&

    process.env.ENABLE_PAYMENT_DEMO === 'true'

// ========================================
// CORS CONFIGURATION
// ========================================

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

// ========================================
// JSON MIDDLEWARE
// ========================================

app.use(

    express.json({

        limit: '20kb'

    })

)

// ========================================
// HOME API
// ========================================

app.get('/', (req, res) => {

    return res.status(200).json({

        success: true,

        message: 'Welcome to TANSI Pay',

        version: '1.3.0',

        mode: 'SANDBOX'

    })

})

// ========================================
// HEALTH API
// ========================================

app.get('/api/health', (req, res) => {

    return res.status(200).json({

        success: true,

        message: 'TANSI Pay backend is running',

        status: 'ONLINE',

        timestamp: new Date().toISOString()

    })

})

// ========================================
// DATABASE HEALTH API
// ========================================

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

        console.error(

            'Database error:',

            error.code || error.name

        )

        return res.status(503).json({

            success: false,

            database: 'UNAVAILABLE',

            message: 'Database connection failed.'

        })

    }

})

// ========================================
// DAY 3 - CHECKOUT API
// ========================================

app.post(

    '/api/checkout/preview',

    preview

)

// ========================================
// DAY 4 AND 5 - CREATE ORDER
// ========================================

app.post(

    '/api/orders',

    createOrder

)

// ========================================
// DAY 5 - GET ORDER
// ========================================

app.get(

    '/api/orders/:id',

    getOrderById

)

// ========================================
// DAY 6 - MERCHANT DASHBOARD
// ========================================

app.get(

    '/api/dashboard',

    dashboard

)

// ========================================
// DAY 7 - PAYMENT SIMULATION
// ========================================

if (demoEnabled) {

    app.post(

        '/api/sandbox/orders/:id',

        simulate

    )

}

// ========================================
// UNKNOWN ROUTES
// ========================================

app.use((req, res) => {

    return res.status(404).json({

        success: false,

        message: 'API route not found.'

    })

})

// ========================================
// GLOBAL ERROR HANDLER
// ========================================

app.use((err, req, res, next) => {

    if (res.headersSent) {

        return next(err)

    }

    if (err.type === 'entity.parse.failed') {

        return res.status(400).json({

            success: false,

            message: 'Invalid JSON format.'

        })

    }

    if (err.type === 'entity.too.large') {

        return res.status(413).json({

            success: false,

            message: 'Request body is too large.'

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

// ========================================
// START SERVER
// ========================================

async function startServer() {

    try {

        console.log('Connecting to Neon PostgreSQL...')

        const database = await checkDatabase()

        if (!database.table_exists) {

            console.error(

                'Orders table missing. Run day5-orders.sql.'

            )

            process.exitCode = 1

            return

        }

        app.listen(PORT, '127.0.0.1', () => {

            console.log('----------------------------------------')

            console.log('          TANSI PAY SERVER')

            console.log('----------------------------------------')

            console.log(`Server running on port ${PORT}`)

            console.log(`Backend: http://127.0.0.1:${PORT}`)

            console.log('Database: Neon PostgreSQL')

            console.log('Database connection: Successful')

            console.log('Orders table: Available')

            console.log('Health API: Ready')

            console.log('Checkout API: Ready')

            console.log('Order Creation API: Ready')

            console.log('Order Retrieval API: Ready')

            console.log('Merchant Dashboard API: Ready')

            console.log(

                'Payment Simulation API:',

                demoEnabled ? 'Enabled' : 'Disabled'

            )

            console.log('Payment Mode: Sandbox')

            console.log('----------------------------------------')

        })

    } catch (error) {

        console.error('DATABASE CONNECTION FAILED')

        console.error(

            'Error:',

            error.code || error.name

        )

        console.error('Run node test-db.mjs')

        process.exitCode = 1

    }

}

startServer()