import React, { createContext, useContext, useState, useEffect } from 'react';
import { fetchMe, fetchPredictions, clearToken, getToken } from '../services/api';

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [user, setUser]             = useState(null);
  const [predictions, setPredictions] = useState([]);
  const [lastPredict, setLastPredict] = useState(null);
  const [loading, setLoading]       = useState(true);  // initial auth check

  // On app load — restore session from token
  useEffect(() => {
    const restore = async () => {
      if (!getToken()) { setLoading(false); return; }
      try {
        const me   = await fetchMe();
        const preds = await fetchPredictions();
        setUser(me);
        setPredictions(preds);
      } catch {
        clearToken();
      } finally {
        setLoading(false);
      }
    };
    restore();
  }, []);

  const logout = () => {
    clearToken();
    setUser(null);
    setPredictions([]);
    setLastPredict(null);
  };

  const addPrediction = (p) => setPredictions(prev => [p, ...prev]);

  const refreshPredictions = async () => {
    try {
      const preds = await fetchPredictions();
      setPredictions(preds);
    } catch (err) {
      console.error('Failed to refresh predictions:', err);
    }
  };

  return (
    <UserContext.Provider value={{
      user, setUser,
      predictions, setPredictions, addPrediction, refreshPredictions,
      lastPredict, setLastPredict,
      loading, logout,
    }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUser = () => useContext(UserContext);
