import { Button } from '@/components/ui/button';
import { MessageCircle, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { AuthGate } from '@/components/AuthGate';
import { useRevealContact, type ContactSourceType, type RevealedContact } from '@/hooks/useRevealContact';

interface ContactRevealButtonProps {
  sourceType: ContactSourceType;
  sourceId: string;
  buildMessage: (contact: RevealedContact) => string;
  label?: string;
  loginLabel?: string;
  className?: string;
  size?: 'default' | 'sm' | 'lg';
}

export function ContactRevealButton({
  sourceType,
  sourceId,
  buildMessage,
  label = 'Falar com o anunciante',
  loginLabel = 'Login p/ contato',
  className = '',
  size = 'default',
}: ContactRevealButtonProps) {
  const { isAuthenticated } = useAuth();
  const { openWhatsApp, isRevealing } = useRevealContact();

  if (!isAuthenticated) {
    return <AuthGate className={className} message={loginLabel} />;
  }

  return (
    <Button
      className={`gap-2 ${className}`}
      size={size}
      disabled={isRevealing}
      onClick={() => openWhatsApp(sourceType, sourceId, buildMessage)}
    >
      {isRevealing ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageCircle className="h-4 w-4" />}
      {isRevealing ? 'Liberando contato...' : label}
    </Button>
  );
}
