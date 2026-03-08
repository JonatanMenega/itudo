import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import {
  Bot,
  RefreshCw,
  Loader2,
  AlertTriangle,
  CheckCircle,
  Package,
  Briefcase,
  Users,
  Car,
  Clock,
} from "lucide-react";
import ReactMarkdown from "react-markdown";

interface MonitorReport {
  report: string;
  stats: {
    listings: number;
    jobs: number;
    candidates: number;
    vehicles: number;
    users: number;
  };
  issues: {
    expiredListings: number;
    expiredVehicles: number;
    noCautelar: number;
    noImages: number;
    blockedUsers: number;
  };
  generatedAt: string;
}

export function AdminDevMonitor() {
  const [report, setReport] = useState<MonitorReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const runAnalysis = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("dev-monitor");

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      setReport(data as MonitorReport);
      toast({ title: "✅ Análise concluída!" });
    } catch (err: any) {
      toast({
        title: "Erro na análise",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const totalIssues = report
    ? report.issues.expiredListings +
      report.issues.expiredVehicles +
      report.issues.noCautelar +
      report.issues.noImages +
      report.issues.blockedUsers
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-primary/10">
            <Bot className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-display font-bold">
              IA Desenvolvedora
            </h2>
            <p className="text-sm text-muted-foreground">
              Monitoramento inteligente de bugs, erros e sugestões
            </p>
          </div>
        </div>
        <Button
          onClick={runAnalysis}
          disabled={isLoading}
          className="gap-2"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          {isLoading ? "Analisando..." : "Executar Análise"}
        </Button>
      </div>

      {/* Quick Stats */}
      {report && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { icon: Package, label: "Anúncios", value: report.stats.listings, color: "text-blue-500" },
            { icon: Car, label: "Veículos", value: report.stats.vehicles, color: "text-green-500" },
            { icon: Briefcase, label: "Vagas", value: report.stats.jobs, color: "text-amber-500" },
            { icon: Users, label: "Candidatos", value: report.stats.candidates, color: "text-purple-500" },
            { icon: Users, label: "Usuários", value: report.stats.users, color: "text-primary" },
          ].map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-4 flex items-center gap-3">
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
                <div>
                  <p className="text-lg font-bold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Issue badges */}
      {report && (
        <div className="flex flex-wrap gap-2">
          <Badge
            variant={totalIssues > 0 ? "destructive" : "default"}
            className="gap-1"
          >
            {totalIssues > 0 ? (
              <AlertTriangle className="h-3 w-3" />
            ) : (
              <CheckCircle className="h-3 w-3" />
            )}
            {totalIssues} problema{totalIssues !== 1 ? "s" : ""} detectado
            {totalIssues !== 1 ? "s" : ""}
          </Badge>
          {report.issues.expiredListings > 0 && (
            <Badge variant="outline" className="gap-1">
              ⏰ {report.issues.expiredListings} anúncio
              {report.issues.expiredListings > 1 ? "s" : ""} expirado
              {report.issues.expiredListings > 1 ? "s" : ""}
            </Badge>
          )}
          {report.issues.expiredVehicles > 0 && (
            <Badge variant="outline" className="gap-1">
              🚗 {report.issues.expiredVehicles} veículo
              {report.issues.expiredVehicles > 1 ? "s" : ""} expirado
              {report.issues.expiredVehicles > 1 ? "s" : ""}
            </Badge>
          )}
          {report.issues.noCautelar > 0 && (
            <Badge variant="outline" className="gap-1">
              🛡️ {report.issues.noCautelar} sem cautelar
            </Badge>
          )}
          {report.issues.noImages > 0 && (
            <Badge variant="outline" className="gap-1">
              📷 {report.issues.noImages} sem fotos
            </Badge>
          )}
          {report.generatedAt && (
            <Badge variant="secondary" className="gap-1">
              <Clock className="h-3 w-3" />
              {new Date(report.generatedAt).toLocaleString("pt-BR")}
            </Badge>
          )}
        </div>
      )}

      {/* AI Report */}
      {report ? (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Bot className="h-5 w-5 text-primary" />
              Relatório da IA Desenvolvedora
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <ReactMarkdown>{report.report}</ReactMarkdown>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-16 text-center">
            <Bot className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              IA Desenvolvedora Pronta
            </h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Clique em "Executar Análise" para a IA escanear todo o sistema em
              busca de bugs, erros, inconsistências e sugerir melhorias.
            </p>
            <Button onClick={runAnalysis} disabled={isLoading} className="gap-2">
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Bot className="h-4 w-4" />
              )}
              Iniciar Primeira Análise
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
