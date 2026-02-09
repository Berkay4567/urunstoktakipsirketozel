import React from 'react';
import { LoginProvider, useLogin } from './LoginContext';
import LoginPage from './LoginPage';
import MainApp from './MainApp';

const App = () => (
  <LoginProvider>
    <Main />
  </LoginProvider>
);

const Main = () => {
  const { user } = useLogin();
  return user ? <MainApp /> : <LoginPage />;
};

export default App;