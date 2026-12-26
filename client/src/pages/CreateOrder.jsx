import { useState } from 'react'

import PayDemo from './PayDemo'

export default function CreateOrder({ quantity }) {

    // Unique request key

    const [key] = useState(

        () => crypto.randomUUID()

    )

    // Order details

    const [order, setOrder] = useState(null)

    // Loading state

    const [busy, setBusy] = useState(false)

    // Error state

    const [error, setError] = useState('')

    // =====================================
    // CREATE ORDER
    // =====================================

    async function submit() {

        if (busy || order) {

            return

        }

        setBusy(true)

        setError('')

        try {

            const response = await fetch(

                '/api/orders',

                {

                    method: 'POST',

                    headers: {

                        'Content-Type': 'application/json',

                        'Idempotency-Key': key

                    },

                    body: JSON.stringify({

                        quantity: quantity

                    })

                }

            )

            const data = await response.json()

            if (!response.ok || !data.order?.id) {

                throw new Error(

                    data.message ||

                    'Could not create order.'

                )

            }

            setOrder(data.order)

window.dispatchEvent(

    new Event('orders-changed')

)

        } catch (err) {

            console.error('Order error:', err)

            setError(

                err.message ||

                'Check the server and retry.'

            )

        } finally {

            setBusy(false)

        }

    }

    // =====================================
    // DISPLAY ORDER DETAILS
    // =====================================

    if (order) {

        const amount = new Intl.NumberFormat(

            'en-IN',

            {

                style: 'currency',

                currency: order.currency

            }

        ).format(order.totalPaise / 100)

        return (

            <section

                className="order-card"

                aria-label="Order details"

            >

                {/* Order Header */}

                <div className="order-heading">

                    <h3>Order Details</h3>

                    <span

                        className={

                            'demo-state ' +

                            order.status

                        }

                    >

                        {order.status}

                    </span>

                </div>

                {/* Order Amount */}

                <h2>{amount}</h2>

                {/* Order ID */}

                <p>

                    <strong>Order ID</strong>

                </p>

                <p className="order-id">

                    {order.id}

                </p>

                {/* Order Quantity */}

                <p>

                    Quantity: {order.quantity}

                </p>

                {/* Currency */}

                <p>

                    Currency: {order.currency}

                </p>

                {/* Creation Date */}

                <p>

                    Created: {

                        new Date(

                            order.createdAt

                        ).toLocaleString('en-IN')

                    }

                </p>

                {/* DAY 7 PAYMENT COMPONENT */}

                <PayDemo

                    order={order}

                    setOrder={setOrder}

                />

                {/* Dashboard Link */}

                <a

                    href="#dashboard"

                    className="payment-dashboard-link"

                >

                    View Merchant Dashboard

                </a>

                <small>

                    Sandbox environment.
                    No money has been collected.

                </small>

            </section>

        )

    }

    // =====================================
    // CREATE ORDER BUTTON
    // =====================================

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

                    <p

                        className="order-error"

                        role="alert"

                    >

                        {error}

                    </p>

                )

            }

        </div>

    )

}