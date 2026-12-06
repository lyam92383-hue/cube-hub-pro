# Cube Hub PRO — édition apps, logiciels et SaaS

Variante de **Cube Hub V2** (édition Roblox), pour créer tes **apps web, logiciels PC, apps mobiles, API et SaaS**.
Inspirée de [Cube Hub](https://github.com/Harlo9/cube-hub) de Harlo9 (licence MIT).

## L'équipe

| Qui | Rôle | Branché par |
|---|---|---|
| 👑 **Claude Code** | Chef d'orchestre : produit, specs, architecture, découpage, vérification | onglet **Claude** |
| 🤝 **Codex** | Sous-agent : gros code bien spécifié (backend, routes, refactorisation, tests) | outil `codex_delegate` (lance `codex exec`) + onglet **Codex** |
| 🧩 **Claude Code n°2** | Sous-agent : une autre partie **en parallèle** (front, tests) ou relecture sécurité en lecture seule | outil `claude_delegate` (lance `claude -p`) |
| ⚡ **LLM local** (optionnel) | Petites tâches gratuites : textes d'interface, données de test, résumés, doc | outil `llm_quick` (Ollama, LM Studio, Open WebUI…) |
| 🌐 **Navigateur de test** | Claude ouvre l'app, clique, vérifie | MCP Playwright (`npx @playwright/mcp`) |
| 📚 **Docs à jour** | Doc récente de Next.js, Supabase, Stripe… | MCP Context7 (`npx @upstash/context7-mcp`) |
| 🧠 **Cerveau Obsidian** | Produit, specs, architecture, décisions, bugs, roadmap + savoir partagé | outils `brain_*` |

Les deux sous-agents peuvent travailler **en même temps** sur des fichiers différents : Claude découpe, délègue, puis relit tout.
Un sous-agent ne peut pas lancer lui-même d'autres sous-agents (pas de boucle).

## Lancer

Double-clique sur **Cube Hub PRO** sur le Bureau, ou :

```powershell
npx electron .
```

Raccourci clavier du widget : **Ctrl+Alt+P** (la V2 garde Ctrl+Alt+W).

## Créer un projet

Bouton **Nouveau projet PRO** (ou Ctrl+N) : nom, type (SaaS, app web, logiciel PC, app mobile, API, outil), pitch. Cube Hub PRO crée :

- `CLAUDE.md` (méthode du chef d'orchestre + délégation en parallèle) et `AGENTS.md` (consignes de Codex) ;
- `.mcp.json` (équipe, navigateur, docs) et `.claude/settings.json` ;
- un dépôt **git** (on peut annuler ce que font les sous-agents) ;
- le cerveau dans le coffre Obsidian `Documents\Cerveau PRO` : `Projets/<projet>/` avec Produit, Architecture, Specs, Roadmap, Décisions, Bugs, Idées, Journal.

Puis Claude démarre avec un brief : il te pose ses questions, te propose une stack, la fait valider, et planifie qui fait quoi.
Le code lui-même (Next.js, Expo…) est créé par Claude **après** ta validation de la stack.

Un dossier existant peut aussi passer en PRO (clic droit → **Passer en projet PRO**) : aucun fichier n'est remplacé.

## Les onglets d'un projet

- **Claude** : la session du chef d'orchestre.
- **Codex** : Codex en direct dans le dossier.
- **Dev** : `npm install` + `npm run dev` (ou ton propre terminal).
- **Équipe** : qui travaille en ce moment, les sous-agents en parallèle, les tokens économisés.

## Cohabitation avec Cube Hub V2

Les deux apps peuvent être installées ensemble : PRO a ses propres réglages (`~/.cube-widget/windows-hub-pro.json`, `equipe-pro.json`),
son journal (`~/.cube-widget/equipe-pro/`), son serveur MCP (`~/.cube-widget/bin/cube-pro-mcp.js`), son coffre (`Cerveau PRO`)
et le port 47822 pour le téléphone. Le suivi des sessions Claude Code (hook global) est partagé.

## Fichiers propres à PRO

- `src/team/mcp-server.js` — serveur MCP : `codex_delegate`, `claude_delegate`, `llm_quick`, `brain_*`, `team_status`
- `src/team/scaffold.js` — types de projets, CLAUDE.md / AGENTS.md, branchements, git, cerveau
- `src/team/equipe-hook.js` — note l'activité du navigateur de test et des docs
- `src/renderer/team.js` — onglets, panneau Équipe, assistant, réglages
