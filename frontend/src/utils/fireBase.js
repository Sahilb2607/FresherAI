import {getAuth, GoogleAuthProvider} from "firebase/auth"
import { initializeApp } from "firebase/app";
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREABSE_APIKEY,
  authDomain: "fresherai-ac163.firebaseapp.com",
  projectId: "fresherai-ac163",
  storageBucket: "fresherai-ac163.firebasestorage.app",
  messagingSenderId: "919279815213",
  appId: "1:919279815213:web:354bf0aa601edd941006a4"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

const auth=getAuth(app)

const Provider=new GoogleAuthProvider()

export {auth,Provider}