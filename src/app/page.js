// app/page.js
// This is the homepage of Keygate. It works as a simple docs page
// that tells visitors what the API does and how to use it.
// Replace the example routes below with your real ones.

export default function Home() {
  return (
    <main style={{ maxWidth: "700px", margin: "0 auto", padding: "40px", fontFamily: "sans-serif" }}>
      <h1>Keygate API</h1>
      <p>A public API protected by API keys and rate limiting.</p>

      <h2>1. Get your API key</h2>
      <p>Send a POST request to:</p>
      <pre>POST https://keygate-tan.vercel.app/api/keys</pre>

      <h2>2. Use your key</h2>
      <p>Send the key in the request header:</p>
      <pre>{`GET https://keygate-tan.vercel.app/api/data
x-api-key: YOUR_KEY_HERE`}</pre>

      <h2>3. Rate limit</h2>
      <p>Each key can make a limited number of requests per minute. If you go over, you get a 429 error. Wait a bit and try again.</p>
    </main>
  );
}