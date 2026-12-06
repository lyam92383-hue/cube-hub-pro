// Cube Hub PRO : prépare un projet (app, logiciel, SaaS…) pour l'équipe IA, et son cerveau Obsidian.
// Ne remplace jamais un fichier existant (sauf les fichiers de branchement .mcp.json et
// .claude/settings.json, qui sont fusionnés).
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const today = () => new Date().toISOString().slice(0, 10);
const safeName = (s) => String(s || '').replace(/[<>:"/\\|?*\x00-\x1f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 90).replace(/[. ]+$/, '') || 'Sans titre';
const slashes = (p) => String(p).replace(/\\/g, '/');

// Types de projets. `stack` = proposition par défaut (Claude la valide avec toi avant de coder).
const TYPES = {
  web: {
    label: 'Application web', icon: '🌐',
    stack: 'Next.js (App Router) + TypeScript + Tailwind CSS · déploiement Vercel',
    checklist: ['Pages et navigation', 'Composants d\'interface', 'Données (API / base)', 'Responsive mobile', 'Tests', 'Déploiement'],
  },
  saas: {
    label: 'SaaS (abonnements)', icon: '💳',
    stack: 'Next.js + TypeScript + Tailwind · Supabase (comptes + base Postgres) · Stripe (abonnements) · Resend (e-mails) · Vercel',
    checklist: ['Landing page', 'Inscription / connexion', 'Fonction principale (le cœur du produit)', 'Abonnement Stripe + portail client', 'Tableau de bord utilisateur', 'E-mails transactionnels', 'Mentions légales / CGU / RGPD', 'Déploiement + nom de domaine', 'Analytics'],
  },
  desktop: {
    label: 'Logiciel PC', icon: '🖥️',
    stack: 'Electron + TypeScript + React (ou Tauri + Rust si l\'app doit être très légère) · installeur Windows',
    checklist: ['Fenêtre principale', 'Fonction principale', 'Réglages sauvegardés', 'Icône + installeur', 'Mises à jour automatiques'],
  },
  mobile: {
    label: 'App mobile', icon: '📱',
    stack: 'Expo (React Native) + TypeScript · test sur ton iPhone avec Expo Go',
    checklist: ['Écrans et navigation', 'Fonction principale', 'Données (locales ou serveur)', 'Notifications', 'Icône + écran de démarrage', 'Publication (TestFlight / stores)'],
  },
  api: {
    label: 'API / backend', icon: '🔌',
    stack: 'Node.js + TypeScript + Hono (ou Python + FastAPI) · Postgres · Docker',
    checklist: ['Modèle de données', 'Routes principales', 'Authentification', 'Validation des entrées', 'Tests', 'Documentation (OpenAPI)', 'Déploiement'],
  },
  outil: {
    label: 'Outil / script / CLI', icon: '🛠️',
    stack: 'Node.js + TypeScript (ou Python) · une commande simple à lancer',
    checklist: ['Fonction principale', 'Options de la commande', 'Messages d\'erreur clairs', 'Tests', 'README d\'utilisation'],
  },
  autre: { label: 'Autre', icon: '✨', stack: 'À choisir avec Claude.', checklist: ['Définir le produit', 'Choisir la stack', 'Premier prototype'] },
};

function writeIfMissing(file, content, report) {
  if (fs.existsSync(file)) { report.skipped.push(file); return false; }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  report.created.push(file);
  return true;
}

function readJSON(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^﻿/, '')); } catch { return null; }
}

// ------------------------------------------------------------------ Cerveau Obsidian

function vaultHome() {
  return `# 🧠 Cerveau PRO

Le cerveau partagé de toutes tes apps, logiciels et SaaS. Claude Code (le chef d'orchestre)
et ses sous-agents y rangent ce qu'ils apprennent et décident, pour ne jamais repartir de zéro
(et dépenser moins de tokens à relire le code).

## Projets
Chaque projet a son dossier dans **Projets/** avec un tableau de bord :
Produit · Architecture · Specs · Roadmap · Décisions · Bugs · Idées · Journal.

## Savoir partagé
Les leçons valables pour tous les projets :
- [[Savoir/Méthode - Chef d'orchestre et sous-agents]]
- [[Savoir/Stack - Choix par défaut]]
- [[Savoir/Sécurité - Checklist]]
- [[Savoir/SaaS - Checklist de lancement]]
- [[Savoir/Git et déploiement]]

## Modèles
Les modèles de notes sont dans **Modèles/** (Réglages d'Obsidian → Modèles → dossier « Modèles »).
`;
}

const SAVOIR = {
  "Méthode - Chef d'orchestre et sous-agents": `# Méthode : chef d'orchestre et sous-agents

1. **Comprendre** : Claude lit le cerveau (\`brain_overview\`), pose ses questions, écrit la **spec** (\`brain_log\` kind "spec").
2. **Découper** : une fonctionnalité = des tâches indépendantes qui touchent des **fichiers différents**.
3. **Déléguer en parallèle** :
   - 🤝 **Codex** (\`codex_delegate\`) : gros code bien spécifié (backend, routes, migrations, refactorisation).
   - 🧩 **Sous-agent Claude** (\`claude_delegate\`) : une autre partie en même temps (front, tests), ou une relecture sérieuse en mode "read".
   - ⚡ **LLM local** (\`llm_quick\`) : petites tâches gratuites (textes, données de test, résumés, noms).
4. **Vérifier** : Claude relit tout, lance les tests / le build, corrige.
5. **Ranger** : \`brain_log\` (decision, module, bug, release) + une ligne de journal.

Règle d'or : un sous-agent ne voit pas la conversation. Sa tâche doit tout contenir (fichiers, API, contraintes, critères de réussite).
`,
  'Stack - Choix par défaut': `# Stack : choix par défaut

| Besoin | Choix par défaut | Pourquoi |
|---|---|---|
| App web / SaaS | Next.js + TypeScript + Tailwind | Très bien connu des IA, un seul projet front + back |
| Comptes + base de données | Supabase (Postgres + Auth) | Gratuit pour démarrer, sécurité par lignes (RLS) |
| Paiements / abonnements | Stripe (Checkout + Customer Portal) | Standard, mode test complet |
| E-mails | Resend | Simple, offre gratuite |
| Hébergement web | Vercel | Déploiement à chaque push |
| Logiciel PC | Electron (ou Tauri si léger) | Le code web devient une app Windows |
| App mobile | Expo (React Native) | Test direct sur iPhone avec Expo Go |
| API seule | Hono (Node) ou FastAPI (Python) | Rapide, typé |

Toujours : TypeScript strict, ESLint + Prettier, tests (Vitest / Playwright), \`.env\` jamais commité.
`,
  'Sécurité - Checklist': `# Sécurité : checklist

- [ ] Les secrets (clés API, mots de passe) sont dans \`.env\`, jamais dans le code ni dans git. \`.env.example\` sans valeurs.
- [ ] Toute entrée utilisateur est validée **côté serveur** (zod, pydantic…).
- [ ] Chaque route privée vérifie l'utilisateur connecté ET qu'il a le droit d'accéder à CETTE donnée.
- [ ] Base Supabase : RLS activée sur toutes les tables.
- [ ] Webhooks Stripe : signature vérifiée.
- [ ] Pas de \`dangerouslySetInnerHTML\` / \`eval\` avec des données utilisateur.
- [ ] Limite de requêtes (rate limit) sur l'inscription, la connexion et les routes coûteuses.
- [ ] Dépendances à jour (\`npm audit\`).
- [ ] Relecture sécurité par le sous-agent Claude (\`claude_delegate\` mode "read") avant chaque mise en ligne.
`,
  'SaaS - Checklist de lancement': `# SaaS : checklist de lancement

## Produit
- [ ] Le problème et la cible sont clairs (une phrase).
- [ ] La fonction principale marche de bout en bout.
- [ ] Onboarding : un nouvel utilisateur comprend en moins d'une minute.

## Argent
- [ ] Prix choisis (gratuit / essai / payant).
- [ ] Stripe en mode test → parcours complet testé → passage en mode live.
- [ ] Portail client (changer de carte, annuler).

## Légal (France / UE)
- [ ] Mentions légales, CGU / CGV, politique de confidentialité.
- [ ] Bandeau cookies si traceurs non essentiels.
- [ ] Statut pour encaisser (ex. micro-entreprise) — demander à un adulte / un pro selon ta situation.

## Technique
- [ ] Nom de domaine + HTTPS.
- [ ] Sauvegardes de la base.
- [ ] Suivi des erreurs (Sentry) et analytics simples.
`,
  'Git et déploiement': `# Git et déploiement

- \`git\` dès le premier jour : un commit par étape qui marche. Les sous-agents travaillent mieux (et on peut annuler) dans un dépôt git.
- Branche \`main\` = ce qui est en ligne. Une branche par grosse fonctionnalité.
- Messages de commit clairs : « Ajoute la connexion Google », « Corrige le calcul du prix ».
- Avant de déployer : tests + build OK, \`.env\` de production rempli sur l'hébergeur.
- Vercel : relier le dépôt GitHub → chaque push sur main déploie.
`,
};

const MODELES = {
  'Décision': '---\ntype: Décision\nprojet: \ncréé: {{date}}\ntags: [pro, decision]\n---\n# {{title}}\n\n## Contexte\n\n## Décision\n\n## Pourquoi\n\n## Conséquences\n',
  'Bug': '---\ntype: Bug\nstatut: ouvert\ncréé: {{date}}\ntags: [pro, bug]\n---\n# {{title}}\n\n## Symptôme\n\n## Cause\n\n## Correction\n\n## Comment éviter\n',
  'Idée': '---\ntype: Idée\nstatut: à trier\ncréé: {{date}}\ntags: [pro, idee]\n---\n# {{title}}\n\n## Idée\n\n## Pour qui / quel problème\n\n## Effort estimé\n',
  'Spec': '---\ntype: Spec\nstatut: à faire\ncréé: {{date}}\ntags: [pro, spec]\n---\n# {{title}}\n\n## Objectif\n\n## Parcours utilisateur\n\n## Règles et cas limites\n\n## Critères d\'acceptation\n- [ ] \n\n## Hors périmètre\n',
  'Module': '---\ntype: Module\ncréé: {{date}}\ntags: [pro, module]\n---\n# {{title}}\n\n## Rôle\n\n## Fichiers\n\n## API (fonctions, routes, événements)\n\n## Données\n\n## Dépendances\n\n## À savoir\n',
};

function ensureVault(vault, report = { created: [], skipped: [] }) {
  fs.mkdirSync(path.join(vault, 'Projets'), { recursive: true });
  writeIfMissing(path.join(vault, '00 Accueil.md'), vaultHome(), report);
  for (const [name, body] of Object.entries(SAVOIR)) {
    writeIfMissing(path.join(vault, 'Savoir', `${name}.md`), `---\ntype: Savoir\ncréé: "${today()}"\ntags: [pro, savoir]\n---\n${body}`, report);
  }
  for (const [name, body] of Object.entries(MODELES)) writeIfMissing(path.join(vault, 'Modèles', `${name}.md`), body, report);
  // Réglage Obsidian minimal : dossier des modèles, plugins utiles.
  writeIfMissing(path.join(vault, '.obsidian', 'templates.json'), JSON.stringify({ folder: 'Modèles', dateFormat: 'YYYY-MM-DD' }, null, 2), report);
  writeIfMissing(path.join(vault, '.obsidian', 'core-plugins.json'), JSON.stringify(['file-explorer', 'global-search', 'switcher', 'graph', 'backlink', 'outgoing-link', 'tag-pane', 'page-preview', 'templates', 'outline', 'daily-notes', 'canvas', 'properties'], null, 2), report);
  return report;
}

function ensureProjectBrain(vault, { name, genre = 'autre', pitch = '', folder = '' }, report = { created: [], skipped: [] }) {
  ensureVault(vault, report);
  const t = TYPES[genre] || TYPES.autre;
  const dir = path.join(vault, 'Projets', safeName(name));
  const fm = (type, extra = '') => `---\ntype: ${type}\nprojet: "${name}"\ncréé: "${today()}"\nmaj: "${today()}"\ntags: [pro]${extra}\n---\n`;
  for (const sub of ['Produit', 'Architecture', 'Architecture/Modules', 'Specs', 'Roadmap', 'Roadmap/Versions', 'Décisions', 'Bugs', 'Idées', 'Journal']) fs.mkdirSync(path.join(dir, sub), { recursive: true });
  writeIfMissing(path.join(dir, `00 ${safeName(name)} - Tableau de bord.md`), `${fm('Tableau de bord', `\nstatut: "idée"`)}
# ${t.icon} ${name}

**Type :** ${t.label}
**Dossier du projet :** \`${folder}\`
**Stack proposée :** ${t.stack}

## Le pitch
${pitch || '_À écrire avec Claude._'}

## Produit
- [[Produit/Vision]]
- [[Produit/Utilisateurs et problème]]
- [[Produit/Fonctionnalités MVP]]${genre === 'saas' ? '\n- [[Produit/Business model]]' : ''}

## Technique
- [[Architecture/Stack]]
- [[Architecture/Données]]
- [[Roadmap/Roadmap]]

## Où on en est
${t.checklist.map((c) => `- [ ] ${c}`).join('\n')}

## Dossiers
Specs · Architecture/Modules · Décisions · Bugs · Idées · Roadmap/Versions · Journal
`, report);
  writeIfMissing(path.join(dir, 'Produit', 'Vision.md'), `${fm('Produit')}
# Vision

## En une phrase
${pitch || ''}

## Ce que ça change pour l'utilisateur

## Ce qui le rend unique (vs ce qui existe)

## Ce qu'on ne fera PAS (au moins au début)
`, report);
  writeIfMissing(path.join(dir, 'Produit', 'Utilisateurs et problème.md'), `${fm('Produit')}
# Utilisateurs et problème

## Pour qui ?

## Leur problème aujourd'hui

## Comment ils le règlent aujourd'hui (concurrents, bricolage)
`, report);
  writeIfMissing(path.join(dir, 'Produit', 'Fonctionnalités MVP.md'), `${fm('Produit')}
# Fonctionnalités MVP

La plus petite version utile. Chaque fonctionnalité devient une note dans **Specs/**.

| Fonctionnalité | Priorité | Spec | Statut |
|---|---|---|---|
|  | indispensable |  | à faire |
`, report);
  if (genre === 'saas') {
    writeIfMissing(path.join(dir, 'Produit', 'Business model.md'), `${fm('Produit')}
# Business model

## Offres et prix
| Offre | Prix | Contenu |
|---|---|---|
| Gratuit | 0 € |  |
| Pro | ? €/mois |  |

## Coûts (hébergement, API, e-mails)

## Objectif : combien d'abonnés pour être rentable ?
`, report);
  }
  writeIfMissing(path.join(dir, 'Architecture', 'Stack.md'), `${fm('Architecture')}
# Stack

**Proposition de départ :** ${t.stack}

_À valider avec Claude, puis noter le choix final avec brain_log (kind "decision")._

## Choix final
| Couche | Outil | Version |
|---|---|---|
| Front |  |  |
| Back |  |  |
| Base de données |  |  |
| Hébergement |  |  |

## Commandes
- Installer :
- Lancer en dev :
- Tests :
- Build :
`, report);
  writeIfMissing(path.join(dir, 'Architecture', 'Données.md'), `${fm('Architecture')}
# Données

## Entités (tables / collections)

## Relations

## Qui a le droit de lire / écrire quoi
`, report);
  writeIfMissing(path.join(dir, 'Roadmap', 'Roadmap.md'), `${fm('Roadmap')}
# Roadmap

## v0.1 — Prototype
- [ ]

## v1.0 — Lancement
- [ ]

## Plus tard
-
`, report);
  return { dir, report };
}

// ------------------------------------------------------------------ Projet

function claudeMd({ name, genre, team }) {
  const t = TYPES[genre] || TYPES.autre;
  const has = (k) => team[k] !== false;
  return `# ${name} — ${t.label}

Ce projet est piloté depuis **Cube Hub PRO**. Tu es **Claude Code, le chef d'orchestre** :
tu comprends ce que veut le créateur, tu écris les specs, tu découpes, tu délègues à tes sous-agents,
tu vérifies, tu documentes. Le créateur débute : explique simplement, en français, et demande avant les gros choix.

## L'équipe

| Qui | Rôle | Comment |
|---|---|---|
| 🎼 **Toi (Claude Code)** | Chef d'orchestre : produit, architecture, plan, code délicat, relecture finale | — |
${has('codex') ? '| 🤝 **Codex** (sous-agent) | Gros code bien spécifié : backend, routes, migrations, refactorisation, tests, 2e avis | `codex_delegate` |\n' : ''}${has('claude') ? '| 🧩 **Claude Code n°2** (sous-agent) | Une autre partie EN PARALLÈLE (front, tests…), ou relecture sécurité / qualité en mode "read" | `claude_delegate` |\n' : ''}${has('llm') ? '| ⚡ **LLM local** | Petites tâches gratuites : textes d\'interface, données de test, résumés, noms, doc | `llm_quick` |\n' : ''}${has('browser') ? '| 🌐 **Navigateur de test** | Ouvrir l\'app en local, cliquer, vérifier, capturer l\'écran | outils `mcp__playwright__*` |\n' : ''}${has('docs') ? '| 📚 **Docs à jour** | Documentation récente des librairies (Next.js, Supabase, Stripe…) | outils `mcp__context7__*` |\n' : ''}| 🧠 **Cerveau Obsidian** | La mémoire du projet (produit, specs, décisions) et le savoir partagé | \`brain_*\` |

## Méthode de travail

1. **Début de session** : \`team_status\` puis \`brain_overview\` (et \`brain_search\` au besoin) AVANT de relire du code.
2. **Nouvelle fonctionnalité** : pose tes questions, écris la spec (\`brain_log\` kind "spec" : objectif, parcours, critères d'acceptation), fais-la valider.
3. **Découpe** en tâches indépendantes qui touchent des **fichiers différents**.
${has('codex') || has('claude') ? `4. **Délègue en parallèle** : ${has('codex') ? '`codex_delegate` (ex. backend / API)' : ''}${has('codex') && has('claude') ? ' et ' : ''}${has('claude') ? '`claude_delegate` (ex. interface / tests)' : ''} en même temps.
   Les sous-agents ne voient pas ta conversation : donne une spécification complète (fichiers, API, contraintes, critères).
   Jamais deux sous-agents sur les mêmes fichiers. **Relis toujours** leur travail.\n` : ''}${has('llm') ? `5. **Petite tâche ?** → \`llm_quick\` (textes, données de test avec \`style: "donnees"\` et \`write_to\`, résumés de fichiers via \`files\`). S'il est injoignable, fais-le toi-même.\n` : ''}6. **Garde pour toi** : l'architecture, les choix produit avec le créateur, le code de sécurité (auth, paiements, droits d'accès), la vérification finale.
7. **Vérifie** : lance les tests et le build${has('browser') ? ', ouvre l\'app avec le navigateur de test' : ''}. Pas de « c'est fini » sans preuve.
8. **Range** : \`brain_log\` (decision / module / bug / release / idee) + une ligne de journal. Une leçon utile pour tous les projets → kind "savoir".
9. **Git** : propose un commit à la fin de chaque étape qui marche.

## Stack

Proposition de départ : **${t.stack}**.
Avant de créer le code, valide la stack avec le créateur et note le choix (\`brain_log\` kind "decision", et la note Architecture/Stack).

## Conventions

- TypeScript strict (ou typage Python) ; code lisible, petites fonctions ; commentaires en français, noms en anglais.
- Secrets dans \`.env\` (jamais commité), avec un \`.env.example\` sans valeurs.
- Valider côté serveur tout ce qui vient de l'utilisateur ; vérifier les droits sur chaque route privée.
- Textes de l'interface en français, faciles à traduire plus tard.
- Voir la note « Sécurité - Checklist » du cerveau avant chaque mise en ligne.
`;
}

function agentsMd({ name, genre }) {
  const t = TYPES[genre] || TYPES.autre;
  return `# AGENTS.md — consignes pour Codex

Tu es **Codex, sous-agent** sur le projet « ${name} » (${t.label}). Claude Code est le chef d'orchestre :
il t'envoie des tâches précises via Cube Hub PRO. Fais exactement la tâche demandée, rien de plus.

## Règles
- Respecte la stack et la structure déjà en place (lis package.json / pyproject.toml et le code voisin avant d'écrire).
- TypeScript strict (ou typage Python). Pas de nouvelle dépendance sans que la tâche le demande.
- Valide côté serveur tout ce qui vient de l'utilisateur. Jamais de secret dans le code : variables d'environnement.
- Ne touche pas à \`.mcp.json\`, \`.claude/\`, \`CLAUDE.md\`, \`AGENTS.md\`, \`.env\` sauf demande explicite.
- Un autre sous-agent peut travailler en même temps : ne modifie que les fichiers de ta tâche.
- Lance les tests / le typage concernés si c'est possible.
- Commentaires en français, noms de variables en anglais.
- Termine par un résumé court : ce que tu as fait, fichiers touchés, points à vérifier.
`;
}

// Sur Windows, Claude Code lance npx/npm via cmd /c.
function cmdEntry(c) {
  const parts = splitArgs(c.args || '');
  if (/\.(bat|cmd)$/i.test(c.command) || /^(npx|npm|pnpm|yarn|bunx)$/i.test(c.command)) return { command: 'cmd', args: ['/c', c.command, ...parts] };
  return { command: c.command, args: parts };
}

/**
 * Écrit (ou met à jour) .mcp.json et .claude/settings.json pour brancher l'équipe.
 * runtime = { node, electron, mcpScript, hookScript }, team = réglages (browser, docs…).
 */
function writeWiring({ folder, projectId, name, team, runtime }) {
  const mcpFile = path.join(folder, '.mcp.json');
  const mcp = readJSON(mcpFile) || {};
  mcp.mcpServers = mcp.mcpServers || {};
  const env = { CUBE_HUB_PROJECT: projectId, CUBE_PROJECT_DIR: folder, CUBE_PROJECT_NAME: name };
  if (runtime.node) {
    mcp.mcpServers['cube-equipe'] = { command: slashes(runtime.node), args: [slashes(runtime.mcpScript)], env };
  } else {
    mcp.mcpServers['cube-equipe'] = { command: slashes(runtime.electron), args: [slashes(runtime.mcpScript)], env: { ...env, ELECTRON_RUN_AS_NODE: '1' } };
  }
  if (team.browser?.enabled && team.browser.command) mcp.mcpServers.playwright = cmdEntry(team.browser);
  else delete mcp.mcpServers.playwright;
  if (team.docs?.enabled && team.docs.command) mcp.mcpServers.context7 = cmdEntry(team.docs);
  else delete mcp.mcpServers.context7;
  fs.writeFileSync(mcpFile, JSON.stringify(mcp, null, 2) + '\n');

  // Réglages de projet de Claude Code : outils du cerveau autorisés, témoin des MCP.
  const setFile = path.join(folder, '.claude', 'settings.json');
  fs.mkdirSync(path.dirname(setFile), { recursive: true });
  const s = readJSON(setFile) || {};
  s.permissions = s.permissions || {};
  const allow = new Set(s.permissions.allow || []);
  for (const t of ['brain_overview', 'brain_search', 'brain_read', 'brain_write', 'brain_log', 'team_status', 'llm_quick']) allow.add(`mcp__cube-equipe__${t}`);
  if (team.docs?.enabled) allow.add('mcp__context7');
  s.permissions.allow = [...allow];
  s.enabledMcpjsonServers = [...new Set([...(s.enabledMcpjsonServers || []).filter((k) => k in mcp.mcpServers), ...Object.keys(mcp.mcpServers)])];
  s.hooks = s.hooks || {};
  const isOurs = (h) => h && typeof h.command === 'string' && /cube-(equipe|pro)-hook/.test(h.command);
  for (const ev of ['PreToolUse', 'PostToolUse']) {
    const list = (Array.isArray(s.hooks[ev]) ? s.hooks[ev] : [])
      .map((e) => ({ ...e, hooks: (e.hooks || []).filter((h) => !isOurs(h)) }))
      .filter((e) => e.hooks.length);
    if (runtime.node) list.push({ matcher: 'mcp__(playwright|context7)__.*', hooks: [{ type: 'command', command: `"${slashes(runtime.node)}" "${slashes(runtime.hookScript)}" ${projectId}` }] });
    if (list.length) s.hooks[ev] = list; else delete s.hooks[ev];
  }
  if (!Object.keys(s.hooks).length) delete s.hooks;
  fs.writeFileSync(setFile, JSON.stringify(s, null, 2) + '\n');
  return [mcpFile, setFile];
}

function splitArgs(str) {
  const out = [];
  const re = /"([^"]*)"|(\S+)/g;
  let m;
  while ((m = re.exec(String(str)))) out.push(m[1] ?? m[2]);
  return out;
}

function gitInit(folder, report) {
  if (fs.existsSync(path.join(folder, '.git'))) return;
  try {
    const r = spawnSync('git', ['init', '-b', 'main'], { cwd: folder, windowsHide: true, timeout: 15000 });
    if (r.status === 0) report.created.push(path.join(folder, '.git'));
  } catch {}
}

function scaffoldProject({ folder, projectId, name, genre = 'autre', pitch = '', team, runtime, vault }) {
  const report = { created: [], skipped: [] };
  const t = TYPES[genre] || TYPES.autre;
  fs.mkdirSync(folder, { recursive: true });
  const w = (rel, content) => writeIfMissing(path.join(folder, rel), content, report);
  w('CLAUDE.md', claudeMd({ name, genre, team: {
    codex: team.codex?.enabled, claude: team.claude?.enabled, llm: team.llm?.enabled, browser: team.browser?.enabled, docs: team.docs?.enabled,
  } }));
  w('AGENTS.md', agentsMd({ name, genre }));
  w('.gitignore', 'node_modules/\n.next/\ndist/\nbuild/\nout/\ncoverage/\n.env\n.env.*\n!.env.example\n__pycache__/\n.venv/\n*.log\n.DS_Store\n.claude/settings.local.json\n');
  w('README.md', `# ${name}\n\n${t.icon} ${t.label} créé(e) avec Cube Hub PRO.\n\n${pitch ? `> ${pitch}\n\n` : ''}## Stack proposée\n${t.stack}\n\n_(Claude la valide avec toi, puis met ce README à jour avec les commandes pour installer, lancer et tester.)_\n\nLe cerveau du projet est dans le coffre Obsidian, dossier \`Projets/${safeName(name)}\`.\n`);
  report.created.push(...writeWiring({ folder, projectId, name, team, runtime }));
  gitInit(folder, report);
  let brainDir = null;
  if (vault) brainDir = ensureProjectBrain(vault, { name, genre, pitch, folder }, report).dir;
  return { report, brainDir };
}

module.exports = { scaffoldProject, writeWiring, ensureVault, ensureProjectBrain, TYPES, safeName };
