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
│   └── lib/             # Neon, fotos, clima, MediaPipe
├── ml/                  # modelo próprio de combinação (Python)
│   ├── notebooks/       # treino no Colab (FashionCLIP + PyTorch)
│   ├── api/             # API FastAPI que devolve a nota
│   └── data/            # Polyvore e looks rotulados (fora do Git)
└── db/
    ├── migrations/      # SQL do banco e RLS (Neon)
    └── tests/           # testes do banco (pgTAP, num Postgres local)
```

## Tecnologias

React, TypeScript e Vite · Tailwind CSS · Neon (login e banco) · Vercel (publicação).
