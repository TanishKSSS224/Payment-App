import { useState } from 'react'
import CreateOrder from './CreateOrder'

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

    if (busy || result) {
      return
    }

    const quantity = Number(qty)

    // Frontend validation
    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 5
    ) {

      setError(
        'Please enter a quantity between 1 and 5.'
      )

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

      // Convert response into JavaScript
      const data = await response.json()

      // Validate backend response
      if (
        !response.ok ||
        !data.success ||
        data.status !== 'PREVIEW' ||
        data.quantity !== quantity ||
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

  // Check whether preview is valid
  const previewReady =
    result?.status === 'PREVIEW' &&
    result.quantity === Number(qty)

  return (

    <article
      id="checkout"
      tabIndex="-1"
      aria-label="Checkout"
    >

      {/* Checkout header */}

      <header>

        <b>Studio Supply</b>

        <small>TEST MODE</small>

      </header>

      {/* Product details */}

      <div className="checkout-product">

        <h3>Design Toolkit</h3>

        <p>Premium digital design resources</p>

      </div>

      {/* Product price */}

      <div className="item">

        <span>Product price</span>

        <b>₹500.00</b>

      </div>

      {/* Checkout form */}

      <form
        className="checkout-form"
        onSubmit={submit}
      >

        {/* Quantity input */}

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

        {/* Currency */}

        <div className="item">

          <span>Currency</span>

          <b>INR</b>

        </div>

        {/* Preview status */}

        <div className="item">

          <span>Preview status</span>

          <span
            className={
              previewReady
                ? 'checkout-ready'
                : 'checkout-pending'
            }
          >

            {
              busy
                ? 'Processing'
                : previewReady
                ? 'Preview ready'
                : 'Pending'
            }

          </span>

        </div>

        {/* Total amount */}

        <div
          className="checkout-total"
          role="status"
        >

          <span>Total amount</span>

          <strong>

            {
              busy
                ? 'Checking...'
                : previewReady
                ? formatAmount(result.totalPaise)
                : '—'
            }

          </strong>

        </div>

        {/* Error message */}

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

        {/* Success message */}

        {
          previewReady && (

            <div className="checkout-success">

              Amount calculated successfully

            </div>

          )
        }

        {/* Calculate Amount Button */}

        {
          !previewReady && (

            <button

              type="submit"

              className="checkout-submit"

              disabled={busy}

            >

              {
                busy ? (

                  <>

                    <span
                      className="checkout-spinner"
                    ></span>

                    Calculating...

                  </>

                ) : (

                  'Calculate Amount'

                )
              }

            </button>

          )
        }

        {/* DAY 4 - CREATE ORDER */}

        {
          previewReady && (

            <CreateOrder

              key={result.quantity}

              quantity={result.quantity}

            />

          )
        }

        {/* Reset Checkout Button */}

        <button

          type="button"

          className="checkout-reset"

          onClick={reset}

          disabled={busy}

        >

          Reset Checkout

        </button>

      </form>

      {/* Sandbox information */}

      <aside>

        Sandbox environment. No real money is transferred.

      </aside>

    </article>

  )

}