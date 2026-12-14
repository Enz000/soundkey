# SoundKey : règles de confidentialité

*Dernière mise à jour : 14 décembre 2026*

SoundKey est une extension Chrome qui donne le BPM et la gamme du morceau en cours dans un onglet.

## Ce que SoundKey fait avec le son

Quand tu lances une analyse, SoundKey enregistre 30 secondes du son de l'onglet. Cet enregistrement est analysé directement sur ton ordinateur, puis effacé. Il n'est jamais envoyé sur internet ni conservé.

## Ce que SoundKey garde

SoundKey garde un historique des morceaux analysés : titre, artiste, lien de la page, pochette, BPM et gamme. Cet historique est enregistré uniquement dans ton navigateur (stockage local de Chrome). Tu peux supprimer un morceau ou tout l'historique depuis l'onglet **Historique** de l'extension. Désinstaller l'extension efface aussi tout.

Les pochettes de l'historique sont affichées depuis les serveurs de SoundCloud, comme sur leur site.

## Ce que SoundKey ne fait pas

- Aucune donnée n'est envoyée à un serveur, ni au développeur, ni à un tiers.
- Pas de compte, pas de publicité, pas de mesure d'audience.
- Aucune donnée n'est vendue ni partagée.

## Permissions demandées

| Permission | Pourquoi |
|---|---|
| `tabCapture` | Écouter le son de l'onglet quand tu lances une analyse. |
| `offscreen` | Enregistrer ce son en arrière-plan pendant 30 secondes. |
| `storage` | Garder l'historique et l'état de l'analyse en cours. |
| `activeTab` | Accéder à l'onglet seulement quand tu cliques sur l'icône de l'extension. |
| `scripting` | Lire le titre et l'artiste du morceau affichés dans la page. |

SoundKey ajoute aussi un bouton sur les pages `soundcloud.com` pour lancer l'analyse.

## Contact

Pour toute question : ouvre une issue sur https://github.com/Enz000/soundkey/issues
