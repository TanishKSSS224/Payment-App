import { useEffect, useState } from 'react'

import './dashboard.css'

// Format Indian currency

function formatMoney(paise) {

    return new Intl.NumberFormat('en-IN', {

        style: 'currency',

        currency: 'INR'

    }).format(paise / 100)

}

// Format order date

function formatDate(date) {

    return new Date(date).toLocaleString('en-IN', {

        day: '2-digit',

        month: 'short',

        year: 'numeric',

        hour: '2-digit',

        minute: '2-digit',

        timeZone: 'Asia/Kolkata'

    })

}

export default function Dashboard() {

    // Dashboard data

    const [data, setData] = useState(null)

    // Loading state

    const [loading, setLoading] = useState(true)

    // Error state

    const [error, setError] = useState('')

    // Search input

    const [input, setInput] = useState('')

    // Applied search

    const [search, setSearch] = useState('')

    // Status filter

    const [status, setStatus] = useState('ALL')

    // Current page

    const [page, setPage] = useState(1)

    // Refresh counter

    const [refresh, setRefresh] = useState(0)

    // Automatically refresh dashboard after payment

useEffect(() => {

    function handleOrderChange() {

        setRefresh(

            (previous) => previous + 1

        )

    }

    window.addEventListener(

        'orders-changed',

        handleOrderChange

    )

    return () => {

        window.removeEventListener(

            'orders-changed',

            handleOrderChange

        )

    }

}, [])

    // Last updated time

    const [updated, setUpdated] = useState('')

    // =====================================
    // FETCH DASHBOARD DATA
    // =====================================

    useEffect(() => {

        const controller = new AbortController()

        async function loadDashboard() {

            setLoading(true)

            setError('')

            try {

                const params = new URLSearchParams({

                    page: String(page),

                    status: status,

                    search: search

                })

                const response = await fetch(

                    '/api/dashboard?' + params.toString(),

                    {

                        signal: controller.signal

                    }

                )

                const result = await response.json()

                if (!response.ok || !result.success) {

                    throw new Error(

                        result.message ||

                        'Unable to load dashboard.'

                    )

                }

                if (!controller.signal.aborted) {

                    setData(result)

                    setUpdated(

                        new Date().toLocaleTimeString(
                            'en-IN'
                        )

                    )

                }

            } catch (err) {

                if (controller.signal.aborted) {

                    return

                }

                console.error('Dashboard error:', err)

                setData(null)

                setError(

                    'Unable to load orders. Check your backend and database.'

                )

            } finally {

                if (!controller.signal.aborted) {

                    setLoading(false)

                }

            }

        }

        loadDashboard()

        return () => {

            controller.abort()

        }

    }, [page, status, search, refresh])

    // =====================================
    // SEARCH ORDERS
    // =====================================

    function handleSearch(event) {

        event.preventDefault()

        setSearch(input.trim())

        setPage(1)

    }

    // =====================================
    // RESET FILTERS
    // =====================================

    function clearFilters() {

        setInput('')

        setSearch('')

        setStatus('ALL')

        setPage(1)

    }

    // =====================================
    // REFRESH DATA
    // =====================================

    function refreshDashboard() {

        setRefresh((previous) => previous + 1)

    }

    return (

        <section

            className="merchant-dashboard"

            id="dashboard"

        >

            {/* Dashboard Header */}

            <div className="dashboard-header">

                <div>

                    <span className="dashboard-label">

                        MERCHANT WORKSPACE

                    </span>

                    <h2>Merchant Dashboard</h2>

                    <p>

                        Monitor orders and payment activity.

                    </p>

                </div>

                <button

                    type="button"

                    className="dashboard-refresh"

                    onClick={refreshDashboard}

                    disabled={loading}

                >

                    {loading ? 'Loading...' : '↻ Refresh'}

                </button>

            </div>

            {/* Error Message */}

            {

                error && (

                    <div

                        className="dashboard-error"

                        role="alert"

                    >

                        {error}

                        <button

                            type="button"

                            onClick={refreshDashboard}

                        >

                            Retry

                        </button>

                    </div>

                )

            }

            {/* Summary Cards */}

            <div className="dashboard-cards">

                <div className="metric-card">

                    <div className="metric-top">

                        <span>Total Orders</span>

                        <span className="metric-icon blue">

                            #

                        </span>

                    </div>

                    <h3>

                        {loading ? '...' : data?.total ?? '—'}

                    </h3>

                    <p>Matching orders</p>

                </div>

                <div className="metric-card">

                    <div className="metric-top">

                        <span>Pending Orders</span>

                        <span className="metric-icon orange">

                            ◷

                        </span>

                    </div>

                    <h3>

                        {loading ? '...' : data?.pending ?? '—'}

                    </h3>

                    <p>Awaiting payment</p>

                </div>

                <div className="metric-card">

                    <div className="metric-top">

                        <span>Order Value</span>

                        <span className="metric-icon purple">

                            ₹

                        </span>

                    </div>

                    <h3>

                        {

                            loading

                                ? '...'

                                : data

                                ? formatMoney(data.valuePaise)

                                : '—'

                        }

                    </h3>

                    <p>Combined order amount</p>

                </div>

                <div className="metric-card">

                    <div className="metric-top">

                        <span>Successful Payments</span>

                        <span className="metric-icon green">

                            ✓

                        </span>

                    </div>

                    <h3>

                        {

                            loading

                                ? '...'

                                : data

                                ? formatMoney(data.paidPaise)

                                : '—'

                        }

                    </h3>

                    <p>Successful sandbox payments</p>

                </div>

            </div>

            {/* Order History */}

            <div className="history-panel">

                <div className="history-heading">

                    <div>

                        <h3>Order History</h3>

                        <p>

                            Search and manage your order records.

                        </p>

                    </div>

                    <span className="sandbox-label">

                        SANDBOX

                    </span>

                </div>

                {/* Search and Filter */}

                <form

                    className="dashboard-filters"

                    onSubmit={handleSearch}

                >

                    <input

                        type="search"

                        placeholder="Search by Order ID"

                        aria-label="Search by Order ID"

                        value={input}

                        maxLength={60}

                        onChange={(event) => {

                            setInput(event.target.value)

                        }}

                    />

                    <button

                        type="submit"

                        className="search-button"

                    >

                        Search

                    </button>

                    <select

                        aria-label="Filter by status"

                        value={status}

                        onChange={(event) => {

                            setStatus(event.target.value)

                            setPage(1)

                        }}

                    >

                        <option value="ALL">

                            All Statuses

                        </option>

                        <option value="PENDING">

                            Pending

                        </option>

                        <option value="PROCESSING">

                            Processing

                        </option>

                        <option value="SUCCESS">

                            Success

                        </option>

                        <option value="FAILED">

                            Failed

                        </option>

                        <option value="REFUNDED">

                            Refunded

                        </option>

                        <option value="CANCELLED">

                            Cancelled

                        </option>

                    </select>

                    <button

                        type="button"

                        className="clear-button"

                        onClick={clearFilters}

                    >

                        Clear

                    </button>

                </form>

                <p className="filter-note">

                    Dashboard totals follow the applied filters.

                    {search && ' Search: ' + search}

                </p>

                {/* Loading */}

                {

                    loading && (

                        <div

                            className="dashboard-loading"

                            role="status"

                        >

                            <div className="dashboard-spinner">

                            </div>

                            Loading orders...

                        </div>

                    )

                }

                {/* Empty State */}

                {

                    !loading &&

                    !error &&

                    data?.orders.length === 0 && (

                        <div className="empty-orders">

                            <h3>No orders found</h3>

                            <p>

                                Create an order or change your filters.

                            </p>

                        </div>

                    )

                }

                {/* Orders Table */}

                {

                    !loading &&

                    !error &&

                    data?.orders.length > 0 && (

                        <div className="table-wrapper">

                            <table className="orders-table">

                                <thead>

                                    <tr>

                                        <th>Order ID</th>

                                        <th>Quantity</th>

                                        <th>Amount</th>

                                        <th>Status</th>

                                        <th>Created (IST)</th>

                                    </tr>

                                </thead>

                                <tbody>

                                    {

                                        data.orders.map((order) => (

                                            <tr key={order.id}>

                                                <td>

                                                    <code>

                                                        {order.id}

                                                    </code>

                                                </td>

                                                <td>

                                                    {order.quantity}

                                                </td>

                                                <td>

                                                    <b>

                                                        {

                                                            formatMoney(
                                                                order.totalPaise
                                                            )

                                                        }

                                                    </b>

                                                </td>

                                                <td>

                                                    <span

                                                        className={

                                                            'order-status ' +

                                                            order.status.toLowerCase()

                                                        }

                                                    >

                                                        {order.status}

                                                    </span>

                                                </td>

                                                <td>

                                                    {

                                                        formatDate(
                                                            order.createdAt
                                                        )

                                                    }

                                                </td>

                                            </tr>

                                        ))

                                    }

                                </tbody>

                            </table>

                        </div>

                    )

                }

                {/* Pagination */}

                {

                    !loading && data && !error && (

                        <div className="dashboard-pagination">

                            <span>

                                {data.total} orders

                                {' • '}

                                Page {page} of {data.pages}

                            </span>

                            <div>

                                <button

                                    type="button"

                                    disabled={page <= 1}

                                    onClick={() =>

                                        setPage((previous) =>

                                            Math.max(1, previous - 1)

                                        )

                                    }

                                >

                                    Previous

                                </button>

                                <button

                                    type="button"

                                    disabled={page >= data.pages}

                                    onClick={() =>

                                        setPage((previous) =>

                                            previous + 1

                                        )

                                    }

                                >

                                    Next

                                </button>

                            </div>

                        </div>

                    )

                }

            </div>

            {/* Last Updated */}

            {

                updated && !error && (

                    <p className="dashboard-updated">

                        Last updated: {updated}

                    </p>

                )

            }

        </section>

    )

}