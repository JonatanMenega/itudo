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

const App = () => {
  const supabaseConfigured = Boolean(
    import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
  );

  if (!supabaseConfigured) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080b10] px-6 text-white">
        <section className="w-full max-w-xl rounded-2xl border border-white/10 bg-[#111821] p-8 text-center shadow-2xl">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-400/10 text-3xl font-black text-cyan-300">i</div>
          <h1 className="mb-3 text-3xl font-black">i-tudo</h1>
          <p className="mb-4 text-lg font-semibold">Estamos preparando a conexão da plataforma.</p>
          <p className="text-sm leading-6 text-white/65">
            O site foi publicado, mas a conexão com o banco de dados ainda não está configurada neste ambiente.
            Por segurança, os recursos de cadastro, anúncios e autenticação ficarão indisponíveis até a configuração
            das credenciais oficiais do Supabase.
          </p>
          <p className="mt-6 text-xs text-white/40">Código de diagnóstico: SUPABASE_ENV_MISSING</p>
        </section>
      </main>
    );
  }

  return (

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
};

export default App;
