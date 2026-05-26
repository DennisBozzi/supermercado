import { initializeApp, getApps, type FirebaseApp } from "firebase/app"
import {
  browserLocalPersistence,
  getAuth,
  setPersistence,
  type Auth,
} from "firebase/auth"

import { env } from "@/lib/env"

let app: FirebaseApp | undefined
let auth: Auth | undefined

export function getFirebaseApp(): FirebaseApp {
  if (app) return app
  const existing = getApps()
  app =
    existing.length > 0
      ? existing[0]
      : initializeApp({
          apiKey: env.firebase.apiKey,
          authDomain: env.firebase.authDomain,
          projectId: env.firebase.projectId,
          storageBucket: env.firebase.storageBucket,
          appId: env.firebase.appId,
          messagingSenderId: env.firebase.messagingSenderId || undefined,
        })
  return app
}

export function getFirebaseAuth(): Auth {
  if (auth) return auth
  auth = getAuth(getFirebaseApp())
  void setPersistence(auth, browserLocalPersistence)
  return auth
}
