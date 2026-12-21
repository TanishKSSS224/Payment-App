import Navbar from '../components/Navbar'

import Footer from '../components/Footer'

import Checkout from './Checkout'

import './day-two.css'

export default function DayTwo() {

  return (

    <div className="tp" id="home">

      <Navbar />

      <main>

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

              Explore a modern payment gateway simulator
              with real-time checkout calculations,
              backend validation and a simple
              developer experience.

            </p>

            <a href="#checkout">

              Try Checkout

            </a>

          </div>

          <Checkout />

        </section>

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

                Select the quantity of products
                you want to purchase.

              </p>

            </div>

            <div>

              <small>

                02 / CALCULATE

              </small>

              <p>

                Our backend validates the request
                and calculates the total amount.

              </p>

            </div>

            <div>

              <small>

                03 / REVIEW

              </small>

              <p>

                Review the calculated amount
                and reset the checkout whenever needed.

              </p>

            </div>

          </div>

        </section>

      </main>

      <Footer />

    </div>

  )

}