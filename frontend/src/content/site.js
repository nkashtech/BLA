// Every word on the public website, in English and French (as on Bethel Academy).
// Change the name, wording or links here and every page picks it up.

export const brand = {
  name: 'Bethel Lingua',
  short: 'Lingua',
  motto: { en: 'Learn a language, a little every day', fr: 'Une langue, un peu chaque jour' },
  parent: 'Bethel House of God Academy',
  parentUrl: 'https://www.bhg-academy.com/',
}

export const nav = [
  { href: '/#languages', en: 'Languages', fr: 'Langues' },
  { href: '/#how', en: 'How it works', fr: 'Comment ça marche' },
  { href: '/#features', en: 'Why Lingua', fr: 'Pourquoi Lingua' },
  { href: '/#bethel', en: 'For schools', fr: 'Pour les écoles' },
]

export const home = {
  hero: {
    eyebrow: { en: 'Six languages · Free to start', fr: 'Six langues · Gratuit pour commencer' },
    headline: { en: 'Speak with the world, one calm lesson at a time', fr: 'Parlez au monde, une leçon paisible à la fois' },
    sub: {
      en: 'Five-minute lessons in English, French, Lingala, Spanish, Swahili and Portuguese. Listen, tap, type and build sentences, keep your streak and watch your words grow.',
      fr: 'Des leçons de cinq minutes en anglais, français, lingala, espagnol, swahili et portugais. Écoutez, touchez, écrivez, construisez des phrases, gardez votre série et voyez vos mots grandir.',
    },
  },
  steps: [
    { icon: 'Compass', en: ['Choose your language', 'Pick one of six courses and a daily goal that suits your day.'], fr: ['Choisissez votre langue', 'Un des six cours et un objectif quotidien adapté à votre journée.'] },
    { icon: 'Waves', en: ['Learn in small waves', 'Each lesson teaches three or four new words and phrases in about five minutes.'], fr: ['Apprenez par petites vagues', 'Chaque leçon enseigne trois ou quatre mots et phrases en cinq minutes environ.'] },
    { icon: 'Repeat', en: ['Practise what you missed', 'Your mistakes come back in practice until they stick.'], fr: ['Revoyez vos erreurs', 'Vos erreurs reviennent en révision jusqu’à ce qu’elles soient acquises.'] },
    { icon: 'TrendingUp', en: ['Watch yourself grow', 'Streaks, XP, leagues and achievements keep you coming back.'], fr: ['Voyez vos progrès', 'Séries, XP, ligues et succès vous donnent envie de revenir.'] },
  ],
  features: [
    { icon: 'Timer', en: ['Bite-sized lessons', 'Short enough for a bus ride, structured enough to build real skill.'], fr: ['Des leçons courtes', 'Assez courtes pour un trajet, assez structurées pour progresser vraiment.'] },
    { icon: 'Volume2', en: ['Hear every word', 'Tap the speaker to hear words and phrases read aloud, where your device has a voice for the language.'], fr: ['Écoutez chaque mot', 'Touchez le haut-parleur pour entendre les mots et les phrases, si votre appareil a une voix pour la langue.'] },
    { icon: 'Puzzle', en: ['Six kinds of exercise', 'Pictures, choices, matching pairs, sentence building, typing and listening.'], fr: ['Six types d’exercices', 'Images, choix, paires, phrases à construire, saisie et écoute.'] },
    { icon: 'Flame', en: ['Streaks & leagues', 'A daily goal, a streak to protect and a weekly league to climb.'], fr: ['Séries et ligues', 'Un objectif quotidien, une série à protéger et une ligue à gravir.'] },
    { icon: 'Smartphone', en: ['Made for your phone', 'Designed for small screens first, and lovely on a laptop too.'], fr: ['Pensé pour le téléphone', 'Conçu d’abord pour les petits écrans, et agréable sur ordinateur.'] },
    { icon: 'Languages', en: ['English or French', 'Learn from English or from French: switch any time.'], fr: ['En anglais ou en français', 'Apprenez depuis l’anglais ou le français : changez quand vous voulez.'] },
  ],
  bethel: {
    title: { en: 'Part of the Bethel Academy family', fr: 'Membre de la famille Bethel Academy' },
    text: {
      en: 'Bethel Lingua is being built for Bethel House of God Academy and its Edubridge learning portal. Soon learners will sign in with their Bethel account, teachers will set language goals for a class, and parents will see progress next to the rest of their child’s schoolwork.',
      fr: 'Bethel Lingua est conçu pour Bethel House of God Academy et son portail Edubridge. Bientôt, les élèves se connecteront avec leur compte Bethel, les enseignants fixeront des objectifs de langue pour une classe et les parents verront les progrès à côté du reste du travail scolaire.',
    },
    points: [
      { en: 'One sign-in with Edubridge', fr: 'Une seule connexion avec Edubridge' },
      { en: 'Class goals set by teachers', fr: 'Objectifs de classe fixés par les enseignants' },
      { en: 'Progress for parents', fr: 'Suivi pour les parents' },
    ],
  },
}
