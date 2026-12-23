import assert from 'node:assert/strict'

import { randomUUID } from 'node:crypto'

import { sql } from './configs/neon.js'

const baseURL = 'http://localhost:3000/api'

const key = randomUUID()

let passed = 0

function pass(message) {

    passed++

    console.log(`PASS ${passed}: ${message}`)

}

async function createOrder(quantity, requestKey) {

    const response = await fetch(

        baseURL + '/orders',

        {

            method: 'POST',

            headers: {

                'Content-Type': 'application/json',

                'Idempotency-Key': requestKey

            },

            body: JSON.stringify({

                quantity: quantity

            })

        }

    )

    const data = await response.json()

    return {

        status: response.status,

        data: data

    }

}

async function runTests() {

    console.log('----------------------------------------')

    console.log('     TANSI PAY DATABASE API TESTS')

    console.log('----------------------------------------')

    // Test 1 - Database connection

    const health = await fetch(

        baseURL + '/db-health'

    )

    assert.equal(health.status, 200)

    const healthData = await health.json()

    assert.equal(healthData.database, 'CONNECTED')

    pass('Database connection')

    // Test 2 - Create order

    const first = await createOrder(3, key)

    assert.equal(first.status, 201)

    assert.equal(first.data.success, true)

    const order = first.data.order

    assert.ok(order.id)

    pass('Order creation')

    // Test 3 - Correct amount

    assert.equal(order.totalPaise, 150000)

    assert.equal(order.status, 'PENDING')

    assert.equal(order.currency, 'INR')

    pass('Amount and status validation')

    // Test 4 - Check database record

    const rows = await sql`

        SELECT *

        FROM public.sandbox_orders

        WHERE id = ${order.id}

    `

    assert.equal(rows.length, 1)

    assert.equal(rows[0].quantity, 3)

    assert.equal(rows[0].total_paise, 150000)

    pass('Order saved in PostgreSQL')

    // Test 5 - Get order by ID

    const getResponse = await fetch(

        baseURL + '/orders/' + order.id

    )

    assert.equal(getResponse.status, 200)

    const getData = await getResponse.json()

    assert.equal(getData.order.id, order.id)

    assert.equal(getData.order.totalPaise, 150000)

    pass('Order retrieval by ID')

    // Test 6 - Duplicate request

    const duplicate = await createOrder(3, key)

    assert.equal(duplicate.status, 200)

    assert.equal(duplicate.data.order.id, order.id)

    pass('Duplicate prevention')

    // Test 7 - Conflicting quantity

    const conflict = await createOrder(4, key)

    assert.equal(conflict.status, 409)

    pass('Conflicting quantity rejected')

    // Test 8 - Verify only one row exists

    const count = await sql`

        SELECT COUNT(*) AS total

        FROM public.sandbox_orders

        WHERE idempotency_key = ${key}

    `

    assert.equal(Number(count[0].total), 1)

    pass('Only one database record exists')

    // Test 9 - Invalid quantity

    const invalid = await createOrder(

        10,

        randomUUID()

    )

    assert.equal(invalid.status, 400)

    pass('Invalid quantity rejected')

    // Test 10 - Unknown order

    const unknown = await fetch(

        baseURL + '/orders/ord_' + randomUUID()

    )

    assert.equal(unknown.status, 404)

    pass('Unknown order handled')

    // Test 11 - Invalid ID format

    const invalidId = await fetch(

        baseURL + '/orders/abc'

    )

    assert.equal(invalidId.status, 400)

    pass('Invalid order ID rejected')

    // Test 12 - Concurrent duplicate requests

    const concurrentKey = randomUUID()

    const results = await Promise.all([

        createOrder(2, concurrentKey),

        createOrder(2, concurrentKey)

    ])

    const statuses = [

        results[0].status,

        results[1].status

    ].sort()

    assert.deepEqual(statuses, [200, 201])

    assert.equal(

        results[0].data.order.id,

        results[1].data.order.id

    )

    const concurrentRows = await sql`

        SELECT COUNT(*) AS total

        FROM public.sandbox_orders

        WHERE idempotency_key = ${concurrentKey}

    `

    assert.equal(

        Number(concurrentRows[0].total),

        1

    )

    pass('Concurrent duplicate requests prevented')

    console.log('----------------------------------------')

    console.log('ALL', passed, 'DATABASE TESTS PASSED')

    console.log('----------------------------------------')

}

runTests().catch((error) => {

    console.error('----------------------------------------')

    console.error('DATABASE TEST FAILED')

    console.error(error.message)

    console.error('----------------------------------------')

    process.exitCode = 1

})