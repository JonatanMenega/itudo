import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/hooks/useAuth';
import { useCreateCandidate, useMyCandidate, useUpdateCandidate } from '@/hooks/useJobs';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { Loader2, X, Plus, Upload, Camera, FileText } from 'lucide-react';
import { AVAILABILITY_LABELS, JOB_TYPE_LABELS } from '@/types/jobs';
import { SharePostDialog } from '@/components/SharePostDialog';

const candidateSchema = z.object({
  title: z.string().min(5, 'Título deve ter pelo menos 5 caracteres').max(100),
  description: z.string().min(30, 'Descrição deve ter pelo menos 30 caracteres').max(2000),
  experience_years: z.string().optional(),
  education: z.string().optional(),
  availability: z.string().min(1, 'Selecione sua disponibilidade'),
  work_type: z.array(z.string()).min(1, 'Selecione pelo menos um tipo de trabalho'),
  salary_expectation: z.string().optional(),
  city: z.string().optional(),
  region: z.string().optional(),
});

type CandidateFormData = z.infer<typeof candidateSchema>;

export default function RegisterCandidate() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { data: existingCandidate, isLoading: candidateLoading } = useMyCandidate();
  const createCandidate = useCreateCandidate();
  const updateCandidate = useUpdateCandidate();
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [createdCandidateId, setCreatedCandidateId] = useState('');
  const [createdCandidateTitle, setCreatedCandidateTitle] = useState('');

  // File states
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeName, setResumeName] = useState('');
  const [certFiles, setCertFiles] = useState<File[]>([]);
  const [certNames, setCertNames] = useState<string[]>([]);

  const isEditing = !!existingCandidate;

  useEffect(() => {
    if (existingCandidate) {
      if (existingCandidate.photo_url) setPhotoPreview(existingCandidate.photo_url);
      if (existingCandidate.resume_url) setResumeName('Currículo enviado');
      if (existingCandidate.certificates?.length) {
        setCertNames(existingCandidate.certificates.map((_: string, i: number) => `Certificado ${i + 1}`));
      }
      if (existingCandidate.skills?.length) setSkills(existingCandidate.skills);
    }
  }, [existingCandidate]);

  const form = useForm<CandidateFormData>({
    resolver: zodResolver(candidateSchema),
    defaultValues: {
      title: existingCandidate?.title || '',
      description: existingCandidate?.description || '',
      experience_years: existingCandidate?.experience_years?.toString() || '',
      education: existingCandidate?.education || '',
      availability: existingCandidate?.availability || 'immediate',
      work_type: existingCandidate?.work_type || ['full-time'],
      salary_expectation: existingCandidate?.salary_expectation?.toString() || '',
      city: existingCandidate?.city || '',
      region: existingCandidate?.region || '',
    },
  });

  const addSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter(s => s !== skill));
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: 'Foto deve ter no máximo 5MB', variant: 'destructive' });
      return;
    }
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setPhotoPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: 'Currículo deve ter no máximo 10MB', variant: 'destructive' });
      return;
    }
    setResumeFile(file);
    setResumeName(file.name);
  };

  const handleCertChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (certFiles.length + files.length > 5) {
      toast({ title: 'Máximo de 5 certificados', variant: 'destructive' });
      return;
    }
    setCertFiles(prev => [...prev, ...files]);
    setCertNames(prev => [...prev, ...files.map(f => f.name)]);
  };

  const removeCert = (index: number) => {
    setCertFiles(prev => prev.filter((_, i) => i !== index));
    setCertNames(prev => prev.filter((_, i) => i !== index));
  };

  const uploadFile = async (file: File, path: string) => {
    const { error } = await supabase.storage.from('candidates').upload(path, file, { upsert: true });
    if (error) throw error;
    const { data } = supabase.storage.from('candidates').getPublicUrl(path);
    return data.publicUrl;
  };

  const onSubmit = async (data: CandidateFormData) => {
    if (!user) return;
    setIsSubmitting(true);

    try {
      let photo_url = existingCandidate?.photo_url || undefined;
      let resume_url = existingCandidate?.resume_url || undefined;
      let certificates = existingCandidate?.certificates || [];

      // Upload photo
      if (photoFile) {
        const ext = photoFile.name.split('.').pop();
        photo_url = await uploadFile(photoFile, `${user.id}/photo.${ext}`);
      }

      // Upload resume
      if (resumeFile) {
        const ext = resumeFile.name.split('.').pop();
        resume_url = await uploadFile(resumeFile, `${user.id}/resume.${ext}`);
      }

      // Upload certificates
      if (certFiles.length > 0) {
        const newCerts = await Promise.all(
          certFiles.map(async (file, i) => {
            const ext = file.name.split('.').pop();
            return uploadFile(file, `${user.id}/cert-${Date.now()}-${i}.${ext}`);
          })
        );
        certificates = [...(certificates || []), ...newCerts];
      }

      const candidateData = {
        title: data.title,
        description: data.description,
        skills: skills.length > 0 ? skills : undefined,
        experience_years: data.experience_years ? parseInt(data.experience_years) : undefined,
        education: data.education || undefined,
        availability: data.availability as 'immediate' | '2-weeks' | '1-month' | 'negotiable',
        work_type: data.work_type,
        salary_expectation: data.salary_expectation ? parseFloat(data.salary_expectation) : undefined,
        city: data.city || undefined,
        region: data.region || undefined,
        photo_url,
        resume_url,
        certificates,
      };

      if (isEditing && existingCandidate) {
        await updateCandidate.mutateAsync({ id: existingCandidate.id, ...candidateData } as any);
        toast({ title: 'Perfil atualizado com sucesso!' });
        navigate('/candidatos');
      } else {
        const result = await createCandidate.mutateAsync(candidateData as any);
        toast({ title: 'Perfil criado com sucesso!' });
        setCreatedCandidateId((result as any).id);
        setCreatedCandidateTitle(data.title);
        setShareDialogOpen(true);
      }
    } catch (error: any) {
      toast({ title: 'Erro ao salvar perfil', description: error.message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading || candidateLoading) {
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
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">
                  {isEditing ? 'Editar Perfil' : 'Cadastrar-se como Candidato'}
                </CardTitle>
                <CardDescription>
                  Preencha suas informações para ser encontrado por empresas
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    {/* Photo */}
                    <div>
                      <FormLabel>📸 Foto de Perfil</FormLabel>
                      <div className="flex items-center gap-4 mt-2">
                        <div className="relative w-24 h-24 rounded-full overflow-hidden bg-muted border-2 border-dashed border-muted-foreground/25">
                          {photoPreview ? (
                            <img src={photoPreview} alt="Foto" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Camera className="h-8 w-8 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        <label className="cursor-pointer">
                          <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
                          <Button type="button" variant="outline" size="sm" asChild>
                            <span><Upload className="h-4 w-4 mr-2" />Enviar Foto</span>
                          </Button>
                        </label>
                      </div>
                    </div>

                    {/* Title */}
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Cargo / Área de Atuação</FormLabel>
                          <FormControl>
                            <Input placeholder="Ex: Desenvolvedor Full Stack" {...field} />
                          </FormControl>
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
                          <FormLabel>Sobre Você</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Descreva sua experiência, objetivos profissionais e diferenciais..."
                              className="min-h-32"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Skills */}
                    <div>
                      <FormLabel>Habilidades</FormLabel>
                      <div className="flex gap-2 mt-2">
                        <Input
                          placeholder="Adicione uma habilidade"
                          value={skillInput}
                          onChange={(e) => setSkillInput(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
                        />
                        <Button type="button" variant="outline" onClick={addSkill}>
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      {skills.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {skills.map((skill) => (
                            <Badge key={skill} variant="secondary" className="gap-1">
                              {skill}
                              <button type="button" onClick={() => removeSkill(skill)} className="hover:text-destructive">
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Experience & Education */}
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="experience_years" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Anos de Experiência</FormLabel>
                          <FormControl><Input type="number" min="0" placeholder="0" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="education" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Formação</FormLabel>
                          <FormControl><Input placeholder="Ex: Ensino Superior" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>

                    {/* Resume */}
                    <div>
                      <FormLabel>📄 Currículo (PDF, DOC - máx. 10MB)</FormLabel>
                      <div className="mt-2">
                        {resumeName ? (
                          <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                            <FileText className="h-5 w-5 text-primary" />
                            <span className="text-sm flex-1 truncate">{resumeName}</span>
                            <Button type="button" variant="ghost" size="icon" className="h-6 w-6" onClick={() => { setResumeFile(null); setResumeName(''); }}>
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ) : (
                          <label className="flex items-center gap-2 p-4 border-2 border-dashed border-muted-foreground/25 rounded-lg cursor-pointer hover:border-primary transition-colors">
                            <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleResumeChange} />
                            <Upload className="h-5 w-5 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">Clique para enviar seu currículo</span>
                          </label>
                        )}
                      </div>
                    </div>

                    {/* Certificates */}
                    <div>
                      <FormLabel>🏆 Certificados (máx. 5)</FormLabel>
                      <div className="mt-2 space-y-2">
                        {certNames.map((name, index) => (
                          <div key={index} className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                            <FileText className="h-4 w-4 text-primary shrink-0" />
                            <span className="text-sm truncate flex-1">{name}</span>
                            <Button type="button" variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={() => removeCert(index)}>
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                        {certNames.length < 5 && (
                          <label className="flex items-center gap-2 p-3 border-2 border-dashed border-muted-foreground/25 rounded-lg cursor-pointer hover:border-primary transition-colors">
                            <input type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" multiple className="hidden" onChange={handleCertChange} />
                            <Plus className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">Adicionar certificado</span>
                          </label>
                        )}
                      </div>
                    </div>

                    {/* Availability */}
                    <FormField control={form.control} name="availability" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Disponibilidade para Início</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {Object.entries(AVAILABILITY_LABELS).map(([value, label]) => (
                              <SelectItem key={value} value={value}>{label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />

                    {/* Work Type */}
                    <FormField control={form.control} name="work_type" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tipos de Trabalho Aceitos</FormLabel>
                        <div className="grid grid-cols-2 gap-2 mt-2">
                          {Object.entries(JOB_TYPE_LABELS).map(([value, label]) => (
                            <label key={value} className="flex items-center gap-2 p-3 border rounded-lg cursor-pointer hover:bg-muted">
                              <Checkbox
                                checked={field.value?.includes(value)}
                                onCheckedChange={(checked) => {
                                  if (checked) field.onChange([...field.value, value]);
                                  else field.onChange(field.value.filter((v: string) => v !== value));
                                }}
                              />
                              <span className="text-sm">{label}</span>
                            </label>
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )} />

                    {/* Salary */}
                    <FormField control={form.control} name="salary_expectation" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Expectativa Salarial (R$)</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="0.00" step="0.01" {...field} />
                        </FormControl>
                        <FormDescription>Deixe em branco se preferir "a combinar"</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )} />

                    {/* Location */}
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
                          <FormControl><Input placeholder="RS" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>

                    {/* Submit */}
                    <Button type="submit" className="w-full" disabled={isSubmitting}>
                      {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      {isEditing ? 'Atualizar Perfil' : 'Cadastrar'}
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
        onClose={() => { setShareDialogOpen(false); navigate('/candidatos'); }}
        sourceType="candidate"
        sourceId={createdCandidateId}
        title={createdCandidateTitle}
      />

      <Footer />
    </div>
  );
}
