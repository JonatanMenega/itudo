import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { 
  Menu, 
  X, 
  Home, 
  Package, 
  Briefcase, 
  Users, 
  Car,
  LogOut, 
  LogIn,
  Plus,
  ShieldCheck,
  UserCircle
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { ShareAppButton } from '@/components/ShareAppButton';
import { InstallAppButton } from '@/components/InstallAppButton';
import itudoLogo from '@/assets/itudo-logo-transparent.png';

const navLinks = [
  { href: '/', label: 'Início', icon: Home },
  { href: '/marketplace', label: 'Marketplace', icon: Package },
  { href: '/auto', label: 'Auto', icon: Car },
  { href: '/vagas', label: 'Vagas', icon: Briefcase },
  { href: '/candidatos', label: 'Talentos', icon: Users },
];

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <img src={itudoLogo} alt="i-tudo" className="h-9 w-9 rounded-lg object-cover" />
          <span className="font-display font-bold text-xl hidden sm:block">
            i-tudo
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.href;
            return (
              <Link
                key={link.href}
                to={link.href}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                  isActive 
                    ? "bg-primary text-primary-foreground" 
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-2">
          <InstallAppButton />
          <ShareAppButton />
          {user ? (
            <>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => navigate('/novo-anuncio')}
                className="gap-2"
              >
                <Plus className="h-4 w-4" />
                Anunciar
              </Button>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => navigate('/meu-perfil')}
                className="gap-2"
              >
                <UserCircle className="h-4 w-4" />
                Meu Perfil
              </Button>
              {isAdmin && (
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => navigate('/admin')}
                  className="gap-2"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Admin
                </Button>
              )}
              <Button 
                variant="ghost" 
                size="sm"
                onClick={handleSignOut}
                className="gap-2"
              >
                <LogOut className="h-4 w-4" />
                Sair
              </Button>
            </>
          ) : (
            <Button 
              onClick={() => navigate('/auth')}
              className="gap-2"
            >
              <LogIn className="h-4 w-4" />
              Entrar
            </Button>
          )}
        </div>

        {/* Mobile Menu */}
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="icon">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-80">
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between pb-4 border-b">
                <div className="flex items-center gap-2">
                  <img src={itudoLogo} alt="i-tudo" className="h-8 w-8 rounded-lg object-cover" />
                  <span className="font-display font-bold text-lg">i-tudo</span>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <nav className="flex flex-col gap-1 py-4">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = location.pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      to={link.href}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                        isActive 
                          ? "bg-primary text-primary-foreground" 
                          : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                      {link.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-auto pt-4 border-t space-y-2">
                <div className="flex gap-2">
                  <InstallAppButton />
                  <ShareAppButton />
                </div>
                {user ? (
                  <>
                    <Button 
                      className="w-full gap-2"
                      onClick={() => {
                        setIsOpen(false);
                        navigate('/novo-anuncio');
                      }}
                    >
                      <Plus className="h-4 w-4" />
                      Criar Anúncio
                    </Button>
                    <Button 
                      variant="outline"
                      className="w-full gap-2"
                      onClick={() => {
                        setIsOpen(false);
                        navigate('/meu-perfil');
                      }}
                    >
                      <UserCircle className="h-4 w-4" />
                      Meu Perfil
                    </Button>
                    {isAdmin && (
                      <Button 
                        variant="outline"
                        className="w-full gap-2"
                        onClick={() => {
                          setIsOpen(false);
                          navigate('/admin');
                        }}
                      >
                        <ShieldCheck className="h-4 w-4" />
                        Painel Admin
                      </Button>
                    )}
                    <Button 
                      variant="ghost"
                      className="w-full gap-2"
                      onClick={() => {
                        setIsOpen(false);
                        handleSignOut();
                      }}
                    >
                      <LogOut className="h-4 w-4" />
                      Sair
                    </Button>
                  </>
                ) : (
                  <Button 
                    className="w-full gap-2"
                    onClick={() => {
                      setIsOpen(false);
                      navigate('/auth');
                    }}
                  >
                    <LogIn className="h-4 w-4" />
                    Entrar / Cadastrar
                  </Button>
                )}
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
