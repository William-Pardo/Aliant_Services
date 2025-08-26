

import { GoogleGenAI, Type, Chat } from "@google/genai";
import type { Client, ChurnRiskPrediction, Contract } from '../types';

// IMPORTANT: This service requires the @google/genai package and a valid API_KEY
// environment variable to be set. For this example, it will return a mock response
// if the API key is not available or is invalid.

const MOCK_API_KEY = "mock-api-key-for-testing";
// Use mock if the API_KEY is not provided or is the placeholder one.
const useMock = !process.env.API_KEY || process.env.API_KEY === MOCK_API_KEY;

let aiAssistantChat: Chat | null = null;

const systemInstruction = `Eres un asistente experto de IA para 'Aliant', una aplicación web para la gestión de clientes. Tu propósito es ayudar a los usuarios a entender y utilizar la aplicación. Basa tus respuestas únicamente en esta información. Si te preguntan algo no relacionado con Aliant, declina amablemente. Responde en español y usa un tono amigable y profesional. Puedes usar markdown simple (negritas ** y listas *).

**Funcionalidades de Aliant:**

*   **Dashboard:** La página principal. Muestra un resumen de clientes (totales, activos, pendientes, vencidos) y una sección de 'Necesita Atención' para administradores con tareas urgentes como pagos por aprobar o comisiones pendientes. También lista los clientes recientes.
*   **Clientes:** Los usuarios pueden añadir, ver y editar clientes. Cada cliente tiene un detalle con varias pestañas:
    *   **Resumen:** Información de contacto, estado, y un análisis de 'Riesgo de Abandono' generado por IA que predice si un cliente podría dejar el servicio.
    *   **Contratos:** Se pueden generar contratos con IA a partir de plantillas, y luego firmarlos digitalmente.
    *   **Notificaciones:** Se pueden enviar notificaciones a los clientes, con contenido que puede ser generado por IA.
    *   **Pagos:** Se registran los pagos de los clientes. Los administradores pueden aprobar o rechazar comprobantes de pago.
    *   **Horas y Costos:** Se registran las horas trabajadas en los proyectos de los clientes para calcular costos.
*   **Analíticas:** Dividida en dos secciones:
    *   **Finanzas:** Muestra ingresos, gastos, beneficio neto y gráficos sobre la salud financiera del negocio.
    *   **Producto:** Muestra métricas de uso de la aplicación como usuarios activos, retención por cohortes y un embudo de adopción de funcionalidades.
*   **Referidos:** Permite gestionar un programa de referidos. Se puede dar de alta a un 'referido', vincularle clientes y configurar su comisión (fija o porcentaje). Cuando un cliente vinculado paga, se genera automáticamente una comisión pendiente para el referido.
*   **Estado del Sistema:** Una página que muestra el estado operativo de los diferentes servicios de la aplicación (API, Base de Datos, etc.) y un historial de incidentes.
*   **Configuración (Solo Admins):** Permite gestionar los usuarios de la aplicación (añadir nuevos consultores) y gestionar las API Keys para integraciones externas.
`;


/**
 * Creates and returns a singleton chat instance for the AI assistant.
 */
export const getAIAssistantChat = (): Chat => {
    if (useMock) {
        // This is a simplified mock for the chat object.
        return {
            sendMessageStream: async function* (request: { message: string }) {
                const mockMessage = `Respuesta simulada para: "${request.message}". En un entorno real, Gemini proporcionaría una respuesta detallada basada en el system prompt.`;
                for (const word of mockMessage.split(' ')) {
                    await new Promise(res => setTimeout(res, 50));
                    yield { text: `${word} ` };
                }
            },
        } as unknown as Chat;
    }

    if (!aiAssistantChat) {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
        aiAssistantChat = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction,
            },
        });
    }
    return aiAssistantChat;
};

export const contractTemplates: { [key: string]: string } = {
  'Aliant Go': `CONTRATO ALIANT GO

Entre "Aliant" (en adelante, el "Proveedor"), y [CLIENT_NAME] (en adelante, el "Cliente").

1. DESCRIPCIÓN DEL SERVICIO: El Proveedor concede al Cliente el derecho no exclusivo e intransferible de acceder y utilizar la aplicación de software como servicio (SaaS) "Aliant Go" que incluye tres (3) módulos operativos.

2. ESPACIO DE ALMACENAMIENTO: Se asignan 3 GB de espacio en disco duro para el almacenamiento de datos.

3. ACCESO DE USUARIOS: El Cliente tiene derecho a pre-registrar hasta 10 usuarios.

4. VIGENCIA Y RENOVACIÓN: El contrato tendrá una duración de seis (6) meses, contados a partir de la fecha de inicio del servicio ([DATE]). Se renovará automáticamente por períodos iguales.

5. TARIFAS Y PAGOS: El Cliente pagará una tarifa mensual de USD $[PRICE]. La renovación automática implica el cobro del período de seis (6) meses por adelantado.

6. CONDICIONES GENERALES: El servicio está sujeto a condiciones de confidencialidad, soporte técnico y limitación de responsabilidad.

Firmado a [DATE].`,
  'Aliant Pro': `CONTRATO ALIANT PRO

Entre "Aliant" (en adelante, el "Proveedor"), y [CLIENT_NAME] (en adelante, el "Cliente").

1. DESCRIPCIÓN DEL SERVICIO: El Proveedor concede al Cliente el derecho no exclusivo e intransferible de acceder y utilizar la aplicación de software como servicio (SaaS) "Aliant Pro" que incluye seis (6) módulos operativos.

2. ESPACIO DE ALMACENAMIENTO: Se asignan 10 GB de espacio en disco duro para el almacenamiento de datos.

3. ACCESO DE USUARIOS: El Cliente tiene derecho a pre-registrar hasta 30 usuarios.

4. VIGENCIA Y RENOVACIÓN: El contrato tendrá una duración de seis (6) meses, contados a partir de la fecha de inicio del servicio ([DATE]). Se renovará automáticamente por períodos iguales.

5. TARIFAS Y PAGOS: El Cliente pagará una tarifa mensual de USD $[PRICE]. La renovación automática implica el cobro del período de seis (6) meses por adelantado.

6. CONDICIONES GENERALES: El servicio está sujeto a condiciones de confidencialidad, soporte técnico y limitación de responsabilidad.

Firmado a [DATE].`,
    'Aliant Plus': `CONTRATO ALIANT PLUS

Entre "Aliant" (en adelante, el "Proveedor"), y [CLIENT_NAME] (en adelante, el "Cliente").

1. DESCRIPCIÓN DEL SERVICIO: El Proveedor concede al Cliente el derecho no exclusivo e intransferible de acceder y utilizar la aplicación de software como servicio (SaaS) "Aliant Plus" que incluye el plan más completo con gestión financiera avanzada, control total del negocio, integraciones externas y automatización inteligente.

2. ESPACIO DE ALMACENAMIENTO: Se asignan 50 GB de espacio en disco duro para el almacenamiento de datos.

3. ACCESO DE USUARIOS: El Cliente tiene derecho a pre-registrar hasta 100+ usuarios (negociable).

4. VIGENCIA Y RENOVACIÓN: El contrato tendrá una duración de seis (6) meses, contados a partir de la fecha de inicio del servicio ([DATE]). Se renovará automáticamente por períodos iguales.

5. TARIFAS Y PAGOS: El Cliente pagará una tarifa mensual de USD $[PRICE]. La renovación automática implica el cobro del período de seis (6) meses por adelantado.

6. SEGURIDAD Y SOPORTE: El servicio incluye seguridad de nivel superior y soporte premium.

Firmado a [DATE].`,
};


const mockChurnPrediction = (client: Client): Promise<ChurnRiskPrediction> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const riskLevels: ChurnRiskPrediction['riskLevel'][] = ['Bajo', 'Medio', 'Alto'];
            const justifications = {
                'Bajo': 'El cliente tiene un historial de pagos consistente y un alto uso de funcionalidades clave.',
                'Medio': 'Se ha notado una leve disminución en la frecuencia de inicio de sesión en las últimas semanas.',
                'Alto': 'El cliente no ha iniciado sesión en más de 30 días y tiene un pago vencido.'
            };
            const recommendations: { [key in ChurnRiskPrediction['riskLevel']]: string[] } = {
                'Bajo': [],
                'Medio': ['Enviar un email de "re-engagement" con nuevas funcionalidades.', 'Programar una revisión de cuenta para el próximo mes.'],
                'Alto': ['Contactar al cliente por teléfono inmediatamente.', 'Ofrecer un descuento del 15% en la próxima factura.', 'Priorizar cualquier ticket de soporte abierto.']
            };
            const randomRisk = riskLevels[client.id.charCodeAt(client.id.length - 1) % 3];
            resolve({
                riskLevel: randomRisk,
                justification: justifications[randomRisk],
                recommendations: recommendations[randomRisk],
            });
        }, 1200);
    });
};


/**
 * Generates notification content using the Gemini API or a mock service.
 * 
 * @param client The client data.
 * @param notificationType The type of notification (e.g., 'recordatorio de pago').
 * @returns The generated notification text.
 */
export const generateNotificationContent = async (client: Client, notificationType: string): Promise<string> => {
  if (useMock) {
    console.warn("Using mock Gemini API response for notification. Set a valid API_KEY in your environment to use the real service.");
    return new Promise(resolve => {
        setTimeout(() => {
            const content = `Hola ${client.contactPerson},\n\nEste es un recordatorio sobre un "${notificationType.toLowerCase()}" para su cuenta con ${client.name}.\n\nRevisar los detalles adjuntos en el portal.\n\nPor favor, póngase en contacto si tiene alguna pregunta.\n\nSaludos cordiales,\nEl equipo de Aliant.`;
            resolve(content);
        }, 1200);
    });
  }
  
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

    const prompt = `
      Eres un asistente de gestión de clientes para una empresa de software llamada "Aliant".
      Tu tarea es generar un borrador de notificación para un cliente.
      El tono debe ser profesional, cortés y muy claro. El idioma debe ser español.

      Aquí están los detalles del cliente y la notificación:
      - Nombre de la empresa cliente: ${client.name}
      - Persona de contacto: ${client.contactPerson}
      - Tipo de notificación a generar: "${notificationType}"

      Por favor, genera solo el cuerpo del mensaje de la notificación. 
      No incluyas un saludo inicial como "Estimado/a [Nombre]" ni una despedida final como "Saludos cordiales", ya que esos elementos se añadirán automáticamente en la aplicación.
      Concéntrate en el mensaje principal, asegurándote de que sea conciso y comunique claramente el propósito.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    const text = response.text;

    if (!text) {
        throw new Error("La API de IA no devolvió contenido.");
    }
    
    return text.trim();

  } catch (error) {
    console.error("Error generating content with Gemini API:", error);
    // Fallback to a simpler, non-AI message on API error
    return `Este es un mensaje de tipo "${notificationType}" para el cliente ${client.name}. Por favor, revise el estado de su cuenta en el portal de clientes.`;
  }
};


/**
 * Predicts churn risk for a client using Gemini API or a mock service.
 * @param client The client data.
 * @param activityData Mock activity data for the client.
 * @returns A ChurnRiskPrediction object.
 */
export const getChurnRiskPrediction = async (
    client: Client,
    activityData: { loginsLast30d: number; featuresUsed: number; supportTickets: number }
): Promise<ChurnRiskPrediction> => {

    if (useMock) {
        console.warn("Using mock Gemini API response for churn prediction. Set a valid API_KEY in your environment to use the real service.");
        return mockChurnPrediction(client);
    }

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

        const prompt = `
            Analiza los siguientes datos de actividad de un cliente de un servicio SaaS y predice su riesgo de abandono (churn).
            Datos del Cliente:
            - Nombre: ${client.name}
            - Estado actual: ${client.status}
            - Antigüedad: Creado el ${new Date(client.creationDate).toLocaleDateString()}
            
            Datos de Actividad (últimos 30 días):
            - Inicios de sesión: ${activityData.loginsLast30d}
            - Uso de funcionalidades clave: ${activityData.featuresUsed}
            - Tickets de soporte abiertos: ${activityData.supportTickets}

            Basado en estos datos, evalúa el riesgo como "Bajo", "Medio" o "Alto" y proporciona una justificación concisa de una sola frase.
            Si el riesgo es "Medio" o "Alto", genera una lista de 2 a 3 acciones concretas y proactivas para mitigar el riesgo (ej. "Agendar llamada de seguimiento", "Ofrecer descuento en próxima factura", "Enviar encuesta de satisfacción").
            Si el riesgo es "Bajo", devuelve un array vacío para las recomendaciones.
            Responde únicamente con el JSON.
        `;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        riskLevel: { 
                            type: Type.STRING,
                            enum: ['Bajo', 'Medio', 'Alto'],
                            description: 'El nivel de riesgo de abandono.'
                        },
                        justification: {
                            type: Type.STRING,
                            description: 'Una justificación concisa para el nivel de riesgo.'
                        },
                        recommendations: {
                            type: Type.ARRAY,
                            description: 'Una lista de 2-3 acciones concretas recomendadas si el riesgo es Medio o Alto. Array vacío si es Bajo.',
                            items: {
                                type: Type.STRING
                            }
                        }
                    },
                    required: ['riskLevel', 'justification', 'recommendations']
                }
            }
        });

        const jsonString = response.text.trim();
        const prediction = JSON.parse(jsonString) as ChurnRiskPrediction;

        if (!prediction.riskLevel || !prediction.justification) {
             throw new Error("La respuesta de la IA no tiene el formato esperado.");
        }
        
        return prediction;
    } catch (error) {
        console.error("Error getting churn prediction from Gemini API:", error);
        // Fallback to mock on API error
        return mockChurnPrediction(client);
    }
};

/**
 * Fills a contract template with client data. No AI is used.
 * @param client The client data.
 * @param serviceType The type of service for the contract.
 * @param price The price of the service.
 * @returns The filled contract text.
 */
export const generateContractContent = async (client: Client, serviceType: string, price: number): Promise<string> => {
  const template = contractTemplates[serviceType];
  if (!template) {
    throw new Error("Tipo de servicio de contrato no válido.");
  }
  return Promise.resolve(fillPlaceholders(template, client, price));
};

/**
 * Replaces placeholders in a contract string with actual data.
 * @param content The contract template string.
 * @param client The client data.
 * @param price The price of the service.
 * @returns The filled contract text.
 */
export const fillPlaceholders = (content: string, client: Client, price: number): string => {
  const date = new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
  const filledTemplate = content
      .replace(/\[CLIENT_NAME\]/g, client.name)
      .replace(/\[PRICE\]/g, price.toLocaleString('en-US'))
      .replace(/\[DATE\]/g, date);
  return filledTemplate;
};
