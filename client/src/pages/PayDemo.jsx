import { useState } from 'react'

export default function PayDemo({

    order,

    setOrder

}) {

    // Selected payment method

    const [method, setMethod] = useState('UPI')

    // Loading state

    const [busy, setBusy] = useState(false)

    // Error state

    const [error, setError] = useState('')

    // =====================================
    // SIMULATE PAYMENT
    // =====================================

    async function run(scenario) {

        if (busy || order.status !== 'PENDING') {

            return

        }

        setBusy(true)

        setError('')

        try {

            const response = await fetch(

                '/api/sandbox/orders/' + order.id,

                {

                    method: 'POST',

                    headers: {

                        'Content-Type': 'application/json'

                    },

                    body: JSON.stringify({

                        method: method,

                        scenario: scenario

                    })

                }

            )

            const data = await response.json()

            // Handle response

            if (

                (
                    response.ok ||

                    response.status === 409
                ) &&

                data.order?.id === order.id

            ) {

                setOrder((previous) => ({

                    ...previous,

                    ...data.order

                }))

            } else {

                setError(

                    data.message ||

                    'Could not simulate payment.'

                )

            }

        } catch (err) {

            console.error('Payment error:', err)

            setError(

                'Result unknown. Refresh the dashboard to check this order.'

            )

        } finally {

            setBusy(false)

        }

    }

    // =====================================
    // SUCCESSFUL PAYMENT
    // =====================================

    if (order.status === 'SUCCESS') {

        return (

            <div

                className="payment-result payment-success"

                role="status"

            >

                <div className="payment-result-icon">

                    ✓

                </div>

                <h3>Payment Successful</h3>

                <p>

                    Your sandbox payment was approved.

                </p>

                <p>

                    Payment method: {order.method}

                </p>

                <small>

                    Simulation completed. No money transferred.

                </small>

            </div>

        )

    }

    // =====================================
    // FAILED PAYMENT
    // =====================================

    if (order.status === 'FAILED') {

        return (

            <div

                className="payment-result payment-failed"

                role="status"

            >

                <div className="payment-result-icon">

                    ×

                </div>

                <h3>Payment Failed</h3>

                <p>

                    Your sandbox payment was declined.

                </p>

                <p>

                    Payment method: {order.method}

                </p>

                <small>

                    Reset checkout to create a new order.

                </small>

            </div>

        )

    }

    // Handle any other non-pending status

    if (order.status !== 'PENDING') {

        return (

            <p role="status">

                Order status: {order.status}

            </p>

        )

    }

    // =====================================
    // PAYMENT METHOD SELECTION
    // =====================================

    return (

        <fieldset

            className="pay-demo"

            disabled={busy}

        >

            <legend>

                Test Payment

            </legend>

            <div className="payment-intro">

                <h3>Select payment method</h3>

                <p>

                    Choose a method to simulate payment.

                </p>

            </div>

            {/* Payment methods */}

            <div className="payment-methods">

                <button

                    type="button"

                    className={

                        method === 'UPI'

                            ? 'method-button selected'

                            : 'method-button'

                    }

                    aria-pressed={method === 'UPI'}

                    onClick={() => setMethod('UPI')}

                >

                    <span>UPI</span>

                    <small>Demo UPI</small>

                </button>

                <button

                    type="button"

                    className={

                        method === 'CARD'

                            ? 'method-button selected'

                            : 'method-button'

                    }

                    aria-pressed={method === 'CARD'}

                    onClick={() => setMethod('CARD')}

                >

                    <span>Card</span>

                    <small>Demo Card</small>

                </button>

            </div>

            {/* Selected method information */}

            <div className="payment-information">

                {

                    method === 'UPI'

                        ? 'UPI payment simulation selected.'

                        : 'Card payment simulation selected.'

                }

            </div>

            {/* Approval button */}

            <button

                type="button"

                className="approve-payment"

                onClick={() => run('APPROVE')}

                disabled={busy}

            >

                {

                    busy

                        ? 'Processing...'

                        : 'Simulate Successful Payment'

                }

            </button>

            {/* Decline button */}

            <button

                type="button"

                className="decline-payment"

                onClick={() => run('DECLINE')}

                disabled={busy}

            >

                Simulate Failed Payment

            </button>

            {/* Error message */}

            {

                error && (

                    <p

                        className="payment-error"

                        role="alert"

                    >

                        {error}

                    </p>

                )

            }

            <div className="payment-disclaimer">

                Sandbox only. No real banking details required.

            </div>

        </fieldset>

    )

}