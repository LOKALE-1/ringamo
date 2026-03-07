import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDsx3DZ6DxzZbhBvx_5ilO_TCfxokk-Akk",
  authDomain: "ringamo-45623.firebaseapp.com",
  projectId: "ringamo-45623",
  storageBucket: "ringamo-45623.firebasestorage.app",
  messagingSenderId: "972290092804",
  appId: "1:972290092804:web:4b3b00b044aea716a5aa51",
  measurementId: "G-PRT8ETLHEP"
};

// Initialize Firebase only once
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
