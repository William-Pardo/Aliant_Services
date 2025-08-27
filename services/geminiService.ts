import type { Client, ChurnRiskPrediction, Contract } from '../types';
import { getFunctions, httpsCallable } from "firebase/functions";
import { firebaseApp } from "../firebase/config";

type ClientMinimal = {
  id?: string;
  name?: string;
  company?: string;
  email?: string;
  phone?: string;
};

const RUNTIME_API_KEY = (typeof import.meta !== "undefined" ? (import.meta as any).env?.VITE_GOOGLE_API_KEY : undefined) || undefined;
const useMock = !RUNTIME_API_KEY;

if (!RUNTIME_API_KEY) {
  console.warn("[geminiService] VITE_GOOGLE_API_KEY no está definido. Usando modo mock.");
}

export const contractTemplates: Record<string, string> = {
  "Aliant Go": `Genera un borrador conciso de contrato de prestación de servicios para {clientName} ({clientCompany}). Servicio: Aliant Go. Precio: {price} USD. Incluir alcance de servicios, duración (12 meses recomendados), condiciones de pago (30 días), cláusula de confidencialidad y terminación.`,
  "Aliant Pro": `Genera un borrador de contrato para {clientName} ({clientCompany}). Servicio: Aliant Pro. Precio: {price} USD. Incluir alcance avanzado, entregables, cronograma, soporte y cláusula de propiedad intelectual.`,
  "Aliant Plus": `Genera un borrador de contrato premium para {clientName} ({clientCompany}). Servicio: Aliant Plus. Precio: {price} USD. Incluir alcance completo, SLA, entregables, soporte 24/7, y condiciones comerciales.`,
  "Personalizado": `Genera un borrador de contrato personalizado para {clientName} ({clientCompany}). Precio: {price} USD. Usa la siguiente descripción: {customDescription}`,
};

export async function generateContractContentRemote(client: any, type: string, price: number, opts?: { customDescription?: string }) {
  try {
    const functions = getFunctions(firebaseApp);
    const generateContract = httpsCallable(functions, "generateContract");
    const res = await generateContract({
      client,
      type,
      price,
      customDescription: opts?.customDescription ?? ""
    });
    return (res as any)?.data?.text ?? "";
  } catch (err) {
    console.error("[geminiService] error calling generateContract function:", err);
    return `Borrador de contrato (${type}) para ${client?.name || "Cliente"} - Precio: ${price} USD.\n\n(No fue posible generar automáticamente.)`;
  }
}

async function callGenerateTextDirect(prompt: string): Promise<string> {
  if (!RUNTIME_API_KEY) throw new Error("API key para Gemini no configurada (VITE_GOOGLE_API_KEY).");
  const MODEL = "text-bison-001";
  const url = `https://generativelanguage.googleapis.com/v1beta2/models/${MODEL}:generateText?key=${RUNTIME_API_KEY}`;

  const body = {
    prompt: { text: prompt },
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
    throw new Error(`Gemini API error ${resp.status}: ${txt}`);
  }
  const json = await resp.json();
  const text = (json?.candidates?.[0]?.output) || (json?.candidates?.[0]?.content?.[0]?.text) || "";
  return String(text).trim();
}

export async function generateContractContentAI(client: ClientMinimal, type: string, price: number, opts?: { customDescription?: string }) {
  const template = contractTemplates[type] ?? contractTemplates["Personalizado"];
  const prompt = template
    .replace("{clientName}", client?.name ?? "Cliente")
    .replace("{clientCompany}", client?.company ?? "")
    .replace("{price}", String(price))
    .replace("{customDescription}", opts?.customDescription ?? "");

  const fullPrompt = `Eres un asistente legal que redacta contratos comerciales en español. Redacta en un tono profesional, claro y con secciones (Objeto, Alcance, Precio, Plazos, Pago, Confidencialidad, Terminación). No incluyas explicaciones adicionales, solo el texto del contrato.\n\n${prompt}`;

  if (useMock) {
    console.warn("[geminiService] Modo mock activo. Retornando plantilla simple.");
    return `Borrador de contrato (${type}) para ${(client?.name) ?? "Cliente"} - Precio: ${price} USD.\n\n(Modo mock: la generación automática no está disponible.)`;
  }

  try {
    const generated = await callGenerateTextDirect(fullPrompt);
    return generated;
  } catch (err) {
    console.error("[geminiService] error:", err);
    return `Borrador de contrato (${type}) para ${(client?.name) ?? "Cliente"} - Precio: ${price} USD.\n\n(La generación automática falló. Revisa la configuración de la API.)`;
  }
}

const mockChurnPrediction = (client: Client): Promise<ChurnRiskPrediction> => {
  return new Promise(resolve => {
    setTimeout(() => {
      const riskLevels: ChurnRiskPrediction['riskLevel'][] = ['Bajo', 'Medio', 'Alto'];
      const randomRisk = riskLevels[(client.id ?? "0").charCodeAt(((client.id ?? "0").length - 1) % ((client.id ?? "0").length || 1)) % 3];
      resolve({
        riskLevel: randomRisk,
        justification: 'Justificación de ejemplo',
        recommendations: []
      });
    }, 1200);
  });
};

export const generateNotificationContent = async (client: Client, notificationType: string): Promise<string> => {
  return `Hola ${(client.contactPerson) ?? ''},\n\nRecordatorio sobre "${notificationType}".`;
};

export const getChurnRiskPrediction = async (
  client: Client,
  activityData: { loginsLast30d: number; featuresUsed: number; supportTickets: number }
): Promise<ChurnRiskPrediction> => {
  return mockChurnPrediction(client);
};

export const generateContractContent = async (client: Client, serviceType: string, price: number): Promise<string> => {
  const template = contractTemplates[serviceType];
  if (!template) {
    throw new Error("Tipo de servicio de contrato no válido.");
  }
  return Promise.resolve(fillPlaceholders(template, client, price));
};

export const fillPlaceholders = (content: string, client: Client, price: number): string => {
  const date = new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
  return content
    .replace(/\{clientName\}/g, client.name || '')
    .replace(/\{clientCompany\}/g, (client as any).company || '')
    .replace(/\{price\}/g, String(price))
    .replace(/\{DATE\}/g, date);
};
