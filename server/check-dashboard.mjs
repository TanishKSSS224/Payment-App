import assert from 'node:assert/strict'

import { randomUUID } from 'node:crypto'

const baseURL = 'http://127.0.0.1:3000/api'

let count = 0

function pass(message) {

    count++

    console.log(`PASS ${count}: ${message}`)

}

// Get dashboard data

async function getDashboard(query = '') {

    const response = await fetch(

        baseURL + '/dashboard' + query

    )

    const data = await response.json()

    return {

        status: response.status,

        data: data

    }

}

// Create test order

async function createTestOrder() {

    const response = await fetch(

        baseURL + '/orders',

        {

            method: 'POST',

            headers: {

                'Content-Type': 'application/json',

                'Idempotency-Key': randomUUID()

            },

            body: JSON.stringify({

                quantity: 3

            })

        }

    )

    const data = await response.json()

    assert.equal(response.status, 201)

    return data.order

}

// Run dashboard tests

async function runTests() {

    console.log('----------------------------------------')

    console.log('      TANSI PAY DASHBOARD TESTS')

    console.log('----------------------------------------')

    // Test 1

    const dashboard = await getDashboard()

    assert.equal(dashboard.status, 200)

    assert.equal(dashboard.data.success, true)

    pass('Dashboard API working')

    // Test 2

    assert.ok(

        Number.isInteger(dashboard.data.total)

    )

    assert.ok(dashboard.data.total >= 0)

    pass('Total orders valid')

    // Test 3

    assert.ok(

        dashboard.data.pending <=

        dashboard.data.total

    )

    pass('Pending orders valid')

    // Test 4

    assert.ok(

        dashboard.data.valuePaise >= 0

    )

    assert.ok(

        dashboard.data.paidPaise >= 0

    )

    assert.ok(

        dashboard.data.paidPaise <=

        dashboard.data.valuePaise

    )

    pass('Dashboard amounts valid')

    // Test 5

    assert.ok(

        Array.isArray(dashboard.data.orders)

    )

    pass('Order history is an array')

    // Test 6

    assert.ok(

        dashboard.data.orders.length <= 5

    )

    assert.equal(dashboard.data.limit, 5)

    pass('Pagination limit working')

    // Test 7

    const pending = await getDashboard(

        '?status=PENDING'

    )

    assert.equal(pending.status, 200)

    for (

        let i = 0;

        i < pending.data.orders.length;

        i++

    ) {

        assert.equal(

            pending.data.orders[i].status,

            'PENDING'

        )

    }

    assert.equal(

        pending.data.total,

        pending.data.pending

    )

    pass('Pending status filter working')

    // Test 8

    const invalidStatus = await getDashboard(

        '?status=INVALID'

    )

    assert.equal(invalidStatus.status, 400)

    pass('Invalid status rejected')

    // Test 9

    const invalidPage = await getDashboard(

        '?page=0'

    )

    assert.equal(invalidPage.status, 400)

    pass('Invalid page rejected')

    // Test 10

    const negativePage = await getDashboard(

        '?page=-1'

    )

    assert.equal(negativePage.status, 400)

    pass('Negative page rejected')

    // Test 11

    const order = await createTestOrder()

    assert.ok(order.id)

    pass('Test order created')

    // Test 12

    const search = await getDashboard(

        '?search=' + encodeURIComponent(order.id)

    )

    assert.equal(search.status, 200)

    assert.equal(search.data.total, 1)

    assert.equal(

        search.data.orders[0].id,

        order.id

    )

    pass('Order ID search working')

    // Test 13

    assert.equal(

        search.data.valuePaise,

        150000

    )

    assert.equal(

        search.data.paidPaise,

        0

    )

    assert.equal(

        search.data.pending,

        1

    )

    pass('Filtered summary calculation working')

    // Test 14

    const missing = await getDashboard(

        '?search=' + randomUUID()

    )

    assert.equal(missing.data.total, 0)

    assert.equal(missing.data.orders.length, 0)

    assert.equal(missing.data.valuePaise, 0)

    pass('Empty result handled')

    // Test 15

    const secondPage = await getDashboard(

        '?page=2'

    )

    assert.equal(secondPage.status, 200)

    assert.equal(secondPage.data.page, 2)

    assert.ok(

        secondPage.data.orders.length <= 5

    )

    pass('Second page request working')

    console.log('----------------------------------------')

    console.log('ALL', count, 'DASHBOARD TESTS PASSED')

    console.log('----------------------------------------')

}

runTests().catch((error) => {

    console.error('----------------------------------------')

    console.error('DASHBOARD TEST FAILED')

    console.error(error.message)

    if (error.cause) {

        console.error(error.cause)

    }

    console.error('----------------------------------------')

    process.exitCode = 1

})