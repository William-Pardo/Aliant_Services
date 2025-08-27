import { initializeApp } from "firebase/app";
import { getFunctions, connectFunctionsEmulator } from "firebase/functions";

export const firebaseApp = initializeApp({
  // ... tu config ...
});

export const functions = getFunctions(firebaseApp);
if (import.meta.env.DEV) {
  // emulador por defecto en localhost:5001 (ajusta puerto si tu emulador usa otro)
  connectFunctionsEmulator(functions, "localhost", 5001);
}