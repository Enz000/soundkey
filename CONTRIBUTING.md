# Contribuer à SoundKey

Merci de vouloir aider ! Toutes les contributions sont les bienvenues, petites ou grandes :

- signaler un bug ;
- proposer une idée ou une amélioration ;
- améliorer la détection du BPM ou de la gamme ;
- corriger une faute ou améliorer un texte ;
- traduire l'extension ;
- relire le code d'une pull request.

Pas besoin d'être expert : si tu as un doute, ouvre une issue et pose ta question.

## Signaler un bug

Ouvre une [issue](https://github.com/Enz000/soundkey/issues) et indique :

1. ce que tu as fait (ex. « j'ai cliqué sur le bouton pendant ce morceau ») ;
2. ce qui s'est passé, et ce que tu attendais ;
3. le lien du morceau, si le BPM ou la gamme sont faux, et la valeur que donne ton logiciel (rekordbox, Mixed In Key, Serato…) ;
4. ta version de Chrome (`chrome://version`) et ton système (macOS, Windows, Linux).

Une capture d'écran aide beaucoup.

## Proposer une idée

Ouvre une issue qui explique le besoin : ce que tu veux faire et pourquoi. Pour un gros changement, attends un retour avant de coder, pour ne pas travailler pour rien.

## Proposer un changement de code

### 1. Préparer le projet

Il n'y a rien à installer ni à compiler : l'extension est en JavaScript simple.

1. Crée ta copie du dépôt (bouton **Fork** sur GitHub), puis télécharge-la :
   ```bash
   git clone https://github.com/<ton-pseudo>/soundkey.git
   cd soundkey
   ```
2. Crée une branche pour ton changement :
   ```bash
   git switch -c corrige-bouton-historique
   ```
3. Charge l'extension dans Chrome : `chrome://extensions` › **Mode développeur** › **Charger l'extension non empaquetée** › choisis le dossier.

### 2. Faire et tester ton changement

Après chaque modification :

- clique sur **Recharger** (la flèche ronde) sous SoundKey dans `chrome://extensions` ;
- recharge les onglets SoundCloud ouverts, pour que le bouton sur la page prenne la nouvelle version.

Pour voir les erreurs :

- **la fenêtre** : clic droit dans la fenêtre de l'extension › **Inspecter** ;
- **le service worker** : lien **service worker** sous SoundKey dans `chrome://extensions` ;
- **le bouton sur SoundCloud** : la console de la page SoundCloud (F12).

Avant de proposer ton changement, vérifie au moins à la main :

- [ ] une analyse depuis le bouton sur SoundCloud donne un résultat ;
- [ ] une analyse depuis l'icône de l'extension donne un résultat, sur SoundCloud et sur un autre site (YouTube par exemple) ;
- [ ] le son continue de jouer pendant l'analyse ;
- [ ] l'historique se met à jour, et la suppression d'un morceau marche ;
- [ ] aucune erreur dans les consoles.

Si tu touches à la détection (`analysis.js`), compare tes résultats avec un logiciel de référence sur plusieurs morceaux de styles et de tempos différents, et indique-les dans ta pull request.

### 3. Proposer ta pull request

1. Fais des commits courts, avec un message clair en anglais à l'impératif (ex. `Fix the history delete button`).
2. Garde un historique en ligne droite : pour te mettre à jour avec le projet, utilise `git rebase`, pas `git merge`.
   ```bash
   git remote add upstream https://github.com/Enz000/soundkey.git
   git fetch upstream
   git rebase upstream/main
   ```
3. Envoie ta branche sur ta copie, puis ouvre une pull request vers `main`.
4. Dans la description, explique ce que tu changes, pourquoi, et comment tu l'as testé.

## Règles du code

- **Pas de dépendance ajoutée sans en parler** dans une issue d'abord. L'extension doit rester légère et sans étape de compilation.
- **Rien ne sort de l'ordinateur de l'utilisateur.** Pas d'envoi de son, d'historique ni de statistiques vers un serveur. C'est une promesse de l'extension (voir [PRIVACY.md](PRIVACY.md)).
- **Pas de nouvelle permission Chrome sans bonne raison.** Chaque permission doit être justifiée auprès du Chrome Web Store.
- **Les textes affichés sont en français**, simples et courts.
- Garde le style du code existant : JavaScript moderne, `'use strict'`, pas de framework.

## Licence

SoundKey est sous licence [AGPL-3.0](LICENSE). En proposant une contribution, tu acceptes qu'elle soit publiée sous cette même licence.

## Comportement

Sois respectueux et bienveillant avec les autres. Les critiques portent sur le code, jamais sur les personnes.
