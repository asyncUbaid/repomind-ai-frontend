import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppLayout } from "./layouts/AppLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { Dashboard } from "./pages/Dashboard";
import { AddRepository } from "./pages/AddRepository";
import { RepositoryOverview } from "./pages/RepositoryOverview";
import { CodebaseChat } from "./pages/CodebaseChat";
import { FeatureImpact } from "./pages/FeatureImpact";
import { RepositoryStructure } from "./pages/RepositoryStructure";
import { SettingsPage } from "./pages/Settings";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/repositories/new" element={<AddRepository />} />
            <Route path="/repositories/:id" element={<RepositoryOverview />} />
            <Route path="/repositories/:id/chat" element={<CodebaseChat />} />
            <Route path="/repositories/:id/impact" element={<FeatureImpact />} />
            <Route path="/repositories/:id/structure" element={<RepositoryStructure />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
