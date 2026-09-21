import React from "react";
import HomePage from "./pages/HomePage";
import { ThemeProvider } from "./context/ThemeContext";
import { AlertContextProvider } from "./context/AlertContext";
import { AuthProvider } from "./context/AuthContext";
import AuthGate from "./pages/Auth/AuthGate";

import AlertBox from "./components/AlertBox";

export default function App() {
  return (
    <ThemeProvider>
      <AlertContextProvider>
        <AuthProvider>
          {/* Shows login / sign up until the user is signed in, then the app */}
          <AuthGate>
            <AlertBox />
            <HomePage />
          </AuthGate>
        </AuthProvider>
      </AlertContextProvider>
    </ThemeProvider>
  );
}
