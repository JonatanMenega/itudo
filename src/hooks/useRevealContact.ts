import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export type ContactSourceType = 'listing' | 'vehicle' | 'job' | 'candidate';

export interface RevealedContact {
  name: string;
  whatsapp: string;
  city?: string | null;
  region?: string | null;
}

/**
 * Busca o WhatsApp do anunciante através da edge function `reveal-contact`.
 * O número NÃO é exposto em consultas diretas ao banco — só é liberado
 * para usuários autenticados e cada liberação é registrada como lead.
 */
export function useRevealContact() {
  const [isRevealing, setIsRevealing] = useState(false);

  const reveal = async (
    sourceType: ContactSourceType,
    sourceId: string,
  ): Promise<RevealedContact | null> => {
    setIsRevealing(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast({
          title: 'Faça login',
          description: 'É necessário estar logado para ver o contato do anunciante.',
          variant: 'destructive',
        });
        return null;
      }

      const { data, error } = await supabase.functions.invoke('reveal-contact', {
        body: { sourceType, sourceId },
      });

      if (error || !data?.whatsapp) {
        toast({
          title: 'Contato indisponível',
          description: data?.error || 'Não foi possível obter o contato agora. Tente novamente.',
          variant: 'destructive',
        });
        return null;
      }

      return data as RevealedContact;
    } catch {
      toast({
        title: 'Erro ao obter contato',
        description: 'Tente novamente em instantes.',
        variant: 'destructive',
      });
      return null;
    } finally {
      setIsRevealing(false);
    }
  };

  const openWhatsApp = async (
    sourceType: ContactSourceType,
    sourceId: string,
    buildMessage: (contact: RevealedContact) => string,
  ) => {
    const contact = await reveal(sourceType, sourceId);
    if (!contact) return null;
    const phone = contact.whatsapp.replace(/\D/g, '');
    const normalized = phone.startsWith('55') ? phone : `55${phone}`;
    window.open(
      `https://wa.me/${normalized}?text=${encodeURIComponent(buildMessage(contact))}`,
      '_blank',
    );
    return contact;
  };

  return { reveal, openWhatsApp, isRevealing };
}
