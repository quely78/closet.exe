# closet.exe

Closet digital: cadastre suas roupas, combine peças na tela e descubra se o look combina.

## Estrutura

```
closet.exe/
├── .github/workflows/   # CI (GitHub Actions)
├── docs/                # requisitos e decisões de arquitetura
├── public/demo/         # closet de demonstração (estático)
├── src/
│   ├── components/      # componentes visuais
│   ├── pages/           # telas
│   ├── hooks/           # ligação entre telas e dados
│   ├── domain/          # regras de combinação (TS puro)
│   └── lib/             # Supabase, fotos, clima, MediaPipe
├── ml/                  # modelo próprio de combinação (Python)
│   ├── notebooks/       # treino no Colab (FashionCLIP + PyTorch)
│   ├── api/             # API FastAPI que devolve a nota
│   └── data/            # Polyvore e looks rotulados (fora do Git)
└── supabase/
    ├── migrations/      # SQL do banco e RLS
    ├── tests/database/  # testes do banco (pgTAP)
    └── functions/       # Edge Functions
```

## Tecnologias

React, TypeScript e Vite · Tailwind CSS · Supabase (login, banco e fotos) · Vercel (publicação).
