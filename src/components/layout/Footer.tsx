import { Link } from 'react-router-dom';
import { MessageCircle, Package, Briefcase, Users } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-lg">S</span>
              </div>
              <span className="font-display font-bold text-xl">SOG Marketplace</span>
            </div>
            <p className="text-sm text-muted-foreground">
              O marketplace interno do grupo SOG. Anuncie produtos, serviços e encontre vagas de trabalho.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold mb-4">Navegação</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
                  Início
                </Link>
              </li>
              <li>
                <Link to="/marketplace" className="text-muted-foreground hover:text-foreground transition-colors">
                  Marketplace
                </Link>
              </li>
              <li>
                <Link to="/vagas" className="text-muted-foreground hover:text-foreground transition-colors">
                  Vagas
                </Link>
              </li>
              <li>
                <Link to="/candidatos" className="text-muted-foreground hover:text-foreground transition-colors">
                  Candidatos
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Actions */}
          <div>
            <h4 className="font-semibold mb-4">Ações Rápidas</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/novo-anuncio" className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  Criar Anúncio
                </Link>
              </li>
              <li>
                <Link to="/nova-vaga" className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2">
                  <Briefcase className="h-4 w-4" />
                  Publicar Vaga
                </Link>
              </li>
              <li>
                <Link to="/cadastrar-candidato" className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Cadastrar-se como Candidato
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">Contato</h4>
            <p className="text-sm text-muted-foreground mb-4">
              Dúvidas ou sugestões? Entre em contato com os administradores.
            </p>
            <a 
              href="https://chat.whatsapp.com/F88MqOZKJcQDxTKj4d6ee0" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
            >
              <MessageCircle className="h-4 w-4" />
              Entrar no Grupo WhatsApp
            </a>
          </div>
        </div>

        <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} SOG Marketplace. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
