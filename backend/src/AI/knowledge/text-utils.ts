/**
 * Outils de texte du moteur local (port TypeScript du moteur Python de l'agent HEL).
 * Aucune dépendance : tout est en TypeScript standard.
 */

export const STOPWORDS = new Set(
  `a au aux avec ce ces cet cette c d de des du elle elles en es est et eu il ils j je l la le les
  leur leurs lui m ma mais me meme mes moi mon n ne nos notre nous on ou par pas pour qu que quel
  quelle quelles quels qui s sa sans se ses si son sur t ta te tes toi ton tu un une vos votre vous
  y ete etre ont ai as avons avez sont suis sommes etes fait faire peut peux puis veux veut voudrais
  comment pourquoi combien donc alors aussi plus moins tres tout tous toute toutes ici cela
  ca celui celle ceux dire dit donne donner svp stp quoi dis voir savoir sais pouvez pourrais
  aimerais besoin infos info information informations propos concernant sujet parle parler
  expliquer explique faut falloir doit devoir dois`
    .split(/\s+/)
    .filter(Boolean),
);

/** Mots de politesse : retirés de la question s'il reste autre chose. */
const POLITESSE = new Set(['bonjour', 'salut', 'bonsoir', 'hello', 'coucou', 'merci', 'svp', 'stp', 'hey']);

/** Expressions ramenées à une seule forme (appliquées sur le texte sans accents). */
const PHRASES: Array<[RegExp, string]> = [
  [/\bintelligence artificielle\b/g, 'ia'],
  [/\bmachine learning\b/g, 'ia'],
  [/\bapprentissage automatique\b/g, 'ia'],
  [/\btravail de fin d etudes?\b/g, 'tfe'],
  [/\bmemoire de fin d etudes?\b/g, 'tfe'],
  [/\bbases? de donnees?\b/g, 'sgbd'],
  [/\bsystemes? d exploitation\b/g, 'os'],
  [/\b(?:ordinateur|pc) portables?\b/g, 'ordinateur'],
  [/\blaptop\b/g, 'ordinateur'],
  [/\b(?:frais|droits?) d inscription\b/g, 'minerval'],
  [/\b(?:premiere|1ere|1re|1er) annee\b/g, 'bloc 1'],
  [/\b(?:deuxieme|seconde|2eme|2e|2nde) annee\b/g, 'bloc 2'],
  [/\b(?:troisieme|3eme|3e|derniere) annee\b/g, 'bloc 3'],
  [/\bbloc (?:un|premier)\b/g, 'bloc 1'],
  [/\bbloc deux\b/g, 'bloc 2'],
  [/\bbloc trois\b/g, 'bloc 3'],
  [/\b(?:bloc|bac|b)\s?([123])\b/g, 'bloc $1'],
  [/\bsites? web\b/g, 'web'],
  [/\bstudent hub\b/g, 'studenthub'],
];

/** Groupes de synonymes : tous les mots d'un groupe sont remplacés par le premier. */
const SYN_GROUPS: Record<string, string> = {
  prof: 'prof profs professeur professeurs professeure professeures enseignant enseignants enseignante enseignantes enseigne enseignent enseigner dispense dispensent titulaire titulaires charge responsable occupe occupent occuper gere gerent',
  credit: 'credit credits ects',
  stage: 'stage stages stagiaire stagiaires',
  emploi: 'metier metiers debouche debouches carriere carrieres emploi emplois travail job jobs boulot profession professions poste postes',
  minerval: 'prix cout couts coute coutent couter tarif tarifs minerval payer cher gratuit',
  logement: 'kot kots logement logements loger chambre chambres hebergement',
  horaire: 'horaire horaires calendrier planning agenda quand date dates',
  examen: 'examen examens session sessions blocus evaluation evaluations epreuve epreuves',
  adresse: 'adresse localisation situe situee emplacement implantation implantations',
  contact: 'contact contacts mail email emails courriel telephone tel appeler joindre secretariat',
  cours: 'cours matiere matieres branche branches module modules unite unites ue discipline',
  cursus: 'etude etudes cursus formation formations filiere programme programmes bachelier bacheliers bachelor',
  duree: 'duree dure durent durer longtemps',
  annee: 'annee annees an ans',
  inscription: 'inscription inscriptions inscrire inscrit inscrits admission admissions',
  ia: 'ia ai',
  securite: 'securite cybersecurite hacking pirate piratage',
  reseau: 'reseau reseaux network cisco routage',
  electronique: 'electronique electronic hardware',
  web: 'web html css frontend backend internet',
  diplome: 'diplome diplomes diplomer certificat',
  ecole: 'ecole hel haute campus etablissement institution',
  nom: 'nom prenom',
  ordinateur: 'ordinateur ordinateurs pc laptop acheter achat materiel configuration config',
  // --- vocabulaire propre à Student HUB ---
  ticket: 'ticket tickets signalement signalements signaler incident incidents probleme problemes panne bug reclamation reclamations',
  document: 'document documents attestation attestations releve releves papier papiers certificat',
  note: 'note notes resultat resultats cote cotes point points moyenne',
  pae: 'pae',
};

const SYNONYMS = new Map<string, string>();
for (const [canon, words] of Object.entries(SYN_GROUPS)) {
  for (const w of words.split(/\s+/)) SYNONYMS.set(w, canon);
}

export function stripAccents(text: string): string {
  return text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
}

/** minuscules, sans accents, sans ponctuation, expressions unifiées. */
export function normalize(text: unknown): string {
  if (text === null || text === undefined || text === '') return '';
  let t = String(text).toLowerCase();
  t = t.replace(/c#/g, 'csharp').replace(/c\+\+/g, 'cpp').replace(/\.net/g, 'dotnet');
  t = t.replace(/œ/g, 'oe').replace(/’/g, "'");
  t = stripAccents(t);
  t = t.replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
  for (const [pattern, repl] of PHRASES) t = t.replace(pattern, repl);
  return t;
}

/** Racinisation légère du français (pluriels et "e" final). */
export function stem(word: string): string {
  if (/^\d+$/.test(word)) return word;
  let w = word;
  if (w.length > 5 && w.endsWith('eaux')) w = w.slice(0, -1);
  else if (w.length > 4 && w.endsWith('aux')) w = w.slice(0, -3) + 'al';
  else if (w.length > 3 && (w.endsWith('s') || w.endsWith('x'))) w = w.slice(0, -1);
  if (w.length > 5 && w.endsWith('e')) w = w.slice(0, -1);
  return w;
}

/** Texte -> liste de mots-clés normalisés (sans mots vides, racinisés). */
export function tokenize(text: unknown, keepPolitesse = false): string[] {
  const out: string[] = [];
  for (const raw of normalize(text).match(/[a-z]+|\d+/g) ?? []) {
    if (STOPWORDS.has(raw)) continue;
    if (!keepPolitesse && POLITESSE.has(raw)) continue;
    const tok = SYNONYMS.get(raw) ?? raw;
    if (tok.length === 1 && !/\d/.test(tok)) continue;
    out.push(stem(tok));
  }
  return out;
}

/** Ressemblance entre deux mots (0..1), pour corriger les fautes de frappe. */
export function similarity(a: string, b: string): number {
  if (a === b) return 1;
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 2) return 0;
  let prev = new Array<number>(n + 1).fill(0);
  for (let i = 1; i <= m; i++) {
    const cur = new Array<number>(n + 1).fill(0);
    for (let j = 1; j <= n; j++) {
      cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    }
    prev = cur;
  }
  return (2 * prev[n]) / (m + n);
}
