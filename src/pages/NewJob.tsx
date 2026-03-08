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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/hooks/useAuth';
import { useCreateJobListing } from '@/hooks/useJobs';
import { toast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { JOB_TYPE_LABELS } from '@/types/jobs';
import { SharePostDialog } from '@/components/SharePostDialog';

const jobSchema = z.object({
  title: z.string().min(5, 'Título deve ter pelo menos 5 caracteres').max(100),
  description: z.string().min(30, 'Descrição deve ter pelo menos 30 caracteres').max(3000),
  company_name: z.string().optional(),
  job_type: z.string().min(1, 'Selecione o tipo de vaga'),
  salary_min: z.string().optional(),
  salary_max: z.string().optional(),
  requirements: z.string().optional(),
  benefits: z.string().optional(),
  city: z.string().optional(),
  region: z.string().optional(),
});

type JobFormData = z.infer<typeof jobSchema>;

export default function NewJob() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const createJob = useCreateJobListing();
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [createdJobId, setCreatedJobId] = useState('');
  const [createdJobTitle, setCreatedJobTitle] = useState('');

  const form = useForm<JobFormData>({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      title: '',
      description: '',
      company_name: '',
      job_type: 'full-time',
      salary_min: '',
      salary_max: '',
      requirements: '',
      benefits: '',
      city: '',
      region: '',
    },
  });

  const onSubmit = async (data: JobFormData) => {
    try {
      const result = await createJob.mutateAsync({
        title: data.title,
        description: data.description,
        company_name: data.company_name || undefined,
        job_type: data.job_type,
        salary_min: data.salary_min ? parseFloat(data.salary_min) : undefined,
        salary_max: data.salary_max ? parseFloat(data.salary_max) : undefined,
        requirements: data.requirements || undefined,
        benefits: data.benefits || undefined,
        city: data.city || undefined,
        region: data.region || undefined,
      });

      toast({ title: 'Vaga publicada com sucesso!' });
      setCreatedJobId(result.id);
      setCreatedJobTitle(data.title);
      setShareDialogOpen(true);
    } catch (error: any) {
      toast({
        title: 'Erro ao publicar vaga',
        description: error.message,
        variant: 'destructive',
      });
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
                <CardTitle className="text-2xl">Publicar Vaga</CardTitle>
                <CardDescription>
                  Descreva a vaga e os requisitos para encontrar o candidato ideal
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    {/* Title */}
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Título da Vaga</FormLabel>
                          <FormControl>
                            <Input placeholder="Ex: Desenvolvedor Full Stack" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Company Name */}
                    <FormField
                      control={form.control}
                      name="company_name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nome da Empresa (opcional)</FormLabel>
                          <FormControl>
                            <Input placeholder="Nome da empresa" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Job Type */}
                    <FormField
                      control={form.control}
                      name="job_type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tipo de Contratação</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione o tipo" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.entries(JOB_TYPE_LABELS).map(([value, label]) => (
                                <SelectItem key={value} value={value}>{label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Salary Range */}
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="salary_min"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Salário Mínimo (R$)</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="0.00" step="0.01" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="salary_max"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Salário Máximo (R$)</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="0.00" step="0.01" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Description */}
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Descrição da Vaga</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Descreva as responsabilidades e atividades do cargo..."
                              className="min-h-32"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Requirements */}
                    <FormField
                      control={form.control}
                      name="requirements"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Requisitos</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Liste os requisitos necessários para a vaga..."
                              className="min-h-24"
                              {...field} 
                            />
                          </FormControl>
                          <FormDescription>
                            Experiência, formação, habilidades técnicas, etc.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Benefits */}
                    <FormField
                      control={form.control}
                      name="benefits"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Benefícios (opcional)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="VT, VR, Plano de Saúde, etc."
                              className="min-h-20"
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
                              <Input placeholder="Cidade" {...field} />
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

                    {/* Submit */}
                    <Button type="submit" className="w-full" disabled={createJob.isPending}>
                      {createJob.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Publicar Vaga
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
        onClose={() => { setShareDialogOpen(false); navigate('/vagas'); }}
        sourceType="job"
        sourceId={createdJobId}
        title={createdJobTitle}
      />

      <Footer />
    </div>
  );
}
