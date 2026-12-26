import { useEffect, useState } from 'react'

import {
  ArrowUpRight,
  Clock3,
  CircleCheck,
  CircleX,
  ChevronRight,
  RefreshCw
} from 'lucide-react'

export default function RecentTransactions({ onOpen }) {

  const [orders, setOrders] = useState([])

  const [loading, setLoading] = useState(true)

  const [error, setError] = useState('')

  const [refresh, setRefresh] = useState(0)

  useEffect(() => {

    const controller = new AbortController()

    async function loadOrders() {

      setLoading(true)

      setError('')

      try {

        const response = await fetch(
          '/api/dashboard?page=1&status=ALL',
          {
            signal: controller.signal,
            cache: 'no-store'
          }
        )

        const data = await response.json()

        if (!response.ok || !Array.isArray(data.orders)) {

          throw new Error('Unable to load transactions.')

        }

        if (!controller.signal.aborted) {

          setOrders(data.orders)

        }

      } catch {

        if (!controller.signal.aborted) {

          setError('Unable to load recent transactions.')

        }

      } finally {

        if (!controller.signal.aborted) {

          setLoading(false)

        }

      }

    }

    loadOrders()

    return () => controller.abort()

  }, [refresh])

  useEffect(() => {

    function update() {

      setRefresh(previous => previous + 1)

    }

    window.addEventListener('orders-changed', update)

    return () => {

      window.removeEventListener('orders-changed', update)

    }

  }, [])

  function getIcon(status) {

    if (status === 'SUCCESS') {

      return <CircleCheck size={22} />

    }

    if (status === 'FAILED') {

      return <CircleX size={22} />

    }

    if (
      status === 'PENDING' ||
      status === 'PROCESSING'
    ) {

      return <Clock3 size={22} />

    }

    return <ArrowUpRight size={22} />

  }

  function money(amount) {

    return new Intl.NumberFormat('en-IN', {

      style: 'currency',

      currency: 'INR'

    }).format(amount / 100)

  }

  return (

    <section className="recent9" id="recent">

      <div className="heading9">

        <div>

          <h2>Recent activity</h2>

          <p>Your latest orders</p>

        </div>

        <button
          className="icon9"
          type="button"
          aria-label="Refresh transactions"
          disabled={loading}
          onClick={() => setRefresh(value => value + 1)}
        >

          <RefreshCw size={19} />

        </button>

      </div>

      {loading && <p>Loading transactions...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && orders.length === 0 && (

        <p>No transactions yet.</p>

      )}

      {!error && orders.map(order => (

        <button

          className="transaction9"

          key={order.id}

          type="button"

          onClick={() => onOpen(order.id)}

        >

          <span
            className={'transaction-icon9 ' + order.status}
          >

            {getIcon(order.status)}

          </span>

          <span className="transaction-info9">

            <strong>Studio Supply</strong>

            <small>

              {new Date(order.createdAt).toLocaleString(
                'en-IN',
                {
                  day: 'numeric',
                  month: 'short',
                  hour: 'numeric',
                  minute: '2-digit'
                }
              )}

            </small>

          </span>

          <span className="transaction-amount9">

            <strong>{money(order.totalPaise)}</strong>

            <small className={order.status}>

              {order.status}

            </small>

          </span>

          <ChevronRight size={17} />

        </button>

      ))}

      <a className="view-all9" href="#dashboard">

        View all transactions

        <ArrowUpRight size={17} />

      </a>

    </section>

  )

}