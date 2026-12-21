import assert from 'node:assert/strict'

const url =
  'http://localhost:3000/api/checkout/preview'

const quantities = [

  1,
  2,
  5,
  0,
  6,
  1.5,
  '2',
  null,
  undefined

]

console.log('--------------------------------')
console.log('TANSI PAY API TESTING')
console.log('--------------------------------')

for (let i = 0; i < quantities.length; i++) {

  const qty = quantities[i]

  const response = await fetch(url, {

    method: 'POST',

    headers: {
      'Content-Type': 'application/json'
    },

    body: JSON.stringify({

      quantity: qty,

      unitPaise: 1

    })

  })

  const data = await response.json()

  const valid = [1, 2, 5].includes(qty)

  if (valid) {

    assert.equal(response.status, 200)

    assert.equal(data.success, true)

    assert.equal(data.totalPaise, qty * 50000)

    assert.equal(data.status, 'PREVIEW')

    assert.equal(data.currency, 'INR')

  } else {

    assert.equal(response.status, 400)

    assert.equal(data.success, false)

    assert.ok(data.message)

  }

  console.log(
    'PASS',
    JSON.stringify(qty),
    response.status
  )

}

console.log('--------------------------------')
console.log('All 9 tests passed successfully')
console.log('--------------------------------')