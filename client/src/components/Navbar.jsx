import { useState } from "react";

export default function Navbar() {

  const [open, setOpen] = useState(false);

  return (
    <header className="bar">

      <a className="brand" href="#home">
        TANSI<span> Pay</span>
      </a>

      <button
        aria-expanded={open}
        aria-controls="links"
        onClick={() => setOpen(!open)}
      >
        {open ? "Close" : "Menu"}
      </button>

      <nav
        id="links"
        className={open ? "visible" : ""}
      >

        <a
          href="#steps"
          onClick={() => setOpen(false)}
        >
          How it works
        </a>

        <a
          href="#checkout"
          onClick={() => setOpen(false)}
        >
          Checkout demo
        </a>

      </nav>

    </header>
  );
}