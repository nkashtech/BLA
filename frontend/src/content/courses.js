// Every course on Bethel Lingua: the six languages and the words and phrases each unit teaches.
// One table serves all six courses: each item carries its text in every language (en, fr, es, pt, sw, ln).
// A learner sees meanings in the site language (English or French); see meaningLang in learn/exercises.js.
// Lessons and exercises are built from these lists, so adding an item here adds it to every course.
//
// Lingala and Swahili: please have a native speaker read these before going live, as with any course content.

// tint: the colour of the language's badge. voice: the device voices tried, in order, to read words aloud. Recorded clips in
// public/audio/ (see learn/speech.js) come first; Lingala relies on them, since no device ships a Lingala voice.
// listen: the speech-recognition language for speaking exercises (none for Lingala, which recognisers do not offer).
export const languages = [
  {
    code: 'en', name: 'English', native: 'English', hello: 'Hello', voice: ['en-GB', 'en-US', 'en'], listen: 'en-GB', tint: '#2F5D80',
    speakers: { en: '1.5 billion speakers', fr: '1,5 milliard de locuteurs' },
    blurb: { en: 'The language of business, science and travel worldwide.', fr: 'La langue des affaires, des sciences et des voyages.' },
  },
  {
    code: 'fr', name: 'French', native: 'Français', hello: 'Bonjour', voice: ['fr-FR', 'fr-CA', 'fr'], listen: 'fr-FR', tint: '#6E98BA',
    speakers: { en: '320 million speakers', fr: '320 millions de locuteurs' },
    blurb: { en: 'Spoken across Africa, Europe and the Americas, and in Kinshasa.', fr: 'Parlé en Afrique, en Europe et aux Amériques, et à Kinshasa.' },
  },
  {
    code: 'ln', name: 'Lingala', native: 'Lingála', hello: 'Mbote', voice: ['ln'], listen: null, tint: '#8A6E46',
    speakers: { en: '40 million speakers', fr: '40 millions de locuteurs' },
    blurb: { en: 'The voice of Kinshasa, Brazzaville and Congolese music.', fr: 'La voix de Kinshasa, de Brazzaville et de la musique congolaise.' },
  },
  {
    code: 'es', name: 'Spanish', native: 'Español', hello: 'Hola', voice: ['es-ES', 'es-MX', 'es-US', 'es'], listen: 'es-ES', tint: '#C27D5B',
    speakers: { en: '560 million speakers', fr: '560 millions de locuteurs' },
    blurb: { en: 'Twenty countries, one warm and musical language.', fr: 'Vingt pays, une langue chaleureuse et musicale.' },
  },
  {
    code: 'sw', name: 'Swahili', native: 'Kiswahili', hello: 'Jambo', voice: ['sw-KE', 'sw-TZ', 'sw'], listen: 'sw-KE', tint: '#4F8A78',
    speakers: { en: '200 million speakers', fr: '200 millions de locuteurs' },
    blurb: { en: 'East and Central Africa’s shared language, from Mombasa to Lubumbashi.', fr: 'La langue commune de l’Afrique de l’Est et centrale, de Mombasa à Lubumbashi.' },
  },
  {
    code: 'pt', name: 'Portuguese', native: 'Português', hello: 'Olá', voice: ['pt-BR', 'pt-PT', 'pt'], listen: 'pt-BR', tint: '#5B7FA6',
    speakers: { en: '260 million speakers', fr: '260 millions de locuteurs' },
    blurb: { en: 'From Brazil to Angola and Mozambique.', fr: 'Du Brésil à l’Angola et au Mozambique.' },
  },
]

export const langByCode = Object.fromEntries(languages.map((l) => [l.code, l]))
export const languageName = (code, ui = 'en') => {
  const fr = { en: 'Anglais', fr: 'Français', ln: 'Lingala', es: 'Espagnol', sw: 'Swahili', pt: 'Portugais' }
  return ui === 'fr' ? fr[code] : langByCode[code]?.name
}

// icon: a lucide icon named in components/ui.jsx.
export const units = [
  {
    id: 'greetings', icon: 'Hand',
    title: { en: 'Greetings & basics', fr: 'Salutations et bases' },
    goal: { en: 'Say hello, thank someone and introduce yourself.', fr: 'Dire bonjour, remercier et se présenter.' },
    items: [
      { id: 'hello', emoji: '👋', en: 'Hello', fr: 'Bonjour', es: 'Hola', pt: 'Olá', sw: 'Jambo', ln: 'Mbote' },
      { id: 'thanks', emoji: '🙏', en: 'Thank you', fr: 'Merci', es: 'Gracias', pt: 'Obrigado', sw: 'Asante', ln: 'Matondo' },
      { id: 'please', emoji: '🤲', en: 'Please', fr: 'S’il vous plaît', es: 'Por favor', pt: 'Por favor', sw: 'Tafadhali', ln: 'Palado' },
      { id: 'yes', emoji: '✅', en: 'Yes', fr: 'Oui', es: 'Sí', pt: 'Sim', sw: 'Ndiyo', ln: 'Ee' },
      { id: 'no', emoji: '❌', en: 'No', fr: 'Non', es: 'No', pt: 'Não', sw: 'Hapana', ln: 'Te' },
      { id: 'goodbye', emoji: '✌️', en: 'Goodbye', fr: 'Au revoir', es: 'Adiós', pt: 'Tchau', sw: 'Kwaheri', ln: 'Tikala malamu' },
      { id: 'sorry', emoji: '😔', en: 'Sorry', fr: 'Pardon', es: 'Perdón', pt: 'Desculpe', sw: 'Samahani', ln: 'Limbisa ngai' },
      { id: 'howareyou', emoji: '😊', en: 'How are you?', fr: 'Comment ça va ?', es: '¿Cómo estás?', pt: 'Como você está?', sw: 'Habari yako?', ln: 'Ozali malamu?' },
      { id: 'fine', emoji: '👍', en: 'I am fine', fr: 'Je vais bien', es: 'Estoy bien', pt: 'Estou bem', sw: 'Niko salama', ln: 'Nazali malamu' },
      { id: 'yourname', emoji: '🪪', en: 'What is your name?', fr: 'Comment tu t’appelles ?', es: '¿Cómo te llamas?', pt: 'Qual é o seu nome?', sw: 'Jina lako ni nani?', ln: 'Nkombo na yo nani?' },
      { id: 'myname', emoji: '🙋', en: 'My name is Amani', fr: 'Je m’appelle Amani', es: 'Me llamo Amani', pt: 'Meu nome é Amani', sw: 'Jina langu ni Amani', ln: 'Nkombo na ngai Amani' },
    ],
  },
  {
    id: 'family', icon: 'Users',
    title: { en: 'People & family', fr: 'Les gens et la famille' },
    goal: { en: 'Talk about the people closest to you.', fr: 'Parler de vos proches.' },
    items: [
      { id: 'mother', emoji: '🤱', en: 'Mother', fr: 'Mère', es: 'Madre', pt: 'Mãe', sw: 'Mama', ln: 'Mama' },
      { id: 'father', emoji: '👨', en: 'Father', fr: 'Père', es: 'Padre', pt: 'Pai', sw: 'Baba', ln: 'Tata' },
      { id: 'brother', emoji: '👦', en: 'Brother', fr: 'Frère', es: 'Hermano', pt: 'Irmão', sw: 'Kaka', ln: 'Ndeko mobali' },
      { id: 'sister', emoji: '👧', en: 'Sister', fr: 'Sœur', es: 'Hermana', pt: 'Irmã', sw: 'Dada', ln: 'Ndeko mwasi' },
      { id: 'child', emoji: '🧒', en: 'Child', fr: 'Enfant', es: 'Niño', pt: 'Criança', sw: 'Mtoto', ln: 'Mwana' },
      { id: 'friend', emoji: '🤝', en: 'Friend', fr: 'Ami', es: 'Amigo', pt: 'Amigo', sw: 'Rafiki', ln: 'Moninga' },
      { id: 'family', emoji: '👨‍👩‍👧', en: 'Family', fr: 'Famille', es: 'Familia', pt: 'Família', sw: 'Familia', ln: 'Libota' },
      { id: 'man', emoji: '🧔', en: 'Man', fr: 'Homme', es: 'Hombre', pt: 'Homem', sw: 'Mwanamume', ln: 'Mobali' },
      { id: 'woman', emoji: '👩', en: 'Woman', fr: 'Femme', es: 'Mujer', pt: 'Mulher', sw: 'Mwanamke', ln: 'Mwasi' },
      { id: 'teacher', emoji: '🧑‍🏫', en: 'Teacher', fr: 'Professeur', es: 'Profesor', pt: 'Professor', sw: 'Mwalimu', ln: 'Molakisi' },
      { id: 'student', emoji: '🎒', en: 'I am a student', fr: 'Je suis étudiant', es: 'Soy estudiante', pt: 'Eu sou estudante', sw: 'Mimi ni mwanafunzi', ln: 'Nazali moyekoli' },
    ],
  },
  {
    id: 'food', icon: 'UtensilsCrossed',
    title: { en: 'Food & drink', fr: 'Manger et boire' },
    goal: { en: 'Ask for water and talk about meals.', fr: 'Demander de l’eau et parler des repas.' },
    items: [
      { id: 'water', emoji: '💧', en: 'Water', fr: 'Eau', es: 'Agua', pt: 'Água', sw: 'Maji', ln: 'Mai' },
      { id: 'bread', emoji: '🍞', en: 'Bread', fr: 'Pain', es: 'Pan', pt: 'Pão', sw: 'Mkate', ln: 'Mapa' },
      { id: 'rice', emoji: '🍚', en: 'Rice', fr: 'Riz', es: 'Arroz', pt: 'Arroz', sw: 'Wali', ln: 'Loso' },
      { id: 'fish', emoji: '🐟', en: 'Fish', fr: 'Poisson', es: 'Pescado', pt: 'Peixe', sw: 'Samaki', ln: 'Mbisi' },
      { id: 'meat', emoji: '🍖', en: 'Meat', fr: 'Viande', es: 'Carne', pt: 'Carne', sw: 'Nyama', ln: 'Mosuni' },
      { id: 'fruit', emoji: '🍎', en: 'Fruit', fr: 'Fruit', es: 'Fruta', pt: 'Fruta', sw: 'Tunda', ln: 'Mbuma' },
      { id: 'coffee', emoji: '☕', en: 'Coffee', fr: 'Café', es: 'Café', pt: 'Café', sw: 'Kahawa', ln: 'Kafe' },
      { id: 'eat', emoji: '🍴', en: 'To eat', fr: 'Manger', es: 'Comer', pt: 'Comer', sw: 'Kula', ln: 'Kolia' },
      { id: 'drink', emoji: '🥤', en: 'To drink', fr: 'Boire', es: 'Beber', pt: 'Beber', sw: 'Kunywa', ln: 'Komela' },
      { id: 'hungry', emoji: '😋', en: 'I am hungry', fr: 'J’ai faim', es: 'Tengo hambre', pt: 'Estou com fome', sw: 'Nina njaa', ln: 'Nazali na nzala' },
      { id: 'wantwater', emoji: '🚰', en: 'I want water', fr: 'Je veux de l’eau', es: 'Quiero agua', pt: 'Eu quero água', sw: 'Nataka maji', ln: 'Nalingi mai' },
    ],
  },
  {
    id: 'numbers', icon: 'Hash',
    title: { en: 'Numbers 1 – 10', fr: 'Les nombres de 1 à 10' },
    goal: { en: 'Count, give prices and say your age.', fr: 'Compter, donner un prix et dire son âge.' },
    items: [
      { id: 'n1', emoji: '1️⃣', en: 'One', fr: 'Un', es: 'Uno', pt: 'Um', sw: 'Moja', ln: 'Moko' },
      { id: 'n2', emoji: '2️⃣', en: 'Two', fr: 'Deux', es: 'Dos', pt: 'Dois', sw: 'Mbili', ln: 'Mibale' },
      { id: 'n3', emoji: '3️⃣', en: 'Three', fr: 'Trois', es: 'Tres', pt: 'Três', sw: 'Tatu', ln: 'Misato' },
      { id: 'n4', emoji: '4️⃣', en: 'Four', fr: 'Quatre', es: 'Cuatro', pt: 'Quatro', sw: 'Nne', ln: 'Minei' },
      { id: 'n5', emoji: '5️⃣', en: 'Five', fr: 'Cinq', es: 'Cinco', pt: 'Cinco', sw: 'Tano', ln: 'Mitano' },
      { id: 'n6', emoji: '6️⃣', en: 'Six', fr: 'Six', es: 'Seis', pt: 'Seis', sw: 'Sita', ln: 'Motoba' },
      { id: 'n7', emoji: '7️⃣', en: 'Seven', fr: 'Sept', es: 'Siete', pt: 'Sete', sw: 'Saba', ln: 'Nsambo' },
      { id: 'n8', emoji: '8️⃣', en: 'Eight', fr: 'Huit', es: 'Ocho', pt: 'Oito', sw: 'Nane', ln: 'Mwambe' },
      { id: 'n9', emoji: '9️⃣', en: 'Nine', fr: 'Neuf', es: 'Nueve', pt: 'Nove', sw: 'Tisa', ln: 'Libwa' },
      { id: 'n10', emoji: '🔟', en: 'Ten', fr: 'Dix', es: 'Diez', pt: 'Dez', sw: 'Kumi', ln: 'Zomi' },
    ],
  },
  {
    id: 'places', icon: 'MapPin',
    title: { en: 'Places & getting around', fr: 'Les lieux et les trajets' },
    goal: { en: 'Find the market, school and church, and get home.', fr: 'Trouver le marché, l’école et l’église, et rentrer.' },
    items: [
      { id: 'house', emoji: '🏠', en: 'House', fr: 'Maison', es: 'Casa', pt: 'Casa', sw: 'Nyumba', ln: 'Ndako' },
      { id: 'school', emoji: '🏫', en: 'School', fr: 'École', es: 'Escuela', pt: 'Escola', sw: 'Shule', ln: 'Eteyelo' },
      { id: 'church', emoji: '⛪', en: 'Church', fr: 'Église', es: 'Iglesia', pt: 'Igreja', sw: 'Kanisa', ln: 'Ndako ya Nzambe' },
      { id: 'market', emoji: '🛒', en: 'Market', fr: 'Marché', es: 'Mercado', pt: 'Mercado', sw: 'Soko', ln: 'Zando' },
      { id: 'city', emoji: '🌆', en: 'City', fr: 'Ville', es: 'Ciudad', pt: 'Cidade', sw: 'Mji', ln: 'Engumba' },
      { id: 'road', emoji: '🛣️', en: 'Road', fr: 'Route', es: 'Camino', pt: 'Estrada', sw: 'Barabara', ln: 'Nzela' },
      { id: 'go', emoji: '🚶', en: 'To go', fr: 'Aller', es: 'Ir', pt: 'Ir', sw: 'Kwenda', ln: 'Kokende' },
      { id: 'come', emoji: '🫴', en: 'To come', fr: 'Venir', es: 'Venir', pt: 'Vir', sw: 'Kuja', ln: 'Koya' },
      { id: 'wheremarket', emoji: '📍', en: 'Where is the market?', fr: 'Où est le marché ?', es: '¿Dónde está el mercado?', pt: 'Onde fica o mercado?', sw: 'Soko liko wapi?', ln: 'Zando ezali wapi?' },
      { id: 'goinghome', emoji: '🏡', en: 'I am going home', fr: 'Je rentre à la maison', es: 'Voy a casa', pt: 'Eu vou para casa', sw: 'Ninaenda nyumbani', ln: 'Nazali kokende na ndako' },
    ],
  },
  {
    id: 'everyday', icon: 'Sun',
    title: { en: 'Everyday life', fr: 'La vie de tous les jours' },
    goal: { en: 'Talk about today and tomorrow, and say good night.', fr: 'Parler d’aujourd’hui et de demain, et dire bonne nuit.' },
    items: [
      { id: 'today', emoji: '📅', en: 'Today', fr: 'Aujourd’hui', es: 'Hoy', pt: 'Hoje', sw: 'Leo', ln: 'Lelo' },
      { id: 'tomorrow', emoji: '🗓️', en: 'Tomorrow', fr: 'Demain', es: 'Mañana', pt: 'Amanhã', sw: 'Kesho', ln: 'Lobi' },
      { id: 'now', emoji: '⏰', en: 'Now', fr: 'Maintenant', es: 'Ahora', pt: 'Agora', sw: 'Sasa', ln: 'Sikoyo' },
      { id: 'read', emoji: '📖', en: 'To read', fr: 'Lire', es: 'Leer', pt: 'Ler', sw: 'Kusoma', ln: 'Kotanga' },
      { id: 'sleep', emoji: '😴', en: 'To sleep', fr: 'Dormir', es: 'Dormir', pt: 'Dormir', sw: 'Kulala', ln: 'Kolala' },
      { id: 'speak', emoji: '🗣️', en: 'To speak', fr: 'Parler', es: 'Hablar', pt: 'Falar', sw: 'Kuzungumza', ln: 'Koloba' },
      { id: 'goodnight', emoji: '🌙', en: 'Good night', fr: 'Bonne nuit', es: 'Buenas noches', pt: 'Boa noite', sw: 'Usiku mwema', ln: 'Butu malamu' },
      { id: 'seeyou', emoji: '🔜', en: 'See you tomorrow', fr: 'À demain', es: 'Hasta mañana', pt: 'Até amanhã', sw: 'Tuonane kesho', ln: 'Tokomonana lobi' },
      { id: 'love', emoji: '❤️', en: 'I love you', fr: 'Je t’aime', es: 'Te quiero', pt: 'Eu te amo', sw: 'Nakupenda', ln: 'Nalingi yo' },
    ],
  },
]

// Each unit is three lessons of new words, then a review. Sizes split as evenly as they can: 11 → 4, 4, 3.
export function lessonsOf(unit) {
  const n = unit.items.length
  const a = Math.ceil(n / 3)
  const b = Math.ceil((n - a) / 2)
  return [unit.items.slice(0, a), unit.items.slice(a, a + b), unit.items.slice(a + b)]
}
export const LESSONS_PER_UNIT = 4 // three lessons and a review
export const lessonKey = (u, l) => `${u}-${l}`
export const totalLessons = units.length * LESSONS_PER_UNIT
export const totalWords = units.reduce((s, u) => s + u.items.length, 0)

// The unit and lesson an item is first taught in.
export const itemHome = (() => {
  const map = {}
  units.forEach((u, ui) => lessonsOf(u).forEach((items, li) => items.forEach((it) => { map[it.id] = [ui, li] })))
  return map
})()
export const itemById = Object.fromEntries(units.flatMap((u) => u.items.map((it) => [it.id, it])))
