import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import Checkout from './Checkout'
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

              Explore a modern payment gateway simulator
              with real-time checkout calculations,
              backend validation, unique order creation
              and a simple developer experience.

            </p>

            <a href="#checkout">

              Try Checkout

            </a>

          </div>

          {/* Checkout Component */}

          <Checkout />

        </section>

        {/* How Checkout Works */}

        <section id="steps">

          <h2>

            How the checkout works

          </h2>

          <div className="steps">

            {/* Step 1 */}

            <div>

              <small>

                01 / SELECT

              </small>

              <p>

                Select the quantity of products
                you want to purchase from the
                checkout section.

              </p>

            </div>

            {/* Step 2 */}

            <div>

              <small>

                02 / CALCULATE

              </small>

              <p>

                Our backend validates your quantity
                and calculates the total amount
                using the product price.

              </p>

            </div>

            {/* Step 3 */}

            <div>

              <small>

                03 / CREATE ORDER

              </small>

              <p>

                Confirm your calculated amount,
                generate a unique order ID and
                review the pending payment status.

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