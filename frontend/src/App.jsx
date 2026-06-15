import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Dashboard from './components/Dashboard.jsx';
import LoginPage from './components/LoginPage.jsx';
import { clearAuthSession, getStoredAuth } from './auth/session.js';
import { getCurrentUser, logout as logoutRequest } from './api/client.js';

export default function App() {
  const [session, setSession] = useState({
    accessToken: null,
    user: null,
    loading: true,
  });

  useEffect(() => {
    const storedAuth = getStoredAuth();

    if (!storedAuth?.accessToken) {
      setSession({ accessToken: null, user: null, loading: false });
      return;
    }

    let isActive = true;

    (async () => {
      try {
        const response = await getCurrentUser();
        if (isActive) {
          setSession({
            accessToken: storedAuth.accessToken,
            user: response.data,
            loading: false,
          });
        }
      } catch {
        clearAuthSession();
        if (isActive) {
          setSession({ accessToken: null, user: null, loading: false });
        }
      }
    })();

    return () => {
      isActive = false;
    };
  }, []);

  const handleAuthenticated = (authData) => {
    setSession({
      accessToken: authData.accessToken,
      user: authData.user,
      loading: false,
    });
  };

  const handleLogout = async () => {
    try {
      await logoutRequest();
    } catch {
      // Clear the local session even if the server cannot be reached.
    } finally {
      clearAuthSession();
      setSession({ accessToken: null, user: null, loading: false });
    }
  };

  if (session.loading) {
    return <div className="app-loading">Restoring session...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            session.user ? (
              <Navigate to="/" replace />
            ) : (
              <LoginPage onAuthenticated={handleAuthenticated} />
            )
          }
        />
        <Route
          path="/"
          element={
            session.user ? (
              <Dashboard user={session.user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="*"
          element={session.user ? <Navigate to="/" replace /> : <Navigate to="/login" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}
