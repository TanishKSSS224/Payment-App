import 'dotenv/config'

import { neon } from '@neondatabase/serverless'

// Read database connection string

const databaseURL = process.env.DATABASE_URL?.trim()

// Check whether DATABASE_URL exists

if (!databaseURL) {

    throw new Error(
        "DATABASE_URL is missing in server/.env"
    )

}

// Validate connection string format

let parsedURL

try {

    parsedURL = new URL(databaseURL)

} catch {

    throw new Error(
        "DATABASE_URL is not a valid URL."
    )

}

// Check PostgreSQL protocol

if (
    parsedURL.protocol !== 'postgresql:' &&
    parsedURL.protocol !== 'postgres:'
) {

    throw new Error(
        "DATABASE_URL must start with postgresql:// or postgres://"
    )

}

// Create Neon SQL query function

export const sql = neon(databaseURL)

// Test database connection

export async function checkDatabase() {

    const result = await sql`

        SELECT

            CURRENT_DATABASE() AS database,

            NOW() AS current_time,

            to_regclass(
                'public.sandbox_orders'
            ) IS NOT NULL AS table_exists

    `

    return result[0]

}