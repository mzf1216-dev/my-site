// إعدادات Firebase لمشروع بوصلة. هذه إعدادات عامة وليست أسراراً؛
// الحماية الفعلية في firestore.rules.
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyASoOp5nUfuku318Uuq822g-HBtZYYBjUw",
  authDomain: "bousla-3ca3c.firebaseapp.com",
  projectId: "bousla-3ca3c",
  storageBucket: "bousla-3ca3c.firebasestorage.app",
  messagingSenderId: "928790398702",
  appId: "1:928790398702:web:b757d0db09838e22ed95ff"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
