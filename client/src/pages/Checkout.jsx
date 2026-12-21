import { useState } from 'react'

export default function Checkout() {

  // Store product quantity
  const [qty, setQty] = useState('1')

  // Store loading state
  const [busy, setBusy] = useState(false)

  // Store backend response
  const [result, setResult] = useState(null)

  // Store error message
  const [error, setError] = useState('')

  // Format amount into Indian currency
  function formatAmount(paise) {

    return new Intl.NumberFormat('en-IN', {

      style: 'currency',

      currency: 'INR'

    }).format(paise / 100)

  }

  // Handle form submission
  async function submit(event) {

    event.preventDefault()

    if (busy) {
      return
    }

    const quantity = Number(qty)

    // Frontend validation
    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 5
    ) {

      setError('Please enter a quantity between 1 and 5.')

      setResult(null)

      return

    }

    setBusy(true)

    setError('')

    setResult(null)

    try {

      // Send request to Express backend
      const response = await fetch(
        '/api/checkout/preview',
        {

          method: 'POST',

          headers: {

            'Content-Type': 'application/json'

          },

          body: JSON.stringify({

            quantity: quantity

          })

        }
      )

      // Convert backend response into JavaScript
      const data = await response.json()

      // Handle unsuccessful responses
      if (
        !response.ok ||
        data.status !== 'PREVIEW' ||
        !Number.isSafeInteger(data.totalPaise)
      ) {

        setError(
          data.message || 'Unable to calculate amount.'
        )

        return

      }

      // Store successful result
      setResult(data)

    } catch (err) {

      console.error('Checkout error:', err)

      setError(
        'Unable to connect to the server. Please try again.'
      )

    } finally {

      setBusy(false)

    }

  }

  // Reset checkout
  function reset() {

    setQty('1')

    setResult(null)

    setError('')

  }

  return (

    <article
      id="checkout"
      tabIndex="-1"
      aria-label="Checkout"
    >

      <header>

        <b>Studio Supply</b>

        <small>TEST MODE</small>

      </header>

      <div className="checkout-product">

        <h3>Design Toolkit</h3>

        <p>Premium digital design resources</p>

      </div>

      <div className="item">

        <span>Product price</span>

        <b>₹500.00</b>

      </div>

      <form
        className="checkout-form"
        onSubmit={submit}
      >

        <label className="item">

          <span>Quantity</span>

          <input

            type="number"

            min="1"

            max="5"

            step="1"

            required

            value={qty}

            disabled={busy}

            onChange={(event) => {

              setQty(event.target.value)

              setResult(null)

              setError('')

            }}

          />

        </label>

        <div className="checkout-divider"></div>

        <div className="item">

          <span>Currency</span>

          <b>INR</b>

        </div>

        <div className="item">

          <span>Status</span>

          <span
            className={
              result
                ? 'checkout-ready'
                : 'checkout-pending'
            }
          >

            {
              busy
                ? 'Processing'
                : result
                ? 'Preview ready'
                : 'Pending'
            }

          </span>

        </div>

        <div
          className="checkout-total"
          role="status"
        >

          <span>Total amount</span>

          <strong>

            {
              busy
                ? 'Checking...'
                : result
                ? formatAmount(result.totalPaise)
                : '—'
            }

          </strong>

        </div>

        {
          error && (

            <div
              className="checkout-error"
              role="alert"
            >

              {error}

            </div>

          )
        }

        {
          result && (

            <div className="checkout-success">

              Amount calculated successfully

            </div>

          )
        }

        <button

          type="submit"

          className="checkout-submit"

          disabled={busy}

        >

          {
            busy ? (

              <>

                <span className="checkout-spinner"></span>

                Calculating...

              </>

            ) : (

              'Calculate Amount'

            )
          }

        </button>

        <button

          type="button"

          className="checkout-reset"

          onClick={reset}

          disabled={busy}

        >

          Reset Checkout

        </button>

      </form>

      <aside>

        Sandbox environment. No real money is transferred.

      </aside>

    </article>

  )

}