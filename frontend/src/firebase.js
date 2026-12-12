import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAw73kzSoetkP9c0xlm6fmPgfEbDFC3lTU",
  authDomain:
    "resumegeniusai-716cc.firebaseapp.com",
  projectId: "resumegeniusai-716cc",
  storageBucket:
    "resumegeniusai-716cc.firebasestorage.app",
  messagingSenderId: "1026526473910",
  appId:
    "1:1026526473910:web:1f6358426c11ba9f674017",
  measurementId: "G-4JLK53W2JE",
};

const app = initializeApp(
  firebaseConfig
);

export const auth = getAuth(app);
export const provider =
  new GoogleAuthProvider();
  