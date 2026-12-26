import { useEffect, useState } from 'react'

import { createPortal } from 'react-dom'

import {
  CircleCheck,
  Download,
  Copy,
  ReceiptText,
  X
} from 'lucide-react'

export default function Receipt({ orderId }) {

  const [receipt, setReceipt] = useState(null)

  const [loading, setLoading] = useState(false)

  const [error, setError] = useState('')

  const [copied, setCopied] = useState(false)

  useEffect(() => {

    if (!receipt) return

    function closeOnEscape(event) {

      if (event.key === 'Escape') {

        setReceipt(null)

      }

    }

    window.addEventListener('keydown', closeOnEscape)

    return () => {

      window.removeEventListener('keydown', closeOnEscape)

    }

  }, [receipt])

  async function openReceipt() {

    if (loading) return

    setLoading(true)

    setError('')

    setCopied(false)

    try {

      const response = await fetch(
        '/api/orders/' + encodeURIComponent(orderId) + '/receipt',
        {
          cache: 'no-store'
        }
      )

      const data = await response.json()

      if (!response.ok || !data.receipt) {

        throw new Error(
          data.message || 'Unable to load receipt.'
        )

      }

      setReceipt(data.receipt)

    } catch (err) {

      setError(err.message)

    } finally {

      setLoading(false)

    }

  }

  async function copyId() {

    try {

      await navigator.clipboard.writeText(
        receipt.transactionId
      )

      setCopied(true)

    } catch {

      setCopied(false)

      setError('Please copy the transaction ID manually.')

    }

  }

  function formatMoney(amount) {

    return new Intl.NumberFormat('en-IN', {

      style: 'currency',

      currency: 'INR'

    }).format(amount / 100)

  }

  return (

    <div className="receipt-wrapper9">

      <button

        className="receipt-btn9"

        type="button"

        disabled={loading}

        onClick={openReceipt}

      >

        <ReceiptText size={19} />

        {loading ? 'Loading...' : 'View payment receipt'}

      </button>

      {error && !receipt && (

        <p role="alert">{error}</p>

      )}

      {receipt && createPortal(

        <div className="receipt-overlay9">

          <section
            className="receipt-card9"
            role="dialog"
            aria-modal="true"
            aria-label="Payment receipt"
          >

            <button

              className="close9 no-print9"

              type="button"

              aria-label="Close receipt"

              onClick={() => setReceipt(null)}

            >

              <X size={23} />

            </button>

            <h2>TANSI Pay</h2>

            <div className="success-icon9">

              <CircleCheck size={45} />

            </div>

            <h3>Payment successful</h3>

            <h1>

              {formatMoney(receipt.totalPaise)}

            </h1>

            <p>{receipt.merchant}</p>

            <div className="receipt-details9">

              <div>
                <span>Product</span>
                <strong>{receipt.product}</strong>
              </div>

              <div>
                <span>Quantity</span>
                <strong>{receipt.quantity}</strong>
              </div>

              <div>
                <span>Payment method</span>
                <strong>{receipt.method}</strong>
              </div>

              <div>
                <span>Status</span>
                <strong>{receipt.status}</strong>
              </div>

              <div>
                <span>Payment date</span>

                <strong>

                  {new Date(receipt.paidAt).toLocaleString(
                    'en-IN',
                    {
                      timeZone: 'Asia/Kolkata'
                    }
                  )} IST

                </strong>

              </div>

              <div>
                <span>Order ID</span>
                <strong>{receipt.orderId}</strong>
              </div>

              <div>
                <span>Transaction ID</span>
                <strong>{receipt.transactionId}</strong>
              </div>

              <div>
                <span>Receipt ID</span>
                <strong>{receipt.receiptId}</strong>
              </div>

            </div>

            <p className="sandbox-note9">

              SANDBOX RECEIPT

              <br />

              No real money has been transferred.

            </p>

            {error && (

              <p className="no-print9" role="alert">
                {error}
              </p>

            )}

            <div className="receipt-actions9 no-print9">

              <button
                type="button"
                onClick={copyId}
              >

                <Copy size={18} />

                {copied ? 'Copied' : 'Copy ID'}

              </button>

              <button
                type="button"
                onClick={() => window.print()}
              >

                <Download size={18} />

                Save PDF

              </button>

            </div>

          </section>

        </div>,

        document.body

      )}

    </div>

  )

}