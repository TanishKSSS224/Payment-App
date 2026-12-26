import assert from 'node:assert/strict'

import { randomUUID } from 'node:crypto'

const api = 'http://127.0.0.1:3000/api'

let count = 0

// ========================================
// DISPLAY SUCCESSFUL TEST
// ========================================

function pass(message) {

    count++

    console.log(`PASS ${count}: ${message}`)

}

// ========================================
// POST REQUEST FUNCTION
// ========================================

async function post(path, body) {

    const response = await fetch(

        api + path,

        {

            method: 'POST',

            headers: {

                'Content-Type': 'application/json',

                'Idempotency-Key': randomUUID()

            },

            body: JSON.stringify(body)

        }

    )

    return [

        response.status,

        await response.json()

    ]

}

// ========================================
// CREATE TEST ORDER
// ========================================

async function create() {

    const [code, data] = await post(

        '/orders',

        {

            quantity: 3

        }

    )

    assert.equal(code, 201)

    assert.ok(data.order.id)

    return data.order.id

}

// ========================================
// PAYMENT REQUEST
// ========================================

function pay(id, method, scenario) {

    return post(

        '/sandbox/orders/' + id,

        {

            method,

            scenario

        }

    )

}

// ========================================
// CHECK DASHBOARD
// ========================================

async function check(id, status, paid) {

    const response = await fetch(

        api +

        '/dashboard?search=' +

        encodeURIComponent(id)

    )

    assert.equal(response.status, 200)

    const data = await response.json()

    assert.equal(data.total, 1)

    assert.equal(

        data.orders[0].status,

        status

    )

    assert.equal(data.pending, 0)

    assert.equal(data.valuePaise, 150000)

    assert.equal(data.paidPaise, paid)

}

// ========================================
// RUN PAYMENT TESTS
// ========================================

async function runTests() {

    console.log('----------------------------------------')

    console.log('       TANSI PAY PAYMENT TESTS')

    console.log('----------------------------------------')

    // Test 1 - Create order

    const firstOrder = await create()

    pass('Order created successfully')

    // Test 2 - Invalid payment method

    const invalidMethod = await pay(

        firstOrder,

        'CASH',

        'APPROVE'

    )

    assert.equal(invalidMethod[0], 400)

    pass('Invalid payment method rejected')

    // Test 3 - Invalid scenario

    const invalidScenario = await pay(

        firstOrder,

        'UPI',

        'PAID'

    )

    assert.equal(invalidScenario[0], 400)

    pass('Invalid scenario rejected')

    // Test 4 - Unknown order

    const unknown = await pay(

        'ord_' + randomUUID(),

        'UPI',

        'APPROVE'

    )

    assert.equal(unknown[0], 404)

    pass('Unknown order handled')

    // Test 5 - Successful UPI

    const [code, data] = await pay(

        firstOrder,

        'UPI',

        'APPROVE'

    )

    assert.equal(code, 200)

    assert.equal(data.order.status, 'SUCCESS')

    pass('UPI approval successful')

    // Test 6 - Verify method

    assert.equal(data.order.method, 'UPI')

    pass('Payment method verified')

    // Test 7 - Verify amount

    assert.equal(

        data.order.totalPaise,

        150000

    )

    pass('Payment amount verified')

    // Test 8 - Duplicate processing

    const duplicate = await pay(

        firstOrder,

        'CARD',

        'DECLINE'

    )

    assert.equal(duplicate[0], 409)

    assert.equal(

        duplicate[1].order.status,

        'SUCCESS'

    )

    pass('Duplicate processing prevented')

    // Test 9 - Successful dashboard value

    await check(

        firstOrder,

        'SUCCESS',

        150000

    )

    pass('Successful dashboard value verified')

    // Test 10 - Failed card payment

    const secondOrder = await create()

    const failed = await pay(

        secondOrder,

        'CARD',

        'DECLINE'

    )

    assert.equal(failed[0], 200)

    assert.equal(

        failed[1].order.status,

        'FAILED'

    )

    pass('Card decline successful')

    // Test 11 - Failed dashboard value

    await check(

        secondOrder,

        'FAILED',

        0

    )

    pass('Failed payment excluded from successful value')

    // Test 12 - Concurrent requests

    const thirdOrder = await create()

    const pair = await Promise.all([

        pay(

            thirdOrder,

            'UPI',

            'APPROVE'

        ),

        pay(

            thirdOrder,

            'CARD',

            'DECLINE'

        )

    ])

    const statuses = [

        pair[0][0],

        pair[1][0]

    ].sort()

    assert.deepEqual(

        statuses,

        [200, 409]

    )

    assert.deepEqual(

        pair[0][1].order,

        pair[1][1].order

    )

    pass('Concurrent payment protection verified')

    console.log('----------------------------------------')

    console.log('ALL', count, 'PAYMENT TESTS PASSED')

    console.log('----------------------------------------')

}

runTests().catch((error) => {

    console.error('----------------------------------------')

    console.error('PAYMENT TEST FAILED')

    console.error(error.message)

    if (error.cause) {

        console.error(error.cause)

    }

    console.error('----------------------------------------')

    process.exitCode = 1

})