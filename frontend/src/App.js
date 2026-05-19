import { useState } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import LandingPage from "@/pages/LandingPage";
import ProfilePage from "@/pages/ProfilePage";
import Dashboard from "@/pages/Dashboard";
import NotFound from "@/pages/NotFound";
import { AuthProvider } from "@/contexts/AuthContext";
import AuthDialog from "@/components/AuthDialog";
import { AuthDialogContext } from "@/contexts/AuthDialogContext";

function App() {
  const [dialog, setDialog] = useState({ open: false, mode: "signup", slug: "" });

  const openAuth = (opts = {}) =>
    setDialog({ open: true, mode: opts.mode || "signup", slug: opts.slug || "" });
  const closeAuth = () => setDialog((d) => ({ ...d, open: false }));

  return (
    <div className="App">
      <AuthProvider>
        <AuthDialogContext.Provider value={{ openAuth, closeAuth }}>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/p/:slug" element={<ProfilePage />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
          <AuthDialog
            open={dialog.open}
            onOpenChange={(open) => (open ? null : closeAuth())}
            initialMode={dialog.mode}
            initialSlug={dialog.slug}
          />
        </AuthDialogContext.Provider>
      </AuthProvider>
      <Toaster
        position="bottom-right"
        theme="light"
        toastOptions={{
          style: {
            background: "#FFFFFF",
            border: "1px solid rgba(0,0,0,0.08)",
            color: "#0F1115",
            fontFamily: "Outfit, sans-serif",
          },
        }}
      />
    </div>
  );
}

export default App;
