import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SEOHead as SEO } from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useVehicles } from '@/hooks/useVehicles';
import { useAuth } from '@/hooks/useAuth';
import { VEHICLE_BRANDS, FUEL_TYPES, TRANSMISSIONS, BODY_TYPES } from '@/types/vehicles';
import { Search, Plus, Car, MapPin, Calendar, Gauge, Fuel, Eye, SlidersHorizontal, X } from 'lucide-react';
import itudoAutoBanner from '@/assets/itudo-auto-banner.jpg';

const currentYear = new Date().getFullYear();

export default function Vehicles() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [brand, setBrand] = useState('');
  const [city, setCity] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minYear, setMinYear] = useState('');
  const [maxYear, setMaxYear] = useState('');
  const [fuelType, setFuelType] = useState('');
  const [transmission, setTransmission] = useState('');
  const [bodyType, setBodyType] = useState('');

  const activeFiltersCount = [minPrice, maxPrice, minYear, maxYear, fuelType, transmission, bodyType].filter(Boolean).length;

  const { data: vehicles, isLoading } = useVehicles({
    search: search || undefined,
    brand: brand && brand !== 'all' ? brand : undefined,
    city: city || undefined,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    minYear: minYear ? Number(minYear) : undefined,
    maxYear: maxYear ? Number(maxYear) : undefined,
  });

  // Client-side filtering for fuel/transmission/body (not in hook yet)
  const filteredVehicles = vehicles?.filter(v => {
    if (fuelType && v.fuel_type !== fuelType) return false;
    if (transmission && v.transmission !== transmission) return false;
    if (bodyType && v.body_type !== bodyType) return false;
    return true;
  });

  const clearAdvancedFilters = () => {
    setMinPrice(''); setMaxPrice(''); setMinYear(''); setMaxYear('');
    setFuelType(''); setTransmission(''); setBodyType('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO title="i-tudo AUTO - Compre e Venda Veículos" description="Encontre carros e motos no i-tudo Auto. Anuncie seu veículo e alcance milhares de compradores." />
      <Header />

      <main className="flex-1">
        {/* Banner */}
        <div className="relative w-full h-48 md:h-64 overflow-hidden">
          <img src={itudoAutoBanner} alt="I-TUDO AUTO" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 md:bottom-6 md:left-8">
            <h1 className="text-2xl md:text-4xl font-display font-bold text-foreground">
              🚗 I-TUDO AUTO
            </h1>
            <p className="text-sm md:text-base text-muted-foreground mt-1">
              Compre e venda carros e motos com facilidade
            </p>
          </div>
        </div>

        <div className="container py-6">
          {/* Basic Filters */}
          <div className="flex flex-col md:flex-row gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por marca, modelo..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={brand} onValueChange={setBrand}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Marca" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as marcas</SelectItem>
                {VEHICLE_BRANDS.map((b) => (
                  <SelectItem key={b} value={b}>{b}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              placeholder="Cidade"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full md:w-40"
            />
            <Button
              variant={filtersOpen ? 'default' : 'outline'}
              onClick={() => setFiltersOpen(!filtersOpen)}
              className="gap-2"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filtros
              {activeFiltersCount > 0 && (
                <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 flex items-center justify-center text-xs">
                  {activeFiltersCount}
                </Badge>
              )}
            </Button>
            {user && (
              <Button onClick={() => navigate('/novo-veiculo')} className="gap-2">
                <Plus className="h-4 w-4" />
                Anunciar
              </Button>
            )}
          </div>

          {/* Advanced Filters */}
          <Collapsible open={filtersOpen} onOpenChange={setFiltersOpen}>
            <CollapsibleContent>
              <Card className="mb-6">
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-sm">Filtros avançados</h3>
                    {activeFiltersCount > 0 && (
                      <Button variant="ghost" size="sm" onClick={clearAdvancedFilters} className="gap-1 text-xs h-7">
                        <X className="h-3 w-3" /> Limpar filtros
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Preço mínimo</label>
                      <Input type="number" placeholder="R$ 0" value={minPrice} onChange={e => setMinPrice(e.target.value)} />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Preço máximo</label>
                      <Input type="number" placeholder="R$ 999.999" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Ano mínimo</label>
                      <Input type="number" placeholder="Ex: 2015" min={1980} max={currentYear + 1} value={minYear} onChange={e => setMinYear(e.target.value)} />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Ano máximo</label>
                      <Input type="number" placeholder={`Ex: ${currentYear}`} min={1980} max={currentYear + 1} value={maxYear} onChange={e => setMaxYear(e.target.value)} />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Combustível</label>
                      <Select value={fuelType} onValueChange={setFuelType}>
                        <SelectTrigger><SelectValue placeholder="Todos" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todos</SelectItem>
                          {FUEL_TYPES.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Câmbio</label>
                      <Select value={transmission} onValueChange={setTransmission}>
                        <SelectTrigger><SelectValue placeholder="Todos" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todos</SelectItem>
                          {TRANSMISSIONS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Carroceria</label>
                      <Select value={bodyType} onValueChange={setBodyType}>
                        <SelectTrigger><SelectValue placeholder="Todos" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todos</SelectItem>
                          {BODY_TYPES.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </CollapsibleContent>
          </Collapsible>

          {/* Results */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-72 rounded-xl" />
              ))}
            </div>
          ) : filteredVehicles && filteredVehicles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredVehicles.map((vehicle, index) => {
                const primaryImage = vehicle.images?.find(img => img.is_primary) || vehicle.images?.[0];
                return (
                  <motion.div
                    key={vehicle.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card
                      className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow group"
                      onClick={() => navigate(`/veiculo/${vehicle.id}`)}
                    >
                      <div className="relative h-48 bg-muted overflow-hidden">
                        {primaryImage ? (
                          <img
                            src={primaryImage.url}
                            alt={`${vehicle.brand} ${vehicle.model}`}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Car className="h-16 w-16 text-muted-foreground/30" />
                          </div>
                        )}
                        {vehicle.price && (
                          <Badge className="absolute top-3 right-3 bg-primary text-primary-foreground text-sm font-bold px-3 py-1">
                            R$ {vehicle.price.toLocaleString('pt-BR')}
                          </Badge>
                        )}
                      </div>
                      <CardContent className="p-4">
                        <h3 className="font-semibold text-lg truncate">
                          {vehicle.brand} {vehicle.model}
                        </h3>
                        {vehicle.version && (
                          <p className="text-sm text-muted-foreground truncate">{vehicle.version}</p>
                        )}
                        <div className="flex flex-wrap gap-2 mt-2">
                          <Badge variant="outline" className="gap-1 text-xs">
                            <Calendar className="h-3 w-3" /> {vehicle.year}
                          </Badge>
                          {vehicle.mileage != null && (
                            <Badge variant="outline" className="gap-1 text-xs">
                              <Gauge className="h-3 w-3" /> {vehicle.mileage.toLocaleString('pt-BR')} km
                            </Badge>
                          )}
                          {vehicle.fuel_type && (
                            <Badge variant="outline" className="gap-1 text-xs">
                              <Fuel className="h-3 w-3" /> {vehicle.fuel_type}
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
                          {vehicle.city && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" /> {vehicle.city}{vehicle.region ? `, ${vehicle.region}` : ''}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Eye className="h-3 w-3" /> {vehicle.views_count}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16">
              <Car className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Nenhum veículo encontrado</h3>
              <p className="text-muted-foreground mb-4">
                {search || brand || city || activeFiltersCount > 0
                  ? 'Tente ajustar os filtros da busca'
                  : 'Seja o primeiro a anunciar um veículo!'}
              </p>
              {user && (
                <Button onClick={() => navigate('/novo-veiculo')} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Anunciar Veículo
                </Button>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
