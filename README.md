# 🎨 Emporia Shop Web (Front-end)

O frontend do **Emporia Shop** é uma aplicação Single Page (SPA) moderna, responsiva e de alta performance, projetada com foco em experiência do usuário premium e interfaces dinâmicas.

---

## 🛠️ Tecnologias Utilizadas

*   **Core:** Vue 3 (Composition API / `<script setup>`)
*   **Gerenciamento de Estado:** Pinia (arquitetura limpa para lojas globais de carrinho, autenticação, favoritos e notificações)
*   **Roteamento:** Vue Router (navegação fluida entre páginas internas)
*   **Estilização:** Tailwind CSS 4 (utilitários ultra velozes e customização premium)
*   **Build/Bundler:** Vite 8 (desenvolvimento instantâneo)
*   **Qualidade e Tipagem:** TypeScript 6 / ESLint / Oxlint (análise estática ultrarrápida)
*   **Testes:** Vitest (suite de testes de unidade das stores do Pinia)

---

## ✨ Funcionalidades Premium da Interface

1.  **Aparência Moderna:** Design dark-mode com glassmorphism (efeito vidro desfocado), gradientes vibrantes no gradiente `EMPORIA`, efeitos de hover interativos e micro-animações nas transições de página e ações.
2.  **Catálogo Dinâmico:** Filtro rápido por categoria, busca textual em tempo real, ordenação por preço/relevância/avaliação e controle deslizante de preço máximo (tudo processado de forma reativa).
3.  **Carrinho e Lista de Desejos (Wishlist):**
    *   Carrinho lateral deslizante dinâmico com controle de quantidade em tempo real.
    *   Sistema de favoritos interligado à aba exclusiva do catálogo.
    *   Simulação dinâmica e cálculo automático de cupons (`EMPORIA10`, `SUPER50`, `FRETEGRATIS`).
4.  **Autenticação e Sessão:** Tela de perfil elegante com toggle instantâneo entre **Login** (E-mail + Senha) e **Cadastro** (Nome, E-mail + Senha). Token JWT persistido com suporte a auto-login se a página for recarregada.
5.  **Checkout em 3 Passos:** Fluxo guiado para preenchimento de endereço, método de pagamento (Pix com timer simulado em tempo real e aprovação automática programada) e revisão final do pedido.
6.  **Painel de Administração:** Acesso ao CRUD administrativo (/admin) para gerenciar o catálogo ativo.

---

## ⚙️ Variáveis de Ambiente

O front-end suporta dois modos de execução controlados por variáveis de ambiente no arquivo `.env`:

*   **Modo Integrado (Real):** Faz requisições HTTP reais para o back-end Laravel em execução.
*   **Modo Simulado (Mock):** Roda offline salvando os dados e catálogo localmente no `localStorage` do navegador (excelente para demonstrações e testes estáticos rápidos).

### Exemplo de Configuração (`.env`)
```env
# URL do Back-end real local (Laravel artisan serve)
VITE_API_URL=http://localhost:8000/api

# Defina como false para conectar no back-end real, ou true para modo estático mock
VITE_MOCK_ENABLED=false
```

---

## 🚀 Instalação e Execução

### Pré-requisitos
*   Node.js 20.19.0 ou superior (ou versão >= 22.12.0)
*   NPM instalado

### Passos para Configuração

1.  **Instalar Dependências:**
    ```bash
    npm install
    ```

2.  **Configurar Variáveis de Ambiente:**
    ```bash
    cp .env.example .env
    ```
    *Ajuste a variável `VITE_MOCK_ENABLED=false` para habilitar a integração com o back-end real.*

3.  **Iniciar o Servidor de Desenvolvimento:**
    ```bash
    npm run dev
    ```
    *Abra o navegador no endereço exibido no console (geralmente `http://localhost:5173`).*

4.  **Compilar para Produção:**
    ```bash
    npm run build
    ```

---

## 🧪 Rodando os Testes Automatizados

A suite contém testes focados na lógica reativa das stores do Pinia (cálculos de subtotal, limites de estoque, regras de cupom, controle de sessões e login/logout).

Para rodar os testes de unidade:
```bash
npm run test:unit
```

---

## 🧹 Linter e Verificação de Tipos

Para garantir a limpeza do código e ausência de problemas TypeScript:
```bash
# Analisar e corrigir regras de formatação/eslint
npm run lint

# Verificar integridade de tipos typescript
npm run type-check
```
