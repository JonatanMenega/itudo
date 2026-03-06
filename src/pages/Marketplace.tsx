import { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ListingCard } from "@/components/ListingCard";
import { ListingDialog } from "@/components/ListingDialog";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { useListings, useCategories } from "@/hooks/useListings";
import { useGeolocation } from "@/hooks/useGeolocation";
import { Search, Plus, Package, Briefcase, LayoutGrid, MapPin, X, Navigation } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import type { Listing } from "@/types/marketplace";

export default function Marketplace() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const geo = useGeolocation();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [selectedType, setSelectedType] = useState<'produto' | 'servico' | undefined>();
  const [selectedCity, setSelectedCity] = useState<string | undefined>();
  const [selectedRegion, setSelectedRegion] = useState<string | undefined>();
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  
  // Fetch all listings for location extraction
  const { data: allListings } = useListings({});
  
  // Auto-detect location
  useEffect(() => {
    if (!selectedCity && !selectedRegion) {
      geo.requestLocation();
    }
  }, []);

  // Apply detected location as filter suggestion
  useEffect(() => {
    if (geo.city && !selectedCity && !selectedRegion) {
      // Don't auto-filter, just make it available
    }
  }, [geo.city]);

  const applyNearbyFilter = () => {
    if (geo.city) setSelectedCity(geo.city);
    if (geo.region) setSelectedRegion(geo.region);
  };
  
  const locations = useMemo(() => {
    if (!allListings) return { cities: [], regions: [] };
    const cities = [...new Set(allListings.map(l => l.city).filter(Boolean))] as string[];
    const regions = [...new Set(allListings.map(l => l.region).filter(Boolean))] as string[];
    return { cities: cities.sort(), regions: regions.sort() };
  }, [allListings]);
  
  const { data: listings, isLoading } = useListings({
    category: selectedCategory,
    type: selectedType,
    search: search.length > 2 ? search : undefined,
    city: selectedCity,
    region: selectedRegion,
  });
  
  const { data: categories } = useCategories();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
  };
  
  const clearFilters = () => {
    setSearch("");
    setSelectedCategory(undefined);
    setSelectedType(undefined);
    setSelectedCity(undefined);
    setSelectedRegion(undefined);
  };
  
  const hasActiveFilters = search || selectedCategory || selectedType || selectedCity || selectedRegion;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      {/* Hero Section */}
      <section className="bg-gradient-dark text-primary-foreground py-12">
        <div className="container">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h1 className="text-3xl md:text-4xl font-display font-bold mb-4">
                Marketplace
              </h1>
              <p className="text-primary-foreground/80 mb-6">
                Encontre produtos e serviços. Negocie diretamente via WhatsApp.
              </p>
              <form onSubmit={handleSearch} className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    placeholder="Buscar produtos e serviços..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-12 h-12 bg-card text-foreground"
                  />
                </div>
                {isAuthenticated && (
                  <Button 
                    onClick={() => navigate('/novo-anuncio')} 
                    size="lg"
                    className="gap-2 h-12"
                  >
                    <Plus className="h-5 w-5" />
                    <span className="hidden sm:inline">Anunciar</span>
                  </Button>
                )}
              </form>
            </motion.div>
          </div>
        </div>
      </section>

      <main className="flex-1 container py-8">
        {/* Type tabs */}
        <Tabs 
          value={selectedType || 'todos'} 
          onValueChange={(v) => setSelectedType(v === 'todos' ? undefined : v as 'produto' | 'servico')}
          className="mb-6"
        >
          <TabsList className="h-12">
            <TabsTrigger value="todos" className="gap-2 h-10">
              <LayoutGrid className="h-4 w-4" />
              Todos
            </TabsTrigger>
            <TabsTrigger value="produto" className="gap-2 h-10">
              <Package className="h-4 w-4" />
              Produtos
            </TabsTrigger>
            <TabsTrigger value="servico" className="gap-2 h-10">
              <Briefcase className="h-4 w-4" />
              Serviços
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Location filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Filtrar por:</span>
          </div>
          
          {geo.city && !selectedCity && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={applyNearbyFilter}
              className="gap-1 border-primary/50 text-primary"
            >
              <Navigation className="h-3 w-3" />
              Perto de mim ({geo.city})
            </Button>
          )}
          
          <Select value={selectedCity || "all"} onValueChange={(v) => setSelectedCity(v === "all" ? undefined : v)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Cidade" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as cidades</SelectItem>
              {locations.cities.map((city) => (
                <SelectItem key={city} value={city}>{city}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={selectedRegion || "all"} onValueChange={(v) => setSelectedRegion(v === "all" ? undefined : v)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Estado/Região" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os estados</SelectItem>
              {locations.regions.map((region) => (
                <SelectItem key={region} value={region}>{region}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1">
              <X className="h-4 w-4" />
              Limpar filtros
            </Button>
          )}
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-2 mb-8">
          <Badge
            variant={!selectedCategory ? "default" : "outline"}
            className="cursor-pointer px-4 py-2 text-sm"
            onClick={() => setSelectedCategory(undefined)}
          >
            Todas categorias
          </Badge>
          {categories?.map((cat) => (
            <Badge
              key={cat.id}
              variant={selectedCategory === cat.id ? "default" : "outline"}
              className="cursor-pointer px-4 py-2 text-sm"
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.name}
            </Badge>
          ))}
        </div>

        {/* Listings grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-80 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        ) : listings?.length === 0 ? (
          <div className="text-center py-16">
            <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">Nenhum anúncio encontrado</h3>
            <p className="text-muted-foreground mb-6">
              Não encontramos resultados para sua busca.
            </p>
            <div className="flex gap-4 justify-center">
              <Button variant="outline" onClick={clearFilters}>
                Limpar filtros
              </Button>
              {isAuthenticated && (
                <Button onClick={() => navigate('/novo-anuncio')}>
                  Criar anúncio
                </Button>
              )}
            </div>
          </div>
        ) : (
          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {listings?.map((listing, index) => (
              <motion.div
                key={listing.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <ListingCard
                  listing={listing}
                  onViewDetails={setSelectedListing}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>

      <Footer />

      <ListingDialog
        listing={selectedListing}
        onClose={() => setSelectedListing(null)}
      />
    </div>
  );
}
