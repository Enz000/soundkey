<p align="center">
  <img src="icons/icon-128.png" width="96" alt="Icône SoundKey">
</p>

<h1 align="center">SoundKey</h1>

<p align="center">
  <b>Le BPM et la gamme du morceau en cours, en un clic.</b><br>
  Extension Chrome gratuite et open source pour les DJ et les producteurs.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-AGPL--3.0-blue" alt="Licence AGPL-3.0"></a>
  <img src="https://img.shields.io/badge/Chrome-Manifest%20V3-ff5500" alt="Chrome Manifest V3">
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/contributions-bienvenues-brightgreen" alt="Contributions bienvenues"></a>
</p>

![SoundKey affiche 126 BPM, La mineur, 8A](store/screenshot-1-resultat.png)

## Ce que fait SoundKey

Tu découvres un son sur SoundCloud et tu veux savoir s'il ira dans ton set ? SoundKey l'écoute 30 secondes et t'affiche :

- **le BPM**, avec l'alternative moitié / double quand il y a un doute ;
- **la gamme**, en français (ex. *La mineur*) ;
- **le code Camelot** (ex. *8A*), pour le mix harmonique.

Et aussi :

- **un bouton directement sur les pages SoundCloud**, qui affiche le résultat sur la page ;
- **un historique** des morceaux analysés, avec le lien vers chaque morceau ;
- **marche aussi sur les autres sites** (YouTube, Bandcamp…) depuis l'icône de l'extension ;
- **tu continues d'entendre la musique** pendant l'analyse.

| Sur SoundCloud | Historique |
|---|---|
| ![Bouton SoundKey sur la page](store/screenshot-2-page-soundcloud.png) | ![Historique des morceaux](store/screenshot-3-historique.png) |

## Respect de ta vie privée

Tout se passe sur ton ordinateur. Le son n'est jamais envoyé sur internet. Pas de compte, pas de pub, pas de suivi. Détails dans [PRIVACY.md](PRIVACY.md).

## Installer

### Depuis le Chrome Web Store

Bientôt disponible.

### Depuis le code source

1. Télécharge le code : bouton **Code › Download ZIP** sur GitHub, puis décompresse-le. Ou avec git :
   ```bash
   git clone https://github.com/Enz000/soundkey.git
   ```
2. Ouvre `chrome://extensions` dans Chrome.
3. Active le **Mode développeur** (en haut à droite).
4. Clique sur **Charger l'extension non empaquetée** et choisis le dossier du projet (celui qui contient `manifest.json`).
5. Épingle l'extension dans la barre d'outils (icône puzzle).

## Utiliser

**Sur SoundCloud.** Un bouton **BPM & gamme** apparaît en bas à droite dès qu'un morceau joue.
- Clique dessus : il écoute 30 s, puis affiche le BPM, la gamme et le code Camelot.
- Un morceau déjà analysé affiche directement son résultat. Clique dessus pour relancer l'analyse.

**Sur n'importe quel site.** Clique sur l'icône SoundKey, puis sur **Analyser le morceau en cours**. Tu peux fermer la petite fenêtre pendant l'écoute : le résultat s'affiche quand tu la rouvres.

**Un clic sur l'icône d'abord.** Chrome exige un clic sur l'icône de l'extension avant de laisser une extension écouter un onglet. Si le bouton te le demande, clique une fois sur l'icône dans la barre d'outils, puis relance : c'est valable tant que l'onglet reste ouvert.

L'onglet **Historique** garde les 200 derniers morceaux analysés.

## Limites

- Le BPM peut sortir à la moitié ou au double du vrai tempo. La fenêtre propose alors l'alternative.
- La gamme est juste environ 70 à 80 % du temps. L'erreur classique : confondre une gamme mineure et sa majeure relative (La mineur / Do majeur).

## Comment ça marche

SoundKey capture le son de l'onglet avec l'API `tabCapture` de Chrome, l'enregistre 30 s, puis l'analyse avec [Essentia.js](https://github.com/MTG/essentia.js), la bibliothèque d'analyse audio de l'Universitat Pompeu Fabra, compilée en WebAssembly.

| Fichier | Rôle |
|---|---|
| `manifest.json` | La configuration de l'extension (Manifest V3). |
| `background.js` | Démarre la capture, ouvre la page invisible (offscreen), garde l'état de l'analyse et l'historique. |
| `offscreen.*` | Capte le son de l'onglet, le rejoue pour que tu l'entendes, enregistre 30 s. |
| `recorder-worklet.js` | Convertit le son en mono pendant l'enregistrement. |
| `sandbox.*` | Fait tourner Essentia.js. Page isolée, car Essentia a besoin d'`eval`, interdit ailleurs dans une extension. |
| `analysis.js` | Calcule le BPM (RhythmExtractor2013, affiné sur la position des temps) et la gamme (KeyExtractor, profil `edma` pour l'électro). |
| `popup.*` | La fenêtre : bouton, progression, résultat, historique. |
| `content.js` | Le bouton sur les pages SoundCloud. |
| `shared.js` | Lecture du morceau dans la barre de lecture SoundCloud, noms des notes. |
| `lib/` | Essentia.js et sa licence. |
| `store/` | Images et textes de la fiche Chrome Web Store, script qui construit le zip. |

## Contribuer

SoundKey est open source et **tout le monde peut contribuer** : signaler un bug, proposer une idée, améliorer la détection, traduire, corriger une faute… Pas besoin d'être expert.

- **Un bug ou une idée ?** Ouvre une [issue](https://github.com/Enz000/soundkey/issues).
- **Envie de coder ?** Lis le [guide de contribution](CONTRIBUTING.md) : il explique comment installer le projet, tester tes changements et proposer une pull request.

## Licence

SoundKey est un logiciel libre, sous licence [GNU AGPL-3.0](LICENSE). Tu peux l'utiliser, l'étudier, le modifier et le redistribuer, à condition de garder la même licence et de partager le code source de tes modifications.

Il utilise [Essentia.js](https://github.com/MTG/essentia.js), sous la même licence.

SoundKey n'est ni affilié à SoundCloud ni approuvé par SoundCloud.

Copyright © 2026 Enzo Santamaria.
