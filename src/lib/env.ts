function required(name: string, value: string | undefined): string {
  if (!value || value.startsWith("<")) {
    throw new Error(
      `[env] Missing required variable ${name}. Check your .env file.`,
    )
  }
  return value
}

export const env = {
  apiBaseUrl: required("VITE_API_BASE_URL", import.meta.env.VITE_API_BASE_URL),
  firebase: {
    apiKey: required("VITE_FIREBASE_API_KEY", import.meta.env.VITE_FIREBASE_API_KEY),
    authDomain: required(
      "VITE_FIREBASE_AUTH_DOMAIN",
      import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    ),
    projectId: required(
      "VITE_FIREBASE_PROJECT_ID",
      import.meta.env.VITE_FIREBASE_PROJECT_ID,
    ),
    storageBucket: required(
      "VITE_FIREBASE_STORAGE_BUCKET",
      import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    ),
    appId: required("VITE_FIREBASE_APP_ID", import.meta.env.VITE_FIREBASE_APP_ID),
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  },
  auth: {
    magicLinkContinueUrl: required(
      "VITE_AUTH_MAGIC_LINK_CONTINUE_URL",
      import.meta.env.VITE_AUTH_MAGIC_LINK_CONTINUE_URL,
    ),
  },
} as const
