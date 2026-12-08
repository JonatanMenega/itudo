# i-tudo

**Plataforma tudo em um só lugar: compre e venda carros com segurança e IA, anuncie no marketplace, encontre vagas e profissionais.**

Acesse: [https://itudo.lovable.app](https://itudo.lovable.app)

## Sobre o projeto

O i-tudo reúne soluções para quem deseja negociar veículos, comprar e vender produtos, encontrar oportunidades de trabalho ou localizar profissionais.

### i-tudo AUTO

Área dedicada à compra e venda de veículos, com recursos de apoio à segurança da negociação, incluindo consulta cautelar automatizada e proteção visual da placa por IA nas imagens dos anúncios. A disponibilidade e o resultado de consultas dependem das integrações e dos dados fornecidos.

### Marketplace

Espaço para publicar, descobrir e negociar produtos, peças, serviços e outros itens anunciados pela comunidade.

### Vagas

Área para divulgação e busca de oportunidades profissionais.

### Banco de Talentos

Espaço para apresentar perfis profissionais e facilitar a descoberta de candidatos e prestadores de serviços.

## Conta e funcionalidades

A plataforma contempla:
- Cadastro e login de usuários.
- Perfil e gerenciamento das informações da conta.
- Criação e gerenciamento de anúncios no Marketplace.
- Cadastro e gerenciamento de vagas.
- Criação e gerenciamento de anúncios de veículos.
- Área de administração para gestão da plataforma e dos conteúdos.

As funcionalidades disponíveis podem evoluir durante o desenvolvimento.

## Tecnologias

- Vite + TypeScript + React
- Tailwind CSS + shadcn-ui
- Supabase
- React Router
- TanStack React Query
- Framer Motion
- Vitest

## Como executar localmente

Pré-requisitos: Node.js e npm instalados.

```bash
git clone https://github.com/JonatanMenega/itudo.git
cd itudo
npm install
cp .env.example .env
npm run dev
```

Depois de copiar o arquivo de exemplo, preencha as variáveis no arquivo `.env` com as credenciais do seu projeto Supabase. Nunca compartilhe nem versione esse arquivo.

## Variáveis de ambiente

Configure localmente e também no ambiente de deploy:

- `VITE_SUPABASE_URL`: URL do projeto Supabase.
- `VITE_SUPABASE_ANON_KEY`: chave pública/anon do projeto Supabase.

O arquivo `.env.example` contém somente os nomes das variáveis e pode ser versionado. Arquivos `.env`, `.env.local` e quaisquer arquivos com credenciais devem permanecer fora do Git.

## Testes

Execute a suíte automatizada com:

```bash
npm test
```

## Status do projeto

**O i-tudo está em desenvolvimento.** Números, estatísticas e depoimentos que eventualmente apareçam em versões de demonstração da página inicial ainda são exemplos e serão substituídos por dados reais quando houver informações verificadas. Não considere métricas demonstrativas como resultados efetivos da plataforma.

## Contribuição e segurança

Antes de enviar alterações, execute os testes e a compilação. Nunca commite arquivos de ambiente, senhas, tokens ou chaves de API. Caso uma credencial seja exposta, revogue ou rotacione-a no serviço correspondente e atualize as variáveis no ambiente de deploy.
