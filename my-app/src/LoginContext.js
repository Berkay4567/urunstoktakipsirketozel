import React, { createContext, useContext, useState } from 'react';
import './login.css';
const LoginContext = createContext();

export const LoginProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const login = (username, password) => {
    if (username === 'admin' && password === 'admin123') {
      setUser({ username: 'admin', role: 'admin' });
      return true;
    } else if (username === 'kullanici1' && password === 'kullanici123') {
      setUser({ username: 'kullanici1', role: 'user' });
      return true;
    }
    return false;
  };

  const logout = () => setUser(null);

  return (
    <LoginContext.Provider value={{ user, login, logout }}>
      {children}
    </LoginContext.Provider>
  );
};

export const useLogin = () => useContext(LoginContext);