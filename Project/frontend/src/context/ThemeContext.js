import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme ? savedTheme === 'dark' : false;
  });

  useEffect(() => {
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    document.body.className = isDarkMode ? 'dark-theme' : 'light-theme';
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const theme = {
    colors: {
      primary: isDarkMode ? '#bb86fc' : '#6200ee',
      secondary: isDarkMode ? '#03dac6' : '#018786',
      background: isDarkMode ? '#121212' : '#ffffff',
      surface: isDarkMode ? '#1e1e1e' : '#f5f5f5',
      text: isDarkMode ? '#ffffff' : '#000000',
      textSecondary: isDarkMode ? '#b3b3b3' : '#666666',
      border: isDarkMode ? '#333333' : '#e0e0e0',
      error: '#cf6679',
      success: '#4caf50',
      warning: '#ff9800',
    },
    spacing: {
      xs: '0.25rem',
      sm: '0.5rem',
      md: '1rem',
      lg: '1.5rem',
      xl: '2rem',
      xxl: '3rem',
    },
    borderRadius: {
      sm: '4px',
      md: '8px',
      lg: '12px',
      xl: '16px',
    },
    shadows: {
      sm: isDarkMode 
        ? '0 1px 3px rgba(0, 0, 0, 0.5)' 
        : '0 1px 3px rgba(0, 0, 0, 0.12)',
      md: isDarkMode 
        ? '0 4px 6px rgba(0, 0, 0, 0.5)' 
        : '0 4px 6px rgba(0, 0, 0, 0.1)',
      lg: isDarkMode 
        ? '0 10px 15px rgba(0, 0, 0, 0.5)' 
        : '0 10px 15px rgba(0, 0, 0, 0.1)',
    },
  };

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme, theme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
