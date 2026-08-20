import PropTypes from "prop-types";
import React, { createContext, useEffect, useState } from "react";
// import { dbFirebase } from '@/servicios/firebase/config.js';

import {
  signInWithPopup,
  onAuthStateChanged,
  signOut,
  GoogleAuthProvider,
  FacebookAuthProvider,
  TwitterAuthProvider,
  sendPasswordResetEmail,
  signInWithCustomToken,
} from "firebase/auth";

import { fbauth } from "@/servicios/firebase/config.js";

const initialState = {
  isAuthenticated: false,
  isInitialized: false,
  user: null,
};

const FirebaseContext = createContext({
  ...initialState,
  method: "firebase",
  login: () => Promise.resolve(),
  register: () => Promise.resolve(),
  loginWithGoogle: () => Promise.resolve(),
  loginWithFaceBook: () => Promise.resolve(),
  loginWithTwitter: () => Promise.resolve(),
  logout: () => Promise.resolve(),
});

export const FirebaseProvider = ({ children }) => {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(fbauth, async (user) => {
      if (user) {
        // if (docSnap.exists()) {
        // console.log('updating lastLoginAt...', user);
        setProfile(user);
        // } else {
        //   console.log("No such document!");
        //   setProfile(objU);
        // }
        return;
      }

      setProfile(null);
    });

    return unsubscribe;
  }, []);

  const loginWithGoogle = () => {
    const provider = new GoogleAuthProvider();
    return signInWithPopup(fbauth, provider);
  };

  const loginWithFaceBook = () => {
    const provider = new FacebookAuthProvider();
    return signInWithPopup(fbauth, provider);
  };

  const loginWithTwitter = () => {
    const provider = new TwitterAuthProvider();
    return signInWithPopup(fbauth, provider);
  };

  const logoutFb = async () => {
    return await signOut(fbauth);
  };

  const loginCustomToken = async (token) => signInWithCustomToken(fbauth, token);

  const value = {
    method: "firebase",
    profile,
    setProfile,
    loginCustomToken,
    logoutFb,
    loginWithGoogle,
    loginWithFaceBook,
    loginWithTwitter,
    sendPasswordResetEmail,
  };
  return <FirebaseContext.Provider value={value}>{children}</FirebaseContext.Provider>;
};

FirebaseProvider.propTypes = {
  children: PropTypes.node,
};

export const useFirebase = () => {
  const context = React.useContext(FirebaseContext);
  if (!context) {
    throw new Error("useFirebase debe estar dentro del proveedor AppContext");
  }
  return context;
};
