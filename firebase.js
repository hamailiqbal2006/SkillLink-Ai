import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDU9zJnnSoRR_zdYNGut_rAiRe9AZpjDug",
  authDomain: "skilllink-ai-3f23b.firebaseapp.com",
  projectId: "skilllink-ai-3f23b",
  storageBucket: "skilllink-ai-3f23b.firebasestorage.app",
  messagingSenderId: "376878016128",
  appId: "1:376878016128:web:b2f929f67625ed0c9ee865",
};

const app = initializeApp(firebaseConfig);

// services
export const auth = getAuth(app);
export const db = getFirestore(app);