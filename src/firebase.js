// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
//import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth"; // <-- Add this line
import { getFirestore } from "firebase/firestore"; // <-- Add this line
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAvjIeJhoaHhDrwnrwZKsv3uWPaK6ZvRJM",
  authDomain: "regain-desktop-app.firebaseapp.com",
  projectId: "regain-desktop-app",
  storageBucket: "regain-desktop-app.firebasestorage.app",
  messagingSenderId: "974884468191",
  appId: "1:974884468191:web:345db43636046c2284406a",
  measurementId: "G-1W60DDXG3B"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
//const analytics = getAnalytics(app);
export const auth = getAuth(app); // <-- Change to export auth
export const db = getFirestore(app); // <-- Change to export db (database)
