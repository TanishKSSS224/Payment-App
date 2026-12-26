import { useState } from 'react'

import {

  Wallet,

  History,

  ChartNoAxesCombined,

  ArrowUpRight,

  Moon,

  Sun,

  ShieldCheck,

  Search,

  ReceiptText,

  Smartphone,

  CreditCard,

  ChevronRight,

  House

} from 'lucide-react'

import Checkout from './Checkout'

import Dashboard from './Dashboard'

import PayDemo from './PayDemo'

import RecentTransactions from './RecentTransactions'

import Footer from '../components/Footer'

import './day-two.css'

import './day-eight.css'

import './day-nine.css'

export default function DayTwo() {

  const [dark, setDark] = useState(false)

  const [selectedOrder, setSelectedOrder] = useState('')

  const [input, setInput] = useState('')

  const [error, setError] = useState('')

  function openOrder(id) {

    setSelectedOrder(id)

    setInput(id)

    setError('')

    document.getElementById('recover')
      ?.scrollIntoView({

        behavior: 'smooth',

        block: 'start'

      })

  }

  function searchOrder(event) {

    event.preventDefault()

    const value = input.trim()

    const pattern =
      /^ord_[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

    if (!pattern.test(value)) {

      setSelectedOrder('')

      setError('Please enter a valid order ID.')

      return

    }

    openOrder(value)

  }

  return (

    <div
      className={'tp d8 app9' + (dark ? ' night' : '')}
      id="home"
    >

      <header className="topbar9">

        <a href="#home" className="brand9">

          <span className="logo9">

            <Wallet size={25} />

          </span>

          <span>

            TANSI <em>Pay</em>

          </span>

        </a>

        <nav className="navigation9">

          <a href="#home">Home</a>

          <a href="#checkout">Payments</a>

          <a href="#recent">Activity</a>

          <a href="#dashboard">Dashboard</a>

        </nav>

        <div className="profile9">

          <button

            type="button"

            className="icon9"

            aria-label="Change theme"

            onClick={() => setDark(!dark)}

          >

            {dark ? <Sun size={21} /> : <Moon size={21} />}

          </button>

          <span className="avatar9">

            TP

          </span>

        </div>

      </header>

      <main className="main9">

        <div className="welcome9">

          <div>

            <h1>Welcome back</h1>

            <p>Manage your payments and activity.</p>

          </div>

          <span className="sandbox9">

            <ShieldCheck size={17} />

            Sandbox mode

          </span>

        </div>

        <div className="layout9">

          <div className="left9">

            <section className="wallet-card9">

              <div className="wallet-top9">

                <span>

                  <Wallet size={23} />

                  TANSI Pay

                </span>

                <span className="test9">

                  TEST MODE

                </span>

              </div>

              <p className="wallet-label9">

                Payment sandbox

              </p>

              <h2>

                Simple payments.

                <br />

                One place.

              </h2>

              <div className="wallet-bottom9">

                <a href="#checkout">

                  Make a payment

                  <ArrowUpRight size={18} />

                </a>

                <div>

                  <Smartphone size={23} />

                  <CreditCard size={25} />

                </div>

              </div>

            </section>

            <section className="quick9">

              <h2>Quick actions</h2>

              <div className="quick-grid9">

                <a href="#checkout">

                  <span className="blue9">

                    <ArrowUpRight size={25} />

                  </span>

                  Pay

                </a>

                <a href="#recover">

                  <span className="purple9">

                    <Search size={23} />

                  </span>

                  Find order

                </a>

                <a href="#recent">

                  <span className="green9">

                    <History size={23} />

                  </span>

                  History

                </a>

                <a href="#dashboard">

                  <span className="orange9">

                    <ChartNoAxesCombined size={23} />

                  </span>

                  Insights

                </a>

              </div>

            </section>

            <RecentTransactions onOpen={openOrder} />

          </div>

          <div className="right9">

            <Checkout />

            <section className="recover9" id="recover">

              <div className="heading9">

                <div>

                  <h2>Find a payment</h2>

                  <p>Resume an order or view its receipt.</p>

                </div>

                <ReceiptText size={25} />

              </div>

              <form onSubmit={searchOrder}>

                <input

                  value={input}

                  placeholder="Enter your order ID"

                  aria-label="Order ID"

                  onChange={event => {

                    setInput(event.target.value)

                    setError('')

                  }}

                  required

                />

                <button type="submit">

                  <Search size={19} />

                  Search

                </button>

              </form>

              {error && <p role="alert">{error}</p>}

              {selectedOrder && (

                <div className="selected9">

                  <small>Selected order</small>

                  <code>{selectedOrder}</code>

                  <PayDemo

                    key={selectedOrder}

                    order={{ id: selectedOrder }}

                  />

                </div>

              )}

            </section>

          </div>

        </div>

        <section className="analytics9">

          <Dashboard />

        </section>

        <section className="help9" id="steps">

          <h2>How payments work</h2>

          <div>

            <span>01</span>

            <p>Select your quantity and create an order.</p>

            <ChevronRight size={20} />

          </div>

          <div>

            <span>02</span>

            <p>Choose UPI or card and simulate a payment.</p>

            <ChevronRight size={20} />

          </div>

          <div>

            <span>03</span>

            <p>Review your transaction and save your receipt.</p>

            <ChevronRight size={20} />

          </div>

        </section>

      </main>

      <Footer />

      <nav className="mobile-nav9">

        <a href="#home">

          <House size={22} />

          Home

        </a>

        <a href="#checkout">

          <Wallet size={22} />

          Pay

        </a>

        <a href="#recent">

          <History size={22} />

          Activity

        </a>

        <a href="#dashboard">

          <ChartNoAxesCombined size={22} />

          Insights

        </a>

      </nav>

    </div>

  )

}