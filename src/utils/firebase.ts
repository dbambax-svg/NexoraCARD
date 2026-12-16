import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where,
  onSnapshot 
} from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: "AIzaSyDC_4-6Y3eAMSnKeZ9XE-y29Cd52W_0X6Q",
  authDomain: "nexora-card.firebaseapp.com",
  projectId: "nexora-card",
  storageBucket: "nexora-card.firebasestorage.app",
  messagingSenderId: "1076761477411",
  appId: "1:1076761477411:web:85686dd9101fc8cfd00c96",
  measurementId: "G-MM5TWWHCPF"
};

// Initialize Firebase safely
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);

// Collection references
export const USERS_COLLECTION = 'users';
export const TICKETS_COLLECTION = 'tickets';
