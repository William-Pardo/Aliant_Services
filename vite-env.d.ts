/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GOOGLE_API_KEY?: string;
  // añadir otras variables VITE_* aquí si es necesario
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
