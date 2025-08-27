const functions = require("firebase-functions");

// Usa fetch nativo de Node 18 (Cloud Functions usa Node 18+)
exports.generateContract = functions.https.onCall(async (data, context) => {
  const apiKey = functions.config().generative?.apikey || process.env.GENERATIVE_API_KEY;
  if (!apiKey) {
    throw new functions.https.HttpsError('failed-precondition', 'Generative API key is not configured.');
  }

  const { client = {}, type = 'Personalizado', price = 0, customDescription = '' } = data;

  // Plantillas mínimas (puedes ampliar)
  const templates = {
    "Aliant Go": `Genera un borrador conciso de contrato de prestación de servicios para {clientName} ({clientCompany}). Servicio: Aliant Go. Precio: {price} USD. Incluir alcance de servicios, duración, condiciones de pago, confidencialidad y terminación.`,
    "Aliant Pro": `Genera un borrador de contrato para {clientName} ({clientCompany}). Servicio: Aliant Pro. Precio: {price} USD. Incluir alcance avanzado, entregables, cronograma y propiedad intelectual.`,
    "Aliant Plus": `Genera un borrador de contrato premium para {clientName} ({clientCompany}). Precio: {price} USD.`,
    "Personalizado": `Genera un borrador de contrato personalizado para {clientName} ({clientCompany}). Precio: {price} USD. Descripción: {customDescription}`,
  };

  const tpl = templates[type] || templates["Personalizado"];
  const prompt = tpl
    .replace("{clientName}", client.name || "Cliente")
    .replace("{clientCompany}", client.company || "")
    .replace("{price}", String(price))
    .replace("{customDescription}", customDescription);

  const fullPrompt = `Eres un asistente que redacta contratos comerciales en español. Responde con el texto del contrato en secciones: Objeto, Alcance, Precio, Plazos, Pago, Confidencialidad, Terminación.\n\n${prompt}`;

  const model = "text-bison-001"; // modelo compatible con v1beta2

  const url = `https://generativelanguage.googleapis.com/v1beta2/models/${model}:generateText?key=${apiKey}`;
  const body = {
    prompt: { text: fullPrompt },
    temperature: 0.2,
    maxOutputTokens: 800,
  };

  const resp = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!resp.ok) {
    const txt = await resp.text();
    throw new functions.https.HttpsError('internal', `Generative API error ${resp.status}: ${txt}`);
  }

  const json = await resp.json();
  const text = (json?.candidates?.[0]?.output) || (json?.candidates?.[0]?.content?.[0]?.text) || "";

  return { success: true, text: String(text).trim() };
});