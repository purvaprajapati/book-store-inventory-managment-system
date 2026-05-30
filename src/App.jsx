import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import { ToastContainer } from "./components/Toast";
import { ProtectedRoute } from "./routes/ProtectedRoute";

// Authentication pages
import { Login } from "./pages/Login";
import { Signup } from "./pages/Signup";
import { ForgotPassword } from "./pages/ForgotPassword";

// Main dashboard pages
import { Dashboard } from "./pages/Dashboard";
import { BookManagement } from "./pages/BookManagement";
import { CategoryManagement } from "./pages/CategoryManagement";
import { BillingPOS } from "./pages/BillingPOS";
import { SupplierManagement } from "./pages/SupplierManagement";
import { CustomerManagement } from "./pages/CustomerManagement";
import { EmployeeManagement } from "./pages/EmployeeManagement";
import { Settings } from "./pages/Settings";

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Protected Main Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/books"
            element={
              <ProtectedRoute>
                <BookManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/categories"
            element={
              <ProtectedRoute>
                <CategoryManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/billing"
            element={
              <ProtectedRoute>
                <BillingPOS />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customers"
            element={
              <ProtectedRoute>
                <CustomerManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            }
          />

          {/* Admin Restricted Routes */}
          <Route
            path="/suppliers"
            element={
              <ProtectedRoute allowedRoles={["Admin"]}>
                <SupplierManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employees"
            element={
              <ProtectedRoute allowedRoles={["Admin"]}>
                <EmployeeManagement />
              </ProtectedRoute>
            }
          />

          {/* Fallback redirect to dashboard */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      {/* Dynamic Slide In Toast stacks */}
      <ToastContainer />
    </AppProvider>
  );
}

export default App;
