import './pages/Home.css';
import React from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Home from "./pages/Home";
import Landing from "./pages/Landing";
import Index from "./pages/Index";
import RateSwag from "./pages/RateSwag";
import FashionBuddy from "./pages/FashionBuddy";
import Wardrobe from "./pages/Wardrobe";
import OutfitGenerator from "./pages/OutfitGenerator";
import StoreSnap from "./pages/StoreSnap";
import TrendExplorer from "./pages/TrendExplorer";
import TrendNews from "./pages/TrendNews";
import SwagCalendar from "./pages/SwagCalendar";
import WardrobeIntelligence from "./pages/WardrobeIntelligence";
import Auth from "./pages/Auth";
import Settings from "./pages/Settings";
import Navigation from "./components/Navigation";
import NotFound from "./pages/NotFound";
import { AuthProvider } from "./contexts/AuthContext";
import ErrorBoundary from "./components/ErrorBoundary";

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="w-full h-full"
      >
        <Routes location={location}>
          <Route path="/" element={<Landing />} />
          <Route path="/home" element={<Home />} />
          <Route path="/index" element={<Index />} />
          <Route path="/rate-swag" element={<RateSwag />} />
          <Route path="/fashion-buddy" element={<FashionBuddy />} />
          <Route path="/wardrobe" element={<Wardrobe />} />
          <Route path="/outfit-generator" element={<OutfitGenerator />} />
          <Route path="/store-snap" element={<StoreSnap />} />
          <Route path="/trend-explorer" element={<TrendExplorer />} />
          <Route path="/trend-news" element={<TrendNews />} />
          <Route path="/swag-calendar" element={<SwagCalendar />} />
          <Route path="/wardrobe-intelligence" element={<WardrobeIntelligence />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
};

const MainLayout = () => {
  const location = useLocation();
  const hideNav = location.pathname === "/" || location.pathname === "/auth";

  if (hideNav) {
    return (
      <AnimatedRoutes />
    );
  }

  return (
    <div className="swag-landing">
      <div className="app-shell">
        <Navigation />
        <main className="main" id="main-content">
          <AnimatedRoutes />
        </main>
      </div>
    </div>
  );
};

const App = () => (
  <ErrorBoundary>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <BrowserRouter>
          <MainLayout />
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </ErrorBoundary>
);

export default App;
