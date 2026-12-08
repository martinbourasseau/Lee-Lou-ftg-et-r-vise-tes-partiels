# Lee-Lou, révise tes partiels

Petit site à deux pour suivre les révisions de Lee-Lou jusqu'aux partiels des 14 et 15 décembre 2026.

- Décompte J-n avant les partiels
- Calendrier du 9 au 15 décembre, une to-do par personne et par jour, avec horaires
- Pour Lee-Lou : cours du matin et annales de l'après-midi, avec le temps prévu, à cocher
- Progression des révisions (temps fait / temps prévu)
- Messages d'encouragement, boutons « café », « j'en ai marre, appelle-moi » et « cœur »

## Lancer

```bash
npm install
npm run dev
```

Sans variables d'environnement, le site tourne en mode local (données dans le navigateur).
Pour se synchroniser à deux : créer un projet Supabase, exécuter `supabase/schema.sql`,
puis renseigner `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` (voir `.env.example`) dans Vercel.
