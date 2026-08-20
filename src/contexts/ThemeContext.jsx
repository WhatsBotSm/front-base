import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from "react";
import { whatsBotSmTheme, darkElegantTheme } from "../theme/DefaultColors";

const ThemeContext = createContext();

export const ThemeProviderComponent = ({ children }) => {
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === "undefined") {
      return true;
    }

    const stored = window.localStorage.getItem("whtsbt-theme-mode");
    if (stored === "dark") {
      return true;
    }
    if (stored === "light") {
      return false;
    }
    return true;
  });

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  useEffect(() => {
    window.localStorage.setItem("whtsbt-theme-mode", darkMode ? "dark" : "light");
    if (darkMode) {
      document.documentElement.classList.add("dark");
      document.documentElement.classList.remove("light");
    } else {
      document.documentElement.classList.remove("dark");
      document.documentElement.classList.add("light");
    }
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
    document.documentElement.style.colorScheme = darkMode ? "dark" : "light";
  }, [darkMode]);

  const theme = darkMode ? darkElegantTheme : whatsBotSmTheme;
  const value = useMemo(
    () => ({
      theme,
      mode: darkMode ? "dark" : "light",
      darkMode,
      toggleDarkMode,
    }),
    [theme, darkMode, toggleDarkMode],
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
export default useTheme;
