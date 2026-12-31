// French text for every English phrase in the app. tr() returns English if one is missing.
let lang = "en";
try {
  lang = localStorage.getItem("fairshare-lang") || "en";
} catch {}
const FR = Object.fromEntries(
  `Split the work, keep the friends.|Partagez le travail, gardez vos amis.
Create a group|Créer un groupe
Join a group|Rejoindre un groupe
Group code|Code du groupe
Join|Rejoindre
No group has that code.|Aucun groupe n’a ce code.
Group name|Nom du groupe
Course|Cours
Project due date|Date de remise
Your name|Votre nom
Your color|Votre couleur
Open planner|Ouvrir le planificateur
Join group|Rejoindre le groupe
New group|Nouveau groupe
Welcome to|Bienvenue dans
your group|votre groupe
Group project|Projet de groupe
Copy invite link|Copier le lien d’invitation
Link copied|Lien copié
Leave|Quitter
My tasks|Mes tâches
Members|Membres
Calendar|Calendrier
Tasks|Tâches
Files|Fichiers
Activity|Activité
Task|Tâche
Meeting|Réunion
File name|Nom du fichier
Add|Ajouter
Add file|Ajouter le fichier
Detect type|Détecter le type
Picture|Image
Video|Vidéo
Link|Lien
To do|À faire
Doing|En cours
Stuck|Bloqué
Done|Terminé
What’s blocking it?|Qu’est-ce qui bloque ?
Edit|Modifier
Save|Enregistrer
Cancel|Annuler
Owner|Responsable
Due date|Échéance
Overdue|En retard
Due soon|Bientôt dû
Comments|Commentaires
Checklist|Étapes
Write a comment|Écrire un commentaire
Add a step|Ajouter une étape
open tasks|tâches ouvertes
No members yet.|Aucun membre.
Nothing assigned to you yet.|Rien ne vous est assigné.
No tasks yet.|Aucune tâche.
No files linked yet.|Aucun fichier.
No meetings this month.|Aucune réunion ce mois-ci.
See all|Tout voir
Close|Fermer
Deleted|Supprimé
Undo|Annuler
Delete|Supprimer
Notes|Notes
Find a time|Trouver un moment
Click the times you are free.|Cliquez sur vos disponibilités.
Morning|Matin
Afternoon|Après-midi
Evening|Soir
Meeting notes|Notes de réunion
Action item|Action à faire
Make task|Créer la tâche
Since you were away|Depuis votre dernière visite
New task for you|Nouvelle tâche pour vous
Enable alerts|Activer les alertes
Alerts on|Alertes activées
Alerts are blocked in this browser|Alertes bloquées par le navigateur
My projects|Mes projets
From|Lié à
Team|Équipe
Sign in to fairshare|Connexion à fairshare
Continue with Microsoft Teams|Continuer avec Microsoft Teams
Email|Courriel
Email me a link|Envoyer un lien par courriel
Phone, e.g. +1 819 555 0123|Téléphone, ex. +1 819 555 0123
Text me a code|Envoyer un code par texto
Code|Code
Verify|Vérifier
Check your email for the sign-in link.|Consultez vos courriels pour le lien de connexion.
Enter the code we texted you.|Entrez le code reçu par texto.
Sign out|Se déconnecter
Create your fairshare account|Créez votre compte fairshare
Email or phone number (+1...)|Courriel ou téléphone (+1...)
Password (8+ characters)|Mot de passe (8 caractères ou plus)
Create account|Créer le compte
I already have an account|J’ai déjà un compte
Create a new account|Créer un nouveau compte
Sign in|Se connecter
Check your email to confirm your account.|Consultez vos courriels pour confirmer votre compte.
Forgot password?|Mot de passe oublié ?
New password (8+ characters)|Nouveau mot de passe (8 caractères ou plus)
Save new password|Enregistrer le mot de passe
Type your email above, then press Forgot password.|Entrez votre courriel, puis appuyez sur Mot de passe oublié.
If that account exists, a reset link is on its way.|Si ce compte existe, un lien de réinitialisation arrive.
Settings|Réglages
Group settings|Réglages du groupe
Replace group code|Remplacer le code
Leave group|Quitter le groupe
Remove|Retirer
Remove this member?|Retirer ce membre ?
Leave this group?|Quitter ce groupe ?
Replace the code? Old codes and links will stop working.|Remplacer le code ? Les anciens codes et liens ne marcheront plus.
File or link type not recognized. Please choose what it is.|Type non reconnu. Veuillez préciser ce que c’est.
Who|Qui
What|Quoi
When|Quand
Share group|Partager le groupe
Invite link|Lien d’invitation
Copy|Copier
Copied|Copié
Reminder|Rappel
Deadline|Échéance
Study|Étude
Project due|Remise du projet
Title|Titre
Today|Aujourd’hui
Nothing planned this day.|Rien de prévu ce jour-là.
No activity yet.|Aucune activité.
added by you|ajoutée par vous
from|de
due|échéance
Due|Remise
No due date|Sans date de remise
tasks done|tâches terminées
days left|jours restants
due tomorrow|à remettre demain
due today|à remettre aujourd’hui
past due|date dépassée
added|a ajouté
finished|a terminé
edited|a modifié
deleted|a supprimé
commented on|a commenté
Added|Ajouté
Nice work, task done|Bravo, tâche terminée
Practice mode: not shared|Mode essai : non partagé`
    .split("\n")
    .map((line) => line.split("|")),
);
const tr = (s) => (lang === "fr" && FR[s]) || s;
