# Medical System

Projeto reorganizado com front-end React + Vite totalmente refeito e integração corrigida com o back-end.

## Estrutura

- `backend/`: API Express + GraphQL
- `frontend/`: interface React com autenticação, cadastros e agenda

## Melhorias aplicadas

- front-end reconstruído com nova organização de pastas
- login com persistência de sessão
- consumo correto de REST (`/api/login`, `/api/doctors`, `/api/patients`, `/api/specialties`)
- consumo correto de GraphQL (`/graphql`)
- cadastro de médicos e pacientes
- agendamento e cancelamento de consultas
- painel estilizado e responsivo
- remoção dos arquivos padrões do template Vite
- correções mínimas no back-end para suportar o fluxo real do front-end

## Como rodar

### 1) Back-end

```bash
cd backend
npm install
npm run dev
```

Crie um arquivo `.env` usando o modelo `.env.example`.

### 2) Front-end

```bash
cd frontend
npm install
npm run dev
```

Se necessário, crie um `.env` baseado em `frontend/.env.example`.
