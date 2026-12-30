export type HelBloc = 'Bloc 1' | 'Bloc 2' | 'Bloc 3';
export type HelQuadrimestre = 'Q1' | 'Q2';

export interface HelCourse {
  id: string;               
  ueCode: string;           
  title: string;
  bloc: HelBloc;
  quadrimestre: HelQuadrimestre;
  ects: number;             
  professor: string;        
  theoryHours: number;      
  labHours: number;         
  optional?: boolean;       
  url: string;              
}

export interface ExamGrade {
  courseId: string;
  ueCode: string;
  courseTitle: string;
  bloc: HelBloc;
  ects: number;
  session: 'Janvier' | 'Juin';
  score: number | null; 
}

export interface AdminDocumentRequest {
  id: string;
  type: string;
  comment: string;
  status: 'En attente' | 'Validé';
  createdAt: string;
}

const FICHE = 'https://progcours.hel.be/cocoon/cours/';

export const HEL_COURSES: HelCourse[] = [
  // --- BLOC 1 ---
  {
    id: 'INFO1004-1', ueCode: 'INFO1004-1', title: 'Conception de sites web',
    bloc: 'Bloc 1', quadrimestre: 'Q1', ects: 3,
    professor: 'Sophie Donkeng, Roch Labeye', theoryHours: 12, labHours: 18,
    url: `${FICHE}INFO1004-1.html`,
  },
  {
    id: 'INFO1016-1', ueCode: 'INFO1016-1', title: 'Programmation Laboratoire',
    bloc: 'Bloc 1', quadrimestre: 'Q1', ects: 2,
    professor: 'Sophie Donkeng, Roch Labeye', theoryHours: 12, labHours: 18,
    url: `${FICHE}INFO1004-1.html`,
  },
  {
    id: 'INFO1018-1', ueCode: 'INFO1018-1', title: 'Programmation (algorithmique et théorie)',
    bloc: 'Bloc 1', quadrimestre: 'Q1', ects: 4,
    professor: 'Roch Labeye, Nazmi Ongun', theoryHours: 48, labHours: 0,
    url: `${FICHE}INFO1018-1.html`,
  },
  {
    id: 'INFO1002-1', ueCode: 'INFO1002-1', title: 'Architecture et fonctionnement des systèmes',
    bloc: 'Bloc 1', quadrimestre: 'Q1', ects: 3,
    professor: 'Sophie Donkeng', theoryHours: 48, labHours: 0,
    url: `${FICHE}INFO1002-1.html`,
  },
  {
    id: 'INFO1017-1', ueCode: 'INFO1017-1', title: 'Programmation - Laboratoire',
    bloc: 'Bloc 1', quadrimestre: 'Q2', ects: 3,
    professor: 'Nazmi Ongun', theoryHours: 0, labHours: 36,
    url: `${FICHE}INFO1017-1.html`,
  },
  {
    id: 'INFO1005-1', ueCode: 'INFO1005-1', title: 'Electricité Appliqué',
    bloc: 'Bloc 1', quadrimestre: 'Q1', ects: 3,
    professor: 'Johnathan, Gilles Martin', theoryHours: 18, labHours: 24,
    url: `${FICHE}INFO1005-1.html`,
  },
  {
    id: 'INFO10012-1', ueCode: 'INFO10012-1', title: 'Electronique Numérique th',
    bloc: 'Bloc 1', quadrimestre: 'Q1', ects: 3,
    professor: 'Sandrine Calomme', theoryHours: 36, labHours: 0,
    url: `${FICHE}INFO10012-1.html`,
  },
  {
    id: 'INFO10011-1', ueCode: 'INFO10011-1', title: 'Electronique Numérique Labo',
    bloc: 'Bloc 1', quadrimestre: 'Q1', ects: 3,
    professor: 'Sophie Donkeng, Roch Labeye', theoryHours: 0, labHours: 36,
    url: `${FICHE}INFO10011-1.html`,
  },
  {
    id: 'INFO10010-1', ueCode: 'INFO10010-1', title: 'Electronique Analogique th',
    bloc: 'Bloc 1', quadrimestre: 'Q1', ects: 3,
    professor: 'Sophie Donkeng, Roch Labeye', theoryHours: 24, labHours: 0,
    url: `${FICHE}INFO10011-1.html`,
  },
  {
    id: 'INFO1021-1', ueCode: 'INFO1021-1', title: 'Réseaux',
    bloc: 'Bloc 1', quadrimestre: 'Q2', ects: 2,
    professor: 'Sandrine Calomme', theoryHours: 24, labHours: 0,
    url: `${FICHE}INFO1021-1.html`,
  },

  // --- BLOC 2 ---
  {
    id: 'INFO2003-1', ueCode: 'INFO2003-1', title: 'Analyse et gestion de bases de données',
    bloc: 'Bloc 2', quadrimestre: 'Q1', ects: 5,
    professor: 'Roch Labeye', theoryHours: 18, labHours: 42,
    url: `${FICHE}INFO2003-1.html`,
  },
  {
    id: 'INFO2013-1', ueCode: 'INFO2013-1', title: 'Programmation orientée objet - Théorie',
    bloc: 'Bloc 2', quadrimestre: 'Q1', ects: 3,
    professor: 'Anne Comhaire', theoryHours: 48, labHours: 0,
    url: `${FICHE}INFO2013-1.html`,
  },
  {
    id: 'INFO2014-1', ueCode: 'INFO2014-1', title: 'Programmation évènementielle - Théorie',
    bloc: 'Bloc 2', quadrimestre: 'Q2', ects: 4,
    professor: 'Roch Labeye', theoryHours: 48, labHours: 0,
    url: `${FICHE}INFO2014-1.html`,
  },
  {
    id: 'INFO2021-1', ueCode: 'INFO2021-1', title: 'Technologie du cloud (introduction aux services AWS)',
    bloc: 'Bloc 2', quadrimestre: 'Q2', ects: 2,
    professor: 'Roch Labeye', theoryHours: 18, labHours: 0,
    url: `${FICHE}INFO2021-1.html`,
  },
  {
    id: 'INFO2022-1', ueCode: 'INFO2022-1', title: 'Intelligence artificielle',
    bloc: 'Bloc 2', quadrimestre: 'Q2', ects: 2,
    professor: 'Nazmi Ongun', theoryHours: 24, labHours: 0,
    url: `${FICHE}INFO2022-1.html`,
  },
  {
    id: 'INFO2010-1', ueCode: 'INFO2010-1', title: 'Outils et Logiciels en Statistique Descriptive',
    bloc: 'Bloc 2', quadrimestre: 'Q2', ects: 3,
    professor: 'Maryline Briquet', theoryHours: 30, labHours: 0,
    url: `${FICHE}INFO2010-1.html`,
  },
  {
    id: 'INFO2017-1', ueCode: 'INFO2017-1', title: 'System D exploitation ',
    bloc: 'Bloc 2', quadrimestre: 'Q2', ects: 4,
    professor: 'Annelise Comhaire, Nazmi Ongun', theoryHours: 24, labHours: 24,
    url: `${FICHE}INFO2017-1.html`,
  },


  // --- BLOC 3 ---
  {
    id: 'INFO3001-1', ueCode: 'INFO3001-1', title: 'Conception de sites web (sites interactifs et intégration de l’IA)',
    bloc: 'Bloc 3', quadrimestre: 'Q1', ects: 4,
    professor: 'Nazmi Ongun', theoryHours: 24, labHours: 18,
    url: `${FICHE}INFO3001-1.html`,
  },
  {
    id: 'INFO3006-1', ueCode: 'INFO3006-1', title: 'Programmation client-serveur',
    bloc: 'Bloc 3', quadrimestre: 'Q1', ects: 9,
    professor: 'Nazmi Ongun, Anne Comhaire', theoryHours: 60, labHours: 30,
    optional: true, 
    url: `${FICHE}INFO3006-1.html`,
  },
  {
    id: 'INFO3010-1', ueCode: 'INFO3010-1', title: 'Réseaux',
    bloc: 'Bloc 3', quadrimestre: 'Q1', ects: 9,
    professor: 'Sandine Calomme', theoryHours: 60, labHours: 30,
    optional: true, 
    url: `${FICHE}INFO30010-1.html`,
  },
  {
    id: 'INFO3003-1', ueCode: 'INFO3003-1', title: 'MicroInformatique Embarquée',
    bloc: 'Bloc 3', quadrimestre: 'Q1', ects: 9,
    professor: 'Gilles Martin, Abdel Hedia', theoryHours: 60, labHours: 30,
    optional: true, 
    url: `${FICHE}INFO3003-1.html`,
  },
  {
    id: 'INFO3009-1', ueCode: 'INFO3009-1', title: 'Sécurité informatique',
    bloc: 'Bloc 3', quadrimestre: 'Q1', ects: 2,
    professor: 'Sandrine Calomme', theoryHours: 12, labHours: 18,
    url: `${FICHE}INFO3009-1.html`,
  },
  {
    id: 'INFO3007-1', ueCode: 'INFO3007-1', title: 'Installation et maintenance de serveur',
    bloc: 'Bloc 3', quadrimestre: 'Q1', ects: 3,
    professor: 'Sandrine Calomme, Abdel Hedia', theoryHours: 0, labHours: 30,
    url: `${FICHE}INFO3007-1.html`,
  },
  {
    id: 'INFO3013-1', ueCode: 'INFO3013-1', title: 'Travail de fin d’études (TFE)',
    bloc: 'Bloc 3', quadrimestre: 'Q2', ects: 17,
    professor: 'Gilles Martin', theoryHours: 0, labHours: 0,
    url: `${FICHE}INFO3013-1.html`,
  },
];


export const HEL_SAMPLE_GRADES: ExamGrade[] = HEL_COURSES.map((course) => ({
  courseId: course.id,
  ueCode: course.ueCode,
  courseTitle: course.title,
  bloc: course.bloc,
  ects: course.ects,
  session: course.quadrimestre === 'Q1' ? 'Janvier' : 'Juin',
  score: null,
}));