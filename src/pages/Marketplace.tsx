import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ListingCard } from "@/components/ListingCard";
import { ListingDialog } from "@/components/ListingDialog";
import { useListings, useCategories } from "@/hooks/useListings";
import { Search, Plus, Package, Briefcase, LayoutGrid } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { Listing } from "@/types/marketplace";

export default function Marketplace() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [selectedType, setSelectedType] = useState<'produto' | 'servico' | undefined>();
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  
  const { data: listings, isLoading } = useListings({
    category: selectedCategory,
    type: selectedType,
    search: search.length > 2 ? search : undefined,
  });
  
  const { data: categories } = useCategories();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <h1 className="text-2xl font-bold text-primary">Marketplace SOG</h1>
            
            <form onSubmit={handleSearch} className="flex gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar produtos e serviços..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </form>
            
            <Button onClick={() => navigate('/novo-anuncio')} className="gap-2">
              <Plus className="h-4 w-4" />
              Anunciar
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {/* Filtros por tipo */}
        <Tabs 
          value={selectedType || 'todos'} 
          onValueChange={(v) => setSelectedType(v === 'todos' ? undefined : v as 'produto' | 'servico')}
          className="mb-6"
        >
          <TabsList>
            <TabsTrigger value="todos" className="gap-2">
              <LayoutGrid className="h-4 w-4" />
              Todos
            </TabsTrigger>
            <TabsTrigger value="produto" className="gap-2">
              <Package className="h-4 w-4" />
              Produtos
            </TabsTrigger>
            <TabsTrigger value="servico" className="gap-2">
              <Briefcase className="h-4 w-4" />
              Serviços
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Categorias */}
        <div className="flex flex-wrap gap-2 mb-6">
          <Badge
            variant={!selectedCategory ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => setSelectedCategory(undefined)}
          >
            Todas categorias
          </Badge>
          {categories?.map((cat) => (
            <Badge
              key={cat.id}
              variant={selectedCategory === cat.id ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.name}
            </Badge>
          ))}
        </div>

        {/* Lista de anúncios */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-80 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        ) : listings?.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">
              Nenhum anúncio encontrado
            </p>
            <Button 
              variant="outline" 
              className="mt-4"
              onClick={() => {
                setSearch("");
                setSelectedCategory(undefined);
                setSelectedType(undefined);
              }}
            >
              Limpar filtros
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {listings?.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                onViewDetails={setSelectedListing}
              />
            ))}
          </div>
        )}
      </main>

      {/* Dialog de detalhes */}
      <ListingDialog
        listing={selectedListing}
        onClose={() => setSelectedListing(null)}
      />
    </div>
  );
}
