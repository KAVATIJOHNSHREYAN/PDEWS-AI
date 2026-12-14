import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Layout } from "./components/Layout";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { DashboardPage } from "./pages/DashboardPage";
import { MachinesPage } from "./pages/MachinesPage";
import { ProductionPage } from "./pages/ProductionPage";
import { MaintenancePage } from "./pages/MaintenancePage";
import { InventoryPage } from "./pages/InventoryPage";
import { QualityPage } from "./pages/QualityPage";
import { PredictionsPage } from "./pages/PredictionsPage";
import { AlertsPage } from "./pages/AlertsPage";
import { ReportsPage } from "./pages/ReportsPage";
import { DeveloperToolsPage } from "./pages/DeveloperToolsPage";
import { WorkforcePage } from "./pages/WorkforcePage";
import { PlantMapPage } from "./pages/PlantMapPage";
import { DigitalTwinPage } from "./pages/DigitalTwinPage";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { SettingsPage } from "./pages/SettingsPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 30000,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route element={<ProtectedRoute />}>
                <Route element={<Layout />}>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/machines" element={<MachinesPage />} />
                  <Route path="/production" element={<ProductionPage />} />
                  <Route path="/maintenance" element={<MaintenancePage />} />
                  <Route path="/inventory" element={<InventoryPage />} />
                  <Route path="/quality" element={<QualityPage />} />
                  <Route path="/predictions" element={<PredictionsPage />} />
                  <Route path="/alerts" element={<AlertsPage />} />
                  <Route path="/reports" element={<ReportsPage />} />
                  <Route path="/developer-tools" element={<DeveloperToolsPage />} />
                  <Route path="/workforce" element={<WorkforcePage />} />
                  <Route path="/plant-map" element={<PlantMapPage />} />
                  <Route path="/digital-twin" element={<DigitalTwinPage />} />
                  <Route path="/analytics" element={<AnalyticsPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                </Route>
              </Route>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
