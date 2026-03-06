import { Button } from '@/components/ui/button';
import { LogIn, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface AuthGateProps {
  message?: string;
  className?: string;
}

export function AuthGate({ message = 'Faça login para ver o contato', className = '' }: AuthGateProps) {
  const navigate = useNavigate();

  return (
    <Button
      variant="outline"
      className={`gap-2 ${className}`}
      onClick={() => navigate('/auth')}
    >
      <Lock className="h-4 w-4" />
      {message}
    </Button>
  );
}
