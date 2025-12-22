# Plano de Projeto: Instabio.pro (Revisão 2)

Este documento descreve o plano de desenvolvimento faseado para o Instabio.pro, agora focado no Supabase e incluindo um modelo SaaS (Software as a Service) com planos e painel de administração.

## 1. Visão Geral da Tecnologia (Nossa "Stack")

- **Framework:** Next.js (com React)
- **Estilização:** Tailwind CSS
- **Banco de Dados & Auth:** Supabase (usando PostgreSQL, Supabase Auth e Supabase Storage para uploads de imagens)
- **Hospedagem:** Vercel
- **Pagamentos (SaaS & Loja):** Stripe (para gerenciar assinaturas de planos e pagamentos da loja do usuário)
- **E-mail (Transacional):** Resend (para e-mails de boas-vindas, recuperação de senha, etc.)
- **E-mail (Marketing Fase 7):** SendGrid ou Resend

## 2. O Plano de Criação (Faseado)

### Fase 0: Configuração e Fundação (Foco no Supabase)

Onde tudo começa.

- **Configurar o Repositório:** Criar o projeto no GitHub.
- **Inicializar o Projeto:** `npx create-next-app` com TypeScript e Tailwind CSS.
- **Configurar o Supabase:**
  - Criar o projeto no Supabase.
  - Configurar o Supabase Auth (Google, E-mail/Senha).
  - Definir Schemas SQL: Criar as tabelas iniciais (via UI ou SQL).
    - `profiles`: Armazena dados públicos do usuário (linkado ao auth.users via id). Inclui username (único), email, avatar_url, bio.
    - `links`: Armazena os links (id, user_id (foreign key para profiles), title, url, order).
- **Conectar ao Vercel:** Fazer o deploy inicial.

### Fase 1: O MVP - O "Link Tree" Essencial

O núcleo do Instabio: um usuário pode se cadastrar e exibir links.

- **Autenticação de Usuário:**
  - Criar páginas de Login (`/login`) e Cadastro (`/signup`) usando o cliente `@supabase/supabase-js`.
  - Configurar a lógica de "Redirecionar se logado" / "Proteger rota se não logado".
- **Dashboard (Admin):**
  - Criar a página protegida (`/admin/links`).
  - Funcionalidade (CRUD): Adicionar, Editar, Excluir e Reordenar links (lendo e escrevendo na tabela links).
- **Página de Perfil Pública:**
  - Criar a rota dinâmica principal: `pages/[username].js`.
  - Esta página usa `getStaticProps` (ou `getServerSideProps`) para buscar o perfil e os links do usuário (pelo username) e exibi-los publicamente.

**Resultado:** O recurso "Crie o seu link na biografia" está funcional.

### Fase 2: Customização e "Marca"

Permitindo que o usuário deixe a página "legal e com marca".

- **Dashboard (Admin):**
  - Criar uma nova aba: "Aparência".
  - Opções: Upload de foto de perfil (usando Supabase Storage), editar Bio/Descrição.
  - Opções de Tema: Seleção de cores, estilos de botão, fontes.
- **Atualizar Schema (SQL):**
  - Adicionar colunas à tabela `profiles`: `theme_settings` (tipo JSONB, perfeito para armazenar objetos de tema).
- **Página de Perfil Pública:**
  - Atualizar `[username].js` para buscar e aplicar dinamicamente o `theme_settings` e exibir a foto/bio.

### Fase 3: Analytics ("Medir")

Entendendo o tráfego.

- **Coleta de Dados:**
  - Criar uma Rota de API do Next.js (`/api/track/link`).
  - Na página pública, os links enviam um "ping" para essa API antes de redirecionar.
  - Schema (SQL): Criar nova tabela `link_clicks` (id, link_id (FK), timestamp).
  - A API insere um registro nessa tabela.
- **Visualização de Dados:**
  - Criar uma nova aba no Dashboard: "Analytics".
  - Exibir métricas simples (usando recharts) fazendo um count na tabela `link_clicks` agrupado por `link_id`.

### Fase 4: Expansão de Conteúdo (Blog, "Carrd")

Transformando o link-tree em um mini-site.

- **Funcionalidade de Blog:**
  - Dashboard (Admin): Criar nova seção: "Blog".
  - Funcionalidade: CRUD de posts.
  - Schema (SQL): Nova tabela `posts` (id, user_id (FK), title, slug (único por usuário), content, published_at).
- **Páginas Públicas:** `/[username]/blog` e `/[username]/blog/[slug]`.

**Resultado:** Recurso "Criar perfil e blog" implementado.

### Fase 5: Planos de Assinatura (SaaS) e Loja Online

Implementando o modelo de negócio e monetização.

- **Integração com Stripe Subscriptions:**
  - Criar 3 planos no Stripe: Free, Plus e Pro.
  - Definir Funcionalidades por Plano:
    - Free: Máx. 5 links, temas básicos, sem analytics.
    - Plus: Links ilimitados, temas premium, analytics básicos, blog.
    - Pro: Tudo do Plus, Loja Online (e-commerce próprio), remoção da marca "Instabio.pro", analytics avançados.
- **Schema (SQL):**
  - Adicionar colunas à tabela `profiles`:
    - `plan` (tipo text, ex: 'free', 'pro').
    - `stripe_customer_id` (text, para linkar ao Stripe).
    - `stripe_subscription_id` (text, para gerenciar a assinatura).
- **Lógica de Assinatura:**
  - Criar página de Preços (`/pricing`).
  - Criar API route (`/api/create-checkout-session`) para o Stripe.
  - Criar Webhook (`/api/stripe-webhook`) para ouvir eventos do Stripe (ex: invoice.paid) e atualizar o plan do usuário no Supabase.
- **"Gating" (Controle de Acesso):**
  - O Dashboard (`/admin`) agora verifica o plan do usuário e bloqueia/libera funcionalidades (ex: "Faça upgrade para Pro para criar sua loja").
- **Loja Online (Recurso Pro):**
  - Implementar a funcionalidade da Fase 5 do plano anterior (CRUD de produtos, checkout com Stripe Connect), mas agora disponível apenas para usuários do plano Pro.

### Fase 6: Painel Super-Admin (Seu Painel)

A área de gerenciamento para você, o dono do Instabio.pro.

- **Acesso e Segurança:**
  - Schema (SQL): Adicionar coluna `role` (tipo text, ex: 'user', 'admin') à tabela `profiles`.
  - Definir manualmente seu usuário como 'admin' no banco de dados.
  - Criar uma nova área (`/superadmin`) protegida, que só pode ser acessada por usuários com role = 'admin'.
- **Dashboard de Métricas (Financeiro):**
  - Uma página que usa a API do Stripe (com sua chave de admin) para puxar métricas de receita: MRR (Receita Mensal Recorrente), Churn (Cancelamentos), Total de Assinantes.
- **Gerenciamento de Usuários:**
  - Uma tabela (buscada da tabela `profiles`) com todos os usuários do sistema.
  - Funcionalidades:
    - Ver a página de qualquer usuário.
    - Editar o perfil de qualquer usuário (se necessário).
    - Disparar manualmente um e-mail de "Recuperação de Senha" (usando a função de admin do Supabase Auth).
    - Mudar o plano de um usuário manualmente (ex: dar Pro de graça).
- **Marketing (Lista de E-mails):**
  - Uma função simples no painel de admin para "Exportar CSV de E-mails de Usuários" (um SELECT email FROM profiles).

### Fase 7: O Construtor de Páginas (Evolução do MVP)

Substituindo a lista de links por um construtor de "blocos".

- **Refatoração do Modelo de Dados:**
  - Substituir a tabela `links` pela tabela `blocks`.
  - Schema (SQL): Tabela `blocks` (id, user_id (FK), type (ex: 'link', 'header', 'youtube', 'product'), data (JSONB para guardar o conteúdo do bloco), order).
- **Novo Dashboard (Admin):**
  - Substituir a página `/admin/links` por `/admin/builder`.
  - Implementar "arrastar e soltar" (react-beautiful-dnd) para reordenar os blocos.

**Resultado:** "Crie seu site" e "Construtor de arrastar e soltar" implementados.

### Fase 8: Marketing (Para o Usuário) e Compartilhamento

Ferramentas para o usuário crescer.

- **Coleta de E-mails (Bloco):**
  - Criar o tipo de bloco `EmailSignup` (Fase 7).
  - Schema (SQL): Nova tabela `subscribers` (id, profile_owner_id (FK para profiles), email, created_at).
- **Gerenciamento de Lista:**
  - Dashboard (Admin): Nova seção "Público", onde o usuário pode ver e exportar sua lista da tabela `subscribers`.
- **Recursos de Compartilhamento:**
  - No Dashboard, criar seção "Compartilhar" (QR Code, botões sociais).

**Resultado:** "Gerencie sua lista de mala direta" e "Compartilhar" implementados.
