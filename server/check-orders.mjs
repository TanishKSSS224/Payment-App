import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'

const url = 'http://localhost:3000/api/orders'

const key = randomUUID()

let count = 0

// ==================================
// REUSABLE TEST FUNCTION
// ==================================

async function post(body, expectedStatus, token) {

  const headers = {

    'Content-Type': 'application/json'

  }

  if (token) {

    headers['Idempotency-Key'] = token

  }

  const response = await fetch(url, {

    method: 'POST',

    headers: headers,

    body: JSON.stringify(body)

  })

  const data = await response.json()

  // Verify HTTP status

  assert.equal(

    response.status,

    expectedStatus,

    JSON.stringify(body)

  )

  // Verify success field

  assert.equal(

    data.success,

    response.ok

  )

  count++

  console.log(

    "PASS",

    count,

    "|",

    JSON.stringify(body),

    "| HTTP",

    response.status

  )

  return data.order

}

// ==================================
// RUN TESTS
// ==================================

async function runTests() {

  console.log('----------------------------------------')

  console.log('       TANSI PAY ORDER API TEST')

  console.log('----------------------------------------')

  // Test 1 - Valid order

  const firstOrder = await post(

    {

      quantity: 3,

      unitPaise: 1,

      totalPaise: 1,

      status: 'PAID',

      currency: 'USD'

    },

    201,

    key

  )

  assert.match(firstOrder.id, /^ord_.+/)

  assert.equal(firstOrder.quantity, 3)

  assert.equal(firstOrder.unitPaise, 50000)

  assert.equal(firstOrder.totalPaise, 150000)

  assert.equal(firstOrder.currency, 'INR')

  assert.equal(firstOrder.status, 'PENDING')

  assert.ok(

    Number.isFinite(

      Date.parse(firstOrder.createdAt)

    )

  )

  // Test 2 - Duplicate request

  const duplicateOrder = await post(

    { quantity: 3 },

    200,

    key

  )

  assert.deepEqual(

    duplicateOrder,

    firstOrder

  )

  // Test 3 - Same key with different quantity

  await post(

    { quantity: 2 },

    409,

    key

  )

  // Test 4 - New order

  const secondOrder = await post(

    { quantity: 3 },

    201,

    randomUUID()

  )

  assert.notEqual(

    firstOrder.id,

    secondOrder.id

  )

  // Test 5 - Minimum valid quantity

  const minimumOrder = await post(

    { quantity: 1 },

    201

  )

  assert.equal(

    minimumOrder.totalPaise,

    50000

  )

  // Test 6 - Maximum valid quantity

  const maximumOrder = await post(

    { quantity: 5 },

    201

  )

  assert.equal(

    maximumOrder.totalPaise,

    250000

  )

  // Test 7 - Zero quantity

  await post(

    { quantity: 0 },

    400

  )

  // Test 8 - Quantity greater than 5

  await post(

    { quantity: 6 },

    400

  )

  // Test 9 - Decimal quantity

  await post(

    { quantity: 1.5 },

    400

  )

  // Test 10 - String quantity

  await post(

    { quantity: "2" },

    400

  )

  // Test 11 - Null quantity

  await post(

    { quantity: null },

    400

  )

  // Test 12 - Missing quantity

  await post(

    {},

    400

  )

  console.log('----------------------------------------')

  console.log('ALL', count, 'TESTS PASSED')

  console.log('ORDER API WORKING SUCCESSFULLY')

  console.log('----------------------------------------')

}

// Handle testing errors

runTests().catch((error) => {

  console.error('----------------------------------------')

  console.error('TEST FAILED')

  console.error(error.message)

  if (error.cause) {

    console.error(error.cause)

  }

  console.error('----------------------------------------')

  process.exitCode = 1

})