import React, { useEffect, useState } from 'react';

const ToggleDarkModeButton = () => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const isDarkMode = savedTheme === "dark";
    if (isDarkMode) {
      document.body.classList.add("dark-mode");
    }
    setIsDark(isDarkMode);
  }, []);

  const toggleDarkMode = () => {
    const newIsDark = document.body.classList.toggle("dark-mode");
    localStorage.setItem("theme", newIsDark ? "dark" : "light");
    setIsDark(newIsDark);
  };

  return (
    <button onClick={toggleDarkMode} className="toggle-dark-mode" title="Karanlık Mod">
      {isDark ? '☀️' : '🌙'}
    </button>
  );
};

export default ToggleDarkModeButton;
