import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB-ehFT0V6zTp1LyMIUKQ-huxeAVtGgzs8",
  authDomain: "buscaaplacamah.firebaseapp.com",
  projectId: "buscaaplacamah",
  storageBucket: "buscaaplacamah.firebasestorage.app",
  messagingSenderId: "390915731979",
  appId: "1:390915731979:web:a526daa132df73d25b4d0e"
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

export const db = getFirestore(app);