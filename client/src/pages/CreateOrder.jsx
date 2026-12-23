import { useState } from 'react'

export default function CreateOrder({ quantity }) {

    const [key] = useState(() => crypto.randomUUID())

    const [order, setOrder] = useState(null)

    const [busy, setBusy] = useState(false)

    const [error, setError] = useState('')

    async function submit() {

        if (busy || order) {
            return
        }

        setBusy(true)

        setError('')

        try {

            const response = await fetch('/api/orders', {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json',
                    'Idempotency-Key': key
                },

                body: JSON.stringify({
                    quantity: quantity
                })
            })

            const data = await response.json()

            if (!response.ok || !data.order?.id) {

                throw new Error(
                    data.message || 'Could not create order.'
                )
            }

            setOrder(data.order)

        } catch (err) {

            setError(
                err.message || 'Check the server and retry.'
            )

        } finally {

            setBusy(false)
        }
    }

    if (order) {

        const amount = new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: order.currency
        }).format(order.totalPaise / 100)

        return (

            <section
                className="order-card"
                role="status"
            >

                <div className="order-heading">

                    <h3>Order Created</h3>

                    <span className="pending-badge">
                        {order.status}
                    </span>

                </div>

                <h2>{amount}</h2>

                <p>
                    <strong>Order ID</strong>
                </p>

                <p className="order-id">
                    {order.id}
                </p>

                <p>
                    Quantity: {order.quantity}
                </p>

                <p>
                    Created: {
                        new Date(order.createdAt)
                            .toLocaleString()
                    }
                </p>

                <small>
                    No money has been collected.
                </small>

            </section>
        )
    }

    return (

        <div className="create-order-container">

            <button
                type="button"
                className="create-order-btn"
                disabled={busy}
                onClick={submit}
            >

                {
                    busy
                        ? 'Creating Order...'
                        : error
                            ? 'Retry'
                            : 'Create Order'
                }

            </button>

            {
                error && (
                    <p className="order-error" role="alert">
                        {error}
                    </p>
                )
            }

        </div>
    )
}