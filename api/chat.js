export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Only POST requests are allowed." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY is not set." });
  }

  // Agar pehla model busy (503 / 429) ho, to automatic next model try karega
  const primaryModel = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const models = [
    ...new Set([
      primaryModel,
      "gemini-3.5-flash-lite",
      "gemini-3.1-flash-lite",
      "gemini-helium"
    ])
  ];

  try {
    const { messages = [], system, temperature = 0.5 } = req.body || {};
    const defaultSystem =
      "You are Rakesh AI, a friendly, concise assistant created by Rakesh Kumar Roushan. " +
      "Reply naturally in the user's language (English or Hinglish).";

    const contents = messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: String(m.content || "") }]
    }));

    const payload = JSON.stringify({
      system_instruction: { parts: [{ text: system || defaultSystem }] },
      contents,
      generationConfig: {
        temperature: Math.min(Math.max(Number(temperature) || 0.5, 0), 1)
      }
    });

    let lastError = "Model temporarily busy. Please try again.";
    let lastStatus = 503;

    for (const model of models) {
      const apiResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          model
        )}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload
        }
      );

      const data = await apiResponse.json();

      if (apiResponse.ok) {
        const reply =
          data?.candidates?.[0]?.content?.parts
            ?.map((p) => p.text || "")
            .join("") || "No reply text returned.";
        return res.status(200).json({ reply, model });
      }

      lastStatus = apiResponse.status;
      lastError = data?.error?.message || `Gemini API error (${apiResponse.status})`;

      // Sirf busy/rate-limit/not-found errors par next fallback model try karein
      if (![404, 429, 500, 503].includes(apiResponse.status)) {
        return res.status(apiResponse.status).json({ error: lastError });
      }
    }

    return res.status(lastStatus).json({ error: lastError });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
}
