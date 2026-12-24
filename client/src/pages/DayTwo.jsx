import Navbar from '../components/Navbar'

import Footer from '../components/Footer'

import Checkout from './Checkout'

import Dashboard from './Dashboard'

import './day-two.css'

export default function DayTwo() {

    return (

        <div className="tp" id="home">

            {/* Navbar */}

            <Navbar />

            <main>

                {/* Hero Section */}

                <section className="intro">

                    <div>

                        <small>

                            DEVELOPER SANDBOX

                        </small>

                        <h1>

                            Experience smarter

                            <br />

                            <em>Payments.</em>

                        </h1>

                        <p>

                            Create orders, explore checkout
                            workflows and monitor payment
                            activity through a unified
                            merchant dashboard.

                        </p>

                        <a href="#checkout">

                            Try Checkout

                        </a>

                        <a

                            href="#dashboard"

                            className="dashboard-link"

                        >

                            View Dashboard

                        </a>

                    </div>

                    {/* Existing Checkout */}

                    <Checkout />

                </section>

                {/* Day 6 Merchant Dashboard */}

                <Dashboard />

                {/* How Checkout Works */}

                <section id="steps">

                    <h2>

                        How the checkout works

                    </h2>

                    <div className="steps">

                        <div>

                            <small>

                                01 / SELECT

                            </small>

                            <p>

                                Select the quantity of
                                products you want to purchase.

                            </p>

                        </div>

                        <div>

                            <small>

                                02 / CREATE ORDER

                            </small>

                            <p>

                                Calculate the amount and
                                create a unique order stored
                                in PostgreSQL.

                            </p>

                        </div>

                        <div>

                            <small>

                                03 / MONITOR

                            </small>

                            <p>

                                Search orders, track payment
                                status and review activity
                                from the merchant dashboard.

                            </p>

                        </div>

                    </div>

                </section>

            </main>

            {/* Footer */}

            <Footer />

        </div>

    )

}