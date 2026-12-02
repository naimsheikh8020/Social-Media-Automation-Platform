// src/App.tsx
import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import AIComposer from "./pages/AIComposer";
import Dashboard from "./pages/Dashboard";
import Accounts from "./pages/Accounts";
import Scheduler from "./pages/Scheduler";
import Layout from "./components/Layout";
import AuthGate from "./components/AuthGate"; 
import Billing from "./pages/Billing";


export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />

      {/* 🔒 All routes inside are now protected */}
      <Route
        element={
          <AuthGate>
            <Layout />
          </AuthGate>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/accounts" element={<Accounts />} />
        <Route path="/ai-composer" element={<AIComposer />} />
        <Route path="/schedule" element={<Scheduler />} />
        <Route path="/billing" element={<Billing />} />

      </Route>
    </Routes>
  );
}