import { AlertTriangle } from 'lucide-react';

interface CautelarDisclaimerProps {
  className?: string;
}

/**
 * Aviso obrigatório exibido em qualquer lugar que mostre o selo de cautelar.
 * A análise é feita por IA sobre o documento enviado pelo vendedor,
 * e NÃO consulta bases oficiais.
 */
export function CautelarDisclaimer({ className = '' }: CautelarDisclaimerProps) {
  return (
    <div
      className={`flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 ${className}`}
      role="note"
    >
      <AlertTriangle className="h-4 w-4 flex-shrink-0 text-amber-500 mt-0.5" />
      <p className="text-xs leading-relaxed text-amber-600 dark:text-amber-400">
        Documento enviado pelo vendedor e analisado por IA. Não substitui uma consulta
        veicular própria antes da compra.
      </p>
    </div>
  );
}
