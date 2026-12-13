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

const $ = id => document.getElementById(id);
const note = () => $("authNote");
const email = () => $("authEmail").value.trim();
const password = () => $("authPassword").value;

function message(text) {
  if (note()) note().textContent = text;
}

function closeAuth() {
  $("modal")?.classList.remove("open");
}

const ADMIN_API = "https://broad-star-98a0bubububu-admin-api.fidanhuseyin745.workers.dev";

window.bubuApiRequest = async (path, options = {}) => {
  const user = authInstance.currentUser;
  if (!user) throw new Error("Giriş gerekli.");

  const token = await user.getIdToken();
  const response = await fetch(ADMIN_API + path, {
    ...options,
    headers: {
      Authorization: "Bearer " + token,
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {})
    },
    cache: "no-store"
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "API isteği başarısız.");
  return data;
};

async function syncAdminApi(user) {
  if (!user) {
    window.bubuApiSession = null;
    window.dispatchEvent(new Event("bubu-api-session"));
    return;
  }

  try {
    const token = await user.getIdToken();

    const response = await fetch(ADMIN_API + "/api/me", {
      method: "GET",
      headers: { Authorization: "Bearer " + token },
      cache: "no-store"
    });

    const data = await response.json().catch(() => ({}));

    window.bubuApiSession = {
      ok: response.ok,
      status: response.status,
      data
    };
  } catch (error) {
    window.bubuApiSession = {
      ok: false,
      error: "API bağlantısı kurulamadı."
    };
  }

  window.dispatchEvent(new Event("bubu-api-session"));
}

function updateAccount(user) {
  const status = $("accountStatus");
  const buttons = [$("accountButton"), $("headerAccountButton")].filter(Boolean);

  if (status) {
    status.textContent = user
      ? "Giriş yapıldı: " + (user.email || user.displayName || "Kullanıcı")
      : "Henüz giriş yapılmadı.";
  }

  for (const button of buttons) {
    if (button.id === "headerAccountButton") {
      button.hidden = !!user;
      continue;
    }

    button.textContent = user ? "Çıkış yap" : "Giriş / Kayıt";
    button.onclick = user ? window.logout : window.auth;
  }

  if (user) closeAuth();
  void syncAdminApi(user);
}

window.auth = () => {
  if (authInstance.currentUser) return;
  $("modal")?.classList.add("open");
};

window.closeAuth = closeAuth;

window.googleLogin = async () => {
  try {
    await signInWithPopup(authInstance, googleProvider);
    closeAuth();
  } catch (error) {
    message("Google giriş hatası: " + error.message);
  }
};

window.emailLogin = async () => {
  try {
    await signInWithEmailAndPassword(authInstance, email(), password());
    closeAuth();
  } catch (error) {
    message("Giriş başarısız: " + error.message);
  }
};

window.emailRegister = async () => {
  try {
    const result = await createUserWithEmailAndPassword(authInstance, email(), password());
    message("Hesabın oluşturuldu: " + result.user.email);
    closeAuth();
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
  try {
    await signOut(authInstance);
  } catch (error) {
    message("Çıkış başarısız: " + error.message);
  }
};

onAuthStateChanged(authInstance, updateAccount);
