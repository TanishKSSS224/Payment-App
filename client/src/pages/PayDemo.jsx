import {

    useCallback,

    useEffect,

    useState

} from 'react'

import {

    Smartphone,

    CreditCard,

    CheckCircle2,

    Clock3,

    RotateCcw

} from 'lucide-react'

// Notify dashboard

const changed = () =>

    window.dispatchEvent(

        new Event('orders-changed')

    )

export default function PayDemo({

    order,

    setOrder

}) {

    const path =

        '/api/sandbox/orders/' +

        order.id +

        '/attempts'

    const [data, setData] = useState(null)

    const [busy, setBusy] = useState(false)

    const [message, setMessage] = useState('')

    const [method, setMethod] = useState('UPI')

    // =====================================
    // READ PAYMENT HISTORY
    // =====================================

    const read = useCallback(async (signal) => {

        const response = await fetch(path, {

            signal,

            cache: 'no-store'

        })

        const result = await response.json()

        if (!response.ok) {

            throw new Error(

                result.message ||

                'Check the order ID'

            )

        }

        if (signal?.aborted) {

            return

        }

        setData(result)

        setOrder?.((previous) =>

            previous?.id === result.id

                ? {

                    ...previous,

                    status: result.status

                }

                : previous

        )

    }, [path, setOrder])

    // =====================================
    // INITIAL DATA LOADING
    // =====================================

    useEffect(() => {

        const controller = new AbortController()

        read(controller.signal).catch((error) => {

            if (!controller.signal.aborted) {

                setMessage(error.message)

            }

        })

        return () => controller.abort()

    }, [read])

    // =====================================
    // PROCESS PAYMENT
    // =====================================

    async function run(action) {

        if (busy) {

            return

        }

        setBusy(true)

        setMessage('')

        try {

            if (action !== 'READ') {

                const start = action === 'START'

                const url = start

                    ? path

                    : path +

                      '/' +

                      data.attempts[0].id +

                      '/finish'

                const body = start

                    ? {

                        method,

                        version: data.version

                    }

                    : {

                        scenario: action

                    }

                const response = await fetch(url, {

                    method: 'POST',

                    headers: {

                        'Content-Type': 'application/json'

                    },

                    body: JSON.stringify(body)

                })

                if (

                    !response.ok &&

                    response.status !== 409

                ) {

                    throw new Error('Check the API')

                }

                if (response.status === 409) {

                    setMessage(

                        'Order changed. Latest state loaded.'

                    )

                }

            }

            await read()

            changed()

        } catch (error) {

            console.error('Payment error:', error)

            setData(null)

            setMessage(

                'Result unconfirmed. Check your connection and reload this order.'

            )

        } finally {

            setBusy(false)

        }

    }

    const state = data?.status

    const active = data?.attempts[0]

    return (

        <div className="pay8">

            {/* Payment heading */}

            <div className="pay8-line">

                <b>Test Payment</b>

                <button

                    type="button"

                    disabled={busy}

                    onClick={() => run('READ')}

                >

                    <RotateCcw size={15} />

                    Reload

                </button>

            </div>

            {/* Error information */}

            {

                message && (

                    <p role="alert">

                        {message}

                    </p>

                )

            }

            {

                !data && !message && (

                    <p>Loading order...</p>

                )

            }

            {

                data && (

                    <>

                        <p role="status">

                            {state}

                            {' • ₹'}

                            {

                                (

                                    data.totalPaise / 100

                                ).toLocaleString('en-IN')

                            }

                        </p>

                        {/* Select payment method */}

                        {

                            (

                                state === 'PENDING' ||

                                state === 'FAILED'

                            ) && (

                                <>

                                    {

                                        state === 'FAILED' && (

                                            <p className="retry-note">

                                                Payment failed.
                                                Choose a method to retry.

                                            </p>

                                        )

                                    }

                                    <div className="pay8-grid">

                                        <button

                                            type="button"

                                            aria-pressed={

                                                method === 'UPI'

                                            }

                                            disabled={busy}

                                            onClick={() =>

                                                setMethod('UPI')

                                            }

                                        >

                                            <Smartphone size={20} />

                                            UPI

                                        </button>

                                        <button

                                            type="button"

                                            aria-pressed={

                                                method === 'CARD'

                                            }

                                            disabled={busy}

                                            onClick={() =>

                                                setMethod('CARD')

                                            }

                                        >

                                            <CreditCard size={20} />

                                            Card

                                        </button>

                                    </div>

                                    <button

                                        type="button"

                                        className="go"

                                        disabled={busy}

                                        onClick={() => run('START')}

                                    >

                                        {

                                            busy

                                                ? 'Starting...'

                                                : state === 'FAILED'

                                                ? 'Retry with ' + method

                                                : 'Start with ' + method

                                        }

                                    </button>

                                </>

                            )

                        }

                        {/* Processing state */}

                        {

                            state === 'PROCESSING' &&

                            active?.status === 'PROCESSING' && (

                                <>

                                    <b className="processing8">

                                        <Clock3 size={20} />

                                        Processing via {active.method}

                                    </b>

                                    <p>

                                        Choose a demo payment outcome.

                                    </p>

                                    <div className="pay8-grid">

                                        <button

                                            type="button"

                                            className="go"

                                            disabled={busy}

                                            onClick={() =>

                                                run('APPROVE')

                                            }

                                        >

                                            Approve

                                        </button>

                                        <button

                                            type="button"

                                            className="no"

                                            disabled={busy}

                                            onClick={() =>

                                                run('DECLINE')

                                            }

                                        >

                                            Decline

                                        </button>

                                    </div>

                                </>

                            )

                        }

                        {/* Payment successful */}

                        {

                            state === 'SUCCESS' && (

                                <b className="done">

                                    <CheckCircle2 size={35} />

                                    Payment Successful

                                </b>

                            )

                        }

                        {/* Transaction history */}

                        {

                            data.attempts.length > 0 && (

                                <h4>Payment History</h4>

                            )

                        }

                        {

                            data.attempts.map((attempt) => (

                                <div

                                    key={attempt.id}

                                    className="pay8-entry"

                                >

                                    <b>

                                        #{attempt.attempt_no}

                                        {' • '}

                                        {attempt.method}

                                        {' • '}

                                        {attempt.status}

                                    </b>

                                    <code>

                                        {attempt.id}

                                    </code>

                                    {

                                        new Date(

                                            attempt.started_at

                                        ).toLocaleString('en-IN')

                                    }

                                </div>

                            ))

                        }

                    </>

                )

            }

            <p>

                Sandbox only. No real money moves.

            </p>

        </div>

    )

}