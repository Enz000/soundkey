# SoundKey

BPM et gamme du morceau en cours. Extension Chrome qui écoute le morceau en cours dans l'onglet (SoundCloud, mais aussi YouTube, Bandcamp…) et affiche son BPM et sa gamme, avec la notation Camelot.

## Installer

1. Ouvre `chrome://extensions`.
2. Active le **Mode développeur** (en haut à droite).
3. Clique sur **Charger l'extension non empaquetée** et choisis ce dossier.
4. Épingle l'extension dans la barre d'outils (icône puzzle).

## Utiliser

**Depuis la page SoundCloud.** Un bouton **BPM & gamme** apparaît en bas à droite, au-dessus de la barre de lecture, dès qu'un morceau joue.
- Clique dessus : il écoute 30 s, puis affiche le BPM, la gamme et le code Camelot.
- Un morceau déjà analysé affiche directement son résultat. Clique dessus pour relancer l'analyse.
- Chrome exige un clic sur l'icône de l'extension avant de laisser capter le son d'un onglet. Si le bouton le demande, clique une fois sur l'icône dans la barre d'outils, puis relance : c'est valable tant que l'onglet reste ouvert.

**Depuis l'icône de l'extension**, sur n'importe quel site : clique sur l'icône, puis sur **Analyser le morceau en cours**. Tu peux fermer la petite fenêtre pendant l'écoute : le résultat s'affiche quand tu la rouvres.

L'onglet **Historique** de la fenêtre liste les morceaux déjà analysés (titre, artiste, BPM, gamme, lien SoundCloud). Il garde les 200 derniers.

Après une mise à jour de l'extension, recharge les onglets SoundCloud déjà ouverts pour que le bouton y apparaisse.

Tout se passe sur ton ordinateur : le son n'est envoyé nulle part.

## Comment ça marche

| Fichier | Rôle |
|---|---|
| `popup.*` | La fenêtre : bouton, progression, résultat, historique. |
| `content.js` | Le bouton sur les pages SoundCloud. |
| `shared.js` | Lecture du morceau dans la barre de lecture SoundCloud, noms des notes. |
| `background.js` | Démarre la capture, ouvre la page invisible (offscreen), garde l'état de l'analyse et l'historique. |
| `offscreen.*` | Capte le son de l'onglet, le rejoue pour que tu l'entendes, enregistre 30 s. |
| `recorder-worklet.js` | Convertit le son en mono pendant l'enregistrement. |
| `sandbox.*` | Fait tourner Essentia.js. Page isolée, car Essentia a besoin d'`eval`, interdit ailleurs dans une extension. |
| `analysis.js` | Calcule le BPM (RhythmExtractor2013, affiné sur la position des temps) et la gamme (KeyExtractor, profil `edma` pour l'électro). |

## Limites

- Erreurs possibles sur le BPM : moitié ou double du vrai tempo. La fenêtre propose l'alternative.
- La gamme est juste environ 70 à 80 % du temps. L'erreur classique : confondre une gamme mineure et sa majeure relative (La mineur / Do majeur).

## Confidentialité

Le son est analysé sur ton ordinateur et n'est envoyé nulle part. Détails dans [PRIVACY.md](PRIVACY.md).

## Licence

SoundKey est un logiciel libre, sous licence [GNU AGPL-3.0](LICENSE). Il utilise [Essentia.js](https://github.com/MTG/essentia.js), sous la même licence.

Copyright © 2026 Enzo Santamaria.
