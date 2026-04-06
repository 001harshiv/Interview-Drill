import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, GithubAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyC9gg_k777raxU0k5xHtLIneWZ1UWH980E",
  authDomain: "interview-drill-d8c45.firebaseapp.com",
  projectId: "interview-drill-d8c45",
  storageBucket: "interview-drill-d8c45.firebasestorage.app",
  messagingSenderId: "557909944899",
  appId: "1:557909944899:web:0b2ee361118cca85ef82f6",
  measurementId: "G-PGJLVCF7EZ"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
const githubProvider = new GithubAuthProvider();

export { auth, googleProvider, githubProvider };
