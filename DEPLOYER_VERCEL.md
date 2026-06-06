# Déployer EduConnect sur Vercel

## Méthode 1 — GitHub + Vercel (recommandée)

1. Crée un compte sur https://github.com et https://vercel.com
2. Sur GitHub : New repository → "educonnect" → public
3. Dans ton terminal :
   ```
   cd educonnect
   git init
   git add .
   git commit -m "EduConnect v1.0 - Collège Moderne Bouaké"
   git remote add origin https://github.com/TON_USERNAME/educonnect.git
   git push -u origin main
   ```
4. Sur Vercel : "New Project" → importer depuis GitHub → "Deploy"
5. Ton lien sera : https://educonnect.vercel.app

## Méthode 2 — Vercel CLI (plus rapide)

```bash
npm install -g vercel
cd educonnect
vercel --prod
```

## Ton app sera accessible sur téléphone directement via le lien Vercel !
