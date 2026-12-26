import { useState } from 'react'

import {

    Wallet,

    History,

    BarChart3,

    Moon,

    Sun

} from 'lucide-react'

import Navbar from '../components/Navbar'

import Footer from '../components/Footer'

import Checkout from './Checkout'

import Dashboard from './Dashboard'

import PayDemo from './PayDemo'

import './day-two.css'

import './day-eight.css'

export default function DayTwo() {

    const [dark, setDark] = useState(false)

    const [id, setId] = useState('')

    return (

        <div

            className={

                'tp d8' +

                (dark ? ' night' : '')

            }

            id="home"

        >

            <Navbar />

            <main>

                {/* Homepage */}

                <section className="intro">

                    <div className="wallet8">

                        <div className="line8">

                            <b>

                                TANSI Pay · Sandbox

                            </b>

                            <button

                                type="button"

                                aria-label="Toggle theme"

                                onClick={() =>

                                    setDark(!dark)

                                }

                            >

                                {

                                    dark

                                        ? <Sun />

                                        : <Moon />

                                }

                            </button>

                        </div>

                        <h1>

                            Pay your way.

                        </h1>

                        <p>

                            Practise checkout, retry a
                            declined payment and review
                            your orders in one place.

                        </p>

                        {/* Quick actions */}

                        <div className="short8">

                            <a href="#checkout">

                                <Wallet />

                                Pay

                            </a>

                            <a href="#recover">

                                <History />

                                Resume

                            </a>

                            <a href="#dashboard">

                                <BarChart3 />

                                Orders

                            </a>

                        </div>

                    </div>

                    {/* Existing checkout */}

                    <Checkout />

                </section>

                {/* Resume Order */}

                <section id="recover">

                    <h2>

                        Resume an order

                    </h2>

                    <p>

                        Enter an existing order ID to
                        continue payment or view its history.

                    </p>

                    <form

                        onSubmit={(event) => {

                            event.preventDefault()

                            const value =

                                event.currentTarget.elements

                                .namedItem('orderId')

                                .value.trim()

                            setId(value)

                        }}

                    >

                        <input

                            name="orderId"

                            aria-label="Order ID"

                            placeholder="Paste your Order ID"

                            required

                            pattern="ord_[0-9a-fA-F-]{36}"

                        />

                        <button type="submit">

                            Open Order

                        </button>

                    </form>

                    {

                        id && (

                            <>

                                <code>{id}</code>

                                <PayDemo

                                    key={id}

                                    order={{ id }}

                                />

                            </>

                        )

                    }

                </section>

                {/* Existing merchant dashboard */}

                <Dashboard />

                {/* Instructions */}

                <section id="steps">

                    <h2>

                        How the checkout works

                    </h2>

                    <div className="steps">

                        <div>

                            <small>

                                01 / CREATE

                            </small>

                            <p>

                                Select your quantity
                                and generate a unique order.

                            </p>

                        </div>

                        <div>

                            <small>

                                02 / PAY

                            </small>

                            <p>

                                Choose a demo payment method
                                and simulate the outcome.

                            </p>

                        </div>

                        <div>

                            <small>

                                03 / TRACK

                            </small>

                            <p>

                                Review transactions,
                                payment attempts and
                                dashboard analytics.

                            </p>

                        </div>

                    </div>

                </section>

            </main>

            <Footer />

        </div>

    )

}