import assert from 'node:assert/strict'

import { randomUUID } from 'node:crypto'

const api = 'http://127.0.0.1:3000/api'

let count = 0

function pass(message) {

    count++

    console.log(`PASS ${count}: ${message}`)

}

// ======================================
// REUSABLE API FUNCTION
// ======================================

async function call(path, body) {

    const response = await fetch(

        api + path,

        body

            ? {

                method: 'POST',

                headers: {

                    'Content-Type': 'application/json',

                    'Idempotency-Key': randomUUID()

                },

                body: JSON.stringify(body)

            }

            : {}

    )

    return {

        code: response.status,

        data: await response.json()

    }

}

// ======================================
// RUN DAY 8 TESTS
// ======================================

async function runTests() {

    console.log('---------------------------------------')

    console.log('     TANSI PAY DAY 8 TESTING')

    console.log('---------------------------------------')

    // Test 1

    const created = await call(

        '/orders',

        { quantity: 3 }

    )

    assert.equal(created.code, 201)

    const id = created.data.order.id

    pass('Order created')

    const path =

        '/sandbox/orders/' +

        id +

        '/attempts'

    function start(version) {

        return call(path, {

            method: 'UPI',

            version: version

        })

    }

    function finish(txn, scenario) {

        return call(

            path + '/' + txn + '/finish',

            { scenario: scenario }

        )

    }

    // Test 2

    const invalid = await call(path, {

        method: 'CASH',

        version: 0

    })

    assert.equal(invalid.code, 400)

    pass('Invalid method rejected')

    // Test 3

    const pair = await Promise.all([

        start(0),

        start(0)

    ])

    const codes = pair.map(

        result => result.code

    ).sort()

    assert.deepEqual(codes, [201, 409])

    pass('Concurrent starts handled')

    const first = pair.find(

        result => result.code === 201

    ).data

    // Test 4

    const processing = await call(path)

    assert.equal(

        processing.data.status,

        'PROCESSING'

    )

    pass('Processing state verified')

    // Test 5

    const decline = await finish(

        first.id,

        'DECLINE'

    )

    assert.equal(decline.code, 200)

    assert.equal(decline.data.status, 'FAILED')

    pass('Payment declined')

    // Test 6

    const oldVersion = await start(0)

    assert.equal(oldVersion.code, 409)

    pass('Old version rejected')

    // Test 7

    const retry = await call(path, {

        method: 'CARD',

        version: 1

    })

    assert.equal(retry.code, 201)

    pass('Card retry created')

    // Test 8

    assert.notEqual(

        first.id,

        retry.data.id

    )

    pass('Unique transaction ID generated')

    // Test 9

    const oldAttempt = await finish(

        first.id,

        'APPROVE'

    )

    assert.equal(oldAttempt.code, 409)

    pass('Old transaction rejected')

    // Test 10

    const approved = await finish(

        retry.data.id,

        'APPROVE'

    )

    assert.equal(approved.code, 200)

    assert.equal(

        approved.data.status,

        'SUCCESS'

    )

    pass('Retry approved')

    // Test 11

    const duplicate = await finish(

        retry.data.id,

        'DECLINE'

    )

    assert.equal(duplicate.code, 409)

    pass('Duplicate result rejected')

    // Test 12

    const repeated = await start(2)

    assert.equal(repeated.code, 409)

    pass('Successful order protected')

    // Test 13

    const history = await call(path)

    assert.equal(

        history.data.status,

        'SUCCESS'

    )

    assert.equal(

        history.data.attempts.length,

        2

    )

    pass('Transaction history verified')

    // Test 14

    const statuses =

        history.data.attempts.map(

            attempt => attempt.status

        )

    assert.deepEqual(

        statuses,

        ['SUCCESS', 'FAILED']

    )

    pass('Attempt history order verified')

    // Test 15

    const dashboard = await call(

        '/dashboard?search=' + id

    )

    assert.equal(dashboard.data.total, 1)

    assert.equal(

        dashboard.data.paidPaise,

        150000

    )

    pass('Dashboard amount verified')

    console.log('---------------------------------------')

    console.log('ALL', count, 'DAY 8 TESTS PASSED')

    console.log('Order ID:', id)

    console.log('---------------------------------------')

}

runTests().catch((error) => {

    console.error('DAY 8 TEST FAILED')

    console.error(error.message)

    if (error.cause) {

        console.error(error.cause)

    }

    process.exitCode = 1

})
