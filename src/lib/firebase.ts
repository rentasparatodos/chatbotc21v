
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
// IMPORTANT: Replace with your actual Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyDEn8tA0rDKnZPiptv75adPoJMbFYIOnAY",
  authDomain: "studio-920126949-7fc8a.firebaseapp.com",
  projectId: "studio-920126949-7fc8a",
  storageBucket: "studio-920126949-7fc8a.firebasestorage.app",
  messagingSenderId: "139400160279",
  appId: "1:139400160279:web:ed6628f6557c66b7aaa852"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
