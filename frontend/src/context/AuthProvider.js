// src/context/AuthProvider.js
import React, { createContext, useContext, useEffect, useState, useRef } from "react";
import { auth, db } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [plan, setPlan] = useState("lakshya");
  const [loading, setLoading] = useState(true);

  // store last plan to compare
  const lastPlanRef = useRef("lakshya");
  const unsubUserRef = useRef(null);

  useEffect(() => {
    console.log("✅ Global Auth listener started...");

    const unsubAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);

      // cleanup old Firestore listener
      if (unsubUserRef.current) {
        unsubUserRef.current();
        unsubUserRef.current = null;
      }

      if (u) {
        const userRef = doc(db, "users", u.uid);
        unsubUserRef.current = onSnapshot(
          userRef,
          (snap) => {
            const newPlan = snap.exists() ? snap.data().plan || "lakshya" : "lakshya";

            // ✅ update only if changed
            if (lastPlanRef.current !== newPlan) {
              console.log("🔁 Plan updated:", lastPlanRef.current, "→", newPlan);
              lastPlanRef.current = newPlan;
              setPlan(newPlan);
            }
          },
          (err) => console.error("❌ Firestore error:", err)
        );
      } else {
        lastPlanRef.current = "lakshya";
        setPlan("lakshya");
      }
    });

    return () => {
      console.log("🧹 Cleaning up AuthProvider listeners");
      unsubAuth();
      if (unsubUserRef.current) unsubUserRef.current();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, plan, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
