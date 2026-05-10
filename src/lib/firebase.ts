import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";

// A dummy config is sufficient for the emulator
const firebaseConfig = {
  projectId: "demo-app",
  apiKey: "fake-api-key",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);

// Use the local emulator if in development
if (process.env.NODE_ENV === "development") {
  // Check if emulator is already connected to prevent warnings
  if (!(db as any)._settingsFrozen) {
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
  }
}

export { app, db };
