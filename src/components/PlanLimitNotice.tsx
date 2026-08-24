import { Crown, Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import type { PlanLimitInfo } from '@/hooks/usePlanLimit';

interface PlanLimitNoticeProps {
  info?: PlanLimitInfo | null;
  className?: string;
}

export function PlanLimitNotice({ info, className = '' }: PlanLimitNoticeProps) {
  if (!info || !info.reachedLimit) return null;

  return (
    <Card className={`border-amber-500/40 bg-amber-500/5 ${className}`}>
      <CardContent className="p-4 flex items-start gap-3">
        <Crown className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-sm">
            Limite do plano {info.planName} atingido ({info.activeCount}/{info.maxActiveListings} anúncios ativos)
          </p>
          <p className="text-xs text-muted-foreground">
            Para publicar mais, pause ou remova um anúncio ativo — ou mude para o plano{' '}
            <strong className="text-foreground">Pro</strong>, com anúncios ilimitados e destaque
            no topo das buscas.
          </p>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-primary" />
            O plano Pro estará disponível em breve.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
