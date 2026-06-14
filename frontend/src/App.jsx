import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { TaskProvider } from './context/TaskContext';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import './App.css';

function MainApp() {
  const { token, loading } = useAuth();

  if (loading) {
    return (
      <div className="app-loading">
        <div className="spinner"></div>
        <p>Loading TaskFlow...</p>
      </div>
    );
  }

  return token ? <Dashboard /> : <Auth />;
}

function App() {
  return (
    <AuthProvider>
      <TaskProvider>
        <MainApp />
      </TaskProvider>
    </AuthProvider>
  );
}

export default App;

