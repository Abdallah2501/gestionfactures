import { auth } from './firebaseService';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';

export const authService = {
  login: (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  },
  logout: () => {
    return signOut(auth);
  }
};