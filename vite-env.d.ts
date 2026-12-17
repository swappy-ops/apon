/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Build-time seller number for the static-hosting WhatsApp handoff. */
  readonly VITE_SELLER_WHATSAPP_NUMBER?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
