import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import {
  VEHICLE_BRANDS, VEHICLE_COLORS, FUEL_TYPES,
  TRANSMISSIONS, BODY_TYPES, OPTIONAL_FEATURES,
} from '@/types/vehicles';
import { Loader2, Upload, X, Car, ShieldCheck, Search, ExternalLink, AlertTriangle, HelpCircle, CheckCircle2, Circle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { SharePostDialog } from '@/components/SharePostDialog';

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 40 }, (_, i) => currentYear + 1 - i);

const vehicleSchema = z.object({
  brand: z.string().min(1, 'Selecione a marca'),
  model: z.string().min(1, 'Informe o modelo').max(100),
  year: z.string().min(1, 'Selecione o ano'),
  version: z.string().max(100).optional(),
  mileage: z.string().optional(),
  color: z.string().optional(),
  fuel_type: z.string().optional(),
  transmission: z.string().optional(),
  body_type: z.string().optional(),
  price: z.string().optional(),
  description: z.string().max(3000).optional(),
  city: z.string().max(100).optional(),
  region: z.string().max(2).optional(),
});

type VehicleFormData = z.infer<typeof vehicleSchema>;

const CAUTELAR_STEPS = [
  {
    step: 1,
    title: 'Acesse um site de consulta veicular',
    description: 'Clique em um dos links abaixo para consultar a situação do veículo gratuitamente.',
  },
  {
    step: 2,
    title: 'Digite a placa do veículo',
    description: 'No site de consulta, informe a placa do veículo que deseja anunciar.',
  },
  {
    step: 3,
    title: 'Verifique o resultado da pesquisa',
    description: 'Analise se o veículo está "Regular", "Sem restrições" ou "Nada consta".',
  },
  {
    step: 4,
    title: 'Tire um print/screenshot do resultado',
    description: 'Faça um print da tela mostrando o resultado da pesquisa e envie abaixo para receber o selo ✅.',
  },
];

export default function NewVehicle() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [createdVehicleId, setCreatedVehicleId] = useState('');
  const [createdVehicleTitle, setCreatedVehicleTitle] = useState('');
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [selectedOptionals, setSelectedOptionals] = useState<string[]>([]);
  const [processingImages, setProcessingImages] = useState(false);
  const [platesBlurred, setPlatesBlurred] = useState<number[]>([]);
  const [cautelarFile, setCautelarFile] = useState<File | null>(null);
  const [cautelarPreview, setCautelarPreview] = useState<string | null>(null);
  const [cautelarVerifying, setCautelarVerifying] = useState(false);
  const [cautelarResult, setCautelarResult] = useState<{ approved: boolean; reason: string; details: string } | null>(null);
  const [currentGuideStep, setCurrentGuideStep] = useState(0);

  const fileToBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const coverPlatesOnCanvas = async (
    file: File,
    plates: Array<{ x: number; y: number; width: number; height: number }>
  ): Promise<{ file: File; preview: string; hadPlates: boolean }> => {
    return new Promise((resolve) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0);

        if (plates.length > 0) {
          plates.forEach((plate) => {
            const px = (plate.x / 100) * img.width;
            const py = (plate.y / 100) * img.height;
            const pw = (plate.width / 100) * img.width;
            const ph = (plate.height / 100) * img.height;
            const expandX = pw * 0.4;
            const expandY = ph * 0.4;
            const coverX = Math.max(0, px - expandX);
            const coverY = Math.max(0, py - expandY);
            const coverW = Math.min(img.width - coverX, pw + expandX * 2);
            const coverH = Math.min(img.height - coverY, ph + expandY * 2);

            ctx.fillStyle = '#1a1a1a';
            ctx.beginPath();
            const radius = Math.min(coverW, coverH) * 0.12;
            ctx.moveTo(coverX + radius, coverY);
            ctx.lineTo(coverX + coverW - radius, coverY);
            ctx.quadraticCurveTo(coverX + coverW, coverY, coverX + coverW, coverY + radius);
            ctx.lineTo(coverX + coverW, coverY + coverH - radius);
            ctx.quadraticCurveTo(coverX + coverW, coverY + coverH, coverX + coverW - radius, coverY + coverH);
            ctx.lineTo(coverX + radius, coverY + coverH);
            ctx.quadraticCurveTo(coverX, coverY + coverH, coverX, coverY + coverH - radius);
            ctx.lineTo(coverX, coverY + radius);
            ctx.quadraticCurveTo(coverX, coverY, coverX + radius, coverY);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#333333';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = '#ffffff';
            const fontSize = Math.max(12, Math.min(coverH * 0.35, 24));
            ctx.font = `bold ${fontSize}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('🔒 PLACA PROTEGIDA', coverX + coverW / 2, coverY + coverH / 2);
          });
        }

        canvas.toBlob((blob) => {
          if (blob) {
            const processedFile = new File([blob], file.name, { type: 'image/jpeg' });
            const preview = canvas.toDataURL('image/jpeg', 0.9);
            resolve({ file: processedFile, preview, hadPlates: plates.length > 0 });
          } else {
            resolve({ file, preview: url, hadPlates: false });
          }
        }, 'image/jpeg', 0.9);

        URL.revokeObjectURL(url);
      };
      img.src = url;
    });
  };

  const processImageForPlates = useCallback(async (file: File, index: number) => {
    try {
      const base64 = await fileToBase64(file);
      const { data, error } = await supabase.functions.invoke('blur-plate', {
        body: { imageBase64: base64, mimeType: file.type },
      });
      if (error) {
        console.error('Plate detection error:', error);
        return { file, preview: URL.createObjectURL(file), hadPlates: false };
      }
      const plates = data?.plates || [];
      if (plates.length > 0) {
        return await coverPlatesOnCanvas(file, plates);
      }
      return { file, preview: URL.createObjectURL(file), hadPlates: false };
    } catch (err) {
      console.error('Image processing error:', err);
      return { file, preview: URL.createObjectURL(file), hadPlates: false };
    }
  }, []);

  const form = useForm<VehicleFormData>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: {
      brand: '', model: '', year: '', version: '', mileage: '',
      color: '', fuel_type: '', transmission: '', body_type: '',
      price: '', description: '', city: '', region: '',
    },
  });

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (images.length + files.length > 10) {
      toast({ title: 'Máximo de 10 fotos permitido', variant: 'destructive' });
      return;
    }
    setProcessingImages(true);
    toast({ title: '🔍 Analisando fotos...', description: 'Detectando e cobrindo placas automaticamente' });
    const results = await Promise.all(
      files.map((file, i) => processImageForPlates(file, images.length + i))
    );
    const newFiles = results.map(r => r.file);
    const newPreviews = results.map(r => r.preview);
    const blurredIndices = results
      .map((r, i) => (r.hadPlates ? images.length + i : -1))
      .filter(i => i >= 0);
    setImages(prev => [...prev, ...newFiles]);
    setImagePreviews(prev => [...prev, ...newPreviews]);
    setPlatesBlurred(prev => [...prev, ...blurredIndices]);
    setProcessingImages(false);
    const platesFound = results.filter(r => r.hadPlates).length;
    if (platesFound > 0) {
      toast({ title: `🛡️ ${platesFound} placa(s) protegida(s)!`, description: 'As placas foram cobertas automaticamente para sua segurança' });
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
    setPlatesBlurred(prev => prev.filter(i => i !== index).map(i => (i > index ? i - 1 : i)));
  };

  const toggleOptional = (opt: string) => {
    setSelectedOptionals(prev =>
      prev.includes(opt) ? prev.filter(o => o !== opt) : [...prev, opt]
    );
  };

  const handleCautelarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: 'Arquivo muito grande', description: 'Máximo 10MB', variant: 'destructive' });
      return;
    }
    setCautelarFile(file);
    setCautelarResult(null);

    if (file.type.startsWith('image/')) {
      setCautelarPreview(URL.createObjectURL(file));
    } else {
      setCautelarPreview(null);
    }

    // Advance guide to final step
    setCurrentGuideStep(4);

    // Trigger AI verification
    setCautelarVerifying(true);
    toast({ title: '🤖 IA analisando cautelar...', description: 'Verificando se o veículo está livre de restrições em tempo real' });

    try {
      const base64 = await fileToBase64(file);
      const { data, error } = await supabase.functions.invoke('verify-cautelar', {
        body: { imageBase64: base64, mimeType: file.type, fileName: file.name },
      });

      if (error) throw error;

      if (data?.success) {
        setCautelarResult({ approved: data.approved, reason: data.reason, details: data.details });
        if (data.approved) {
          toast({ title: '✅ Cautelar aprovada pela IA!', description: data.reason || 'Veículo sem restrições — selo liberado' });
        } else {
          toast({ title: '⚠️ Cautelar com ressalvas', description: data.reason || 'Veículo pode ter restrições', variant: 'destructive' });
        }
      } else {
        throw new Error(data?.error || 'Erro na verificação');
      }
    } catch (err: any) {
      console.error('Cautelar verification error:', err);
      setCautelarResult({ approved: false, reason: 'Erro ao analisar. Tente enviar outra imagem mais nítida.', details: err.message || '' });
      toast({ title: 'Erro na verificação', description: 'Não foi possível analisar. Tente outra imagem ou publique sem o selo.', variant: 'destructive' });
    } finally {
      setCautelarVerifying(false);
    }
  };

  const onSubmit = async (data: VehicleFormData) => {
    if (!user) { navigate('/auth'); return; }
    setIsSubmitting(true);

    try {
      let cautelarPublicUrl = null;

      // Upload cautelar doc if provided
      if (cautelarFile) {
        const cautelarExt = cautelarFile.name.split('.').pop();
        const cautelarPath = `cautelares/${user.id}/${Date.now()}.${cautelarExt}`;
        const { error: cautelarUploadError } = await supabase.storage
          .from('vehicles')
          .upload(cautelarPath, cautelarFile);
        if (cautelarUploadError) throw cautelarUploadError;
        const { data: urlData } = supabase.storage
          .from('vehicles')
          .getPublicUrl(cautelarPath);
        cautelarPublicUrl = urlData.publicUrl;
      }

      const { data: vehicle, error } = await supabase
        .from('vehicles')
        .insert({
          user_id: user.id,
          brand: data.brand,
          model: data.model,
          year: parseInt(data.year),
          version: data.version || null,
          mileage: data.mileage ? parseInt(data.mileage) : null,
          color: data.color || null,
          fuel_type: data.fuel_type || null,
          transmission: data.transmission || null,
          body_type: data.body_type || null,
          optional_features: selectedOptionals,
          price: data.price ? parseFloat(data.price) : null,
          description: data.description || null,
          city: data.city || null,
          region: data.region || null,
          cautelar_url: cautelarPublicUrl,
          cautelar_verified: cautelarResult?.approved ?? false,
        })
        .select()
        .single();

      if (error) throw error;

      // Upload images
      for (let i = 0; i < images.length; i++) {
        const file = images[i];
        const fileExt = file.name.split('.').pop();
        const fileName = `${vehicle.id}/${Date.now()}-${i}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('vehicles')
          .upload(fileName, file);
        if (uploadError) { console.error('Upload error:', uploadError); continue; }
        const { data: publicUrl } = supabase.storage
          .from('vehicles')
          .getPublicUrl(fileName);
        await supabase.from('vehicle_images').insert({
          vehicle_id: vehicle.id,
          url: publicUrl.publicUrl,
          is_primary: i === 0,
        });
      }

      toast({ title: 'Veículo anunciado com sucesso!' });
      setCreatedVehicleId(vehicle.id);
      setCreatedVehicleTitle(`${data.brand} ${data.model} ${data.year}`);
      setShareDialogOpen(true);
    } catch (err: any) {
      toast({ title: 'Erro ao criar anúncio', description: err.message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) { navigate('/auth'); return null; }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 py-8">
        <div className="container max-w-2xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Car className="h-8 w-8 text-primary" />
                  <div>
                    <CardTitle className="text-2xl">Anunciar Veículo</CardTitle>
                    <CardDescription>Cadastro rápido em poucos passos — 100% gratuito!</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                    {/* Brand & Model */}
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="brand" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Marca *</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger></FormControl>
                            <SelectContent>
                              {VEHICLE_BRANDS.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="model" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Modelo *</FormLabel>
                          <FormControl><Input placeholder="Ex: Civic, Onix, CG 160" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>

                    {/* Year & Version */}
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="year" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Ano *</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Ano" /></SelectTrigger></FormControl>
                            <SelectContent>
                              {years.map(y => <SelectItem key={y} value={y.toString()}>{y}</SelectItem>)}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="version" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Versão</FormLabel>
                          <FormControl><Input placeholder="Ex: LX, Turbo, Sport" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>

                    {/* KM & Color */}
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="mileage" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Quilometragem (KM)</FormLabel>
                          <FormControl><Input type="number" placeholder="Ex: 45000" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="color" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Cor</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger></FormControl>
                            <SelectContent>
                              {VEHICLE_COLORS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>

                    {/* Fuel, Transmission, Body */}
                    <div className="grid grid-cols-3 gap-4">
                      <FormField control={form.control} name="fuel_type" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Combustível</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Tipo" /></SelectTrigger></FormControl>
                            <SelectContent>
                              {FUEL_TYPES.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="transmission" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Câmbio</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Tipo" /></SelectTrigger></FormControl>
                            <SelectContent>
                              {TRANSMISSIONS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="body_type" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Carroceria</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Tipo" /></SelectTrigger></FormControl>
                            <SelectContent>
                              {BODY_TYPES.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>

                    {/* Price */}
                    <FormField control={form.control} name="price" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Preço (R$)</FormLabel>
                        <FormControl><Input type="number" placeholder="Ex: 75000" step="0.01" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />

                    {/* Optionals */}
                    <div>
                      <FormLabel>Opcionais</FormLabel>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                        {OPTIONAL_FEATURES.map(opt => (
                          <label
                            key={opt}
                            className="flex items-center gap-2 p-2 rounded-lg border cursor-pointer hover:bg-muted transition-colors text-sm"
                          >
                            <Checkbox
                              checked={selectedOptionals.includes(opt)}
                              onCheckedChange={() => toggleOptional(opt)}
                            />
                            {opt}
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Description */}
                    <FormField control={form.control} name="description" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Descrição</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Conte mais sobre o veículo: estado de conservação, revisões, IPVA pago..." className="min-h-28" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />

                    {/* Pesquisa Cautelar - AI Guided */}
                    <Card className="border-primary/30 bg-primary/5">
                      <CardContent className="pt-5 pb-5">
                        <div className="flex items-start gap-3 mb-4">
                          <div className="p-2 rounded-lg bg-primary/10">
                            <ShieldCheck className="h-5 w-5 text-primary" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-bold text-sm flex items-center gap-2">
                              🤖 Verificação Cautelar com IA
                              <Badge variant="outline" className="text-[10px] border-destructive/40 text-destructive">Obrigatório</Badge>
                            </h3>
                            <p className="text-xs text-muted-foreground mt-1">
                               A verificação cautelar é <strong>obrigatória</strong> para anunciar. Envie o print da pesquisa e a IA verifica automaticamente se o veículo está livre de restrições.
                            </p>
                          </div>
                        </div>

                        {/* Step-by-step guide */}
                        <div className="space-y-2 mb-4">
                          <p className="text-xs font-semibold text-primary flex items-center gap-1.5">
                            <HelpCircle className="h-3.5 w-3.5" />
                            Passo a passo para obter a cautelar:
                          </p>
                          {CAUTELAR_STEPS.map((step) => (
                            <div
                              key={step.step}
                              className={`flex items-start gap-2.5 p-2.5 rounded-lg border transition-all cursor-pointer ${
                                currentGuideStep >= step.step 
                                  ? 'bg-primary/10 border-primary/30' 
                                  : 'bg-background border-border hover:border-primary/20'
                              }`}
                              onClick={() => setCurrentGuideStep(step.step)}
                            >
                              {currentGuideStep >= step.step ? (
                                <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                              ) : (
                                <Circle className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                              )}
                              <div>
                                <p className="text-xs font-semibold">{step.title}</p>
                                <p className="text-[10px] text-muted-foreground">{step.description}</p>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Links para consulta */}
                        <div className="flex flex-wrap gap-2 mb-4">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="gap-1.5 text-xs border-primary/30 hover:bg-primary/10"
                            onClick={() => { setCurrentGuideStep(prev => Math.max(prev, 1)); window.open('https://www.consultaplacas.com.br/', '_blank'); }}
                          >
                            <ExternalLink className="h-3 w-3" />
                            Consulta Placas
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="gap-1.5 text-xs border-primary/30 hover:bg-primary/10"
                            onClick={() => { setCurrentGuideStep(prev => Math.max(prev, 1)); window.open('https://www.olhonocarro.com.br/', '_blank'); }}
                          >
                            <ExternalLink className="h-3 w-3" />
                            Olho no Carro
                          </Button>
                        </div>

                        {/* Upload cautelar (OPCIONAL) */}
                        <div className="border-2 border-dashed border-primary/30 rounded-lg p-3">
                         <p className="text-xs font-medium mb-2 flex items-center gap-1.5">
                            <Upload className="h-3.5 w-3.5" />
                            Envie o print da cautelar para publicar o veículo (obrigatório)
                          </p>
                          {cautelarFile ? (
                            <div className="space-y-3">
                              <div className="flex items-center gap-3">
                                {cautelarPreview ? (
                                  <img src={cautelarPreview} alt="Cautelar" className="h-20 w-28 object-cover rounded border" />
                                ) : (
                                  <div className="h-20 w-28 bg-muted rounded border flex items-center justify-center text-xs text-muted-foreground">
                                    📄 {cautelarFile.name.split('.').pop()?.toUpperCase()}
                                  </div>
                                )}
                                <div className="flex-1">
                                  <p className="text-xs font-medium truncate">{cautelarFile.name}</p>
                                  <p className="text-[10px] text-muted-foreground">{(cautelarFile.size / 1024).toFixed(0)} KB</p>
                                  <Button type="button" variant="ghost" size="sm" className="h-6 text-xs text-destructive mt-1 px-2" onClick={() => { setCautelarFile(null); setCautelarPreview(null); setCautelarResult(null); }}>
                                    <X className="h-3 w-3 mr-1" /> Remover
                                  </Button>
                                </div>
                                {cautelarVerifying && <Loader2 className="h-6 w-6 animate-spin text-primary" />}
                                {!cautelarVerifying && cautelarResult?.approved && <ShieldCheck className="h-6 w-6 text-green-600" />}
                                {!cautelarVerifying && cautelarResult && !cautelarResult.approved && <AlertTriangle className="h-6 w-6 text-amber-500" />}
                              </div>

                              {cautelarVerifying && (
                                <div className="flex items-center gap-2 p-2 rounded-md bg-primary/10 border border-primary/30">
                                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                                  <span className="text-xs font-medium text-primary">🤖 IA analisando documento em tempo real...</span>
                                </div>
                              )}
                              {cautelarResult?.approved && (
                                <div className="flex items-center gap-2 p-2 rounded-md bg-green-100/60 dark:bg-green-900/30 border border-green-300/50">
                                  <ShieldCheck className="h-4 w-4 text-green-600" />
                                  <div>
                                    <p className="text-xs font-semibold text-green-800 dark:text-green-300">✅ Cautelar aprovada — Selo liberado!</p>
                                    <p className="text-[10px] text-green-700 dark:text-green-400">{cautelarResult.reason}</p>
                                  </div>
                                </div>
                              )}
                       {cautelarResult && !cautelarResult.approved && (
                                <div className="flex items-start gap-2 p-2 rounded-md bg-amber-100/60 dark:bg-amber-900/30 border border-amber-300/50">
                                  <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5" />
                                  <div>
                                    <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">⚠️ Cautelar não aprovada</p>
                                    <p className="text-[10px] text-amber-700 dark:text-amber-400">{cautelarResult.reason}</p>
                                    <p className="text-[10px] text-muted-foreground mt-1">Envie outra imagem mais nítida ou consulte novamente. A cautelar aprovada é obrigatória para publicar.</p>
                                  </div>
                                </div>
                              )}
                            </div>
                          ) : (
                            <label className="flex items-center justify-center gap-2 p-4 cursor-pointer hover:bg-primary/5 rounded transition-colors">
                              <input type="file" accept="image/*" className="hidden" onChange={handleCautelarUpload} />
                              <Upload className="h-5 w-5 text-primary" />
                              <span className="text-xs text-primary font-medium">Clique para enviar print da cautelar</span>
                            </label>
                          )}
                        </div>

                       {!cautelarFile && (
                          <p className="text-[10px] text-destructive mt-2 text-center font-medium">
                            ⚠️ A verificação cautelar é obrigatória para publicar o veículo.
                          </p>
                        )}
                      </CardContent>
                    </Card>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="city" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Cidade</FormLabel>
                          <FormControl><Input placeholder="Sua cidade" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="region" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Estado</FormLabel>
                          <FormControl><Input placeholder="RS" maxLength={2} {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>

                    {/* Photos */}
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <FormLabel>📸 Fotos do veículo (máx. 10)</FormLabel>
                        <Badge variant="outline" className="text-xs gap-1 border-green-500/40 text-green-700">
                          <ShieldCheck className="h-3 w-3" /> Placas protegidas por IA
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">
                        A IA detecta e cobre automaticamente as placas dos veículos para proteger você contra golpes.
                      </p>
                      <div className="mt-2 flex flex-wrap gap-3">
                        {imagePreviews.map((preview, index) => (
                          <div key={index} className="relative w-24 h-24 rounded-lg overflow-hidden border shadow-sm">
                            <img src={preview} alt="" className="w-full h-full object-cover" />
                            {platesBlurred.includes(index) && (
                              <div className="absolute bottom-0 left-0 right-0 bg-green-600/90 text-white text-[9px] text-center py-0.5 font-medium">
                                🛡️ Placa protegida
                              </div>
                            )}
                            <Button type="button" variant="destructive" size="icon" className="absolute top-1 right-1 h-6 w-6" onClick={() => removeImage(index)}>
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                        {images.length < 10 && !processingImages && (
                          <label className="w-24 h-24 rounded-lg border-2 border-dashed border-muted-foreground/25 flex items-center justify-center cursor-pointer hover:border-primary transition-colors">
                            <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageChange} />
                            <Upload className="h-6 w-6 text-muted-foreground" />
                          </label>
                        )}
                        {processingImages && (
                          <div className="w-24 h-24 rounded-lg border-2 border-dashed border-primary/50 flex flex-col items-center justify-center gap-1 bg-primary/5">
                            <Loader2 className="h-5 w-5 animate-spin text-primary" />
                            <span className="text-[9px] text-primary font-medium">Analisando...</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {!cautelarResult?.approved && (
                      <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-center">
                        <p className="text-sm text-amber-800 dark:text-amber-300 font-medium">
                          🔒 Complete a verificação cautelar acima para liberar a publicação
                        </p>
                      </div>
                    )}
                    <Button type="submit" className="w-full h-12 text-lg gap-2" disabled={isSubmitting || cautelarVerifying || !cautelarResult?.approved}>
                      {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Car className="h-5 w-5" />}
                      {isSubmitting ? 'Publicando...' : cautelarVerifying ? 'Verificando cautelar...' : !cautelarResult?.approved ? '🔒 Cautelar obrigatória' : 'Publicar Veículo'}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>
      <SharePostDialog
        open={shareDialogOpen}
        onClose={() => { setShareDialogOpen(false); navigate('/auto'); }}
        sourceType="vehicle"
        sourceId={createdVehicleId}
        title={createdVehicleTitle}
      />
      <Footer />
    </div>
  );
}
