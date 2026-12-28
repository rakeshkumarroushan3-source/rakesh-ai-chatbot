export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Only POST requests are allowed." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY is not set." });
  }

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

  try {
    const { messages = [], system, temperature = 0.5 } = req.body || {};
    const defaultSystem =
      "You are Rakesh AI, a friendly, concise assistant created by Rakesh Kumar Roushan. " +
      "Reply naturally in the user's language (English or Hinglish).";

    const contents = messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: String(m.content || "") }]
    }));

    const apiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: system || defaultSystem }] },
          contents,
          generationConfig: {
            temperature: Math.min(Math.max(Number(temperature) || 0.5, 0), 1)
          }
        })
      }
    );

    const data = await apiResponse.json();
    if (!apiResponse.ok) {
      return res.status(apiResponse.status).json({
        error: data?.error?.message || `Gemini API error (${apiResponse.status})`
      });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") ||
      "No reply text returned.";

    return res.status(200).json({ reply, model });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
}
