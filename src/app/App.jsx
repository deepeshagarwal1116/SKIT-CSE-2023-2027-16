import React from "react";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "../shared/context/ThemeContext";
import { AuthProvider } from "../features/auth/AuthContext";
import AuthGate from "../features/auth/AuthGate";
import AppRoutes from "./AppRoutes";

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          {/* Shows login / sign up until the user is signed in, then the app */}
          <AuthGate>
            <AppRoutes />
          </AuthGate>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
