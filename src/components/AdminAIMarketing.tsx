import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import {
  Megaphone,
  RefreshCw,
  Loader2,
  SpellCheck,
  TrendingUp,
  BarChart3,
  Clock,
} from "lucide-react";
import ReactMarkdown from "react-markdown";

interface MarketingReport {
  report: string;
  stats: {
    lowEngagement: number;
    topEngagement: number;
    jobsAnalyzed: number;
  };
  generatedAt: string;
}

interface SpellingResult {
  message: string;
  fixed: number;
  details?: string[];
  scanned?: { listings: number; vehicles: number; jobs: number };
  timestamp?: string;
}

export function AdminAIMarketing() {
  const [report, setReport] = useState<MarketingReport | null>(null);
  const [spellingResult, setSpellingResult] = useState<SpellingResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isFixingSpelling, setIsFixingSpelling] = useState(false);

  const runMarketingAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const { data, error } = await supabase.functions.invoke("ai-marketing", {
        body: { action: "analyze" },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setReport(data as MarketingReport);
      toast({ title: "✅ Análise de marketing concluída!" });
    } catch (err: any) {
      toast({ title: "Erro na análise", description: err.message, variant: "destructive" });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const runSpellingFix = async () => {
    setIsFixingSpelling(true);
    try {
      const { data, error } = await supabase.functions.invoke("fix-listings-spelling");
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setSpellingResult(data as SpellingResult);
      toast({ title: data.message || "✅ Correção concluída!" });
    } catch (err: any) {
      toast({ title: "Erro na correção", description: err.message, variant: "destructive" });
    } finally {
      setIsFixingSpelling(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-primary/10">
            <Megaphone className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-display font-bold">IA Marketing</h2>
            <p className="text-sm text-muted-foreground">
              Melhore propagandas, corrija ortografia e aumente o engajamento
            </p>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button onClick={runSpellingFix} disabled={isFixingSpelling} variant="outline" className="gap-2">
            {isFixingSpelling ? <Loader2 className="h-4 w-4 animate-spin" /> : <SpellCheck className="h-4 w-4" />}
            {isFixingSpelling ? "Corrigindo..." : "Corrigir Ortografia"}
          </Button>
          <Button onClick={runMarketingAnalysis} disabled={isAnalyzing} className="gap-2">
            {isAnalyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <TrendingUp className="h-4 w-4" />}
            {isAnalyzing ? "Analisando..." : "Análise de Marketing"}
          </Button>
        </div>
      </div>

      {/* Spelling Result */}
      {spellingResult && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <SpellCheck className="h-5 w-5 text-primary" />
              Resultado da Correção Ortográfica
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <Badge variant={spellingResult.fixed > 0 ? "default" : "secondary"} className="gap-1">
                  ✏️ {spellingResult.fixed} correção(ões) aplicada(s)
                </Badge>
                {spellingResult.scanned && (
                  <>
                    <Badge variant="outline">📦 {spellingResult.scanned.listings} anúncios</Badge>
                    <Badge variant="outline">🚗 {spellingResult.scanned.vehicles} veículos</Badge>
                    <Badge variant="outline">💼 {spellingResult.scanned.jobs} vagas</Badge>
                  </>
                )}
                {spellingResult.timestamp && (
                  <Badge variant="secondary" className="gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(spellingResult.timestamp).toLocaleString("pt-BR")}
                  </Badge>
                )}
              </div>
              {spellingResult.details && spellingResult.details.length > 0 && (
                <div className="bg-muted/50 rounded-lg p-3">
                  <p className="text-sm font-medium mb-2">Detalhes das correções:</p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {spellingResult.details.map((d, i) => (
                      <li key={i}>• {d}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Marketing Stats */}
      {report && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <BarChart3 className="h-5 w-5 text-red-500" />
              <div>
                <p className="text-lg font-bold">{report.stats.lowEngagement}</p>
                <p className="text-xs text-muted-foreground">Baixo engajamento</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <TrendingUp className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-lg font-bold">{report.stats.topEngagement}</p>
                <p className="text-xs text-muted-foreground">Alto engajamento</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <Megaphone className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-lg font-bold">{report.stats.jobsAnalyzed}</p>
                <p className="text-xs text-muted-foreground">Vagas analisadas</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Marketing Report */}
      {report ? (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-primary" />
              Relatório de Marketing
              {report.generatedAt && (
                <Badge variant="secondary" className="ml-auto gap-1 text-xs">
                  <Clock className="h-3 w-3" />
                  {new Date(report.generatedAt).toLocaleString("pt-BR")}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <ReactMarkdown>{report.report}</ReactMarkdown>
            </div>
          </CardContent>
        </Card>
      ) : !spellingResult ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Megaphone className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">IA Marketing Pronta</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Use "Corrigir Ortografia" para corrigir erros automaticamente ou
              "Análise de Marketing" para receber sugestões de como melhorar seus
              anúncios e materiais de divulgação.
            </p>
            <div className="flex gap-3 justify-center flex-wrap">
              <Button onClick={runSpellingFix} disabled={isFixingSpelling} variant="outline" className="gap-2">
                <SpellCheck className="h-4 w-4" />
                Corrigir Ortografia
              </Button>
              <Button onClick={runMarketingAnalysis} disabled={isAnalyzing} className="gap-2">
                <Megaphone className="h-4 w-4" />
                Análise de Marketing
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
