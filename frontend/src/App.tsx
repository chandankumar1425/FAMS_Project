import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import ProtectedRoute from "./routes/ProtectedRoute";
import MainLayout from "./layouts/MainLayout";

import Login from "./pages/auth/Login";
import Dashboard from "./pages/auth/Dashboard";
import Categories from "./pages/auth/Categories";
import AssetRegister from "./pages/auth/AssetRegister";
import CreateAsset from "./pages/auth/CreateAsset";

import { AssetDetail, Approvals, DepreciationPage, Valuation, Reports, DisposalPage, AuditLogs, Users } from "./pages/auth/Modules";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route index element={<Dashboard />} />

            <Route
              path="categories"
              element={<Categories />}
            />

            <Route
              path="assets"
              element={<AssetRegister />}
            />

            <Route
              path="assets/:id"
              element={<AssetDetail />}
            />

            <Route
              element={
                <ProtectedRoute
                  allowedRoles={["ACCOUNTANT"]}
                />
              }
            >
              <Route
                path="assets/create"
                element={<CreateAsset />}
              />
            </Route>

            <Route
              element={
                <ProtectedRoute
                  allowedRoles={["FINANCE_MANAGER"]}
                />
              }
            >
              <Route
                path="approvals"
                element={<Approvals />}
              />
            </Route>

            <Route
              path="depreciation"
              element={<DepreciationPage />}
            />

            <Route
              path="valuation"
              element={<Valuation />}
            />

            <Route
              path="reports"
              element={<Reports />}
            />

            <Route
              element={
                <ProtectedRoute
                  allowedRoles={[
                    "ADMIN",
                    "FINANCE_MANAGER",
                  ]}
                />
              }
            >
              <Route
                path="disposal"
                element={<DisposalPage />}
              />

              <Route
                path="audit-logs"
                element={<AuditLogs />}
              />
            </Route>

            <Route
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]} />
              }
            >
              <Route
                path="users"
                element={<Users />}
              />
            </Route>

            <Route
              path="*"
              element={<h1>Page not found</h1>}
            />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}