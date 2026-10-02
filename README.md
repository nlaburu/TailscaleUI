# TailscaleUI

Interface de bureau pour [Tailscale](https://tailscale.com) — macOS, Ubuntu/Debian et Windows.
Electron + JavaScript sans framework : l'app pilote le CLI `tailscale` officiel (aucun secret stocké, aucune API non documentée).

## Fonctionnalités

- **Installation** de Tailscale en un clic (Linux : script officiel via `pkexec` + droit `--operator` pour ne plus jamais avoir besoin de sudo ; macOS : Homebrew cask `tailscale-app` ; Windows : `winget`).
- **Connexion** : ouvre le navigateur, affiche/copie le lien d'authentification, option serveur de contrôle personnalisé (**Headscale**).
- **État** en direct : connecté / déconnecté / en attente d'approbation, alertes de santé de Tailscale, bouton Connecter/Déconnecter.
- **Adresse actuelle** (IPv4 + nom MagicDNS) en grand, copie en un clic.
- **Appareils** : LED link/activité façon baie de brassage, connexion directe ou via relais DERP, trafic ↓↑, dernière vue, recherche, filtre « en ligne », copie IP/nom, **ping**, **envoi de fichier** (Taildrop), choix d'**exit node**.
- **Réseau** : exit node (+ accès LAN), routes de sous-réseau, MagicDNS, SSH Tailscale, mode bouclier, annoncer cet appareil comme exit node, nom d'appareil.
- **Outils** : ping libre, `netcheck` (UDP/IPv4/IPv6/latence relais), réception de fichiers, console d'admin, **lancement au démarrage**, déconnexion du compte.
- **Icône dans la barre système** (statut, copie d'IP, connecter/déconnecter). Fermer la fenêtre réduit l'app dans la barre.
- UI en **français ou anglais** selon la langue du système.

## Lancer

```bash
npm install
npm start          # développement
npm test           # tests unitaires (parsing du statut, ping, erreurs)
```

## Construire les paquets

```bash
npm run dist:mac     # .dmg + .zip  (à lancer sur macOS)
npm run dist:linux   # .deb + .AppImage
npm run dist:win     # installateur NSIS
```

Pense à remplacer l'e-mail dans `package.json` (`author`, `maintainer`) : requis pour le `.deb`.
Pour distribuer sur macOS sans avertissement Gatekeeper, il faudra signer et notariser l'app (certificat Apple Developer).

## Architecture

| Fichier | Rôle |
| --- | --- |
| `src/tailscale.js` | Détection du binaire, `status --json`, actions, installation, parsing — aucune dépendance Electron |
| `main.js` | Fenêtre, tray, polling (2,5 s visible / 15 s masqué), IPC, démarrage auto |
| `preload.js` | Pont `window.tsui` (contextIsolation, sandbox, CSP stricte) |
| `renderer/` | UI (DOM construit sans `innerHTML` : pas d'injection via les noms d'appareils) |

## Notes par plateforme

- **Linux** : si le service est installé mais que l'utilisateur n'a pas la permission, l'app propose « Accorder l'accès » (équivalent de `sudo tailscale set --operator=$USER`). Il faut un agent polkit (présent sur Ubuntu/Debian desktop). Le tray nécessite l'extension AppIndicator sous GNOME.
- **macOS** : l'app utilise le binaire fourni par `Tailscale.app` (ou Homebrew). Au premier lancement, approuver l'extension réseau dans Réglages Système. Le serveur SSH Tailscale n'existe pas dans l'app macOS (uniquement avec le daemon open source via `brew install tailscale`).
- **Windows** : le CLI fonctionne sans élévation pour l'utilisateur courant.

## Limites connues

Le code a été vérifié par tests unitaires et un test de rendu simulé, **mais pas exécuté sur un vrai poste avec Tailscale** : les premiers essais sur Mac/Ubuntu pourront révéler des ajustements (chemins, messages d'erreur du CLI selon la version).
