// Vercel Serverless Function — proxies chat completion requests to the
// Anthropic API. The API key stays server-side (set as the
// ANTHROPIC_API_KEY environment variable in the Vercel dashboard) and is
// never exposed to the browser.
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "ANTHROPIC_API_KEY is not configured on the server." });
  }

  try {
    const body = {
      model: "claude-sonnet-4-6",
      max_tokens: 1000,
      ...req.body,
    };

    const upstream = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(body),
    });

    const data = await upstream.text();
    res.status(upstream.status).setHeader("Content-Type", "application/json").send(data);
  } catch (err) {
    res.status(502).json({ error: "Upstream request to Anthropic failed", detail: String(err) });
  }
}
