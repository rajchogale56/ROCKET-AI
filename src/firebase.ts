import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, User } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC0Nw19-Ket7ZOSEuwtPkXeQ-SITNiX_m4",
  authDomain: "rocket-ai-84560.firebaseapp.com",
  databaseURL: "https://rocket-ai-84560-default-rtdb.firebaseio.com",
  projectId: "rocket-ai-84560",
  storageBucket: "rocket-ai-84560.firebasestorage.app",
  messagingSenderId: "680593617315",
  appId: "1:680593617315:web:2355272eae4c1a3072aa16"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

export { signInWithPopup, signOut, onAuthStateChanged };
export type { User };
