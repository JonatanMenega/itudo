import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { ChatBot } from "@/components/ChatBot";
import Home from "./pages/Home";
import Marketplace from "./pages/Marketplace";
import ListingDetail from "./pages/ListingDetail";
import Auth from "./pages/Auth";
import Jobs from "./pages/Jobs";
import Candidates from "./pages/Candidates";
import NewListing from "./pages/NewListing";
import NewJob from "./pages/NewJob";
import RegisterCandidate from "./pages/RegisterCandidate";
import MyProfile from "./pages/MyProfile";
import Admin from "./pages/Admin";
import AdminTechDocs from "./pages/AdminTechDocs";
import Vehicles from "./pages/Vehicles";
import NewVehicle from "./pages/NewVehicle";
import VehicleDetail from "./pages/VehicleDetail";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/anuncio/:id" element={<ListingDetail />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/vagas" element={<Jobs />} />
            <Route path="/candidatos" element={<Candidates />} />
            <Route path="/novo-anuncio" element={<NewListing />} />
            <Route path="/nova-vaga" element={<NewJob />} />
            <Route path="/cadastrar-candidato" element={<RegisterCandidate />} />
            <Route path="/meu-perfil" element={<MyProfile />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/admin/tech" element={<AdminTechDocs />} />
            <Route path="/auto" element={<Vehicles />} />
            <Route path="/novo-veiculo" element={<NewVehicle />} />
            <Route path="/veiculo/:id" element={<VehicleDetail />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          <ChatBot />
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
