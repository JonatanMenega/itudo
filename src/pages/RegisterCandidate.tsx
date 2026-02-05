import { useState } from 'react';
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
import { toast } from '@/hooks/use-toast';
import { Loader2, X, Plus } from 'lucide-react';
import { AVAILABILITY_LABELS, JOB_TYPE_LABELS } from '@/types/jobs';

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
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { data: existingCandidate, isLoading: candidateLoading } = useMyCandidate();
  const createCandidate = useCreateCandidate();
  const updateCandidate = useUpdateCandidate();
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');

  const isEditing = !!existingCandidate;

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

  const onSubmit = async (data: CandidateFormData) => {
    try {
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
      };

      if (isEditing && existingCandidate) {
        // For update, use the simpler mutation
        await updateCandidate.mutateAsync({ 
          id: existingCandidate.id,
          title: candidateData.title,
          description: candidateData.description,
          skills: candidateData.skills,
          experience_years: candidateData.experience_years,
          education: candidateData.education,
          city: candidateData.city,
          region: candidateData.region,
        } as any);
        toast({ title: 'Perfil atualizado com sucesso!' });
      } else {
        await createCandidate.mutateAsync(candidateData);
        toast({ title: 'Perfil criado com sucesso!' });
      }
      
      navigate('/candidatos');
    } catch (error: any) {
      toast({
        title: 'Erro ao salvar perfil',
        description: error.message,
        variant: 'destructive',
      });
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
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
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
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addSkill();
                            }
                          }}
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
                              <button
                                type="button"
                                onClick={() => removeSkill(skill)}
                                className="hover:text-destructive"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Experience & Education */}
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="experience_years"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Anos de Experiência</FormLabel>
                            <FormControl>
                              <Input type="number" min="0" placeholder="0" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="education"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Formação</FormLabel>
                            <FormControl>
                              <Input placeholder="Ex: Ensino Superior" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Availability */}
                    <FormField
                      control={form.control}
                      name="availability"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Disponibilidade para Início</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.entries(AVAILABILITY_LABELS).map(([value, label]) => (
                                <SelectItem key={value} value={value}>{label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Work Type */}
                    <FormField
                      control={form.control}
                      name="work_type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tipos de Trabalho Aceitos</FormLabel>
                          <div className="grid grid-cols-2 gap-2 mt-2">
                            {Object.entries(JOB_TYPE_LABELS).map(([value, label]) => (
                              <label
                                key={value}
                                className="flex items-center gap-2 p-3 border rounded-lg cursor-pointer hover:bg-muted"
                              >
                                <Checkbox
                                  checked={field.value?.includes(value)}
                                  onCheckedChange={(checked) => {
                                    if (checked) {
                                      field.onChange([...field.value, value]);
                                    } else {
                                      field.onChange(field.value.filter((v: string) => v !== value));
                                    }
                                  }}
                                />
                                <span className="text-sm">{label}</span>
                              </label>
                            ))}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Salary Expectation */}
                    <FormField
                      control={form.control}
                      name="salary_expectation"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Expectativa Salarial (R$)</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="0.00" step="0.01" {...field} />
                          </FormControl>
                          <FormDescription>
                            Deixe em branco se preferir "a combinar"
                          </FormDescription>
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

                    {/* Submit */}
                    <Button 
                      type="submit" 
                      className="w-full" 
                      disabled={createCandidate.isPending || updateCandidate.isPending}
                    >
                      {(createCandidate.isPending || updateCandidate.isPending) && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      {isEditing ? 'Atualizar Perfil' : 'Cadastrar'}
                    </Button>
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
