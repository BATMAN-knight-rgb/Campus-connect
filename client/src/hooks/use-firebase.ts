import { useState, useEffect } from "react";
import { User } from "firebase/auth";
import { onAuthChange, dbGet, dbListen } from "@/lib/firebase";

export interface UserData {
  firebaseUid: string;
  email: string;
  fullName: string;
  role: 'student' | 'organizer' | 'admin';
  subjects?: string[];
  createdAt: string;
  lastActive: string;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthChange(async (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser) {
        try {
          const userSnapshot = await dbGet(`users/${firebaseUser.uid}`);
          if (userSnapshot.exists()) {
            setUserData(userSnapshot.val());
          } else {
            setUserData(null);
          }
        } catch (error) {
          console.error("Error loading user data:", error);
          setUserData(null);
        }
      } else {
        setUserData(null);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return { user, userData, loading };
}

export function useFirebaseData<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let unsubscribe: (() => void) | null = null;

    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        unsubscribe = dbListen(path, (snapshot) => {
          setData(snapshot);
          setLoading(false);
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        setLoading(false);
      }
    };

    loadData();

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [path]);

  return { data, loading, error };
}
