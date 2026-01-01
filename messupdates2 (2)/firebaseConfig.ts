import firebase from "firebase/compat/app";
import "firebase/compat/database";
import "firebase/compat/analytics";

// Helper to access environment variables safely in Vite/Netlify/Vercel
// Vite exposes env vars on import.meta.env
const env = (import.meta as any).env;

const firebaseConfig = {
  apiKey: env?.VITE_FIREBASE_API_KEY || "AIzaSyAIIuBZ8yE0EP001RopQeRXMmvuTM06pYs",
  authDomain: env?.VITE_FIREBASE_AUTH_DOMAIN || "ornov-multi-dashboard.firebaseapp.com",
  projectId: env?.VITE_FIREBASE_PROJECT_ID || "ornov-multi-dashboard",
  storageBucket: env?.VITE_FIREBASE_STORAGE_BUCKET || "ornov-multi-dashboard.firebasestorage.app",
  messagingSenderId: env?.VITE_FIREBASE_MESSAGING_SENDER_ID || "531756171221",
  appId: env?.VITE_FIREBASE_APP_ID || "1:531756171221:web:04a305818ebf83488b075c",
  measurementId: env?.VITE_FIREBASE_MEASUREMENT_ID || "G-S2NHZJ8KXS",
  databaseURL: env?.VITE_FIREBASE_DATABASE_URL || "https://ornov-multi-dashboard-default-rtdb.firebaseio.com"
};

// Initialize Firebase safely
// This ensures we don't initialize app multiple times during hot-reloads
const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(firebaseConfig);
const database = firebase.database();
const analytics = firebase.analytics();

export { app, database, analytics };