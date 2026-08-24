export interface Vehicle {
  id: string;
  user_id: string;
  brand: string;
  model: string;
  year: number;
  version?: string;
  mileage?: number;
  color?: string;
  fuel_type?: string;
  transmission?: string;
  body_type?: string;
  optional_features: string[];
  price?: number;
  description?: string;
  city?: string;
  region?: string;
  status: 'active' | 'paused' | 'removed';
  views_count: number;
  shares_count: number;
  created_at: string;
  updated_at: string;
  expires_at?: string;
  cautelar_url?: string;
  cautelar_verified?: boolean;
  is_featured?: boolean;
  featured_until?: string | null;
  images?: VehicleImage[];
  /** Perfil público: o WhatsApp NÃO vem daqui (ver useRevealContact). */
  profile?: {
    id: string;
    user_id: string;
    name: string;
    city?: string | null;
    region?: string | null;
  } | null;
}

export interface VehicleImage {
  id: string;
  vehicle_id: string;
  url: string;
  is_primary: boolean;
  created_at: string;
}

export const VEHICLE_BRANDS = [
  'Chevrolet', 'Fiat', 'Volkswagen', 'Ford', 'Toyota', 'Hyundai', 'Honda',
  'Renault', 'Jeep', 'Nissan', 'Peugeot', 'Citroën', 'Mitsubishi', 'BMW',
  'Mercedes-Benz', 'Audi', 'Kia', 'Caoa Chery', 'BYD', 'GWM', 'RAM',
  'Yamaha', 'Honda Motos', 'Kawasaki', 'Suzuki', 'BMW Motorrad', 'Ducati',
  'Harley-Davidson', 'Triumph', 'Royal Enfield', 'Outra',
];

export const VEHICLE_COLORS = [
  'Branco', 'Prata', 'Preto', 'Cinza', 'Vermelho', 'Azul',
  'Verde', 'Amarelo', 'Laranja', 'Marrom', 'Bege', 'Dourado', 'Outra',
];

export const FUEL_TYPES = [
  'Flex', 'Gasolina', 'Etanol', 'Diesel', 'Elétrico', 'Híbrido', 'GNV',
];

export const TRANSMISSIONS = ['Manual', 'Automático', 'Automatizado', 'CVT'];

export const BODY_TYPES = [
  'Hatch', 'Sedan', 'SUV', 'Picape', 'Esportivo', 'Minivan',
  'Conversível', 'Perua', 'Moto Naked', 'Moto Esportiva',
  'Moto Custom', 'Moto Trail', 'Moto Scooter', 'Outro',
];

export const OPTIONAL_FEATURES = [
  'Ar-condicionado', 'Direção elétrica', 'Direção hidráulica',
  'Vidros elétricos', 'Travas elétricas', 'Alarme', 'Airbag',
  'ABS', 'Câmera de ré', 'Sensor de estacionamento', 'Multimídia',
  'Banco de couro', 'Teto solar', 'Rodas de liga leve',
  'Piloto automático', 'Faróis de LED', 'Controle de tração',
  'Start/Stop', 'Chave presencial', 'Carregamento wireless',
];
