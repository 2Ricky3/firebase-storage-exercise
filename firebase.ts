import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";


// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyC1l5ABBbntyGQDSHINWjJfClzxICAZW2E",
  authDomain: "classdv-2025.firebaseapp.com",
  projectId: "classdv-2025",
  storageBucket: "classdv-2025.appspot.com",  // <== corrected here
  messagingSenderId: "623552548635",
  appId: "1:623552548635:web:b169aff5dc007cf0e7cdbe"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Firestore and Storage references
export const db = getFirestore(app);
export const Storage = getStorage(app);
