# Fiche Chrome Web Store : SoundKey

Textes à copier-coller dans le tableau de bord développeur
(https://chrome.google.com/webstore/devconsole).

---

## Onglet « Fiche Play Store » (Store listing)

**Nom** (vient du manifest) : SoundKey

**Résumé** (vient du manifest, 132 caractères max) :
BPM et gamme du morceau en cours : écoute l'onglet et donne le BPM, la gamme et le code Camelot.

**Catégorie** : la plus proche de « Musique » ou « Divertissement » dans la liste (sinon « Outils »)

**Langue** : Français

**Description** :

```
SoundKey te donne le BPM et la gamme du morceau que tu écoutes, en un clic.

Pensé pour les DJ et les producteurs : tu découvres un son sur SoundCloud, tu veux savoir s'il ira dans ton set ? SoundKey l'écoute 30 secondes et t'affiche :
• le BPM (avec l'alternative moitié / double quand il y a un doute)
• la gamme (ex. La mineur)
• le code Camelot (ex. 8A), pour le mix harmonique

COMMENT ÇA MARCHE
• Sur SoundCloud, un bouton « BPM & gamme » apparaît en bas à droite. Clique dessus pendant que le morceau joue.
• Sur les autres sites (YouTube, Bandcamp…), clique sur l'icône SoundKey puis sur « Analyser le morceau en cours ».
• Tu continues d'entendre la musique pendant l'analyse.
• Chrome demande un clic sur l'icône de l'extension une fois par onglet avant d'autoriser l'écoute : c'est une protection de Chrome.

HISTORIQUE
Retrouve tous les morceaux analysés avec leur titre, artiste, BPM, gamme et le lien vers la page SoundCloud.

RESPECT DE TA VIE PRIVÉE
L'analyse se fait entièrement sur ton ordinateur. Le son n'est jamais envoyé sur internet. Pas de compte, pas de pub, pas de suivi.

LOGICIEL LIBRE
SoundKey est open source (licence AGPL-3.0) et utilise Essentia.js, la bibliothèque d'analyse audio de l'Universitat Pompeu Fabra.
Code source : https://github.com/Enz000/soundkey

SoundKey n'est ni affilié à SoundCloud ni approuvé par SoundCloud.
```

**Icône** : `icons/icon-128.png`

**Captures d'écran** (1280×800) : `store/screenshot-1-resultat.png`, `store/screenshot-2-page-soundcloud.png`, `store/screenshot-3-historique.png`

**Petite image promotionnelle** (440×280) : `store/promo-440x280.png`

**Bannière promotionnelle extra large** (1400×560, facultative) : `store/marquee-1400x560.jpg`

**Site web officiel** : https://github.com/Enz000/soundkey

**URL d'assistance** : https://github.com/Enz000/soundkey/issues

---

## Onglet « Pratiques de confidentialité » (Privacy practices)

**Objectif unique** :

```
SoundKey mesure le BPM et la gamme musicale du morceau qui joue dans l'onglet courant, à la demande de l'utilisateur, et garde un historique local des morceaux analysés.
```

**Justification des permissions** :

| Permission | Texte à coller |
|---|---|
| `tabCapture` | Capturer le son de l'onglet courant pendant 30 secondes, uniquement quand l'utilisateur lance une analyse, pour mesurer le BPM et la gamme du morceau. Le son est analysé sur l'appareil et n'est jamais envoyé ni conservé. |
| `offscreen` | Le service worker ne peut pas traiter l'audio : un document offscreen (raison USER_MEDIA) reçoit le flux de l'onglet, le rejoue pour que l'utilisateur continue d'entendre la musique et l'enregistre pour l'analyse. |
| `storage` | Garder localement l'historique des morceaux analysés (titre, artiste, lien, BPM, gamme) et l'état de l'analyse en cours. Rien n'est synchronisé ni envoyé. |
| `activeTab` | Chrome n'autorise la capture du son d'un onglet qu'après un clic de l'utilisateur sur l'icône de l'extension dans cet onglet. activeTab donne aussi accès au titre et à l'adresse de l'onglet, utilisés pour nommer le morceau analysé. |
| `scripting` | Lire, dans l'onglet actif, le titre, l'artiste et la pochette du morceau affichés dans la barre de lecture, pour les associer au résultat. |
| Accès à l'hôte (`https://soundcloud.com/*`, script de contenu) | Afficher sur les pages SoundCloud un bouton qui lance l'analyse et montre le résultat. |

**Code distant** : Non, je n'utilise pas de code distant. (Tout le code, y compris Essentia.js et son fichier WebAssembly, est inclus dans le paquet.)

**Utilisation des données** : le Chrome Web Store demande de déclarer aussi les données gardées uniquement sur l'appareil. Cocher :

- **Historique Web** : la liste des morceaux analysés, avec le lien de leur page SoundCloud.
- **Contenu du site Web** : le titre, l'artiste et la pochette lus dans la page, et le son de l'onglet.

Ne pas cocher les autres catégories (informations personnelles, santé, finances, authentification, communications personnelles, position, activité de l'utilisateur). Tout reste sur l'appareil : rien n'est transmis.

Cocher les trois certifications :
- Je ne vends ni ne transfère les données des utilisateurs à des tiers, en dehors des cas d'utilisation approuvés.
- Je n'utilise ni ne transfère les données des utilisateurs à des fins sans rapport avec l'objectif unique de mon article.
- Je n'utilise ni ne transfère les données des utilisateurs pour déterminer leur solvabilité ou à des fins de prêt.

**URL des règles de confidentialité** : https://github.com/Enz000/soundkey/blob/main/PRIVACY.md
(Le dépôt doit être public pour que ce lien marche.)

---

## Onglet « Distribution »

- **Paiement** : sans frais.
- **Visibilité** : Publique (ou Non répertoriée pour tester d'abord avec un lien).
- **Pays** : tous.

## Mettre à jour plus tard

1. Augmenter `version` dans `manifest.json` (ex. 1.0.0 → 1.0.1).
2. Refaire le zip : `bash store/build-zip.sh`
3. Dans le tableau de bord : Package › Importer un nouveau package, puis Envoyer pour examen.
