// Replace the second URL with your Render URL (no trailing slash).
window.LUMORA_API = ["localhost", "127.0.0.1"].includes(location.hostname)
  ? "http://localhost:5000"
  : "https://lumora-api.onrender.com";