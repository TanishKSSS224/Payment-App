import {
  useEffect,
  useState
} from 'react'

import {
  Smartphone,
  CreditCard,
  CheckCircle2,
  Clock3,
  RotateCcw,
  CircleX
} from 'lucide-react'

import Receipt from './Receipt'

// ======================================
// NOTIFY DASHBOARD ABOUT ORDER CHANGES
// ======================================

function notifyOrderChange() {

  window.dispatchEvent(

    new Event('orders-changed')

  )

}

// ======================================
// FETCH PAYMENT INFORMATION
// ======================================

async function fetchPayment(path, signal) {

  const response = await fetch(path, {

    method: 'GET',

    signal,

    cache: 'no-store'

  })

  const result = await response.json()

  if (!response.ok) {

    throw new Error(

      result.message ||

      'Unable to load payment information.'

    )

  }

  if (!Array.isArray(result.attempts)) {

    throw new Error(

      'Invalid payment information received.'

    )

  }

  return result

}

// ======================================
// UPDATE PARENT ORDER STATUS
// ======================================

function updateOrderStatus(setOrder, result) {

  if (!setOrder) {

    return

  }

  setOrder(previous => {

    if (!previous || previous.id !== result.id) {

      return previous

    }

    if (previous.status === result.status) {

      return previous

    }

    return {

      ...previous,

      status: result.status

    }

  })

}

// ======================================
// FORMAT INDIAN CURRENCY
// ======================================

function formatAmount(paise) {

  return new Intl.NumberFormat('en-IN', {

    style: 'currency',

    currency: 'INR'

  }).format(paise / 100)

}

// ======================================
// FORMAT TRANSACTION DATE
// ======================================

function formatDate(value) {

  if (!value) {

    return 'Not available'

  }

  return new Date(value).toLocaleString(

    'en-IN',

    {

      day: '2-digit',

      month: 'short',

      year: 'numeric',

      hour: '2-digit',

      minute: '2-digit',

      second: '2-digit',

      timeZone: 'Asia/Kolkata'

    }

  )

}

// ======================================
// MAIN PAYMENT COMPONENT
// ======================================

export default function PayDemo({ order, setOrder }) {

  return (

    <PaymentPanel

      key={order.id}

      orderId={order.id}

      setOrder={setOrder}

    />

  )

}

// ======================================
// PAYMENT PANEL
// ======================================

function PaymentPanel({ orderId, setOrder }) {

  // API endpoint

  const path =

    '/api/sandbox/orders/' +

    encodeURIComponent(orderId) +

    '/attempts'

  // Store payment information

  const [data, setData] = useState(null)

  // Store loading state

  const [busy, setBusy] = useState(false)

  // Store initial loading state

  const [loading, setLoading] = useState(true)

  // Store error and information messages

  const [message, setMessage] = useState('')

  // Store selected payment method

  const [method, setMethod] = useState('UPI')

  // ======================================
  // LOAD PAYMENT INFORMATION
  // ESLINT CORRECTION
  // ======================================

  useEffect(() => {

    const controller = new AbortController()

    fetchPayment(path, controller.signal)

      .then(result => {

        if (controller.signal.aborted) {

          return

        }

        setData(result)

        setMessage('')

        updateOrderStatus(setOrder, result)

      })

      .catch(error => {

        if (controller.signal.aborted) {

          return

        }

        setMessage(

          error.message ||

          'Unable to load payment details.'

        )

      })

      .finally(() => {

        if (!controller.signal.aborted) {

          setLoading(false)

        }

      })

    // Cleanup pending requests

    return () => {

      controller.abort()

    }

  }, [path, setOrder])

  // ======================================
  // RELOAD PAYMENT INFORMATION
  // ======================================

  async function read() {

    const result = await fetchPayment(path)

    setData(result)

    updateOrderStatus(setOrder, result)

    return result

  }

  // ======================================
  // HANDLE PAYMENT ACTIONS
  // ======================================

  async function run(action) {

    // Prevent duplicate clicks

    if (busy || loading) {

      return

    }

    setBusy(true)

    setMessage('')

    try {

      // ====================================
      // REFRESH PAYMENT INFORMATION
      // ====================================

      if (action === 'READ') {

        await read()

        notifyOrderChange()

        return

      }

      if (!data) {

        throw new Error(

          'Please reload payment information.'

        )

      }

      let url

      let body

      // ====================================
      // START PAYMENT OR RETRY PAYMENT
      // ====================================

      if (action === 'START') {

        if (

          data.status !== 'PENDING' &&

          data.status !== 'FAILED'

        ) {

          throw new Error(

            'This order cannot start another payment.'

          )

        }

        url = path

        body = {

          method: method,

          version: data.version

        }

      }

      // ====================================
      // APPROVE OR DECLINE PAYMENT
      // ====================================

      else if (

        action === 'APPROVE' ||

        action === 'DECLINE'

      ) {

        const activeAttempt = data.attempts[0]

        if (

          data.status !== 'PROCESSING' ||

          !activeAttempt ||

          activeAttempt.status !== 'PROCESSING'

        ) {

          throw new Error(

            'No active payment attempt found.'

          )

        }

        url =

          path +

          '/' +

          encodeURIComponent(activeAttempt.id) +

          '/finish'

        body = {

          scenario: action

        }

      }

      // ====================================
      // INVALID ACTION
      // ====================================

      else {

        throw new Error('Invalid payment action.')

      }

      // ====================================
      // SEND REQUEST TO EXPRESS BACKEND
      // ====================================

      const response = await fetch(url, {

        method: 'POST',

        headers: {

          'Content-Type': 'application/json'

        },

        body: JSON.stringify(body)

      })

      const result = await response.json()

      // ====================================
      // HANDLE DUPLICATE OR STALE REQUESTS
      // ====================================

      if (response.status === 409) {

        await read()

        setMessage(

          'This order has changed. Latest information loaded.'

        )

        notifyOrderChange()

        return

      }

      // ====================================
      // HANDLE UNSUCCESSFUL REQUESTS
      // ====================================

      if (!response.ok) {

        throw new Error(

          result.message ||

          'Unable to process payment.'

        )

      }

      // ====================================
      // FETCH UPDATED PAYMENT INFORMATION
      // ====================================

      await read()

      // Refresh dashboard and recent activity

      notifyOrderChange()

    } catch (error) {

      console.error('Payment error:', error)

      setData(null)

      setMessage(

        'Unable to confirm payment status. ' +

        'Please check your connection and reload.'

      )

    } finally {

      setBusy(false)

    }

  }

  // ======================================
  // CURRENT PAYMENT STATUS
  // ======================================

  const state = data?.status

  const active = data?.attempts?.[0]

  // ======================================
  // PAYMENT INTERFACE
  // ======================================

  return (

    <div className="pay8">

      {/* PAYMENT HEADER */}

      <div className="pay8-line">

        <b>Payment details</b>

        <button

          type="button"

          disabled={busy || loading}

          onClick={() => run('READ')}

        >

          <RotateCcw size={16} />

          Reload

        </button>

      </div>

      {/* INITIAL LOADING */}

      {loading && (

        <p role="status">

          Loading payment information...

        </p>

      )}

      {/* ERROR MESSAGE */}

      {message && (

        <p role="alert">

          {message}

        </p>

      )}

      {/* PAYMENT INFORMATION */}

      {data && (

        <>

          <div className="pay8-line">

            <span>Payment amount</span>

            <strong>

              {formatAmount(data.totalPaise)}

            </strong>

          </div>

          <p role="status">

            Payment status:

            {' '}

            <strong className={state}>

              {state}

            </strong>

          </p>

          {/* ================================= */}
          {/* FAILED PAYMENT MESSAGE */}
          {/* ================================= */}

          {state === 'FAILED' && (

            <div className="payment-failed9">

              <CircleX size={32} />

              <h3>Payment failed</h3>

              <p>

                Your simulated payment was declined.

                You can retry using another payment method.

              </p>

            </div>

          )}

          {/* ================================= */}
          {/* SELECT PAYMENT METHOD */}
          {/* ================================= */}

          {(

            state === 'PENDING' ||

            state === 'FAILED'

          ) && (

            <>

              <h3>Select payment method</h3>

              <div className="pay8-grid">

                {/* UPI PAYMENT */}

                <button

                  type="button"

                  aria-pressed={method === 'UPI'}

                  disabled={busy}

                  onClick={() => setMethod('UPI')}

                >

                  <Smartphone size={22} />

                  UPI

                </button>

                {/* CARD PAYMENT */}

                <button

                  type="button"

                  aria-pressed={method === 'CARD'}

                  disabled={busy}

                  onClick={() => setMethod('CARD')}

                >

                  <CreditCard size={22} />

                  Card

                </button>

              </div>

              {/* START OR RETRY PAYMENT */}

              <button

                type="button"

                className="go"

                disabled={busy}

                onClick={() => run('START')}

              >

                {

                  busy

                    ? 'Processing...'

                    : state === 'FAILED'

                      ? 'Retry with ' + method

                      : 'Pay ' +

                        formatAmount(data.totalPaise) +

                        ' via ' +

                        method

                }

              </button>

            </>

          )}

          {/* ================================= */}
          {/* PROCESSING PAYMENT */}
          {/* ================================= */}

          {state === 'PROCESSING' &&

            active?.status === 'PROCESSING' && (

              <>

                <div className="processing9">

                  <Clock3 size={32} />

                  <h3>Payment processing</h3>

                  <p>

                    Payment method: {active.method}

                  </p>

                  <p>

                    Choose a sandbox payment outcome.

                  </p>

                </div>

                <div className="pay8-grid">

                  {/* APPROVE PAYMENT */}

                  <button

                    type="button"

                    className="go"

                    disabled={busy}

                    onClick={() => run('APPROVE')}

                  >

                    <CheckCircle2 size={18} />

                    {busy ? 'Please wait...' : 'Approve'}

                  </button>

                  {/* DECLINE PAYMENT */}

                  <button

                    type="button"

                    className="no"

                    disabled={busy}

                    onClick={() => run('DECLINE')}

                  >

                    <CircleX size={18} />

                    Decline

                  </button>

                </div>

              </>

            )}

          {/* ================================= */}
          {/* SUCCESSFUL PAYMENT - DAY 9 */}
          {/* ================================= */}

          {state === 'SUCCESS' && (

            <div className="payment-success9">

              <div className="payment-check9">

                <CheckCircle2 size={40} />

              </div>

              <h3>Payment successful</h3>

              <h2>

                {formatAmount(data.totalPaise)}

              </h2>

              <p>

                Your sandbox payment has been completed.

              </p>

              {active?.status === 'SUCCESS' && (

                <>

                  <p>

                    Paid via {active.method}

                  </p>

                  <Receipt orderId={orderId} />

                </>

              )}

              {!active && (

                <p>

                  Receipt unavailable for this older payment.

                </p>

              )}

            </div>

          )}

          {/* ================================= */}
          {/* CANCELLED PAYMENT */}
          {/* ================================= */}

          {state === 'CANCELLED' && (

            <div className="payment-failed9">

              <CircleX size={32} />

              <h3>Order cancelled</h3>

            </div>

          )}

          {/* ================================= */}
          {/* REFUNDED PAYMENT */}
          {/* ================================= */}

          {state === 'REFUNDED' && (

            <div className="processing9">

              <RotateCcw size={30} />

              <h3>Payment refunded</h3>

            </div>

          )}

          {/* ================================= */}
          {/* TRANSACTION HISTORY */}
          {/* ================================= */}

          {data.attempts.length > 0 && (

            <div className="history9">

              <h3>Transaction history</h3>

              {data.attempts.map(attempt => (

                <div

                  key={attempt.id}

                  className="pay8-entry"

                >

                  <div className="pay8-line">

                    <strong>

                      Attempt #{attempt.attempt_no}

                    </strong>

                    <span className={attempt.status}>

                      {attempt.status}

                    </span>

                  </div>

                  <p>

                    Payment method: {attempt.method}

                  </p>

                  <small>Transaction ID</small>

                  <code>

                    {attempt.id}

                  </code>

                  <small>

                    Started:

                    {' '}

                    {formatDate(attempt.started_at)}

                  </small>

                  {attempt.finished_at && (

                    <small>

                      Completed:

                      {' '}

                      {formatDate(attempt.finished_at)}

                    </small>

                  )}

                </div>

              ))}

            </div>

          )}

        </>

      )}

      {/* SANDBOX DISCLAIMER */}

      <p className="sandbox-note9">

        Sandbox environment. No real money is transferred.

      </p>

    </div>

  )

}