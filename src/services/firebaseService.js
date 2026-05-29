import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase, ref, push, update, onValue, get } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyBwQ4CGICuWzvk2act1YLszSEOzrENfrQo",
  authDomain: "gestionfactures-7702f.firebaseapp.com",
  databaseURL: "https://gestionfactures-7702f-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "gestionfactures-7702f",
  storageBucket: "gestionfactures-7702f.firebasestorage.app",
  messagingSenderId: "825036240165",
  appId: "1:825036240165:web:e4073ca9e6e6c0262356cc",
  measurementId: "G-3N6E9SWTEJ"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

const firebaseService = {
  createFacture: (factureData) => {
    const facturesRef = ref(db, 'factures');
    return push(facturesRef, factureData);
  },

  getFactures: async () => {
    const facturesRef = ref(db, 'factures');
    const snapshot = await get(facturesRef);
    return snapshot.exists() ? snapshot.val() : null;
  },

  // AJOUT DE ASYNC ICI pour garantir que le bouton attend la fin de l'opération
  updateStatutFacture: async (id_facture, nouveauStatut) => {
    const factureRef = ref(db, `factures/${id_facture}`);
    return update(factureRef, { statut: nouveauStatut });
  }
};

export { auth, db, firebaseService };