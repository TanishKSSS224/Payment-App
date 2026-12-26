  import assert from 'node:assert/strict'

import { randomUUID } from 'node:crypto'

const API = 'http://127.0.0.1:3000/api'

async function request(path, body) {

  const options = body
    ? {

        method: 'POST',

        headers: {

          'Content-Type': 'application/json',

          'Idempotency-Key': randomUUID()

        },

        body: JSON.stringify(body)

      }
    : {}

  const response = await fetch(API + path, options)

  const data = await response.json()

  return {

    status: response.status,

    data

  }

}

async function test() {

  console.log('--------------------------------')

  console.log('TANSI PAY DAY 9 RECEIPT TESTS')

  console.log('--------------------------------')

  const created = await request('/orders', {

    quantity: 3

  })

  assert.equal(created.status, 201)

  const orderId = created.data.order.id

  console.log('PASS 1 - Order created')

  const receiptPath = '/orders/' + orderId + '/receipt'

  const pending = await request(receiptPath)

  assert.equal(pending.status, 404)

  console.log('PASS 2 - Pending receipt rejected')

  const path = '/sandbox/orders/' + orderId + '/attempts'

  const first = await request(path, {

    method: 'UPI',

    version: 0

  })

  assert.equal(first.status, 201)

  console.log('PASS 3 - UPI attempt created')

  const processing = await request(receiptPath)

  assert.equal(processing.status, 404)

  console.log('PASS 4 - Processing receipt rejected')

  const decline = await request(

    path + '/' + first.data.id + '/finish',

    {

      scenario: 'DECLINE'

    }

  )

  assert.equal(decline.status, 200)

  console.log('PASS 5 - Payment declined')

  const failed = await request(receiptPath)

  assert.equal(failed.status, 404)

  console.log('PASS 6 - Failed receipt rejected')

  const second = await request(path, {

    method: 'CARD',

    version: 1

  })

  assert.equal(second.status, 201)

  console.log('PASS 7 - Card retry created')

  const approve = await request(

    path + '/' + second.data.id + '/finish',

    {

      scenario: 'APPROVE'

    }

  )

  assert.equal(approve.status, 200)

  console.log('PASS 8 - Payment approved')

  const result = await request(receiptPath)

  assert.equal(result.status, 200)

  console.log('PASS 9 - Receipt retrieved')

  const receipt = result.data.receipt

  assert.equal(receipt.totalPaise, 150000)

  console.log('PASS 10 - Correct amount')

  assert.equal(receipt.transactionId, second.data.id)

  console.log('PASS 11 - Correct transaction ID')

  assert.equal(receipt.method, 'CARD')

  console.log('PASS 12 - Correct payment method')

  assert.equal(receipt.status, 'SUCCESS')

  console.log('PASS 13 - Correct payment status')

  const repeated = await request(receiptPath)

  assert.equal(

    repeated.data.receipt.receiptId,

    receipt.receiptId

  )

  console.log('PASS 14 - Receipt ID remains consistent')

  const invalid = await request('/orders/invalid/receipt')

  assert.equal(invalid.status, 400)

  console.log('PASS 15 - Invalid order rejected')

  console.log('--------------------------------')

  console.log('ALL DAY 9 TESTS PASSED')

  console.log('--------------------------------')

}

test().catch(error => {

  console.error('DAY 9 TEST FAILED')

  console.error(error.message)

  process.exitCode = 1

})