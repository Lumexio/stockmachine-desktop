export default {
  "app": {
    "title": "STOCKMACHINE",
    "theme": {
      "dark": "Mode sombre",
      "light": "Mode clair"
    }
  },
  "navigation": {
    "products": "Produits",
    "categories": "Catégories",
    "racks": "Étagères",
    "shelves": "Rayons",
    "settings": "Paramètres",
    "dashboard": "Tableau de bord",
    "history": "Historique"
  },
  "actions": {
    "create": "Créer",
    "edit": "Modifier",
    "delete": "Supprimer",
    "save": "Enregistrer",
    "cancel": "Annuler",
    "close": "Fermer",
    "confirm": "Confirmer",
    "import": "Importer",
    "export": "Exporter le stock",
    "entry": "Entrée de stock",
    "withdrawal": "Sortie de stock",
    "data": "Données",
    "discard": "Ignorer"
  },
  "modals": {
    "deleteConfirm": "Voulez-vous supprimer cet enregistrement ?",
    "import": {
      "title": "Importer des données",
      "selectFile": "Sélectionner un fichier"
    }
  },
  "messages": {
    "success": {
      "created": "Enregistrement créé avec succès",
      "updated": "Enregistrement mis à jour avec succès",
      "deleted": "Enregistrement supprimé avec succès",
      "imported": "Données importées et actualisées avec succès",
      "exported": "Données exportées et actualisées avec succès"
    },
    "error": {
      "create": "Erreur lors de la création",
      "update": "Erreur lors de la mise à jour",
      "delete": "Erreur lors de la suppression",
      "import": "Erreur lors de l'importation",
      "export": "Erreur lors de l'exportation",
      "noLocation": "Pas d'emplacement",
      "permissionRequired": "Permission requise",
      "cameraPermission": "La permission de la caméra est requise."
    },
    "confirm": {
      "discard": "Ignorer les modifications?"
    },
    "info": {
      "pointCamera": "Pointez la caméra vers le code-barres"
    }
  },
  "common": {
    "search": "Rechercher",
    "actions": "Actions",
    "notes": "Notes",
    "noData": "Aucune donnée",
    "quantity": "Quantité",
    "optional": "Optionnel"
  },
  "tables": {
    "products": {
      "title": "Gestion des produits",
      "create": "Créer un produit",
      "edit": "Modifier le produit",
      "delete": "Supprimer le produit",
      "columns": {
        "name": "Nom",
        "category_name": "Catégorie",
        "shelve_name": "Rayon",
        "rack_name": "Étagère",
        "quantity": "Quantité",
        "description": "Description",
        "supplier_name": "Fournisseur",
        "cost_price": "Prix de Revient",
        "selling_price": "Prix de Vente",
        "min_stock": "Stock Min",
        "barcode": "Code-barres"
      }
    },
    "categories": {
      "title": "Gestion des catégories",
      "create": "Créer une catégorie",
      "edit": "Modifier la catégorie",
      "delete": "Supprimer la catégorie",
      "columns": {
        "id": "ID",
        "name": "Nom",
        "description": "Description"
      }
    },
    "shelves": {
      "title": "Gestion des rayons",
      "create": "Créer un rayon",
      "edit": "Modifier le rayon",
      "delete": "Supprimer le rayon",
      "columns": {
        "id": "ID",
        "name": "Nom"
      }
    },
    "racks": {
      "title": "Gestion des étagères",
      "create": "Créer une étagère",
      "edit": "Modifier l'étagère",
      "delete": "Supprimer l'étagère",
      "columns": {
        "id": "ID",
        "name": "Nom",
        "shelve_name": "Rayon"
      }
    },
    "history": {
      "title": "Historique des opérations",
      "columns": {
        "entity_type": "Type d'entité",
        "operation": "Opération",
        "quantity_before": "Qté avant",
        "quantity_after": "Qté après",
        "notes": "Notes",
        "created_at": "Date/Heure",
        "user": "Utilisateur",
        "entity": "Entité",
        "qty_change": "Var. qté"
      }
    },
    "suppliers": {
      "title": "Fournisseurs",
      "columns": {
        "name": "Nom",
        "contact_name": "Nom du Contact",
        "email": "Email",
        "phone": "Téléphone"
      }
    }
  },
  "forms": {
    "label": {
      "import": {
        "title": "Importer des données",
        "selectFile": "Sélectionner un fichier"
      },
      "products": {
        "name": "Nom",
        "quantity": "Quantité",
        "description": "Description",
        "category_name": "Catégorie",
        "shelve_name": "Rayon",
        "rack_name": "Étagère",
        "supplier_name": "Fournisseur",
        "cost_price": "Prix de Revient",
        "selling_price": "Prix de Vente",
        "min_stock": "Stock Min",
        "lead_time_days": "Délai de réapprovisionnement (jours)",
        "status": "Statut",
        "barcode": "Code-barres"
      },
      "categories": {
        "name": "Nom",
        "description": "Description"
      },
      "shelves": {
        "name": "Nom",
        "description": "Description"
      },
      "racks": {
        "name": "Nom",
        "description": "Description",
        "shelve_name": "Étagère"
      },
      "suppliers": {
        "name": "Nom",
        "contact_name": "Nom du Contact",
        "email": "Email",
        "phone": "Téléphone",
        "address": "Adresse"
      }
    },
    "placeholders": {
      "name": "Entrez le nom",
      "description": "Entrez la description",
      "quantity": "Entrez la quantité",
      "price": "Entrez le prix",
      "category": "Sélectionnez la catégorie",
      "shelve": "Sélectionnez le rayon",
      "rack": "Sélectionnez l'étagère",
      "notes": "Notes",
      "barcode": "Scanner ou entrer le code-barres"
    },
    "validation": {
      "required": "Ce champ est obligatoire"
    }
  },
  "auth": {
    "login": "Se connecter",
    "register": "S'inscrire",
    "logout": "Se déconnecter",
    "email": "E-mail",
    "password": "Mot de passe",
    "name": "Nom complet",
    "role": "Rôle",
    "orgName": "Nom de l'organisation",
    "orgNameHint": "Laissez vide pour vous inscrire en tant qu'individu",
    "noAccount": "Pas de compte ? S'inscrire",
    "hasAccount": "Déjà un compte ? Se connecter",
    "invalidCredentials": "E-mail ou mot de passe incorrect",
    "continueOffline": "Continuer hors ligne",
    "createAccount": "Créer un compte",
    "agreeStart": "En créant un compte, vous acceptez les ",
    "terms": "Conditions d’utilisation",
    "agreeAnd": " et la ",
    "privacy": "Politique de confidentialité",
    "agreeEnd": ".",
    "accountType": "Type de compte",
    "individual": "Individuel",
    "individualDesc": "Usage personnel — un inventaire",
    "organization": "Organisation",
    "orgDesc": "Inventaire multi-sites pour les équipes",
    "forgotPassword": "Mot de passe oublié ?",
    "error": "Erreur",
    "resetRequired": "Pour votre sécurité, définissez un nouveau mot de passe. Nous vous enverrons un code par e-mail.",
    "reset": {
      "title": "Réinitialiser le mot de passe",
      "intro": "Saisissez l'e-mail de votre compte et nous vous enverrons un code de réinitialisation.",
      "sendCode": "Envoyer le code",
      "codeSent": "Si cet e-mail correspond à un compte, nous y avons envoyé un code. Il expire dans 30 minutes.",
      "code": "Code de réinitialisation",
      "newPassword": "Nouveau mot de passe",
      "confirmPassword": "Confirmer le nouveau mot de passe",
      "submit": "Enregistrer le nouveau mot de passe",
      "success": "Mot de passe mis à jour. Vous pouvez vous connecter.",
      "mismatch": "Les mots de passe ne correspondent pas",
      "tooShort": "Utilisez au moins 8 caractères",
      "invalidCode": "Code invalide ou expiré",
      "resend": "Envoyer un nouveau code",
      "failed": "Une erreur s'est produite. Réessayez."
    },
    "verify": {
      "title": "Confirmez votre e-mail",
      "body": "Nous avons envoyé un code de confirmation à",
      "code": "Code de confirmation",
      "submit": "Confirmer",
      "resend": "Envoyer un nouveau code",
      "sent": "Un nouveau code est en route. Vérifiez votre boîte de réception.",
      "invalidCode": "Code invalide ou expiré",
      "resendFailed": "Impossible d'envoyer un nouveau code. Attendez une minute et réessayez.",
      "required": "Confirmez d'abord votre e-mail avec le code que nous vous avons envoyé."
    },
    "changePassword": {
      "title": "Sécurité et mot de passe",
      "currentPassword": "Mot de passe actuel",
      "submit": "Mettre à jour le mot de passe",
      "success": "Mot de passe mis à jour",
      "wrongCurrent": "Le mot de passe actuel est incorrect"
    }
  },
  "settings": {
    "title": "Paramètres",
    "userProfile": "Profil utilisateur",
    "language": "Langue",
    "appearance": "Apparence",
    "account": "Compte",
    "connectAccount": "Connecter un compte",
    "loginToSync": "Connectez-vous pour synchroniser votre inventaire sur tous vos appareils.",
    "registerOnWeb": "S'inscrire sur le web",
    "colorSchemes": "Schémas de Couleur",
    "catalogSnapshot": "Instantané du Catalogue",
    "snapshotDescription": "Sauvegardez vos données",
    "snapshotWarning": "Avertissement",
    "exportSnapshot": "Exporter",
    "importSnapshot": "Importer",
    "snapshotAdminOnly": "Admin uniquement",
    "googleConnected": "Google Connecté",
    "googleNotConnected": "Google Non Connecté",
    "connectGoogleDrive": "Connecter Google Drive",
    "syncThisDevice": "Synchroniser cet app.",
    "restoreGoogleDrive": "Restaurer depuis Drive",
    "snapshotInvalid": "Instantané invalide",
    "googleSynced": "Synchronisé",
    "snapshotConfirm": "Confirmer ?",
    "googleRestored": "Restauré",
    "snapshotExported": "Exporté",
    "snapshotTooLarge": "Trop volumineux",
    "snapshotImported": "Importé"
  },
  "welcome": {
    "title": "Bienvenue dans STOCKMACHINE",
    "subtitle": "Connectez votre compte pour synchroniser votre inventaire, ou continuez à travailler hors ligne.",
    "loginBtn": "Se connecter",
    "registerBtn": "S'inscrire en ligne",
    "offlineBtn": "Continuer hors ligne"
  },
  "sync": {
    "pending": "{n} en attente",
    "syncing": "Synchronisation…",
    "complete": "Sync : {synced} synchronisés, {failed} échoués",
    "failed": "Erreurs de synchronisation",
    "online": "En ligne",
    "offline": "Hors ligne"
  },
  "dashboard": {
    "title": "Tableau de bord",
    "totalProducts": "Total produits",
    "lowStock": "Stock bas",
    "movementsToday": "Mouvements aujourd'hui",
    "totalEntries": "Total Entrées (Qté)",
    "totalWithdrawals": "Total Retraits (Qté)",
    "topProducts": "Produits les plus actifs",
    "stockMovements": "Mouvements de stock (30 jours)",
    "recentOperations": "Historique des opérations récentes",
    "noData": "Aucune donnée disponible",
    "lowStockAlert": "Alerte de stock bas",
    "categoryStock": "Niveaux de stock par catégorie",
    "totalStock": "Stock Total",
    "totalValue": "Valeur Totale",
    "movements": "Mouvements"
  },
  "entityTypes": {
    "product": "Produit",
    "category": "Catégorie",
    "rack": "Étagère",
    "shelf": "Rayon"
  },
  "history": {
    "filters": {
      "all": "Tout",
      "entry": "Entrée",
      "withdrawal": "Sortie",
      "product": "Produit",
      "category": "Catégorie",
      "rack": "Rayon",
      "shelf": "Étagère"
    },
    "entity": "Entité",
    "quantityBefore": "Qté Avant",
    "quantityAfter": "Qté Après"
  },
  "importExport": {
    "importTitle": "Assistant d'importation",
    "exportTitle": "Assistant d'exportation",
    "export": "Exporter",
    "stepEntity": "Choisir les données",
    "stepFile": "Téléverser le fichier",
    "stepMap": "Associer les colonnes",
    "chooseEntity": "Choisissez le type de données à importer.",
    "targetEntity": "Importer dans",
    "snapshotHint": "Une sauvegarde complète est un fichier JSON exporté depuis StockMachine. Aucune association de colonnes n'est nécessaire.",
    "snapshotEntity": "Sauvegarde complète (JSON)",
    "selectFile": "Choisir un fichier",
    "freePlanImport": "Le plan Free importe les fichiers Excel (.xlsx, .xls). Passez à Pro ou Max pour importer du CSV et du JSON.",
    "snapshotUploaded": "Sauvegarde téléversée. Cliquez sur Suivant pour la vérifier.",
    "mapHint": "Associez chaque colonne de votre fichier à un champ StockMachine.",
    "fileColumn": "Colonne du fichier",
    "dbField": "Champ StockMachine",
    "ignoreColumn": "Ignorer cette colonne",
    "snapshotValid": "Cette sauvegarde est valide. L'importer met à jour le catalogue sans modifier les quantités en stock, les coûts, les fournisseurs ni l'historique.",
    "ready": "Prêt à importer {count} lignes dans {entity}.",
    "back": "Retour",
    "next": "Suivant",
    "importBtn": "Importer les données",
    "invalidJson": "Ce fichier JSON n'est pas valide.",
    "unreadableFile": "Impossible de lire ce fichier. Utilisez un fichier Excel, CSV ou JSON.",
    "emptyFile": "Ce fichier ne contient aucune ligne à importer.",
    "previewFailed": "Impossible de vérifier la sauvegarde.",
    "snapshotDone": "Sauvegarde importée.",
    "importDone": "{total} lignes importées dans {entity}.",
    "importFailed": "L'importation a échoué.",
    "exportIntro": "Excel exporte les produits (avec stock, prix et codes-barres), catégories, rayons, étagères et fournisseurs de l'emplacement sélectionné, avec les mêmes colonnes que l'importation : vous pouvez modifier le fichier et l'importer à nouveau.",
    "freePlanExport": "Le plan Free exporte uniquement vers Excel. Passez à un plan supérieur pour le CSV et le JSON.",
    "excelFormat": "Excel (.xlsx), une feuille par type",
    "jsonFormat": "Sauvegarde JSON (idéale pour les sauvegardes)",
    "exportBtn": "Tout exporter",
    "exportFailed": "L'exportation a échoué.",
    "location": "Les lignes seront ajoutées à : {location}",
    "chooseLocation": "Choisissez un emplacement (pas « Tous les emplacements ») avant d'importer.",
    "planLimit": "Ce fichier contient {count} lignes, plus que votre plan ne le permet. Rien n'a été importé. Passez à un plan supérieur ou importez moins de lignes.",
    "mapName": "Associez une colonne à Nom pour continuer.",
    "preview": "Premières lignes telles qu'elles seront enregistrées :",
    "willSkip": "{count} lignes seront ignorées :",
    "moreSkipped": "…et {count} de plus.",
    "nothingToImport": "Aucune ligne ne peut être importée. Vérifiez les lignes ignorées ci-dessous, corrigez le fichier et téléversez-le à nouveau.",
    "skippedRow": "Ligne {row} : {reason}",
    "templateHint": "Vous ne savez pas quelles colonnes utiliser ? Téléchargez un modèle, remplissez-le et téléversez-le ici.",
    "downloadTemplate": "Télécharger le modèle",
    "downloadSkipped": "Télécharger les lignes ignorées",
    "problemColumn": "Problème",
    "wasSkipped": "{count} lignes ont été ignorées. Téléchargez-les, corrigez-les et importez-les à nouveau :",
    "sheet": "Feuille",
    "csvFormat": "CSV (.csv), produits uniquement",
    "problems": {
      "missingName": "le nom est vide",
      "notNumber": "{field} n'est pas un nombre ({value})",
      "negative": "{field} ne peut pas être négatif",
      "badEmail": "l'e-mail n'est pas valide ({value})",
      "tooLong": "{field} est trop long ({max} caractères max.)",
      "exists": "« {name} » existe déjà ici",
      "duplicateInFile": "même nom que la ligne {first}"
    },
    "fields": {
      "name": "Nom",
      "quantity": "Quantité",
      "description": "Description",
      "category_name": "Nom de la catégorie",
      "shelve_name": "Nom du rayon",
      "contact_name": "Nom du contact",
      "email": "E-mail",
      "phone": "Téléphone",
      "rack_name": "Nom de l'étagère",
      "supplier_name": "Nom du fournisseur",
      "barcode": "Code-barres",
      "cost_price": "Prix de revient",
      "selling_price": "Prix de vente",
      "min_stock": "Stock minimum",
      "address": "Adresse"
    }
  },
  "billing": {
    "manage": "Gérer l'abonnement",
    "portalFailed": "Impossible d'ouvrir la page de l'abonnement. Réessayez dans un instant."
  },
  "team": {
    "actions": "Actions",
    "makeAdmin": "Nommer administrateur",
    "makeMember": "Rendre membre",
    "remove": "Retirer",
    "removeConfirm": "Retirer {name} de cette organisation ? Son compte est conservé, mais il perd l'accès à ses données.",
    "changeFailed": "La modification n'a pas pu être enregistrée. Actualisez la page et réessayez."
  },
  "support": {
    "badge": "Supporter",
    "buyCoffee": "Offrir un café au développeur"
  },
  "scanner": {
    "notFound": "Aucun produit n’a le code-barres {code}",
    "inStock": "{count} en stock · code-barres {code}",
    "createHint": "Créer un produit avec ce code-barres ?",
    "create": "Créer le produit"
  },
  "reorder": {
    "title": "Suggestions de réapprovisionnement",
    "body": "Minimums suggérés d’après les 30 derniers jours d’utilisation : de quoi couvrir le délai de réapprovisionnement, plus une marge de sécurité pour environ 95 % de chances de ne pas manquer de stock en attendant.",
    "dailyUse": "Utilisation quotidienne",
    "leadTime": "Délai (jours)",
    "current": "Minimum actuel",
    "suggested": "Suggéré",
    "apply": "Appliquer",
    "empty": "Aucune suggestion : il faut des sorties récentes, ou les minimums correspondent déjà.",
    "loadFailed": "Impossible de charger les suggestions."
  },
  "trial": {
    "daysLeft": "Essai Pro : encore {days} jours",
    "lastDay": "Dernier jour de votre essai Pro",
    "body": "À la fin, vous gardez toutes vos données avec l’offre Gratuite (100 produits, 1 site). Choisissez une offre pour rester en Pro.",
    "choose": "Choisir une offre"
  },
  "setupChecklist": {
    "title": "Bien démarrer",
    "progress": "{done} sur {total} terminés",
    "pro": "Pro",
    "open": "Aller",
    "product": "Ajoutez votre premier produit",
    "productHint": "Tout le reste commence ici.",
    "stockEntry": "Enregistrez une entrée de stock",
    "stockEntryHint": "Réceptionnez du stock pour des quantités et alertes de stock bas justes.",
    "labels": "Étiquetez vos produits",
    "labelsHint": "Imprimez des étiquettes QR depuis l’app mobile, ou ajoutez un code-barres à un produit.",
    "teammate": "Invitez un coéquipier",
    "teammateHint": "Partagez le travail. Les invitations sont dans votre profil.",
    "mercadolibre": "Connectez Mercado Libre",
    "mercadolibreHint": "Gardez le stock de vos annonces synchronisé automatiquement."
  },
  "digest": {
    "label": "Résumé hebdomadaire par e-mail",
    "hint": "Chaque lundi : ce qui s’épuise, les meilleures ventes et les mouvements de stock."
  },
  "usage": {
    "title": "Utilisation : {plan}",
    "products": "Produits",
    "locations": "Sites",
    "accounts": "Comptes",
    "nearLimit": "Vous approchez de la limite de votre offre. Passez à l’offre supérieure avant qu’elle ne bloque les ajouts.",
    "atLimit": "Vous avez atteint la limite de votre offre : les nouveaux ajouts sont en pause jusqu’à la mise à niveau. Rien n’est supprimé.",
    "nearLimitMax": "Vous approchez de la limite de l’offre Max. Retirez les éléments inutiles ou contactez-nous pour plus d’espace.",
    "atLimitMax": "Vous avez atteint la limite de l’offre Max : les nouveaux ajouts sont en pause. Retirez les éléments inutiles ou contactez-nous. Rien n’est supprimé.",
    "seePlans": "Voir les offres",
    "proBadge": "Pro"
  }
};
