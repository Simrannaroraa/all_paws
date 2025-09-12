// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";


// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyADMkBey6Vf5O-y7vMz2izm7E5W0ryL5lQ",
  authDomain: "studio-9869519529-7ce1e.firebaseapp.com",
  projectId: "studio-9869519529-7ce1e",
  storageBucket: "studio-9869519529-7ce1e.firebasestorage.app",
  messagingSenderId: "302743539980",
  appId: "1:302743539980:web:8112840c7c2d3f81b13929"
};

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
