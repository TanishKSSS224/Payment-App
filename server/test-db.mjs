import 'dotenv/config'

import { neon } from '@neondatabase/serverless'

async function testDatabase() {

    try {

        console.log('----------------------------------------')

        console.log('       TANSI PAY DATABASE TEST')

        console.log('----------------------------------------')

        // Check environment variable

        if (!process.env.DATABASE_URL) {

            throw new Error(
                "DATABASE_URL is missing in .env"
            )

        }

        console.log('DATABASE_URL loaded: Yes')

        // Connect to Neon

        const sql = neon(process.env.DATABASE_URL)

        console.log('Connecting to Neon PostgreSQL...')

        // Test connection

        const result = await sql`

            SELECT
                CURRENT_DATABASE() AS database,
                NOW() AS current_time

        `

        console.log('Database connected successfully')

        console.log('Database:', result[0].database)

        console.log('Database time:', result[0].current_time)

        // Check whether orders table exists

        const table = await sql`

            SELECT
                to_regclass('public.sandbox_orders')
                IS NOT NULL AS table_exists

        `

        if (table[0].table_exists) {

            console.log('Orders table: Available')

            const orders = await sql`

                SELECT COUNT(*) AS total
                FROM public.sandbox_orders

            `

            console.log('Total orders:', orders[0].total)

            console.log('DATABASE TEST PASSED')

        } else {

            console.log('Orders table: Not created yet')

            console.log('Database connection is working.')

            console.log('Execute day5-orders.sql next.')

        }

        console.log('----------------------------------------')

    } catch (error) {

        console.log('----------------------------------------')

        console.error('DATABASE TEST FAILED')

        console.error('Error:', error.message)

        console.error('Code:', error.code || 'Unavailable')

        console.error(
            'Network error:',
            error.cause?.code || 'Unavailable'
        )

        console.log('----------------------------------------')

        process.exitCode = 1

    }

}

testDatabase()