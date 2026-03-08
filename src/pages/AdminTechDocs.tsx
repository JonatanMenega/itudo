import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Header } from '@/components/layout/Header';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';
import {
  Code2,
  Copy,
  Download,
  Loader2,
  ArrowLeft,
  Layers,
  Database,
  Shield,
  Palette,
  Server,
  Smartphone,
  Globe,
  GitBranch,
  FileCode,
  CheckCircle,
  Terminal,
  Boxes
} from 'lucide-react';

interface TechSection {
  id: string;
  title: string;
  icon: React.ReactNode;
  description: string;
  language: string;
  code: string;
}

const projectTimeline = [
  { date: 'Início do Projeto', desc: 'Criação da estrutura base com React + Vite + TypeScript + Tailwind CSS + shadcn/ui' },
  { date: 'Autenticação', desc: 'Sistema de login/cadastro com Lovable Cloud (Supabase Auth), proteção de rotas e perfis de usuário' },
  { date: 'Marketplace', desc: 'CRUD completo de anúncios (produtos e serviços) com upload de imagens e vídeos, categorias e busca' },
  { date: 'Compartilhamento Social', desc: 'Botões de compartilhamento para WhatsApp, Facebook, X, LinkedIn e Telegram com mensagens pré-formatadas' },
  { date: 'Vagas de Emprego', desc: 'Módulo de publicação e busca de vagas, com filtros por tipo, cidade e faixa salarial' },
  { date: 'Banco de Talentos', desc: 'Cadastro de candidatos com habilidades, experiência, currículo e foto profissional' },
  { date: 'Painel Administrativo', desc: 'Dashboard com estatísticas, gestão de anúncios, vagas, candidatos e usuários' },
  { date: 'PWA (Progressive Web App)', desc: 'Instalação como app nativo no celular, funcionamento offline e notificações' },
  { date: 'Chatbot com IA', desc: 'Assistente virtual integrado com modelos de IA para suporte ao usuário' },
  { date: 'SEO Avançado', desc: 'Meta tags Open Graph, Twitter Cards, JSON-LD, favicon e imagem OG personalizada' },
  { date: 'I-TUDO AUTO', desc: 'Módulo completo de compra/venda de veículos com filtros avançados, galeria de fotos e gestão no perfil' },
  { date: 'Ficha Técnica & Exportação', desc: 'Aba admin com documentação técnica completa e exportação de código' },
];

const techSections: TechSection[] = [
  {
    id: 'stack',
    title: 'Stack Tecnológica',
    icon: <Layers className="h-5 w-5" />,
    description: 'Frameworks e bibliotecas principais do projeto',
    language: 'json',
    code: JSON.stringify({
      "frontend": {
        "framework": "React 18.3",
        "bundler": "Vite 5",
        "language": "TypeScript 5",
        "styling": "Tailwind CSS 3 + tailwindcss-animate",
        "ui_library": "shadcn/ui (Radix UI primitives)",
        "routing": "React Router DOM 6",
        "state": "TanStack React Query 5",
        "forms": "React Hook Form + Zod validation",
        "animations": "Framer Motion 12",
        "charts": "Recharts 2",
        "icons": "Lucide React",
        "dates": "date-fns 3",
        "carousel": "Embla Carousel React 8",
        "seo": "React Helmet Async",
        "pwa": "vite-plugin-pwa (Workbox)",
        "toasts": "Sonner + Radix Toast"
      },
      "backend": {
        "platform": "Lovable Cloud (Supabase)",
        "database": "PostgreSQL 15",
        "auth": "Supabase Auth (email + password)",
        "storage": "Supabase Storage (imagens e arquivos)",
        "edge_functions": "Deno (Supabase Edge Functions)",
        "realtime": "Supabase Realtime (WebSockets)",
        "rls": "Row Level Security (políticas por tabela)"
      },
      "deploy": {
        "hosting": "Lovable Cloud",
        "domain": "group-biz-link.lovable.app",
        "ssl": "HTTPS automático",
        "cdn": "Edge global"
      }
    }, null, 2),
  },
  {
    id: 'database',
    title: 'Esquema do Banco de Dados',
    icon: <Database className="h-5 w-5" />,
    description: 'Todas as tabelas, colunas e relacionamentos',
    language: 'sql',
    code: `-- ============================================
-- ESQUEMA COMPLETO DO BANCO DE DADOS iTudo
-- PostgreSQL 15 (Lovable Cloud / Supabase)
-- ============================================

-- ENUM de papéis de usuário
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

-- ============================================
-- TABELA: profiles (Perfis de Usuário)
-- ============================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR NOT NULL,
  whatsapp VARCHAR NOT NULL,
  city VARCHAR,
  region VARCHAR,
  is_admin BOOLEAN DEFAULT false,
  is_blocked BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- TABELA: user_roles (Papéis de Usuário)
-- ============================================
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);

-- ============================================
-- TABELA: categories (Categorias)
-- ============================================
CREATE TABLE public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR NOT NULL,
  slug VARCHAR NOT NULL,
  type VARCHAR NOT NULL,
  icon VARCHAR,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- TABELA: listings (Anúncios do Marketplace)
-- ============================================
CREATE TABLE public.listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  category_id UUID NOT NULL REFERENCES categories(id),
  title VARCHAR NOT NULL,
  description TEXT NOT NULL,
  type VARCHAR NOT NULL, -- 'produto' | 'servico'
  price NUMERIC,
  city VARCHAR,
  region VARCHAR,
  status VARCHAR DEFAULT 'active',
  content_hash VARCHAR,
  views_count INTEGER DEFAULT 0,
  shares_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ DEFAULT (now() + INTERVAL '30 days')
);

-- ============================================
-- TABELA: listing_images (Imagens dos Anúncios)
-- ============================================
CREATE TABLE public.listing_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT false,
  image_hash VARCHAR,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- TABELA: listing_videos (Vídeos dos Anúncios)
-- ============================================
CREATE TABLE public.listing_videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  video_type VARCHAR NOT NULL DEFAULT 'upload',
  thumbnail_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- TABELA: listing_shares (Compartilhamentos)
-- ============================================
CREATE TABLE public.listing_shares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  platform VARCHAR NOT NULL,
  shared_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- TABELA: job_listings (Vagas de Emprego)
-- ============================================
CREATE TABLE public.job_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  title VARCHAR NOT NULL,
  description TEXT NOT NULL,
  company_name VARCHAR,
  job_type VARCHAR NOT NULL DEFAULT 'full-time',
  city VARCHAR,
  region VARCHAR,
  salary_min NUMERIC,
  salary_max NUMERIC,
  requirements TEXT,
  benefits TEXT,
  status VARCHAR DEFAULT 'active',
  views_count INTEGER DEFAULT 0,
  applications_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ DEFAULT (now() + INTERVAL '30 days')
);

-- ============================================
-- TABELA: job_candidates (Banco de Talentos)
-- ============================================
CREATE TABLE public.job_candidates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  profile_id UUID REFERENCES profiles(id),
  title VARCHAR NOT NULL,
  description TEXT NOT NULL,
  skills TEXT[],
  education VARCHAR,
  experience_years INTEGER DEFAULT 0,
  salary_expectation NUMERIC,
  city VARCHAR,
  region VARCHAR,
  availability VARCHAR DEFAULT 'immediate',
  work_type TEXT[] DEFAULT ARRAY['full-time'],
  photo_url TEXT,
  resume_url TEXT,
  certificates TEXT[] DEFAULT '{}',
  is_available BOOLEAN DEFAULT true,
  views_count INTEGER DEFAULT 0,
  contacts_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- TABELA: job_applications (Candidaturas)
-- ============================================
CREATE TABLE public.job_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES job_listings(id) ON DELETE CASCADE,
  candidate_id UUID NOT NULL REFERENCES job_candidates(id) ON DELETE CASCADE,
  message TEXT,
  status VARCHAR DEFAULT 'pending',
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- TABELA: vehicles (Veículos - I-TUDO AUTO)
-- ============================================
CREATE TABLE public.vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  brand VARCHAR NOT NULL,
  model VARCHAR NOT NULL,
  version VARCHAR,
  year INTEGER NOT NULL,
  mileage INTEGER,
  color VARCHAR,
  fuel_type VARCHAR,
  transmission VARCHAR,
  body_type VARCHAR,
  optional_features TEXT[] DEFAULT '{}',
  description TEXT,
  price NUMERIC,
  city VARCHAR,
  region VARCHAR,
  status VARCHAR DEFAULT 'active',
  views_count INTEGER DEFAULT 0,
  shares_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ DEFAULT (now() + INTERVAL '30 days')
);

-- ============================================
-- TABELA: vehicle_images (Imagens de Veículos)
-- ============================================
CREATE TABLE public.vehicle_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- FUNÇÃO: has_role (Verificar papel do usuário)
-- ============================================
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;`,
  },
  {
    id: 'rls',
    title: 'Políticas de Segurança (RLS)',
    icon: <Shield className="h-5 w-5" />,
    description: 'Row Level Security — controle de acesso por tabela',
    language: 'sql',
    code: `-- ============================================
-- POLÍTICAS RLS (Row Level Security)
-- ============================================

-- PROFILES
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Profiles são visíveis para todos" ON profiles FOR SELECT USING (true);
CREATE POLICY "Usuários podem criar seu perfil" ON profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Usuários podem editar seu perfil" ON profiles FOR UPDATE USING (auth.uid() = user_id);

-- USER_ROLES
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own roles" ON user_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all roles" ON user_roles FOR SELECT USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage roles" ON user_roles FOR ALL USING (has_role(auth.uid(), 'admin'));

-- CATEGORIES
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Categorias são públicas" ON categories FOR SELECT USING (true);

-- LISTINGS
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anúncios ativos são públicos" ON listings FOR SELECT USING (status = 'active' OR auth.uid() = user_id);
CREATE POLICY "Usuários podem criar anúncios" ON listings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Usuários podem editar seus anúncios" ON listings FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Usuários podem deletar seus anúncios" ON listings FOR DELETE USING (auth.uid() = user_id);

-- LISTING_IMAGES
ALTER TABLE listing_images ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Imagens são públicas" ON listing_images FOR SELECT USING (true);
CREATE POLICY "Usuários podem adicionar imagens" ON listing_images FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM listings WHERE listings.id = listing_images.listing_id AND listings.user_id = auth.uid()));
CREATE POLICY "Usuários podem deletar suas imagens" ON listing_images FOR DELETE
  USING (EXISTS (SELECT 1 FROM listings WHERE listings.id = listing_images.listing_id AND listings.user_id = auth.uid()));

-- LISTING_VIDEOS
ALTER TABLE listing_videos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Vídeos são públicos" ON listing_videos FOR SELECT USING (true);
CREATE POLICY "Usuários podem adicionar vídeos" ON listing_videos FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM listings WHERE listings.id = listing_videos.listing_id AND listings.user_id = auth.uid()));
CREATE POLICY "Usuários podem deletar seus vídeos" ON listing_videos FOR DELETE
  USING (EXISTS (SELECT 1 FROM listings WHERE listings.id = listing_videos.listing_id AND listings.user_id = auth.uid()));

-- LISTING_SHARES
ALTER TABLE listing_shares ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Compartilhamentos são públicos para leitura" ON listing_shares FOR SELECT USING (true);
CREATE POLICY "Compartilhamentos de anúncios ativos" ON listing_shares FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM listings WHERE listings.id = listing_shares.listing_id AND listings.status = 'active'));

-- JOB_LISTINGS
ALTER TABLE job_listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Job listings are publicly viewable" ON job_listings FOR SELECT USING (status = 'active' OR auth.uid() = user_id);
CREATE POLICY "Users can create job listings" ON job_listings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their job listings" ON job_listings FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their job listings" ON job_listings FOR DELETE USING (auth.uid() = user_id);

-- JOB_CANDIDATES
ALTER TABLE job_candidates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Available candidates are publicly viewable" ON job_candidates FOR SELECT USING (is_available = true OR auth.uid() = user_id);
CREATE POLICY "Users can create their candidate profile" ON job_candidates FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their candidate profile" ON job_candidates FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their candidate profile" ON job_candidates FOR DELETE USING (auth.uid() = user_id);

-- JOB_APPLICATIONS
ALTER TABLE job_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Applicants can view their applications" ON job_applications FOR SELECT
  USING (EXISTS (SELECT 1 FROM job_candidates WHERE job_candidates.id = candidate_id AND job_candidates.user_id = auth.uid())
    OR EXISTS (SELECT 1 FROM job_listings WHERE job_listings.id = job_id AND job_listings.user_id = auth.uid()));
CREATE POLICY "Candidates can apply to jobs" ON job_applications FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM job_candidates WHERE job_candidates.id = candidate_id AND job_candidates.user_id = auth.uid()));

-- VEHICLES
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Veículos ativos são públicos" ON vehicles FOR SELECT USING (status = 'active' OR auth.uid() = user_id);
CREATE POLICY "Usuários podem criar veículos" ON vehicles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Usuários podem editar seus veículos" ON vehicles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Usuários podem deletar seus veículos" ON vehicles FOR DELETE USING (auth.uid() = user_id);

-- VEHICLE_IMAGES
ALTER TABLE vehicle_images ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Imagens de veículos são públicas" ON vehicle_images FOR SELECT USING (true);
CREATE POLICY "Usuários podem adicionar imagens de veículos" ON vehicle_images FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM vehicles WHERE vehicles.id = vehicle_images.vehicle_id AND vehicles.user_id = auth.uid()));
CREATE POLICY "Usuários podem deletar imagens de veículos" ON vehicle_images FOR DELETE
  USING (EXISTS (SELECT 1 FROM vehicles WHERE vehicles.id = vehicle_images.vehicle_id AND vehicles.user_id = auth.uid()));`,
  },
  {
    id: 'components',
    title: 'Estrutura de Componentes',
    icon: <FileCode className="h-5 w-5" />,
    description: 'Árvore de arquivos e componentes React do projeto',
    language: 'text',
    code: `src/
├── App.tsx                      # Rotas principais (React Router)
├── main.tsx                     # Entry point
├── index.css                    # Design tokens (Tailwind CSS)
│
├── assets/
│   ├── itudo-logo.png           # Logo oficial da plataforma (vermelho)
│   ├── itudo-logo-clean.png     # Logo limpo sem fundo
│   ├── itudo-logo-outlined.png  # Logo com contorno branco
│   └── itudo-auto-banner.jpg    # Banner seção I-TUDO AUTO
│
├── components/
│   ├── layout/
│   │   ├── Header.tsx           # Navbar responsiva com menu mobile
│   │   └── Footer.tsx           # Rodapé
│   ├── ui/                      # ~50 componentes shadcn/ui (Button, Card, Dialog, Tabs...)
│   ├── AuthGate.tsx             # Proteção de conteúdo (exige login)
│   ├── ChatBot.tsx              # Assistente IA flutuante
│   ├── HeroCarousel.tsx         # Carrossel de destaques (Embla)
│   ├── InstallAppButton.tsx     # Botão instalar PWA
│   ├── ListingCard.tsx          # Card de anúncio (marketplace)
│   ├── ListingDialog.tsx        # Modal detalhes do anúncio
│   ├── NavLink.tsx              # Link ativo na navbar
│   ├── SEO.tsx                  # Meta tags dinâmicas
│   ├── ShareAppButton.tsx       # Compartilhar a plataforma
│   ├── ShareButtons.tsx         # Compartilhar anúncio (WhatsApp, FB, etc)
│   └── VideoPlayer.tsx          # Player de vídeo
│
├── hooks/
│   ├── useAuth.ts               # Autenticação (login, signup, isAdmin)
│   ├── useGeolocation.ts        # Geolocalização do navegador
│   ├── useJobs.ts               # CRUD vagas de emprego
│   ├── useListings.ts           # CRUD anúncios marketplace
│   ├── usePWAInstall.ts         # Hook para instalação PWA
│   └── useVehicles.ts           # CRUD veículos I-TUDO AUTO
│
├── pages/
│   ├── Home.tsx                 # Página inicial com banner + cards
│   ├── Auth.tsx                 # Login / Cadastro
│   ├── Marketplace.tsx          # Lista de anúncios com filtros
│   ├── ListingDetail.tsx        # Detalhe de um anúncio
│   ├── NewListing.tsx           # Criar novo anúncio
│   ├── Jobs.tsx                 # Lista de vagas
│   ├── NewJob.tsx               # Criar nova vaga
│   ├── Candidates.tsx           # Banco de talentos
│   ├── RegisterCandidate.tsx    # Cadastro de candidato
│   ├── Vehicles.tsx             # I-TUDO AUTO (lista + filtros avançados)
│   ├── NewVehicle.tsx           # Cadastrar veículo
│   ├── VehicleDetail.tsx        # Detalhe do veículo
│   ├── MyProfile.tsx            # Perfil + gestão de anúncios/veículos
│   ├── Admin.tsx                # Painel administrativo
│   ├── AdminTechDocs.tsx        # Ficha técnica (esta página!)
│   └── NotFound.tsx             # Página 404
│
├── integrations/supabase/
│   ├── client.ts                # Cliente Supabase (auto-gerado)
│   └── types.ts                 # Tipos TypeScript do banco (auto-gerado)
│
├── types/
│   ├── marketplace.ts           # Tipos do marketplace
│   ├── jobs.ts                  # Tipos de vagas
│   └── vehicles.ts              # Tipos de veículos (marcas, opcionais)
│
└── lib/
    └── utils.ts                 # Utilitários (cn, formatação)

supabase/
├── config.toml                  # Configuração do projeto
└── functions/
    ├── blur-plate/
    │   └── index.ts             # Edge Function para detectar/borrar placas com IA
    ├── chat-assistant/
    │   └── index.ts             # Edge Function do chatbot IA
    ├── og-image/
    │   └── index.ts             # Geração dinâmica de imagem OG
    └── verify-cautelar/
        └── index.ts             # Verificação de cautelar veicular com IA

public/
├── favicon.ico                  # Ícone da aba do navegador
├── og-image.png                 # Imagem OpenGraph para compartilhamento
├── pwa-192x192.png              # Ícone PWA 192px
├── pwa-512x512.png              # Ícone PWA 512px
├── placeholder.svg              # Placeholder de imagem
└── robots.txt                   # Configuração SEO para crawlers`,
  },
  {
    id: 'edge-functions',
    title: 'Edge Functions (Backend)',
    icon: <Server className="h-5 w-5" />,
    description: 'Funções serverless em Deno executadas no edge',
    language: 'typescript',
    code: `// ============================================
// EDGE FUNCTION: chat-assistant
// Localização: supabase/functions/chat-assistant/index.ts
// Runtime: Deno (Supabase Edge Functions)
// Propósito: Chatbot IA para atendimento ao usuário
// ============================================

import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const { message } = await req.json();

  // Integração com modelo de IA (Lovable AI)
  // Responde em português sobre a plataforma iTudo
  // Conhece: marketplace, vagas, candidatos, I-TUDO AUTO

  return new Response(
    JSON.stringify({ reply: "..." }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
});

// ============================================
// EDGE FUNCTION: og-image
// Localização: supabase/functions/og-image/index.ts
// Runtime: Deno (Supabase Edge Functions)
// Propósito: Gerar imagem OpenGraph dinâmica
// ============================================`,
  },
  {
    id: 'pwa',
    title: 'PWA (Progressive Web App)',
    icon: <Smartphone className="h-5 w-5" />,
    description: 'Configuração para instalação como app nativo',
    language: 'typescript',
    code: `// ============================================
// CONFIGURAÇÃO PWA — vite.config.ts
// Plugin: vite-plugin-pwa (Workbox)
// ============================================

VitePWA({
  registerType: "autoUpdate",
  includeAssets: ["favicon.ico", "og-image.png"],
  workbox: {
    navigateFallbackDenylist: [/^\\/~oauth/],
    globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
  },
  manifest: {
    name: "iTudo - Aqui você encontra tudo",
    short_name: "iTudo",
    description: "Plataforma completa para comprar, vender, contratar e encontrar oportunidades.",
    theme_color: "#006644",
    background_color: "#f8fafc",
    display: "standalone",
    orientation: "portrait",
    start_url: "/",
    icons: [
      { src: "/pwa-192x192.png", sizes: "192x192", type: "image/png" },
      { src: "/pwa-512x512.png", sizes: "512x512", type: "image/png" },
      { src: "/pwa-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  },
})`,
  },
  {
    id: 'seo',
    title: 'SEO & Meta Tags',
    icon: <Globe className="h-5 w-5" />,
    description: 'Configuração completa de SEO e social sharing',
    language: 'html',
    code: `<!-- ============================================ -->
<!-- index.html — Meta Tags SEO Completas -->
<!-- ============================================ -->

<!-- Primary Meta Tags -->
<title>iTudo - Aqui você encontra tudo o que precisa</title>
<meta name="title" content="iTudo - Aqui você encontra tudo o que precisa" />
<meta name="description" content="Plataforma completa para comprar, vender, contratar e encontrar oportunidades." />
<meta name="keywords" content="marketplace, itudo, produtos, serviços, vagas, emprego, talentos, RH" />
<meta name="robots" content="index, follow" />

<!-- Open Graph / Facebook -->
<meta property="og:type" content="website" />
<meta property="og:url" content="https://group-biz-link.lovable.app/" />
<meta property="og:title" content="iTudo - Aqui você encontra tudo o que precisa" />
<meta property="og:description" content="Plataforma completa para comprar, vender, contratar e encontrar oportunidades." />
<meta property="og:image" content="https://group-biz-link.lovable.app/og-image.png" />

<!-- Twitter -->
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="iTudo - Aqui você encontra tudo o que precisa" />
<meta name="twitter:image" content="https://group-biz-link.lovable.app/og-image.png" />

<!-- Canonical -->
<link rel="canonical" href="https://group-biz-link.lovable.app/" />

<!-- Theme Color -->
<meta name="theme-color" content="#006644" />`,
  },
  {
    id: 'design-tokens',
    title: 'Design System (Tokens CSS)',
    icon: <Palette className="h-5 w-5" />,
    description: 'Variáveis CSS, cores e tipografia',
    language: 'css',
    code: `/* ============================================
   Design Tokens — index.css (Tailwind CSS)
   Todas as cores em formato HSL
   ============================================ */

:root {
  --background: 0 0% 100%;
  --foreground: 20 14.3% 4.1%;
  --card: 0 0% 100%;
  --card-foreground: 20 14.3% 4.1%;
  --popover: 0 0% 100%;
  --popover-foreground: 20 14.3% 4.1%;
  --primary: 153 100% 20%;      /* Verde iTudo principal */
  --primary-foreground: 60 9.1% 97.8%;
  --secondary: 60 4.8% 95.9%;
  --secondary-foreground: 24 9.8% 10%;
  --muted: 60 4.8% 95.9%;
  --muted-foreground: 25 5.3% 44.7%;
  --accent: 60 4.8% 95.9%;
  --accent-foreground: 24 9.8% 10%;
  --destructive: 0 84.2% 60.2%;
  --border: 20 5.9% 90%;
  --ring: 153 100% 20%;
  --radius: 0.75rem;
}

/* Font Stack */
font-family: 'Inter', 'system-ui', sans-serif;
/* Display: font-display class → headings */

/* Breakpoints (Tailwind defaults) */
/* sm: 640px | md: 768px | lg: 1024px | xl: 1280px | 2xl: 1536px */`,
  },
  {
    id: 'dependencies',
    title: 'Dependências (package.json)',
    icon: <GitBranch className="h-5 w-5" />,
    description: 'Todas as dependências npm do projeto',
    language: 'json',
    code: JSON.stringify({
      "dependencies": {
        "@hookform/resolvers": "^3.10.0",
        "@supabase/supabase-js": "^2.94.1",
        "@tanstack/react-query": "^5.83.0",
        "class-variance-authority": "^0.7.1",
        "clsx": "^2.1.1",
        "cmdk": "^1.1.1",
        "date-fns": "^3.6.0",
        "embla-carousel-react": "^8.6.0",
        "framer-motion": "^12.31.2",
        "input-otp": "^1.4.2",
        "lucide-react": "^0.462.0",
        "next-themes": "^0.3.0",
        "react": "^18.3.1",
        "react-day-picker": "^8.10.1",
        "react-dom": "^18.3.1",
        "react-helmet-async": "^2.0.5",
        "react-hook-form": "^7.61.1",
        "react-resizable-panels": "^2.1.9",
        "react-router-dom": "^6.30.1",
        "recharts": "^2.15.4",
        "sonner": "^1.7.4",
        "tailwind-merge": "^2.6.0",
        "tailwindcss-animate": "^1.0.7",
        "vaul": "^0.9.9",
        "vite-plugin-pwa": "^1.2.0",
        "zod": "^3.25.76"
      },
      "devDependencies": {
        "@vitejs/plugin-react-swc": "latest",
        "autoprefixer": "latest",
        "postcss": "latest",
        "tailwindcss": "latest",
        "typescript": "latest",
        "vite": "latest",
        "vitest": "latest"
      }
    }, null, 2),
  },
  {
    id: 'vanilla-js',
    title: 'Códigos JavaScript Portáveis',
    icon: <Terminal className="h-5 w-5" />,
    description: 'Código vanilla JS independente — use em qualquer projeto sem depender do Lovable',
    language: 'javascript',
    code: `// ============================================
// CÓDIGOS JAVASCRIPT PORTÁVEIS — iTudo
// Todos os scripts funcionam com HTML/JS puro
// Sem dependência de React, Lovable ou frameworks
// ============================================


// ============================================
// 1. whatsapp-contact.js
// Contato via WhatsApp com mensagem pré-preenchida
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-whatsapp]').forEach(btn => {
    btn.addEventListener('click', () => {
      const telefone = btn.dataset.telefone || '';
      const titulo = btn.dataset.titulo || 'Anúncio no iTudo';
      const preco = btn.dataset.preco || '';

      const telefoneLimpo = telefone.replace(/\\D/g, '');
      const precoTexto = preco
        ? '\\n💰 Valor: R$ ' + parseFloat(preco).toLocaleString('pt-BR', { minimumFractionDigits: 2 })
        : '';

      const mensagem = 'Olá! Vi seu anúncio no *i-tudo* e tenho interesse:\\n\\n'
        + '📦 *' + titulo + '*' + precoTexto + '\\n\\n'
        + 'Podemos negociar?';

      const url = 'https://wa.me/' + telefoneLimpo + '?text=' + encodeURIComponent(mensagem);
      window.open(url, '_blank');
    });
  });
});

// HTML de exemplo:
// <button data-whatsapp data-telefone="+5551986004766"
//         data-titulo="iPhone 15" data-preco="4500">
//   Contato WhatsApp
// </button>


// ============================================
// 2. share-buttons.js
// Compartilhamento social multi-plataforma
// ============================================

function compartilhar(plataforma, dados) {
  const { titulo, descricao, preco, url } = dados;
  const precoTexto = preco
    ? '\\n💰 ' + parseFloat(preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
    : '';
  const texto = titulo + precoTexto + '\\n\\n' + (descricao || '').slice(0, 200);
  const urlCodificada = encodeURIComponent(url || window.location.href);
  const textoCodificado = encodeURIComponent(texto);

  const links = {
    whatsapp:  'https://wa.me/?text=' + encodeURIComponent(texto + '\\n\\n' + url),
    facebook:  'https://www.facebook.com/sharer/sharer.php?u=' + urlCodificada + '&quote=' + textoCodificado,
    twitter:   'https://twitter.com/intent/tweet?text=' + textoCodificado + '&url=' + urlCodificada,
    linkedin:  'https://www.linkedin.com/sharing/share-offsite/?url=' + urlCodificada,
    telegram:  'https://t.me/share/url?url=' + urlCodificada + '&text=' + textoCodificado,
  };

  if (links[plataforma]) {
    window.open(links[plataforma], '_blank', 'width=600,height=400');
  }
}

function copiarLink(url) {
  navigator.clipboard.writeText(url || window.location.href).then(() => {
    alert('Link copiado!');
  });
}

// HTML de exemplo:
// <button onclick="compartilhar('whatsapp', {titulo:'iPhone 15', preco:'4500', url:'https://meusite.com/anuncio/123'})">WhatsApp</button>
// <button onclick="compartilhar('facebook', {...})">Facebook</button>
// <button onclick="copiarLink()">Copiar Link</button>


// ============================================
// 3. auth-supabase.js
// Autenticação com Supabase (signup, login, logout)
// Requer: <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
// ============================================

const SUPABASE_URL = 'SUA_URL_AQUI';
const SUPABASE_KEY = 'SUA_ANON_KEY_AQUI';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

async function cadastrar(email, senha, nome, whatsapp) {
  const { data, error } = await supabaseClient.auth.signUp({
    email: email,
    password: senha,
  });
  if (error) { alert('Erro: ' + error.message); return null; }

  // Criar perfil
  if (data.user) {
    await supabaseClient.from('profiles').insert({
      user_id: data.user.id,
      name: nome,
      whatsapp: whatsapp,
    });
  }
  return data;
}

async function login(email, senha) {
  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email: email,
    password: senha,
  });
  if (error) { alert('Erro: ' + error.message); return null; }
  return data;
}

async function logout() {
  await supabaseClient.auth.signOut();
  window.location.href = '/';
}

async function getUsuarioLogado() {
  const { data: { session } } = await supabaseClient.auth.getSession();
  return session?.user || null;
}

// Listener de mudança de autenticação
supabaseClient.auth.onAuthStateChange((event, session) => {
  console.log('Auth event:', event, session?.user?.email);
  // Atualizar UI conforme login/logout
});


// ============================================
// 4. crud-anuncios.js
// CRUD completo de anúncios (listings)
// ============================================

async function criarAnuncio(dados) {
  const usuario = await getUsuarioLogado();
  if (!usuario) { alert('Faça login primeiro!'); return; }

  const { data, error } = await supabaseClient.from('listings').insert({
    user_id: usuario.id,
    title: dados.titulo,
    description: dados.descricao,
    type: dados.tipo, // 'produto' ou 'servico'
    price: dados.preco || null,
    category_id: dados.categoriaId,
    city: dados.cidade || null,
    region: dados.estado || null,
  }).select().single();

  if (error) { console.error('Erro:', error); return null; }
  return data;
}

async function listarAnuncios(filtros) {
  let query = supabaseClient
    .from('listings')
    .select('*, category:categories(*), images:listing_images(*), profile:profiles!listings_user_id_fkey(*)')
    .eq('status', 'active')
    .order('created_at', { ascending: false });

  if (filtros?.tipo) query = query.eq('type', filtros.tipo);
  if (filtros?.categoriaId) query = query.eq('category_id', filtros.categoriaId);
  if (filtros?.cidade) query = query.ilike('city', '%' + filtros.cidade + '%');
  if (filtros?.busca) query = query.or('title.ilike.%' + filtros.busca + '%,description.ilike.%' + filtros.busca + '%');
  if (filtros?.limite) query = query.limit(filtros.limite);

  const { data, error } = await query;
  if (error) { console.error('Erro:', error); return []; }
  return data;
}

async function buscarAnuncio(id) {
  const { data, error } = await supabaseClient
    .from('listings')
    .select('*, category:categories(*), images:listing_images(*), videos:listing_videos(*), profile:profiles!listings_user_id_fkey(*)')
    .eq('id', id)
    .single();

  if (error) { console.error('Erro:', error); return null; }

  // Incrementar views
  await supabaseClient.from('listings')
    .update({ views_count: (data.views_count || 0) + 1 })
    .eq('id', id);

  return data;
}

async function excluirAnuncio(id) {
  const { error } = await supabaseClient.from('listings').delete().eq('id', id);
  return !error;
}


// ============================================
// 5. upload-imagens.js
// Upload de imagens para Supabase Storage
// ============================================

async function uploadImagem(arquivo, pasta) {
  const nomeArquivo = Date.now() + '-' + arquivo.name.replace(/[^a-zA-Z0-9.]/g, '_');
  const caminho = (pasta || 'listings') + '/' + nomeArquivo;

  const { data, error } = await supabaseClient.storage
    .from('images')
    .upload(caminho, arquivo, {
      cacheControl: '3600',
      upsert: false,
    });

  if (error) { console.error('Erro upload:', error); return null; }

  const { data: urlData } = supabaseClient.storage
    .from('images')
    .getPublicUrl(caminho);

  return urlData.publicUrl;
}

// HTML de exemplo:
// <input type="file" id="inputFoto" accept="image/*" multiple>
// <script>
//   document.getElementById('inputFoto').addEventListener('change', async (e) => {
//     for (const arquivo of e.target.files) {
//       const url = await uploadImagem(arquivo, 'listings');
//       console.log('URL da imagem:', url);
//     }
//   });
// </script>


// ============================================
// 6. crud-vagas.js
// CRUD de vagas de emprego
// ============================================

async function criarVaga(dados) {
  const usuario = await getUsuarioLogado();
  if (!usuario) return null;

  const { data, error } = await supabaseClient.from('job_listings').insert({
    user_id: usuario.id,
    title: dados.titulo,
    description: dados.descricao,
    company_name: dados.empresa,
    job_type: dados.tipoContrato || 'full-time',
    city: dados.cidade,
    region: dados.estado,
    salary_min: dados.salarioMin,
    salary_max: dados.salarioMax,
    requirements: dados.requisitos,
    benefits: dados.beneficios,
  }).select().single();

  return error ? null : data;
}

async function listarVagas(filtros) {
  let query = supabaseClient
    .from('job_listings')
    .select('*')
    .eq('status', 'active')
    .order('created_at', { ascending: false });

  if (filtros?.tipo) query = query.eq('job_type', filtros.tipo);
  if (filtros?.cidade) query = query.ilike('city', '%' + filtros.cidade + '%');

  const { data } = await query;
  return data || [];
}


// ============================================
// 7. crud-veiculos.js
// CRUD de veículos (I-TUDO AUTO)
// ============================================

async function criarVeiculo(dados) {
  const usuario = await getUsuarioLogado();
  if (!usuario) return null;

  const { data, error } = await supabaseClient.from('vehicles').insert({
    user_id: usuario.id,
    brand: dados.marca,
    model: dados.modelo,
    version: dados.versao,
    year: dados.ano,
    mileage: dados.km,
    color: dados.cor,
    fuel_type: dados.combustivel,
    transmission: dados.cambio,
    body_type: dados.carroceria,
    optional_features: dados.opcionais || [],
    description: dados.descricao,
    price: dados.preco,
    city: dados.cidade,
    region: dados.estado,
  }).select().single();

  return error ? null : data;
}

async function listarVeiculos(filtros) {
  let query = supabaseClient
    .from('vehicles')
    .select('*, images:vehicle_images(*)')
    .eq('status', 'active')
    .order('created_at', { ascending: false });

  if (filtros?.marca) query = query.eq('brand', filtros.marca);
  if (filtros?.anoMin) query = query.gte('year', filtros.anoMin);
  if (filtros?.anoMax) query = query.lte('year', filtros.anoMax);
  if (filtros?.precoMax) query = query.lte('price', filtros.precoMax);
  if (filtros?.combustivel) query = query.eq('fuel_type', filtros.combustivel);

  const { data } = await query;
  return data || [];
}


// ============================================
// 8. banco-talentos.js
// Cadastro e busca de candidatos
// ============================================

async function cadastrarCandidato(dados) {
  const usuario = await getUsuarioLogado();
  if (!usuario) return null;

  const { data, error } = await supabaseClient.from('job_candidates').insert({
    user_id: usuario.id,
    title: dados.tituloProfissional,
    description: dados.descricao,
    skills: dados.habilidades || [],
    education: dados.escolaridade,
    experience_years: dados.anosExperiencia,
    salary_expectation: dados.pretensaoSalarial,
    city: dados.cidade,
    region: dados.estado,
    availability: dados.disponibilidade || 'immediate',
    work_type: dados.tipoTrabalho || ['full-time'],
  }).select().single();

  return error ? null : data;
}


// ============================================
// 9. pwa-install.js
// Instalação do PWA (Progressive Web App)
// ============================================

let deferredPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  // Mostrar botão de instalar
  const btnInstalar = document.getElementById('btn-instalar');
  if (btnInstalar) btnInstalar.style.display = 'block';
});

window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  const btnInstalar = document.getElementById('btn-instalar');
  if (btnInstalar) btnInstalar.style.display = 'none';
  console.log('App instalado com sucesso!');
});

async function instalarApp() {
  if (!deferredPrompt) {
    alert('O app já está instalado ou o navegador não suporta instalação.');
    return;
  }
  await deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  deferredPrompt = null;
  return outcome === 'accepted';
}

// Verificar se já está instalado
function appJaInstalado() {
  return window.matchMedia('(display-mode: standalone)').matches;
}

// HTML de exemplo:
// <button id="btn-instalar" style="display:none" onclick="instalarApp()">
//   📲 Instalar App
// </button>


// ============================================
// 10. geolocation.js
// Geolocalização do navegador
// ============================================

function obterLocalizacao() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocalização não suportada'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => reject(err),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });
}

// Uso: obterLocalizacao().then(pos => console.log(pos.lat, pos.lng));


// ============================================
// 11. formatadores.js
// Utilitários de formatação
// ============================================

function formatarPreco(valor) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
}

function formatarTelefone(tel) {
  const limpo = tel.replace(/\\D/g, '');
  if (limpo.length === 11) {
    return '(' + limpo.slice(0,2) + ') ' + limpo.slice(2,7) + '-' + limpo.slice(7);
  }
  return tel;
}

function tempoRelativo(data) {
  const agora = new Date();
  const diff = agora - new Date(data);
  const minutos = Math.floor(diff / 60000);
  if (minutos < 1) return 'agora';
  if (minutos < 60) return minutos + ' min atrás';
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return horas + 'h atrás';
  const dias = Math.floor(horas / 24);
  if (dias < 30) return dias + 'd atrás';
  const meses = Math.floor(dias / 30);
  return meses + ' mês(es) atrás';
}

function slugify(texto) {
  return texto.toLowerCase()
    .normalize('NFD').replace(/[\\u0300-\\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}


// ============================================
// 12. chatbot-ia.js
// Chamada ao chatbot IA via Edge Function
// ============================================

async function enviarMensagemChat(mensagens, supabaseUrl, apiKey) {
  const response = await fetch(supabaseUrl + '/functions/v1/chat-assistant', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + apiKey,
      'apikey': apiKey,
    },
    body: JSON.stringify({ messages: mensagens }),
  });

  if (!response.ok) throw new Error('Erro na resposta: ' + response.status);

  // Lê streaming SSE
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let textoCompleto = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value);
    const linhas = chunk.split('\\n').filter(l => l.startsWith('data: '));

    for (const linha of linhas) {
      const json = linha.replace('data: ', '');
      if (json === '[DONE]') break;
      try {
        const parsed = JSON.parse(json);
        const conteudo = parsed.choices?.[0]?.delta?.content || '';
        textoCompleto += conteudo;
        // Atualizar UI em tempo real aqui
      } catch (e) { /* ignora linhas inválidas */ }
    }
  }
  return textoCompleto;
}

// Uso:
// const resposta = await enviarMensagemChat(
//   [{ role: 'user', content: 'Como criar um anúncio?' }],
//   'SUA_SUPABASE_URL',
//   'SUA_ANON_KEY'
// );


// ============================================
// 13. html-template.html
// Template HTML completo para usar os scripts
// ============================================

/*
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>iTudo - Meu Site</title>
  <link rel="manifest" href="/manifest.json">
  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"><\\/script>
</head>
<body>
  <h1>iTudo</h1>

  <!-- Botão WhatsApp -->
  <button data-whatsapp data-telefone="+5551986004766"
          data-titulo="Produto Exemplo" data-preco="199.90">
    📱 Chamar no WhatsApp
  </button>

  <!-- Botão Instalar PWA -->
  <button id="btn-instalar" style="display:none" onclick="instalarApp()">
    📲 Instalar App
  </button>

  <!-- Compartilhar -->
  <button onclick="compartilhar('whatsapp', {titulo:'Meu produto', url:location.href})">
    Compartilhar WhatsApp
  </button>

  <!-- Scripts (coloque todos os .js acima) -->
  <script src="/js/whatsapp-contact.js"><\\/script>
  <script src="/js/share-buttons.js"><\\/script>
  <script src="/js/auth-supabase.js"><\\/script>
  <script src="/js/crud-anuncios.js"><\\/script>
  <script src="/js/pwa-install.js"><\\/script>
  <script src="/js/formatadores.js"><\\/script>
</body>
</html>
*/`,
  },
  {
    id: 'nextjs',
    title: 'Projeto Next.js Completo',
    icon: <Boxes className="h-5 w-5" />,
    description: 'Código refatorado para Next.js 14 (App Router) — rode fora do Lovable com npx create-next-app',
    language: 'typescript',
    code: `// ============================================
// PROJETO iTUDO — REFATORADO PARA NEXT.JS 14
// App Router + Server Components + Supabase SSR
// ============================================
// Para iniciar:
//   npx create-next-app@latest itudo --typescript --tailwind --app --src-dir
//   cd itudo
//   npm install @supabase/supabase-js @supabase/ssr
//   npm install lucide-react framer-motion date-fns zod
//   npm install react-hook-form @hookform/resolvers
//   npm install embla-carousel-react recharts sonner
// ============================================


// ============================================
// ARQUIVO: .env.local
// ============================================
// NEXT_PUBLIC_SUPABASE_URL=https://ydafaawlriqthflbgkrh.supabase.co
// NEXT_PUBLIC_SUPABASE_ANON_KEY=SUA_ANON_KEY_AQUI
// SUPABASE_SERVICE_ROLE_KEY=SUA_SERVICE_ROLE_KEY_AQUI


// ============================================
// ARQUIVO: src/lib/supabase/client.ts
// Cliente Supabase para Client Components (browser)
// ============================================
import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}


// ============================================
// ARQUIVO: src/lib/supabase/server.ts
// Cliente Supabase para Server Components / Route Handlers
// ============================================
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function createServerSupabase() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    }
  );
}


// ============================================
// ARQUIVO: src/middleware.ts
// Middleware para refresh de sessão em cada request
// ============================================
import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  // Proteger rotas admin
  if (request.nextUrl.pathname.startsWith('/admin') && !user) {
    const url = request.nextUrl.clone();
    url.pathname = '/auth';
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};


// ============================================
// ARQUIVO: src/app/layout.tsx
// Layout raiz com Header e Footer
// ============================================
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Toaster } from 'sonner';
import { QueryProvider } from '@/providers/QueryProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'iTudo - Aqui você encontra tudo o que precisa',
  description: 'Plataforma completa para comprar, vender, contratar e encontrar oportunidades.',
  openGraph: {
    title: 'iTudo - Aqui você encontra tudo o que precisa',
    description: 'Plataforma completa para comprar, vender, contratar e encontrar oportunidades.',
    url: 'https://group-biz-link.lovable.app',
    images: ['/og-image.png'],
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>
        <QueryProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <Toaster />
        </QueryProvider>
      </body>
    </html>
  );
}


// ============================================
// ARQUIVO: src/providers/QueryProvider.tsx
// Provider do TanStack Query (client component)
// ============================================
'use client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: { queries: { staleTime: 60 * 1000 } },
  }));
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}


// ============================================
// ARQUIVO: src/app/page.tsx
// Página inicial (Server Component com dados pré-carregados)
// ============================================
import { createServerSupabase } from '@/lib/supabase/server';
import { HomeClient } from '@/components/HomeClient';

export default async function HomePage() {
  const supabase = await createServerSupabase();

  const [{ data: listings }, { data: categories }] = await Promise.all([
    supabase.from('listings')
      .select('*, category:categories(*), images:listing_images(*)')
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(12),
    supabase.from('categories').select('*'),
  ]);

  return <HomeClient listings={listings || []} categories={categories || []} />;
}


// ============================================
// ARQUIVO: src/app/marketplace/page.tsx
// Lista de anúncios com filtros (Server Component)
// ============================================
import { createServerSupabase } from '@/lib/supabase/server';
import { MarketplaceClient } from '@/components/MarketplaceClient';

export const metadata = {
  title: 'Marketplace - iTudo',
  description: 'Produtos e serviços no iTudo',
};

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string; categoria?: string; busca?: string; cidade?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createServerSupabase();

  let query = supabase
    .from('listings')
    .select('*, category:categories(*), images:listing_images(*)')
    .eq('status', 'active')
    .order('created_at', { ascending: false });

  if (params.tipo) query = query.eq('type', params.tipo);
  if (params.categoria) query = query.eq('category_id', params.categoria);
  if (params.busca) query = query.or(\`title.ilike.%\${params.busca}%,description.ilike.%\${params.busca}%\`);
  if (params.cidade) query = query.ilike('city', \`%\${params.cidade}%\`);

  const { data: listings } = await query;
  const { data: categories } = await supabase.from('categories').select('*');

  return <MarketplaceClient listings={listings || []} categories={categories || []} />;
}


// ============================================
// ARQUIVO: src/app/anuncio/[id]/page.tsx
// Detalhe de anúncio (Server Component com SEO dinâmico)
// ============================================
import { createServerSupabase } from '@/lib/supabase/server';
import { ListingDetailClient } from '@/components/ListingDetailClient';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createServerSupabase();
  const { data } = await supabase.from('listings').select('title, description, price').eq('id', id).single();
  if (!data) return { title: 'Anúncio não encontrado' };
  return {
    title: \`\${data.title} - iTudo\`,
    description: data.description?.slice(0, 160),
  };
}

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabase();

  const { data: listing } = await supabase
    .from('listings')
    .select('*, category:categories(*), images:listing_images(*), videos:listing_videos(*)')
    .eq('id', id)
    .single();

  if (!listing) notFound();

  // Buscar perfil do anunciante
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', listing.user_id)
    .single();

  // Incrementar views (fire and forget)
  supabase.from('listings')
    .update({ views_count: (listing.views_count || 0) + 1 })
    .eq('id', id)
    .then();

  return <ListingDetailClient listing={listing} profile={profile} />;
}


// ============================================
// ARQUIVO: src/app/veiculos/page.tsx
// Lista de veículos I-TUDO AUTO
// ============================================
import { createServerSupabase } from '@/lib/supabase/server';
import { VehiclesClient } from '@/components/VehiclesClient';

export const metadata = {
  title: 'I-TUDO AUTO - Compre e venda veículos',
  description: 'Veículos novos e usados no iTudo Auto',
};

export default async function VehiclesPage({
  searchParams,
}: {
  searchParams: Promise<{ marca?: string; busca?: string; precoMax?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createServerSupabase();

  let query = supabase
    .from('vehicles')
    .select('*, images:vehicle_images(*)')
    .eq('status', 'active')
    .order('created_at', { ascending: false });

  if (params.marca) query = query.eq('brand', params.marca);
  if (params.busca) query = query.or(\`brand.ilike.%\${params.busca}%,model.ilike.%\${params.busca}%\`);
  if (params.precoMax) query = query.lte('price', Number(params.precoMax));

  const { data: vehicles } = await query;
  return <VehiclesClient vehicles={vehicles || []} />;
}


// ============================================
// ARQUIVO: src/app/veiculo/[id]/page.tsx
// Detalhe do veículo
// ============================================
import { createServerSupabase } from '@/lib/supabase/server';
import { VehicleDetailClient } from '@/components/VehicleDetailClient';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createServerSupabase();
  const { data } = await supabase.from('vehicles').select('brand, model, year, price').eq('id', id).single();
  if (!data) return { title: 'Veículo não encontrado' };
  return {
    title: \`\${data.brand} \${data.model} \${data.year} - iTudo Auto\`,
    description: \`\${data.brand} \${data.model} \${data.year} à venda no iTudo Auto\`,
  };
}

export default async function VehicleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabase();

  const { data: vehicle } = await supabase
    .from('vehicles')
    .select('*, images:vehicle_images(*)')
    .eq('id', id)
    .single();

  if (!vehicle) notFound();

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', vehicle.user_id)
    .single();

  return <VehicleDetailClient vehicle={vehicle} profile={profile} />;
}


// ============================================
// ARQUIVO: src/app/vagas/page.tsx
// Lista de vagas de emprego
// ============================================
import { createServerSupabase } from '@/lib/supabase/server';
import { JobsClient } from '@/components/JobsClient';

export const metadata = {
  title: 'Vagas de Emprego - iTudo',
  description: 'Encontre vagas de emprego no iTudo',
};

export default async function JobsPage() {
  const supabase = await createServerSupabase();
  const { data: jobs } = await supabase
    .from('job_listings')
    .select('*')
    .eq('status', 'active')
    .order('created_at', { ascending: false });

  return <JobsClient jobs={jobs || []} />;
}


// ============================================
// ARQUIVO: src/app/candidatos/page.tsx
// Banco de Talentos
// ============================================
import { createServerSupabase } from '@/lib/supabase/server';
import { CandidatesClient } from '@/components/CandidatesClient';

export const metadata = {
  title: 'Banco de Talentos - iTudo',
};

export default async function CandidatesPage() {
  const supabase = await createServerSupabase();
  const { data: candidates } = await supabase
    .from('job_candidates')
    .select('*')
    .eq('is_available', true)
    .order('created_at', { ascending: false });

  return <CandidatesClient candidates={candidates || []} />;
}


// ============================================
// ARQUIVO: src/app/auth/page.tsx
// Página de login/cadastro (Client Component)
// ============================================
'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) { setError(error.message); setLoading(false); return; }
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) { setError(error.message); setLoading(false); return; }
      if (data.user) {
        await supabase.from('profiles').insert({
          user_id: data.user.id,
          name,
          whatsapp,
        });
      }
    }
    router.push('/');
    router.refresh();
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-4 bg-white p-8 rounded-xl shadow-lg">
        <h1 className="text-2xl font-bold text-center">
          {isLogin ? 'Entrar' : 'Criar Conta'}
        </h1>
        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
        {!isLogin && (
          <>
            <input type="text" placeholder="Nome completo" value={name}
              onChange={(e) => setName(e.target.value)} required
              className="w-full border rounded-lg px-4 py-2" />
            <input type="tel" placeholder="WhatsApp" value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)} required
              className="w-full border rounded-lg px-4 py-2" />
          </>
        )}
        <input type="email" placeholder="E-mail" value={email}
          onChange={(e) => setEmail(e.target.value)} required
          className="w-full border rounded-lg px-4 py-2" />
        <input type="password" placeholder="Senha" value={password}
          onChange={(e) => setPassword(e.target.value)} required
          className="w-full border rounded-lg px-4 py-2" />
        <button type="submit" disabled={loading}
          className="w-full bg-green-700 text-white py-2 rounded-lg hover:bg-green-800 disabled:opacity-50">
          {loading ? 'Aguarde...' : isLogin ? 'Entrar' : 'Cadastrar'}
        </button>
        <p className="text-center text-sm">
          {isLogin ? 'Não tem conta? ' : 'Já tem conta? '}
          <button type="button" onClick={() => setIsLogin(!isLogin)}
            className="text-green-700 font-semibold underline">
            {isLogin ? 'Cadastre-se' : 'Faça login'}
          </button>
        </p>
      </form>
    </div>
  );
}


// ============================================
// ARQUIVO: src/app/novo-anuncio/page.tsx
// Criar novo anúncio (Client Component protegido)
// ============================================
'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export default function NewListingPage() {
  const supabase = createClient();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [form, setForm] = useState({
    title: '', description: '', type: 'produto',
    price: '', category_id: '', city: '', region: '',
  });
  const [images, setImages] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.push('/auth');
      else setUser(data.user);
    });
    supabase.from('categories').select('*').then(({ data }) => setCategories(data || []));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    const { data: listing, error } = await supabase.from('listings').insert({
      user_id: user.id,
      ...form,
      price: form.price ? Number(form.price) : null,
    }).select().single();

    if (error || !listing) { setLoading(false); return; }

    // Upload images
    for (let i = 0; i < images.length; i++) {
      const file = images[i];
      const path = \`\${user.id}/\${Date.now()}-\${file.name}\`;
      const { error: upErr } = await supabase.storage.from('listings').upload(path, file);
      if (!upErr) {
        const { data: urlData } = supabase.storage.from('listings').getPublicUrl(path);
        await supabase.from('listing_images').insert({
          listing_id: listing.id,
          url: urlData.publicUrl,
          is_primary: i === 0,
        });
      }
    }

    router.push('/marketplace');
  };

  return (
    <div className="container max-w-2xl py-8">
      <h1 className="text-2xl font-bold mb-6">Novo Anúncio</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input placeholder="Título" value={form.title}
          onChange={e => setForm({...form, title: e.target.value})} required
          className="w-full border rounded-lg px-4 py-2" />
        <textarea placeholder="Descrição" value={form.description}
          onChange={e => setForm({...form, description: e.target.value})} required
          className="w-full border rounded-lg px-4 py-2 h-32" />
        <select value={form.type}
          onChange={e => setForm({...form, type: e.target.value})}
          className="w-full border rounded-lg px-4 py-2">
          <option value="produto">Produto</option>
          <option value="servico">Serviço</option>
        </select>
        <select value={form.category_id}
          onChange={e => setForm({...form, category_id: e.target.value})} required
          className="w-full border rounded-lg px-4 py-2">
          <option value="">Selecione a categoria</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input type="number" placeholder="Preço (R$)" value={form.price}
          onChange={e => setForm({...form, price: e.target.value})}
          className="w-full border rounded-lg px-4 py-2" />
        <input placeholder="Cidade" value={form.city}
          onChange={e => setForm({...form, city: e.target.value})}
          className="w-full border rounded-lg px-4 py-2" />
        <input type="file" accept="image/*" multiple
          onChange={e => setImages(Array.from(e.target.files || []))}
          className="w-full" />
        <button type="submit" disabled={loading}
          className="w-full bg-green-700 text-white py-3 rounded-lg font-semibold hover:bg-green-800">
          {loading ? 'Publicando...' : 'Publicar Anúncio'}
        </button>
      </form>
    </div>
  );
}


// ============================================
// ARQUIVO: src/app/novo-veiculo/page.tsx
// Cadastrar veículo (Client Component)
// ============================================
'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export default function NewVehiclePage() {
  const supabase = createClient();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [form, setForm] = useState({
    brand: '', model: '', year: '', price: '',
    mileage: '', color: '', fuel_type: 'flex',
    transmission: 'manual', description: '', city: '', region: '',
  });
  const [images, setImages] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.push('/auth');
      else setUser(data.user);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    const { data: vehicle, error } = await supabase.from('vehicles').insert({
      user_id: user.id,
      brand: form.brand,
      model: form.model,
      year: Number(form.year),
      price: form.price ? Number(form.price) : null,
      mileage: form.mileage ? Number(form.mileage) : null,
      color: form.color,
      fuel_type: form.fuel_type,
      transmission: form.transmission,
      description: form.description,
      city: form.city,
      region: form.region,
    }).select().single();

    if (error || !vehicle) { setLoading(false); return; }

    for (let i = 0; i < images.length; i++) {
      const file = images[i];
      const path = \`\${user.id}/\${Date.now()}-\${file.name}\`;
      const { error: upErr } = await supabase.storage.from('vehicles').upload(path, file);
      if (!upErr) {
        const { data: urlData } = supabase.storage.from('vehicles').getPublicUrl(path);
        await supabase.from('vehicle_images').insert({
          vehicle_id: vehicle.id,
          url: urlData.publicUrl,
          is_primary: i === 0,
        });
      }
    }

    router.push('/veiculos');
  };

  return (
    <div className="container max-w-2xl py-8">
      <h1 className="text-2xl font-bold mb-6">Cadastrar Veículo</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <input placeholder="Marca" value={form.brand}
            onChange={e => setForm({...form, brand: e.target.value})} required
            className="border rounded-lg px-4 py-2" />
          <input placeholder="Modelo" value={form.model}
            onChange={e => setForm({...form, model: e.target.value})} required
            className="border rounded-lg px-4 py-2" />
          <input type="number" placeholder="Ano" value={form.year}
            onChange={e => setForm({...form, year: e.target.value})} required
            className="border rounded-lg px-4 py-2" />
          <input type="number" placeholder="KM" value={form.mileage}
            onChange={e => setForm({...form, mileage: e.target.value})}
            className="border rounded-lg px-4 py-2" />
          <input type="number" placeholder="Preço (R$)" value={form.price}
            onChange={e => setForm({...form, price: e.target.value})}
            className="border rounded-lg px-4 py-2" />
          <input placeholder="Cor" value={form.color}
            onChange={e => setForm({...form, color: e.target.value})}
            className="border rounded-lg px-4 py-2" />
        </div>
        <select value={form.fuel_type}
          onChange={e => setForm({...form, fuel_type: e.target.value})}
          className="w-full border rounded-lg px-4 py-2">
          <option value="flex">Flex</option>
          <option value="gasolina">Gasolina</option>
          <option value="etanol">Etanol</option>
          <option value="diesel">Diesel</option>
          <option value="eletrico">Elétrico</option>
          <option value="hibrido">Híbrido</option>
        </select>
        <select value={form.transmission}
          onChange={e => setForm({...form, transmission: e.target.value})}
          className="w-full border rounded-lg px-4 py-2">
          <option value="manual">Manual</option>
          <option value="automatico">Automático</option>
          <option value="cvt">CVT</option>
        </select>
        <textarea placeholder="Descrição" value={form.description}
          onChange={e => setForm({...form, description: e.target.value})}
          className="w-full border rounded-lg px-4 py-2 h-24" />
        <input placeholder="Cidade" value={form.city}
          onChange={e => setForm({...form, city: e.target.value})}
          className="w-full border rounded-lg px-4 py-2" />
        <input type="file" accept="image/*" multiple
          onChange={e => setImages(Array.from(e.target.files || []))}
          className="w-full" />
        <button type="submit" disabled={loading}
          className="w-full bg-green-700 text-white py-3 rounded-lg font-semibold">
          {loading ? 'Cadastrando...' : 'Cadastrar Veículo'}
        </button>
      </form>
    </div>
  );
}


// ============================================
// ARQUIVO: src/app/api/chat/route.ts
// API Route para o chatbot IA (substitui Edge Function)
// ============================================
import { NextRequest, NextResponse } from 'next/server';

const SYSTEM_PROMPT = \`Você é o assistente virtual do i-tudo, uma plataforma brasileira de marketplace, vagas de emprego, banco de talentos e venda de veículos. Responda sempre em português do Brasil.\`;

export async function POST(req: NextRequest) {
  const { messages } = await req.json();

  // Substitua pela sua API de IA preferida (OpenAI, Google, etc)
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': \`Bearer \${process.env.OPENAI_API_KEY}\`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
      stream: true,
    }),
  });

  // Retornar stream SSE
  return new NextResponse(response.body, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}


// ============================================
// ARQUIVO: src/hooks/useAuth.ts
// Hook de autenticação para Client Components
// ============================================
'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@supabase/supabase-js';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      if (data.user) {
        supabase.from('user_roles')
          .select('role')
          .eq('user_id', data.user.id)
          .eq('role', 'admin')
          .maybeSingle()
          .then(({ data: role }) => setIsAdmin(!!role));
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
    window.location.href = '/';
  };

  return { user, isAdmin, loading, signOut };
}


// ============================================
// ARQUIVO: src/components/ShareButtons.tsx
// Compartilhamento social (Client Component)
// ============================================
'use client';
import { useState } from 'react';
import { Share2, MessageCircle, Copy, Check } from 'lucide-react';

interface ShareButtonsProps {
  title: string;
  description: string;
  price?: number;
  url: string;
}

export function ShareButtons({ title, description, price, url }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const priceText = price
    ? '\\n💰 ' + new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price)
    : '';
  const shareText = title + priceText + '\\n\\n' + description.slice(0, 200);

  const shareToWhatsApp = () => {
    window.open(\`https://wa.me/?text=\${encodeURIComponent(shareText + '\\n\\n' + url)}\`, '_blank');
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex gap-2">
      <button onClick={shareToWhatsApp}
        className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
        <MessageCircle size={18} /> WhatsApp
      </button>
      <button onClick={copyLink}
        className="flex items-center gap-2 border px-4 py-2 rounded-lg hover:bg-gray-100">
        {copied ? <Check size={18} /> : <Copy size={18} />}
        {copied ? 'Copiado!' : 'Copiar link'}
      </button>
    </div>
  );
}


// ============================================
// ARQUIVO: src/components/ChatBot.tsx
// Chatbot IA flutuante (Client Component)
// ============================================
'use client';
import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, Loader2 } from 'lucide-react';

type Msg = { role: 'user' | 'assistant'; content: string };

export function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    { role: 'assistant', content: 'Olá! 👋 Sou o assistente do **i-tudo**. Como posso ajudar?' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg: Msg = { role: 'user', content: input.trim() };
    const allMessages = [...messages, userMsg];
    setMessages(allMessages);
    setInput('');
    setLoading(true);

    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: allMessages }),
      });

      const reader = resp.body!.getReader();
      const decoder = new TextDecoder();
      let text = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        for (const line of chunk.split('\\n')) {
          if (!line.startsWith('data: ') || line.includes('[DONE]')) continue;
          try {
            const parsed = JSON.parse(line.slice(6));
            const content = parsed.choices?.[0]?.delta?.content || '';
            text += content;
            setMessages(prev => {
              const last = prev[prev.length - 1];
              if (last?.role === 'assistant' && prev.length > allMessages.length) {
                return prev.map((m, i) => i === prev.length - 1 ? { ...m, content: text } : m);
              }
              return [...prev, { role: 'assistant', content: text }];
            });
          } catch {}
        }
      }
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Erro. Tente novamente.' }]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <button onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full bg-green-700 text-white shadow-lg flex items-center justify-center hover:bg-green-800">
        <MessageCircle size={24} />
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 w-[360px] h-[500px] bg-white border rounded-2xl shadow-xl flex flex-col overflow-hidden">
      <div className="bg-green-700 text-white px-4 py-3 flex items-center justify-between">
        <span className="font-semibold flex items-center gap-2"><Bot size={20} /> Assistente iTudo</span>
        <button onClick={() => setIsOpen(false)}><X size={18} /></button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, i) => (
          <div key={i} className={\`flex \${msg.role === 'user' ? 'justify-end' : 'justify-start'}\`}>
            <div className={\`max-w-[80%] px-3 py-2 rounded-xl text-sm \${
              msg.role === 'user' ? 'bg-green-700 text-white' : 'bg-gray-100'
            }\`}>{msg.content}</div>
          </div>
        ))}
        {loading && <Loader2 className="animate-spin text-gray-400" size={20} />}
        <div ref={endRef} />
      </div>
      <div className="border-t p-3 flex gap-2">
        <input value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Digite sua dúvida..." disabled={loading}
          className="flex-1 border rounded-lg px-3 py-2 text-sm" />
        <button onClick={send} disabled={loading || !input.trim()}
          className="bg-green-700 text-white px-3 py-2 rounded-lg">
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}


// ============================================
// ARQUIVO: next.config.mjs
// Configuração do Next.js
// ============================================
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'ydafaawlriqthflbgkrh.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
};

export default nextConfig;


// ============================================
// ARQUIVO: tailwind.config.ts (Next.js)
// ============================================
import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'hsl(153, 100%, 20%)',
          foreground: 'hsl(60, 9.1%, 97.8%)',
        },
      },
    },
  },
  plugins: [],
};

export default config;


// ============================================
// ESTRUTURA DE PASTAS FINAL (Next.js App Router)
// ============================================
/*
itudo-nextjs/
├── .env.local
├── next.config.mjs
├── tailwind.config.ts
├── package.json
├── public/
│   ├── favicon.ico
│   ├── og-image.png
│   ├── pwa-192x192.png
│   └── pwa-512x512.png
├── src/
│   ├── middleware.ts
│   ├── lib/supabase/
│   │   ├── client.ts          (browser)
│   │   └── server.ts          (SSR)
│   ├── hooks/
│   │   └── useAuth.ts
│   ├── providers/
│   │   └── QueryProvider.tsx
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   └── Footer.tsx
│   │   ├── HomeClient.tsx
│   │   ├── MarketplaceClient.tsx
│   │   ├── ListingDetailClient.tsx
│   │   ├── VehiclesClient.tsx
│   │   ├── VehicleDetailClient.tsx
│   │   ├── JobsClient.tsx
│   │   ├── CandidatesClient.tsx
│   │   ├── ShareButtons.tsx
│   │   └── ChatBot.tsx
│   └── app/
│       ├── layout.tsx
│       ├── page.tsx              (Home)
│       ├── globals.css
│       ├── auth/page.tsx
│       ├── marketplace/page.tsx
│       ├── anuncio/[id]/page.tsx
│       ├── veiculos/page.tsx
│       ├── veiculo/[id]/page.tsx
│       ├── vagas/page.tsx
│       ├── candidatos/page.tsx
│       ├── novo-anuncio/page.tsx
│       ├── novo-veiculo/page.tsx
│       ├── admin/page.tsx
│       └── api/chat/route.ts
*/`,
  },
];

export default function AdminTechDocs() {
  const navigate = useNavigate();
  const { isAdmin, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      navigate('/');
    }
  }, [isAdmin, authLoading, navigate]);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: `${label} copiado!`, description: 'Conteúdo copiado para a área de transferência.' });
  };

  const exportAll = () => {
    const fullExport = techSections.map(s => 
      `${'='.repeat(60)}\n${s.title.toUpperCase()}\n${s.description}\nLinguagem: ${s.language}\n${'='.repeat(60)}\n\n${s.code}`
    ).join('\n\n\n');

    const blob = new Blob([fullExport], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `itudo-ficha-tecnica-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Exportado!', description: 'Arquivo baixado com sucesso.' });
  };

  const exportSection = (section: TechSection) => {
    const content = `// ${section.title}\n// ${section.description}\n// Linguagem: ${section.language}\n\n${section.code}`;
    const ext = section.language === 'sql' ? 'sql' : section.language === 'html' ? 'html' : section.language === 'css' ? 'css' : section.language === 'typescript' ? 'ts' : section.language === 'json' ? 'json' : 'txt';
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `itudo-${section.id}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: `${section.title} exportado!` });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container py-8">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" onClick={() => navigate('/admin')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-display font-bold">Ficha Técnica</h1>
            <p className="text-muted-foreground">Documentação completa, códigos e exportação do projeto iTudo</p>
          </div>
          <Button onClick={exportAll} className="gap-2">
            <Download className="h-4 w-4" />
            Exportar Tudo
          </Button>
        </div>

        {/* Timeline */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GitBranch className="h-5 w-5 text-primary" />
              Histórico de Melhorias
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {projectTimeline.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-start gap-3"
                >
                  <div className="mt-1 flex-shrink-0">
                    <CheckCircle className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <span className="font-semibold text-sm">{item.date}</span>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Tech Sections */}
        <Tabs defaultValue="stack">
          <TabsList className="flex flex-wrap h-auto gap-1 mb-6">
            {techSections.map((s) => (
              <TabsTrigger key={s.id} value={s.id} className="gap-2 text-xs sm:text-sm">
                {s.icon}
                <span className="hidden sm:inline">{s.title}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {techSections.map((section) => (
            <TabsContent key={section.id} value={section.id}>
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {section.icon}
                        {section.title}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">{section.description}</p>
                    </div>
                    <div className="flex gap-2">
                      <Badge variant="outline">{section.language.toUpperCase()}</Badge>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="gap-1"
                        onClick={() => copyToClipboard(section.code, section.title)}
                      >
                        <Copy className="h-3 w-3" />
                        Copiar
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="gap-1"
                        onClick={() => exportSection(section)}
                      >
                        <Download className="h-3 w-3" />
                        Baixar
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="relative">
                    <pre className="bg-muted rounded-lg p-4 overflow-x-auto text-sm leading-relaxed max-h-[600px] overflow-y-auto">
                      <code>{section.code}</code>
                    </pre>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>
      </main>
    </div>
  );
}
