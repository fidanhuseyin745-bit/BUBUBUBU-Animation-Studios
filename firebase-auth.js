import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyAoj6lsUsysN0jluSMTUHlE3qQoZETL3pQ",
  authDomain: "bubububu-animation-studios.firebaseapp.com",
  projectId: "bubububu-animation-studios",
  storageBucket: "bubububu-animation-studios.firebasestorage.app",
  messagingSenderId: "107708100719",
  appId: "1:107708100719:web:b305c5b80e4d6f9201dd9a",
  measurementId: "G-5691NZMHVR"
};

const app = initializeApp(firebaseConfig);
const authInstance = getAuth(app);
const googleProvider = new GoogleAuthProvider();

const note = () => document.getElementById("authNote");
const email = () => document.getElementById("authEmail").value.trim();
const password = () => document.getElementById("authPassword").value;

function message(text) {
  note().textContent = text;
}

window.auth = () => document.getElementById("modal").classList.add("open");
window.closeAuth = () => document.getElementById("modal").classList.remove("open");

window.googleLogin = async () => {
  try {
    await signInWithPopup(authInstance, googleProvider);
    window.closeAuth();
  } catch (error) {
    message("Google giriş hatası: " + error.message);
  }
};

window.emailLogin = async () => {
  try {
    await signInWithEmailAndPassword(authInstance, email(), password());
    window.closeAuth();
  } catch (error) {
    message("Giriş başarısız: " + error.message);
  }
};

window.emailRegister = async () => {
  try {
    await createUserWithEmailAndPassword(authInstance, email(), password());
    message("Hesabın oluşturuldu!");
    window.closeAuth();
  } catch (error) {
    message("Kayıt başarısız: " + error.message);
  }
};

window.resetPassword = async () => {
  try {
    if (!email()) {
      message("Önce e-posta adresini yaz.");
      return;
    }
    await sendPasswordResetEmail(authInstance, email());
    message("Şifre sıfırlama e-postası gönderildi.");
  } catch (error) {
    message("İşlem başarısız: " + error.message);
  }
};

window.logout = async () => {
  await signOut(authInstance);
};

onAuthStateChanged(authInstance, user => {
  const status = document.getElementById("accountStatus");
  if (user) {
    status.textContent = "Giriş yapıldı: " + (user.email || user.displayName);
    document.getElementById("accountButton").textContent = "Çıkış yap";
    document.getElementById("accountButton").onclick = window.logout;
  } else {
    status.textContent = "Henüz giriş yapılmadı.";
    document.getElementById("accountButton").textContent = "Giriş / Kayıt";
    document.getElementById("accountButton").onclick = window.auth;
  }
});
