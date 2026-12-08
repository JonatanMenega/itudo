import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";

const Home = lazy(() => import("./pages/Home"));
const Marketplace = lazy(() => import("./pages/Marketplace"));
const ListingDetail = lazy(() => import("./pages/ListingDetail"));
const Auth = lazy(() => import("./pages/Auth"));
const Jobs = lazy(() => import("./pages/Jobs"));
const Candidates = lazy(() => import("./pages/Candidates"));
const NewListing = lazy(() => import("./pages/NewListing"));
const NewJob = lazy(() => import("./pages/NewJob"));
const RegisterCandidate = lazy(() => import("./pages/RegisterCandidate"));
const MyProfile = lazy(() => import("./pages/MyProfile"));
const Admin = lazy(() => import("./pages/Admin"));
const AdminTechDocs = lazy(() => import("./pages/AdminTechDocs"));
const Vehicles = lazy(() => import("./pages/Vehicles"));
const NewVehicle = lazy(() => import("./pages/NewVehicle"));
const VehicleDetail = lazy(() => import("./pages/VehicleDetail"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

function RouteFallback() {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-background text-foreground"
      role="status"
      aria-live="polite"
    >
      Carregando…
    </div>
  );
}

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Suspense fallback={<RouteFallback />}>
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
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
