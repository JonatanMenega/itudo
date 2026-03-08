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
import { Loader2, Upload, X, Car, ShieldCheck, Search, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 40 }, (_, i) => currentYear + 1 - i);

const vehicleSchema = z.object({
  plate: z.string().min(7, 'Informe a placa do veículo').max(8),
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

export default function NewVehicle() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [selectedOptionals, setSelectedOptionals] = useState<string[]>([]);
  const [processingImages, setProcessingImages] = useState(false);
  const [platesBlurred, setPlatesBlurred] = useState<number[]>([]);

  // Plate check state
  const [plateChecking, setPlateChecking] = useState(false);
  const [plateResult, setPlateResult] = useState<{
    approved: boolean;
    reason: string;
    details: string;
    vehicleInfo?: { brand: string; model: string; year: string; color: string; city: string; region: string };
  } | null>(null);
  const [plateChecked, setPlateChecked] = useState(false);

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
      plate: '', brand: '', model: '', year: '', version: '', mileage: '',
      color: '', fuel_type: '', transmission: '', body_type: '',
      price: '', description: '', city: '', region: '',
    },
  });

  const handlePlateCheck = async () => {
    const plate = form.getValues('plate')?.replace(/[-\s]/g, '').toUpperCase();
    if (!plate || plate.length < 7) {
      toast({ title: 'Placa inválida', description: 'Informe a placa no formato ABC1234 ou ABC1D23', variant: 'destructive' });
      return;
    }

    setPlateChecking(true);
    setPlateResult(null);
    setPlateChecked(false);
    toast({ title: '🔍 Consultando placa...', description: 'Verificando dados e restrições do veículo' });

    try {
      const { data, error } = await supabase.functions.invoke('check-plate', {
        body: { plate },
      });

      if (error) throw error;

      if (data?.success) {
        setPlateResult({
          approved: data.approved,
          reason: data.reason,
          details: data.details,
          vehicleInfo: data.vehicleInfo,
        });
        setPlateChecked(true);

        // Auto-fill form with vehicle data
        const info = data.vehicleInfo;
        if (info) {
          if (info.brand) {
            // Try to match brand from our list
            const matchedBrand = VEHICLE_BRANDS.find(
              b => info.brand.toLowerCase().includes(b.toLowerCase()) ||
                   b.toLowerCase().includes(info.brand.split('/')[0]?.toLowerCase()?.trim())
            );
            if (matchedBrand) form.setValue('brand', matchedBrand);
          }
          if (info.model) {
            // Extract model from "BRAND/MODEL" format
            const modelPart = info.model.includes('/') ? info.model.split('/').slice(1).join('/').trim() : info.model;
            form.setValue('model', modelPart || info.model);
          }
          if (info.year) {
            const yearStr = String(info.year).slice(0, 4);
            if (years.includes(parseInt(yearStr))) {
              form.setValue('year', yearStr);
            }
          }
          if (info.color) {
            const matchedColor = VEHICLE_COLORS.find(
              c => info.color.toLowerCase().includes(c.toLowerCase())
            );
            if (matchedColor) form.setValue('color', matchedColor);
          }
          if (info.city) form.setValue('city', info.city);
          if (info.region) form.setValue('region', info.region);
        }

        if (data.approved) {
          toast({ title: '✅ Veículo aprovado!', description: data.reason || 'Sem restrições encontradas' });
        } else {
          toast({ title: '❌ Veículo com restrições', description: data.reason || 'Foram encontradas restrições', variant: 'destructive' });
        }
      } else {
        throw new Error(data?.error || 'Erro na consulta');
      }
    } catch (err: any) {
      console.error('Plate check error:', err);
      setPlateResult({ approved: false, reason: 'Erro ao consultar a placa', details: err.message || '' });
      setPlateChecked(true);
      toast({ title: 'Erro na consulta', description: 'Não foi possível verificar a placa. Tente novamente.', variant: 'destructive' });
    } finally {
      setPlateChecking(false);
    }
  };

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

  const onSubmit = async (data: VehicleFormData) => {
    if (!user) { navigate('/auth'); return; }
    if (!plateChecked || !plateResult?.approved) {
      toast({ title: 'Verificação obrigatória', description: 'Consulte a placa e aguarde a aprovação antes de anunciar.', variant: 'destructive' });
      return;
    }
    setIsSubmitting(true);

    try {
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
          cautelar_verified: true,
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
      navigate('/auto');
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
                    <CardDescription>Digite a placa para começar — a IA verifica tudo automaticamente</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                    {/* PLATE CHECK - First step */}
                    <Card className="border-primary/30 bg-primary/5">
                      <CardContent className="pt-4 pb-4">
                        <div className="flex items-start gap-3">
                          <div className="p-2 rounded-lg bg-primary/10">
                            <Search className="h-5 w-5 text-primary" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-sm flex items-center gap-1.5 mb-1">
                              🔍 Consulta Automática por Placa
                            </h3>
                            <p className="text-xs text-muted-foreground mb-3">
                              Digite a placa do veículo. A IA consultará automaticamente os dados e verificará se há restrições, bloqueios ou embaraços.
                            </p>

                            <div className="flex gap-2">
                              <FormField control={form.control} name="plate" render={({ field }) => (
                                <FormItem className="flex-1">
                                  <FormControl>
                                    <Input
                                      placeholder="ABC1D23 ou ABC1234"
                                      maxLength={8}
                                      className="uppercase text-lg font-mono tracking-widest h-12 text-center border-2"
                                      {...field}
                                      onChange={(e) => {
                                        const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
                                        field.onChange(val);
                                        // Reset check if plate changes
                                        if (plateChecked) {
                                          setPlateChecked(false);
                                          setPlateResult(null);
                                        }
                                      }}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )} />
                              <Button
                                type="button"
                                onClick={handlePlateCheck}
                                disabled={plateChecking || (form.watch('plate')?.length || 0) < 7}
                                className="h-12 px-6 gap-2"
                              >
                                {plateChecking ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Search className="h-4 w-4" />
                                )}
                                {plateChecking ? 'Consultando...' : 'Consultar'}
                              </Button>
                            </div>

                            {/* Plate Check Status */}
                            {plateChecking && (
                              <motion.div
                                initial={{ opacity: 0, y: -5 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex items-center gap-2 p-3 rounded-md bg-primary/10 border border-primary/20 mt-3"
                              >
                                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                                <span className="text-xs font-medium text-primary">🤖 IA consultando dados do veículo e verificando restrições...</span>
                              </motion.div>
                            )}

                            {plateResult?.approved && (
                              <motion.div
                                initial={{ opacity: 0, y: -5 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="p-3 rounded-md bg-green-100/60 dark:bg-green-900/30 border border-green-300/50 mt-3"
                              >
                                <div className="flex items-center gap-2">
                                  <ShieldCheck className="h-5 w-5 text-green-600" />
                                  <div>
                                    <p className="text-sm font-semibold text-green-800 dark:text-green-300">✅ Veículo aprovado — sem restrições!</p>
                                    <p className="text-xs text-green-700 dark:text-green-400">{plateResult.reason}</p>
                                  </div>
                                </div>
                                {plateResult.details && plateResult.details !== plateResult.reason && (
                                  <p className="text-xs text-green-600 dark:text-green-500 mt-1 ml-7">{plateResult.details}</p>
                                )}
                              </motion.div>
                            )}

                            {plateResult && !plateResult.approved && (
                              <motion.div
                                initial={{ opacity: 0, y: -5 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="p-3 rounded-md bg-red-100/60 dark:bg-red-900/30 border border-red-300/50 mt-3"
                              >
                                <div className="flex items-start gap-2">
                                  <AlertTriangle className="h-5 w-5 text-destructive mt-0.5" />
                                  <div>
                                    <p className="text-sm font-semibold text-red-800 dark:text-red-300">❌ Veículo com restrições</p>
                                    <p className="text-xs text-red-700 dark:text-red-400">{plateResult.reason}</p>
                                    {plateResult.details && plateResult.details !== plateResult.reason && (
                                      <p className="text-xs text-red-600 dark:text-red-500 mt-1">{plateResult.details}</p>
                                    )}
                                    <p className="text-xs text-red-600 dark:text-red-500 mt-2 font-medium">
                                      Não é possível anunciar veículos com restrições.
                                    </p>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Rest of form - only show after plate check */}
                    {plateChecked && plateResult?.approved && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="space-y-6"
                      >
                        <div className="flex items-center gap-2 p-2 rounded-md bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800">
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                          <span className="text-xs font-medium text-green-700 dark:text-green-400">
                            Dados preenchidos automaticamente pela consulta. Confira e complete o que faltar.
                          </span>
                        </div>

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

                        <Button type="submit" className="w-full h-12 text-lg gap-2" disabled={isSubmitting}>
                          {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Car className="h-5 w-5" />}
                          {isSubmitting ? 'Publicando...' : 'Publicar Veículo'}
                        </Button>
                      </motion.div>
                    )}

                    {/* Show message if plate rejected */}
                    {plateChecked && plateResult && !plateResult.approved && (
                      <div className="text-center py-4">
                        <p className="text-sm text-muted-foreground">
                          Resolva as pendências do veículo e tente novamente com outra placa.
                        </p>
                      </div>
                    )}
                  </form>
                </Form>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
