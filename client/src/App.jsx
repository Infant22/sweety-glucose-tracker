import { useState } from "react";
import AuthLayout from "./components/AuthLayout";
import Dashboard from "./components/Dashboard";
import LoginForm from "./components/LoginForm";
import RegisterForm from "./components/RegisterForm";
import { useAuth } from "./context/AuthContext";

function App() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [authMode, setAuthMode] = useState("login");
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [loginNotice, setLoginNotice] = useState("");

  if (isLoading) {
    return (
      <div className="min-h-svh bg-cream flex items-center justify-center px-4">
        <div className="text-center space-y-2">
          <p className="font-serif text-2xl text-ink">Sweety</p>
          <p className="text-sm text-muted">Restoring your session...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated && user) {
    return <Dashboard />;
  }

  return (
    <AuthLayout
      title={
        authMode === "login"
          ? "A calm place for your daily blood glucose."
          : "Begin a steadier daily routine."
      }
      subtitle={
        authMode === "login"
          ? "Log your fasting and post-meal readings in seconds, without clutter."
          : "Set up your personal Sweety journal to track daily readings and monthly trends."
      }
    >
      {authMode === "login" ? (
        <LoginForm
          key={registeredEmail || "login"}
          initialEmail={registeredEmail}
          successNotice={loginNotice}
          onSwitchToRegister={() => {
            setLoginNotice("");
            setAuthMode("register");
          }}
        />
      ) : (
        <RegisterForm
          onSwitchToLogin={() => {
            setLoginNotice("");
            setAuthMode("login");
          }}
          onRegistrationSuccess={(email) => {
            setRegisteredEmail(email);
            setLoginNotice(
              "Account created successfully. Please sign in with your password."
            );
            setAuthMode("login");
          }}
        />
      )}
    </AuthLayout>
  );
}

export default App;
