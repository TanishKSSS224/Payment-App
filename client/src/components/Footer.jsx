import { useState } from "react";

export default function Footer() {

  const [message, setMessage] = useState("Check server");

  async function checkServer() {

    setMessage("Checking…");

    try {

      const response = await fetch("/api/health", {
        signal: AbortSignal.timeout(5000),
      });

      const data = await response.json();

      setMessage(
        response.ok && data.success
          ? "Connected · Check again"
          : "Check failed · Retry"
      );

    } catch {

      setMessage("Check API or proxy · Retry");

    }
  }

  return (
    <footer>

      <span>
        © {new Date().getFullYear()} TANSI Pay · Sandbox
      </span>

      <button
        onClick={checkServer}
        disabled={message === "Checking…"}
        aria-live="polite"
      >
        {message}
      </button>

      <a href="#home">
        Back to top
      </a>

    </footer>
  );
}