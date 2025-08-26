import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

// Inicializar Firebase Admin SDK
admin.initializeApp();
const db = admin.firestore();

// --- Helper de Autenticación ---
// Esta función verifica si el usuario está autenticado antes de ejecutar la lógica.
const ensureAuthenticated = (context: functions.https.CallableContext) => {
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "La función debe ser llamada por un usuario autenticado.",
    );
  }
};

/**
 * Obtiene una lista de todos los clientes.
 * En una app real, se debería implementar paginación para manejar grandes volúmenes de datos.
 */
export const getClients = functions.https.onCall(async (data, context) => {
  ensureAuthenticated(context);

  try {
    const clientsSnapshot = await db.collection("clients").orderBy("creationDate", "desc").get();
    const clients: any[] = [];
    clientsSnapshot.forEach((doc) => {
      clients.push({ id: doc.id, ...doc.data() });
    });
    return { clients };
  } catch (error) {
    console.error("Error al obtener clientes:", error);
    throw new functions.https.HttpsError("internal", "No se pudieron obtener los clientes.");
  }
});

/**
 * Obtiene un cliente específico por su ID.
 */
export const getClientById = functions.https.onCall(async (data, context) => {
  ensureAuthenticated(context);
  const clientId = data.id;

  if (!clientId) {
    throw new functions.https.HttpsError("invalid-argument", "Se requiere el ID del cliente.");
  }

  try {
    const clientDoc = await db.collection("clients").doc(clientId).get();
    if (!clientDoc.exists) {
      throw new functions.https.HttpsError("not-found", "Cliente no encontrado.");
    }
    return { id: clientDoc.id, ...clientDoc.data() };
  } catch (error) {
    console.error(`Error al obtener cliente ${clientId}:`, error);
    throw new functions.https.HttpsError("internal", `No se pudo obtener el cliente ${clientId}.`);
  }
});


/**
 * Añade un nuevo cliente a la base de datos.
 */
export const addClient = functions.https.onCall(async (data, context) => {
    ensureAuthenticated(context);
    const { name, contactPerson, email, phone, status, nextPaymentDate } = data.clientData;

    // Validación básica de datos
    if (!name || !email || !status || !nextPaymentDate) {
         throw new functions.https.HttpsError("invalid-argument", "Faltan datos obligatorios del cliente.");
    }

    try {
        const newClient = {
            name,
            contactPerson,
            email,
            phone,
            status,
            nextPaymentDate,
            creationDate: new Date().toISOString(),
        };
        const docRef = await db.collection("clients").add(newClient);
        return { id: docRef.id, ...newClient };
    } catch (error) {
        console.error("Error al añadir cliente:", error);
        throw new functions.https.HttpsError("internal", "No se pudo añadir el cliente.");
    }
});


/**
 * Actualiza un cliente existente.
 */
export const updateClient = functions.https.onCall(async (data, context) => {
    ensureAuthenticated(context);
    const { id, ...clientData } = data.clientData;

    if (!id) {
        throw new functions.https.HttpsError("invalid-argument", "Se requiere el ID del cliente para actualizar.");
    }

    try {
        const clientRef = db.collection("clients").doc(id);
        await clientRef.update(clientData);
        return { id, ...clientData };
    } catch (error) {
        console.error(`Error al actualizar cliente ${id}:`, error);
        throw new functions.https.HttpsError("internal", `No se pudo actualizar el cliente ${id}.`);
    }
});
