import { useState } from 'react';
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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useCategories } from '@/hooks/useListings';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { Loader2, Package, Briefcase, Upload, X, Video, Link as LinkIcon } from 'lucide-react';
import { SharePostDialog } from '@/components/SharePostDialog';

const listingSchema = z.object({
  title: z.string().min(5, 'Título deve ter pelo menos 5 caracteres').max(100),
  description: z.string().min(20, 'Descrição deve ter pelo menos 20 caracteres').max(2000),
  type: z.enum(['produto', 'servico']),
  category_id: z.string().min(1, 'Selecione uma categoria'),
  price: z.string().optional(),
  city: z.string().optional(),
  region: z.string().optional(),
});

type ListingFormData = z.infer<typeof listingSchema>;

export default function NewListing() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { data: categories } = useCategories();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [videoFiles, setVideoFiles] = useState<File[]>([]);
  const [videoPreviews, setVideoPreviews] = useState<string[]>([]);
  const [videoLinks, setVideoLinks] = useState<string[]>([]);
  const [newVideoLink, setNewVideoLink] = useState('');
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [createdListingId, setCreatedListingId] = useState('');
  const [createdListingTitle, setCreatedListingTitle] = useState('');

  const form = useForm<ListingFormData>({
    resolver: zodResolver(listingSchema),
    defaultValues: {
      title: '',
      description: '',
      type: 'produto',
      category_id: '',
      price: '',
      city: '',
      region: '',
    },
  });

  const selectedType = form.watch('type');
  const filteredCategories = categories?.filter(cat => cat.type === selectedType);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (images.length + files.length > 10) {
      toast({ title: 'Máximo de 10 imagens permitido', variant: 'destructive' });
      return;
    }

    const newImages = [...images, ...files];
    setImages(newImages);

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (videoFiles.length + files.length > 3) {
      toast({ title: 'Máximo de 3 vídeos permitido', variant: 'destructive' });
      return;
    }

    const maxSize = 50 * 1024 * 1024; // 50MB
    const validFiles = files.filter(f => {
      if (f.size > maxSize) {
        toast({ title: `${f.name} excede 50MB`, variant: 'destructive' });
        return false;
      }
      return true;
    });

    setVideoFiles(prev => [...prev, ...validFiles]);

    validFiles.forEach((file) => {
      const url = URL.createObjectURL(file);
      setVideoPreviews(prev => [...prev, url]);
    });
  };

  const removeVideo = (index: number) => {
    URL.revokeObjectURL(videoPreviews[index]);
    setVideoFiles(prev => prev.filter((_, i) => i !== index));
    setVideoPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const addVideoLink = () => {
    if (!newVideoLink.trim()) return;
    if (videoLinks.length >= 5) {
      toast({ title: 'Máximo de 5 links de vídeo', variant: 'destructive' });
      return;
    }
    setVideoLinks(prev => [...prev, newVideoLink.trim()]);
    setNewVideoLink('');
  };

  const removeVideoLink = (index: number) => {
    setVideoLinks(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: ListingFormData) => {
    if (!user) {
      navigate('/auth');
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Create listing
      const { data: listing, error: listingError } = await supabase
        .from('listings')
        .insert({
          user_id: user.id,
          title: data.title,
          description: data.description,
          type: data.type,
          category_id: data.category_id,
          price: data.price ? parseFloat(data.price) : null,
          city: data.city || null,
          region: data.region || null,
        })
        .select()
        .single();

      if (listingError) throw listingError;

      // 2. Upload images
      if (images.length > 0) {
        for (let i = 0; i < images.length; i++) {
          const file = images[i];
          const fileExt = file.name.split('.').pop();
          const fileName = `${listing.id}/${Date.now()}-${i}.${fileExt}`;

          const { error: uploadError } = await supabase.storage
            .from('listings')
            .upload(fileName, file);

          if (uploadError) {
            console.error('Upload error:', uploadError);
            continue;
          }

          const { data: publicUrl } = supabase.storage
            .from('listings')
            .getPublicUrl(fileName);

          await supabase.from('listing_images').insert({
            listing_id: listing.id,
            url: publicUrl.publicUrl,
            is_primary: i === 0,
          });
        }
      }

      // 3. Upload video files
      for (let i = 0; i < videoFiles.length; i++) {
        const file = videoFiles[i];
        const fileExt = file.name.split('.').pop();
        const fileName = `${listing.id}/video-${Date.now()}-${i}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('listings')
          .upload(fileName, file);

        if (uploadError) {
          console.error('Video upload error:', uploadError);
          continue;
        }

        const { data: publicUrl } = supabase.storage
          .from('listings')
          .getPublicUrl(fileName);

        await supabase.from('listing_videos').insert({
          listing_id: listing.id,
          url: publicUrl.publicUrl,
          video_type: 'upload',
        });
      }

      // 4. Save video links
      for (const link of videoLinks) {
        await supabase.from('listing_videos').insert({
          listing_id: listing.id,
          url: link,
          video_type: 'external',
        });
      }

      toast({ title: 'Anúncio criado com sucesso!' });
      setCreatedListingId(listing.id);
      setCreatedListingTitle(data.title);
      setShareDialogOpen(true);
    } catch (error: any) {
      toast({
        title: 'Erro ao criar anúncio',
        description: error.message,
        variant: 'destructive',
      });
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

  if (!isAuthenticated) {
    navigate('/auth');
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 py-8">
        <div className="container max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">Criar Novo Anúncio</CardTitle>
                <CardDescription>
                  Preencha os dados do seu produto ou serviço
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    {/* Type Selection */}
                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tipo</FormLabel>
                          <div className="grid grid-cols-2 gap-4">
                            <Button
                              type="button"
                              variant={field.value === 'produto' ? 'default' : 'outline'}
                              className="h-20 flex-col gap-2"
                              onClick={() => field.onChange('produto')}
                            >
                              <Package className="h-6 w-6" />
                              Produto
                            </Button>
                            <Button
                              type="button"
                              variant={field.value === 'servico' ? 'default' : 'outline'}
                              className="h-20 flex-col gap-2"
                              onClick={() => field.onChange('servico')}
                            >
                              <Briefcase className="h-6 w-6" />
                              Serviço
                            </Button>
                          </div>
                        </FormItem>
                      )}
                    />

                    {/* Title */}
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Título</FormLabel>
                          <FormControl>
                            <Input placeholder="Ex: iPhone 13 Pro Max 256GB" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Category */}
                    <FormField
                      control={form.control}
                      name="category_id"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Categoria</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione uma categoria" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {filteredCategories?.map((cat) => (
                                <SelectItem key={cat.id} value={cat.id}>
                                  {cat.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Description */}
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Descrição</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Descreva seu produto ou serviço em detalhes..."
                              className="min-h-32"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Price */}
                    <FormField
                      control={form.control}
                      name="price"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Preço (opcional)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="0.00" 
                              step="0.01"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Location */}
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="city"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Cidade</FormLabel>
                            <FormControl>
                              <Input placeholder="Sua cidade" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="region"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Estado</FormLabel>
                            <FormControl>
                              <Input placeholder="RS" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Images */}
                    <div>
                      <FormLabel>📸 Fotos (máx. 10)</FormLabel>
                      <div className="mt-2">
                        <div className="flex flex-wrap gap-3">
                          {imagePreviews.map((preview, index) => (
                            <div key={index} className="relative w-24 h-24 rounded-lg overflow-hidden border shadow-sm">
                              <img src={preview} alt="" className="w-full h-full object-cover" />
                              <Button
                                type="button"
                                variant="destructive"
                                size="icon"
                                className="absolute top-1 right-1 h-6 w-6"
                                onClick={() => removeImage(index)}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                          {images.length < 10 && (
                            <label className="w-24 h-24 rounded-lg border-2 border-dashed border-muted-foreground/25 flex items-center justify-center cursor-pointer hover:border-primary transition-colors">
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                className="hidden"
                                onChange={handleImageChange}
                              />
                              <Upload className="h-6 w-6 text-muted-foreground" />
                            </label>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Video Upload */}
                    <div>
                      <FormLabel>🎥 Vídeos (máx. 3 arquivos, 50MB cada)</FormLabel>
                      <div className="mt-2 space-y-3">
                        <div className="flex flex-wrap gap-3">
                          {videoPreviews.map((preview, index) => (
                            <div key={index} className="relative w-40 h-24 rounded-lg overflow-hidden border shadow-sm bg-muted">
                              <video src={preview} className="w-full h-full object-cover" />
                              <Button
                                type="button"
                                variant="destructive"
                                size="icon"
                                className="absolute top-1 right-1 h-6 w-6"
                                onClick={() => removeVideo(index)}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                              <div className="absolute bottom-1 left-1">
                                <Video className="h-4 w-4 text-white drop-shadow" />
                              </div>
                            </div>
                          ))}
                          {videoFiles.length < 3 && (
                            <label className="w-40 h-24 rounded-lg border-2 border-dashed border-muted-foreground/25 flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors gap-1">
                              <input
                                type="file"
                                accept="video/*"
                                multiple
                                className="hidden"
                                onChange={handleVideoChange}
                              />
                              <Video className="h-5 w-5 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground">Upload</span>
                            </label>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Video Links */}
                    <div>
                      <FormLabel>🔗 Links de vídeo (YouTube, TikTok, etc.)</FormLabel>
                      <div className="mt-2 space-y-2">
                        {videoLinks.map((link, index) => (
                          <div key={index} className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                            <LinkIcon className="h-4 w-4 text-muted-foreground shrink-0" />
                            <span className="text-sm truncate flex-1">{link}</span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 shrink-0"
                              onClick={() => removeVideoLink(index)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                        <div className="flex gap-2">
                          <Input
                            placeholder="https://youtube.com/watch?v=..."
                            value={newVideoLink}
                            onChange={(e) => setNewVideoLink(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addVideoLink(); } }}
                          />
                          <Button type="button" variant="outline" onClick={addVideoLink}>
                            Adicionar
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Submit */}
                    <Button type="submit" className="w-full h-12 text-lg" disabled={isSubmitting}>
                      {isSubmitting && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                      Publicar Anúncio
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
        onClose={() => { setShareDialogOpen(false); navigate('/marketplace'); }}
        sourceType="listing"
        sourceId={createdListingId}
        title={createdListingTitle}
      />

      <Footer />
    </div>
  );
}
