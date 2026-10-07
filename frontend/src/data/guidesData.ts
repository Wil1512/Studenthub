export interface GuideDetail {
  id: string;
  title: string;
  subtitle: string;
  color: string;
  sourcesCount: number;
  content: {
    overview: string;
    sections: {
      title: string;
      items: string[];
    }[];
    usefulLinks?: { label: string; url: string }[];
  };
}

export const GUIDES_DATA: Record<string, GuideDetail> = {
  "S'inscrire": {
    id: "1",
    title: "S'inscrire",
    subtitle: "Étapes, minerval",
    color: "bg-blue-600",
    sourcesCount: 1,
    content: {
      overview: "Toutes les étapes indispensables pour valider votre inscription et gérer vos frais de scolarité.",
      sections: [
        {
          title: "Étapes de la demande d'admission",
          items: [
            "Compléter le formulaire de demande d'admission en ligne.",
            "Téléverser la carte d'identité, la copie du diplôme secondaire et les justificatifs d'activité.",
            "Valider le dossier avant la date limite de clôture des inscriptions."
          ]
        },
        {
          title: "Minerval et droits d'inscription",
          items: [
            "Montant standard : environ 835 € par année académique.",
            "Acompte obligatoire : 50 € lors du dépôt pour valider la pré-inscription.",
            "Possibilité d'étalement du paiement ou d'exonération pour boursiers."
          ]
        }
      ],
      usefulLinks: [
        { label: "Portail d'inscription en ligne", url: "#" },
        { label: "Baremes et réductions de minerval", url: "#" }
      ]
    }
  },
  "Financer": {
    id: "2",
    title: "Financer",
    subtitle: "Aides, jobs, bourses",
    color: "bg-emerald-600",
    sourcesCount: 2,
    content: {
      overview: "Découvrez les aides financières disponibles, les bourses de la Fédération Wallonie-Bruxelles et les jobs étudiants.",
      sections: [
        {
          title: "Bourses d'études FWB",
          items: [
            "Demande à introduire en ligne avant le 31 octobre.",
            "Conditions de revenus du ménage et de nationalité.",
            "Octroi d'un tarif boursier pour le minerval (0 €)."
          ]
        },
        {
          title: "Aides du Service Social",
          items: [
            "Allocation d'urgence et avance sur bourse.",
            "Aide au paiement des loyers ou du matériel pédagogique.",
            "Aide alimentaire et bons de soutien."
          ]
        },
        {
          title: "Jobs étudiants sur le campus",
          items: [
            "Contrat étudiant limité à 600 heures par an à taux réduit.",
            "Offres de tutorat, d'accueil et de soutien administratif."
          ]
        }
      ]
    }
  },
  "Se loger": {
    id: "3",
    title: "Se loger",
    subtitle: "Kots Liège & conseils",
    color: "bg-amber-500",
    sourcesCount: 1,
    content: {
      overview: "Guide pour trouver un kot ou un logement étudiant à Liège et éviter les pièges du bail.",
      sections: [
        {
          title: "Où chercher un logement ?",
          items: [
            "Base de données officielle des kots vérifiés par l'établissement.",
            "Résidences universitaires réservées en priorité aux boursiers.",
            "Quartiers étudiants populaires : Centre, Sart-Tilman, Outremeuse."
          ]
        },
        {
          title: "Bail d'étudiant & Garantie locative",
          items: [
            "Signature d'un bail de 10 ou 12 mois.",
            "Garantie locative plafonnée à 2 mois de loyer hors charges.",
            "État des lieux d'entrée obligatoire."
          ]
        }
      ]
    }
  },
  "Vie étudiante": {
    id: "4",
    title: "Vie étudiante",
    subtitle: "Événements, cercles",
    color: "bg-purple-600",
    sourcesCount: 1,
    content: {
      overview: "Profitez pleinement de votre vie universitaire grâce aux associations, cercles et événements sportifs et culturels.",
      sections: [
        {
          title: "Cercles et associations",
          items: [
            "Rejoignez le conseil étudiant de votre faculté.",
            "Activités culturelles, soirées d'accueil et parrainage d'intégration."
          ]
        },
        {
          title: "Sport & Culture",
          items: [
            "Pass sport étudiant donnant accès aux infrastructures sportives.",
            "Tarifs réduits pour les théâtres, cinémas et musées."
          ]
        }
      ]
    }
  },
  "Examens & Cours": {
    id: "5",
    title: "Examens & Cours",
    subtitle: "Calendrier, ECTS",
    color: "bg-slate-800",
    sourcesCount: 1,
    content: {
      overview: "Comprendre l'organisation des quadrimestres, la validation des crédits ECTS et les sessions d'examens.",
      sections: [
        {
          title: "Système ECTS & PAE",
          items: [
            "Chaque année académique compte 60 crédits ECTS.",
            "Validation du Programme Annuel d'Études (PAE) en début d'année.",
            "Note minimale de 10/20 pour valider une unité d'enseignement."
          ]
        },
        {
          title: "Sessions d'examens",
          items: [
            "Session de janvier (Q1), session de juin (Q2), session d'août/septembre (Q3).",
            "Publication des horaires 1 mois avant le début des épreuves."
          ]
        }
      ]
    }
  },
  "Transports & Aks": {
    id: "6",
    title: "Transports & Aks",
    subtitle: "TEC, SNCB, Campus",
    color: "bg-indigo-600",
    sourcesCount: 1,
    content: {
      overview: "Se déplacer facilement vers les différents campus en bus, train, vélo ou voiture.",
      sections: [
        {
          title: "Abonnements et réductions",
          items: [
            "Abonnement TEC étudiant : tarif préférentiel à 12 € par an pour les 18-24 ans.",
            "Abonnement SNCB Campus / Student Student Pass pour les trajets en train.",
            "Abonnement Velo'v / Vélos en libre-service."
          ]
        },
        {
          title: "Accès aux campus",
          items: [
            "Lignes de bus directes vers le Sart-Tilman et le Centre-ville.",
            "Parkings relais et emplacements réservés au covoiturage."
          ]
        }
      ]
    }
  }
};