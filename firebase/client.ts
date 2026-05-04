// Import the functions you need from the SDKs you need
import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDrI25KfUZfwRojFBmbhd1X5R0TiAgfp8I",
  authDomain: "aiinterview-9da8d.firebaseapp.com",
  projectId: "aiinterview-9da8d",
  storageBucket: "aiinterview-9da8d.firebasestorage.app",
  messagingSenderId: "147383261294",
  appId: "1:147383261294:web:0037504884aaf1023bae7f",
  measurementId: "G-Z25X5DK008"
};

// Initialize Firebase
const app =  !getApps.length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);