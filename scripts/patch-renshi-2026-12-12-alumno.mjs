/**
 * Patch — Rènshi: del 24 de octubre al 12 de diciembre (entry-44 a entry-66)
 * El giro al alumno: tarjeta propia, cuenta, panel, dimensiones, pivote, Xiaomo,
 * juegos, voz neuronal, portada de tres públicos, ideas descartadas y «Dilo en chino».
 * Reescribe también «Qué es» (idea) y «Por qué» (why) en es y en.
 * Sube 9 capturas (revisadas: sin datos personales; el correo de la 12-10/12 ya va difuminado).
 *
 * Uso:
 *   node scripts/patch-renshi-2026-12-12-alumno.mjs                 → simula (no escribe nada)
 *   node scripts/patch-renshi-2026-12-12-alumno.mjs --preview a.md  → además vuelca los textos en a.md
 *   node scripts/patch-renshi-2026-12-12-alumno.mjs --aplicar       → respaldo + escribe en Sanity
 * Requiere SANITY_TOKEN en .env.local
 */

import { createClient } from '@sanity/client'
import { readFileSync, writeFileSync, createReadStream, existsSync } from 'fs'
import { resolve } from 'path'
import { randomUUID } from 'crypto'

const APLICAR = process.argv.includes('--aplicar')
const previewIdx = process.argv.indexOf('--preview')
const PREVIEW = previewIdx > -1 ? process.argv[previewIdx + 1] : null

const envVars = Object.fromEntries(
  readFileSync(resolve(process.cwd(), '.env.local'), 'utf-8')
    .split('\n')
    .filter(l => l.includes('=') && !l.startsWith('#') && l.trim())
    .map(l => {
      const idx = l.indexOf('=')
      return [l.slice(0, idx).trim(), l.slice(idx + 1).trim().replace(/^["']|["']$/g, '')]
    })
)

const client = createClient({
  projectId: envVars.NEXT_PUBLIC_SANITY_PROJECT_ID ?? 'n69em314',
  dataset:   envVars.NEXT_PUBLIC_SANITY_DATASET   ?? 'production',
  token:     envVars.SANITY_TOKEN,
  apiVersion: '2024-01-01',
  useCdn: false,
})

const DOC = 'renshi-experiment'
const IMG_DIR = 'D:/reposGIT/chinese-lesson/bitacora-capturas'
const k = () => randomUUID().replace(/-/g, '').slice(0, 12)
const p = (text) => ({
  _type: 'block', _key: k(), style: 'normal', markDefs: [],
  children: [{ _type: 'span', _key: k(), text, marks: [] }],
})
const dim = (icon) => ({ _type: 'reference', _ref: `dim-${icon}` })

// ── Qué es ────────────────────────────────────────────────────────────────────
// Párrafos 1–4: sin cambios. 5–8: nuevos (el antiguo 5 se funde en el 7; el 6 se va).

const ideaEs = [
  'Rènshi no pretende reinventar la rueda de las flashcards: simplemente se toma la molestia de explicar.',
  'Aquí cada palabra vive dentro de frases reales, no aislada en un rectángulo flotante esperando un milagro cognitivo. Y cada sentido va por su cuenta. Meter todos los usos de un carácter en una sola tarjeta es el equivalente pedagógico a enseñar la palabra «banco» pegando la foto de una plaza y la de un cajero automático, esperando que el alumno adivine por telepatía cuál le toca hoy.',
  'El proyecto arrancó inocente: diez palabras para una demo. Tres días después ya tenía cerca de mil tarjetas para mostrar cómo se usan las palabras del HSK 1 al 3, más de dos mil frases y la estructura de cada carácter. Ahí el problema dejó de ser la capacidad para generar contenido y pasó a ser el terror de confiar en él. Ante la menor duda, la app prefiere callarse (una virtud que muchos humanos todavía no dominan).',
  'Buena parte del contenido nació con IA y pasó por el filtro de otros dos modelos, aunque tres inteligencias artificiales poniéndose de acuerdo garantizan lo mismo que tres borrachos decidiendo quién maneja. Por eso hay un panel donde una profesora o un hablante nativo tiene el botón rojo para corregir desastres. La última palabra sigue en manos de alguien de carne y hueso.',
  'La primera versión de esta página decía que Rènshi era para el campo de batalla de la clase, no para el repaso culposo a medianoche. Dos meses después es exactamente para eso. Nació para que mi profesora enseñara por Zoom, y en algún momento me di cuenta de que el otro usuario, el que sufre la tarjeta del lado de enfrente, también era yo.',
  'Hoy es una app para el alumno, pensada para un celular de 360 píxeles. Practicas por dimensiones: vocabulario, oído, tonos, escritura, contexto y gramática, y desde esta semana también hablar. Un repaso espaciado se acuerda de lo que estás por olvidar, y un «ya la sé» que no se fía te lo vuelve a preguntar a los 30 días, a los 60, y recién ahí te suelta. Las frases suenan con una voz neuronal generada una sola vez, en vez del robot de cada navegador. Y hay juegos, con una gota de tinta llamada Xiaomo como mascota.',
  'La profesora no se fue. Sigue copiando plantillas del temario o por tema, pegando las palabras de su libro para que Rènshi las busque entre las once mil del HSK, y presentando en clase mientras los alumnos votan desde el celular, anónimos, o escriben los caracteres en su propio teléfono. Solo que ahora es la invitada, no la dueña de casa.',
  'Está en alfa cerrada: se entra por invitación, pidiéndola por correo. El Laboratorio, en cambio, es público: lo que está en prueba, lo que ya pasó a Rènshi y las ideas que descarté, cada una con su motivo y un botón para proponer cómo rescatarla. Por si alguien ve lo que yo no vi.',
]

const ideaEn = [
  'Rènshi doesn’t try to reinvent the flashcard wheel: it just takes the trouble to explain.',
  'Here every word lives inside real sentences, not isolated in a floating rectangle waiting for a cognitive miracle. And each sense goes on its own. Cramming every use of a character into one card is the teaching equivalent of explaining the word “bank” with a photo of a river and one of an ATM, and expecting the student to guess by telepathy which one is today’s.',
  'The project started out innocent: ten words for a demo. Three days later it had close to a thousand cards showing how the words of HSK 1 to 3 are used, over two thousand sentences and the structure of every character. That’s when the problem stopped being the ability to generate content and became the terror of trusting it. At the slightest doubt, the app prefers to keep quiet (a virtue many humans have yet to master).',
  'Much of the content was born with AI and went through the filter of two other models, although three artificial intelligences agreeing guarantee about as much as three drunks deciding who drives. That’s why there’s a panel where a teacher or a native speaker holds the red button to fix disasters. The last word is still in the hands of someone made of flesh and bone.',
  'The first version of this page said Rènshi was built for the battlefield of the classroom, not for guilty midnight review. Two months later, that’s exactly what it’s for. It was born so my teacher could teach over Zoom, and at some point I realized the other user, the one suffering the card from the other side, was me too.',
  'Today it’s an app for the student, designed for a 360-pixel phone. You practice by dimension: vocabulary, listening, tones, writing, context and grammar, and as of this week, speaking too. Spaced review remembers what you’re about to forget, and a suspicious “I know it” asks you again after 30 days, then 60, and only then lets you go. Sentences play in a neural voice generated once, instead of each browser’s robot. And there are games, with a drop of ink called Xiaomo as the mascot.',
  'The teacher didn’t leave. She still copies syllabus or themed templates, pastes the words from her textbook so Rènshi can find them among the eleven thousand in the HSK, and presents in class while students vote from their phones, anonymously, or write the characters on their own screens. It’s just that now she’s the guest, not the host.',
  'It’s in closed alpha: you get in by invitation, asking for it by email. The Lab, on the other hand, is public: what’s being tested, what already made it into Rènshi, and the ideas I dropped, each with its reason and a button to suggest how to rescue it. In case someone sees what I didn’t.',
]

// ── Por qué ───────────────────────────────────────────────────────────────────
// Párrafos 1–5: sin cambios. 6: nuevo (respuesta de Ever, 2026-12-12).

const whyEs = [
  'Mi profesora enseña con Quizlet. Delante, el carácter; detrás, la traducción.',
  '房子: «casa». 家: «casa». Dos caracteres distintos, la misma traducción en el reverso: una pista demasiado pobre para distinguir lo que significa cada uno. Aprender, aprendía. Lo que no sabía era qué demonios estaba aprendiendo.',
  '房子 es el inmueble: se alquila, se compra o se pinta. 家 es el hogar al que vuelves o la familia que te espera. Y justo cuando crees que ya lo tienes, aparece 公司 (empresa) y descubres que puedes decir 一家公司, «una empresa». Ahí 家 ya no tiene tejado ni parientes: mutó en clasificador. Esos pequeños detalles que una tarjeta minimalista prefiere ignorar para que nadie se deprima en clase.',
  'Con 认识 (rènshi) pasó lo mismo: «conocer», ilustrado con la foto de stock de un apretón de manos para despejar dudas. Las sembró todas. 认识 sirve para conocer a una persona, pero también para reconocer un carácter en la pizarra, que es la humillación a la que me someto cada semana. De ahí el nombre.',
  'El problema nunca fue que la traducción fuera falsa, sino que una traducción exacta te hace creer que entendiste algo que jamás sabrás usar. Así que, en vez de discutirle a la profesora (deporte que ya practico más de la cuenta), me senté a diseñar las tarjetas que a mí me hubiera gustado tener.',
  'Lo curioso es que esas tarjetas las diseñé para la profesora, cuando el que confundía 房子 con 家 era yo. Tardé dos meses en notar que el usuario también se sentaba en mi silla. Para entonces ya usaba una app distinta para practicar cada cosa. Así que tomé lo que me gustaba de cada una, mejoré lo que no, y lo junté en un solo lugar para entrenar lo que una tarjeta sola no alcanza: el oído, el habla, la escritura y la gramática.',
]

const whyEn = [
  'My teacher teaches with Quizlet. On the front, the character; on the back, the translation.',
  '房子: “house”. 家: “house”. Two different characters, the same translation on the back: a clue far too thin to tell what each one means. Learning, I was learning. What I didn’t know was what on earth I was learning.',
  '房子 is the property: you rent it, buy it or paint it. 家 is the home you go back to, or the family waiting for you. And just when you think you’ve got it, 公司 (company) shows up and you find out you can say 一家公司, “a company”. There, 家 has no roof and no relatives left: it has mutated into a classifier. The kind of little detail a minimalist card prefers to ignore so nobody gets depressed in class.',
  'With 认识 (rènshi) the same thing happened: “to know”, illustrated with a stock photo of a handshake to clear up any doubts. It planted all of them. 认识 is for getting to know a person, but also for recognizing a character on the board, which is the humiliation I put myself through every week. Hence the name.',
  'The problem was never that the translation was wrong, but that an exact translation makes you believe you understood something you’ll never know how to use. So, instead of arguing with my teacher (a sport I already practice more than I should), I sat down to design the cards I would have liked to have.',
  'The funny part is that I designed those cards for the teacher, when the one mixing up 房子 and 家 was me. It took me two months to notice the user was also sitting in my chair. By then I was already using a different app to practice each thing. So I took what I liked from each one, improved what I didn’t, and put it all in one place to train what a single card can’t reach: listening, speaking, writing and grammar.',
]

// ── Capturas ──────────────────────────────────────────────────────────────────

const IMAGES = {
  mascotaTapa: ['2026-12-08/03-practicar-light-360.png', 'mascota-tapa',
    'Practicar a 360 píxeles: Xiaomo feliz y el resto de la pantalla, debajo de la barra.',
    'Practice at 360 pixels: a happy Xiaomo, and the rest of the screen under the bar.'],
  taller: ['2026-12-09/01-vistas-v1-taller-inicio.png', 'vistas-taller',
    'La primera versión: «El taller», «el libro», «estampar». Nadie entendió nada.',
    'The first version: “The workshop”, “the book”, “stamping”. Nobody understood a thing.'],
  juegos: ['2026-12-09/04-vistas-v2-juegos.png', 'vistas-juegos',
    'La segunda: Juegos, insignias y Mi colección. Palabras que no hay que explicar.',
    'The second: Games, badges and My collection. Words that need no explaining.'],
  radio: ['2026-12-09/18-juego-acierto-360.png', 'la-radio-acierto',
    'La radio de Xiaomo: 孩 capturado y «孩子» destapado en la grabación.',
    'Xiaomo’s radio: 孩 captured and “孩子” uncovered in the recording.'],
  yaLaSe: ['2026-12-09/01-repaso-ya-la-se-despues.jpg', 'repaso-ya-la-se',
    'El repaso en el celular: «Ya la sé» con el mismo peso que «Mostrar respuesta».',
    'Review on the phone: “I know it” with the same weight as “Show answer”.'],
  portada: ['2026-12-10/13-despues-portada-hero-pantalla-360.png', 'portada-estudiantes',
    'La portada nueva: tres públicos y el estudiante primero.',
    'The new home page: three audiences, and the student first.'],
  descartadas: ['2026-12-10/12-despues-clic-descartada-dark-360.png', 'ideas-descartadas',
    'Las ideas descartadas en el Laboratorio, cada una con su motivo.',
    'The dropped ideas in the Lab, each with its reason.'],
  hablar: ['2026-12-12/01-hablar-casi-tono-mai.jpg', 'dilo-en-chino',
    '«Dilo en chino»: 买 dicho como 卖. Casi: se entendió, pero ojo con el tono.',
    '“Say it in Chinese”: 买 said as 卖. Almost: understood, but watch the tone.'],
}

// ── Entradas ──────────────────────────────────────────────────────────────────

const ENTRIES = [
  {
    key: 'entry-44', date: '2026-10-24', time: '17:00', icon: 'layers', tag: 'exploracion',
    title: ['La tarjeta que no sopla', 'The card that doesn’t whisper the answer'],
    es: 'Hasta ahora la tarjeta era de la profesora: ella mostraba y el grupo miraba. Armé un piloto de la tarjeta del alumno, con práctica de trazos, y la primera decisión fue quitarle cosas.\n\nEl frente queda solo para practicar: sin significado y sin pinyin. Si te lo doy de entrada, no estás recordando, estás leyendo. Y leer, leemos todos.\n\nEn ese momento era un experimento lateral. Visto desde diciembre, fue la primera pista de hacia dónde iba todo.',
    en: 'Until then the card belonged to the teacher: she showed, the group watched. I built a pilot of the student’s card, with stroke practice, and the first decision was to take things away.\n\nThe front is for practice only: no meaning, no pinyin. If I hand it to you up front, you’re not remembering, you’re reading. And anyone can read.\n\nAt the time it was a side experiment. Seen from December, it was the first hint of where everything was going.',
  },
  {
    key: 'entry-45', date: '2026-10-25', time: '01:55', icon: 'target', tag: 'decision',
    title: ['Clase o por tu cuenta', 'In class or on your own'],
    es: 'Dejé por escrito dónde termina la clase y empieza el estudio por tu cuenta. En clase, la profesora marca el ritmo, todos ven lo mismo y el resultado es del grupo, anónimo. Por tu cuenta, decides tú o te llega una tarea, y el resultado es tuyo.\n\nLo único que comparten es el motor que arma la pregunta y revisa la respuesta. Lo que cambia es quién dirige.\n\nDe paso, el podio por velocidad quedó apagado. Un ranking en una clase de chino es la forma más rápida de que el más lento deje de contestar.',
    en: 'I wrote down where class ends and studying on your own begins. In class, the teacher sets the pace, everyone sees the same thing and the result belongs to the group, anonymously. On your own, you decide, or you get an assignment, and the result is yours.\n\nThe only thing they share is the engine that builds the question and checks the answer. What changes is who’s in charge.\n\nWhile at it, the speed podium stayed switched off. A leaderboard in a Chinese class is the fastest way to get the slowest student to stop answering.',
  },
  {
    key: 'entry-46', date: '2026-10-29', time: '00:30', icon: 'pen-line', tag: 'avance',
    title: ['La gramática, disfrazada de colección', 'Grammar, dressed up as a collection'],
    es: 'Sumé 21 plantillas nuevas. Unas por categoría: pronombres, clasificadores, partículas. Otras por función, como se enseña el inglés: frecuencia, gustos, opiniones, tiempo. Y otras por tema: animales, deportes, comidas, familia.\n\nLas de función son gramática con otro nombre. Nadie abre con entusiasmo una lección de «adverbios de grado», pero «cómo decir que algo te gusta mucho» sí.\n\nPaíses y ciudades venían fuera del temario, así que entraron como palabras extra, con frases generadas que todavía nadie revisó.',
    en: 'I added 21 new templates. Some by category: pronouns, classifiers, particles. Some by function, the way English is taught: frequency, likes, opinions, time. And some by topic: animals, sports, food, family.\n\nThe function ones are grammar under another name. Nobody eagerly opens a lesson on “adverbs of degree”, but “how to say you really like something”, yes.\n\nCountries and cities weren’t in the syllabus, so they came in as extra words, with generated sentences nobody has reviewed yet.',
  },
  {
    key: 'entry-47', date: '2026-11-09', time: '17:30', icon: 'target', tag: 'decision',
    title: ['El alumno puede tener cuenta', 'Students can have an account'],
    es: 'Decidí que el alumno pueda tener cuenta, opcional. Sin cuenta, todo sigue funcionando y el avance se queda en el teléfono. Con cuenta, se guarda y lo sigues desde cualquier lado. Se entra con un enlace al correo, sin contraseña.\n\nLa votación en clase sigue anónima aunque tengas cuenta. Lo que confiesas en clase no se cruza con tu avance.\n\nEl primer alumno iba a ser yo, con un segundo correo, para no mezclarlo con la cuenta de administrador. Fue la primera vez que me diseñé como usuario. No lo noté.',
    en: 'I decided students can have an account, optionally. Without one, everything still works and progress stays on the phone. With one, it’s saved and you can follow it from anywhere. You sign in with a link to your email, no password.\n\nVoting in class stays anonymous even if you have an account. What you confess in class doesn’t get crossed with your progress.\n\nThe first student was going to be me, with a second email, to keep it apart from the admin account. It was the first time I designed for myself as a user. I didn’t notice.',
  },
  {
    key: 'entry-48', date: '2026-11-12', time: '04:50', icon: 'zap', tag: 'hito',
    title: ['El alumno tiene adónde volver', 'Students have somewhere to come back to'],
    es: 'El panel del alumno llegó a producción: racha, meta diaria, palabras difíciles, favoritas, progreso por nivel del HSK y un repaso espaciado que decide qué te toca hoy. Y un botón que siempre quise en otras apps: «no me la preguntes más».\n\nCasi todo salió de mirar capturas de tres apps de estudio que uso. Anoté qué copiar, qué guardar para después y qué descartar, con el motivo.\n\nEl paso final a producción lo corrí yo: a Claude no lo dejaron tocar la base de datos real. Por una vez, el humano hizo la parte delicada.',
    en: 'The student dashboard reached production: streak, daily goal, hard words, favorites, progress by HSK level, and spaced review that decides what’s due today. Plus a button I always wanted in other apps: “don’t ask me this again”.\n\nAlmost all of it came from looking at screenshots of three study apps I use. I wrote down what to copy, what to save for later and what to drop, with the reason.\n\nI ran the final step to production myself: Claude wasn’t allowed to touch the real database. For once, the human did the delicate part.',
  },
  {
    key: 'entry-49', date: '2026-11-17', time: '09:30', icon: 'code-2', tag: 'avance',
    title: ['El chino primero, el pinyin después', 'Chinese first, pinyin later'],
    es: 'En las frases del alumno, cada palabra ahora se deja tocar: aparece su pinyin, su significado y su audio. Lo mismo que ya hacían las notas, pero dentro de la frase.\n\nY el pinyin de las frases empieza escondido. Se lee el chino primero; si te pierdes, lo pides. Con el pinyin a la vista, el ojo se va directo a las letras y el carácter se vuelve decoración.\n\nDe paso, cada frase tiene un corazón para guardarla. Ahora tengo una lista de frases favoritas en chino, que es una frase que no pensé escribir nunca.',
    en: 'In student sentences, every word can now be tapped: its pinyin, meaning and audio show up. The same thing the notes already did, but inside the sentence.\n\nAnd sentence pinyin starts hidden. You read the Chinese first; if you get lost, you ask for it. With pinyin in plain sight, the eye goes straight to the letters and the character turns into decoration.\n\nWhile at it, each sentence got a heart to save it. I now have a list of favorite sentences in Chinese, which is a sentence I never thought I’d write.',
  },
  {
    key: 'entry-50', date: '2026-11-18', time: '20:00', icon: 'target', tag: 'decision',
    title: ['Escribir en clase, con nombre', 'Writing in class, with a name'],
    es: 'Para practicar escritura en clase, la profesora le cedía el control de su computadora a cada alumno. Todo se ponía lento y los demás miraban esperando turno.\n\nAhora cada uno escribe en su propio teléfono, todos a la vez, y ella ve el resultado. Aquí rompí una regla mía: esta parte va con nombre, el de tu cuenta o un apodo. Para corregir trazos hay que saber de quién son. La votación sigue anónima.\n\nY la entrada de los alumnos dejó de llamarse «votar». Ya no solo se vota.',
    en: 'To practice writing in class, the teacher handed control of her computer to each student. Everything slowed down and the rest watched, waiting their turn.\n\nNow everyone writes on their own phone, all at once, and she sees the result. Here I broke one of my own rules: this part goes with a name, your account’s or a nickname. To correct strokes you need to know whose they are. Voting stays anonymous.\n\nAnd the students’ entry point stopped being called “vote”. Voting isn’t all they do anymore.',
  },
  {
    key: 'entry-51', date: '2026-11-20', time: '20:40', icon: 'pen-line', tag: 'duda',
    title: ['Dieciocho trazos que nadie respalda', 'Eighteen strokes nobody can back up'],
    es: 'Escribimos un capítulo sobre los trazos: los básicos, los compuestos y el orden en que se hacen, cada uno con su dibujo.\n\nYo había dicho que eran 18 tipos de trazo, con toda la seguridad del mundo. No se pudo respaldar. La norma habla de 5 básicos y unos 25 compuestos. El capítulo quedó como borrador, escrito sin fuente, y con mi cifra fuera.\n\nLo dije tan seguro que casi lo publico. La seguridad no es una fuente.',
    en: 'We wrote a chapter about strokes: the basic ones, the compound ones and the order they’re written in, each with its drawing.\n\nI had said there were 18 stroke types, with all the confidence in the world. It couldn’t be backed up. The standard talks about 5 basic strokes and around 25 compound ones. The chapter stayed a draft, written without a source, and with my number out.\n\nI said it so confidently that I almost published it. Confidence is not a source.',
  },
  {
    key: 'entry-52', date: '2026-11-23', time: '13:00', icon: 'pen-line', tag: 'avance',
    title: ['Lavar los platos no viene en el HSK', 'Washing the dishes isn’t in the HSK'],
    es: 'Pedí una colección de quehaceres de la casa. Ya existía «Hogar», pero de tareas solo traía limpiar y limpio, que es poco para una casa de verdad.\n\nQuedaron 57 palabras en cuatro lecciones. Veintidós no estaban en el temario oficial: lavar los platos, sacar la basura, la aspiradora. Entraron como palabras extra, con frases que escribió Claude y nadie revisó todavía. Por ahora vive solo en la base de pruebas.\n\nSe puede aprobar el HSK sin saber decir «sacar la basura». En mi casa, no.',
    en: 'I asked for a collection of household chores. There was already a “Home” one, but for chores it only had cleaning and clean, which is thin for an actual house.\n\nIt ended up with 57 words in four lessons. Twenty-two weren’t in the official syllabus: washing the dishes, taking out the trash, the vacuum cleaner. They came in as extra words, with sentences Claude wrote and nobody has reviewed yet. For now it only lives in the test database.\n\nYou can pass the HSK without knowing how to say “take out the trash”. Not in my house.',
  },
  {
    key: 'entry-53', date: '2026-12-06', time: '23:50', icon: 'layout-grid', tag: 'decision',
    title: ['Papel y tinta, tinta y oro', 'Paper and ink, ink and gold'],
    es: 'Rènshi tiene identidad. En claro, papel, tinta y un rojo de sello. En oscuro, tinta y oro.\n\nLa regla que salió de ahí: un color, un significado. El rojo sello es dar clase y la marca de la casa. El dorado es estructura: etiquetas, iconos de sección, iniciales. Los colores de los tonos y de los caracteres no se tocaron, porque ya significaban algo.\n\nSi un color significa dos cosas, termina sin significar ninguna.',
    en: 'Rènshi has an identity. In light mode, paper, ink and a seal red. In dark mode, ink and gold.\n\nThe rule that came out of it: one color, one meaning. Seal red means teaching a class, and it’s the house mark. Gold is structure: labels, section icons, initials. The colors of tones and characters were left alone, because they already meant something.\n\nIf a color means two things, it ends up meaning nothing.',
  },
  {
    key: 'entry-54', date: '2026-12-07', time: '02:00', icon: 'zap', tag: 'hito',
    title: ['Xiaomo no es un animal', 'Xiaomo is not an animal'],
    es: 'Rènshi tiene mascota: Xiaomo, 小墨, una gota de tinta con collar rojo y un sello que dice 墨, tinta. No es un panda ni ningún otro animal. Es lo que queda en el pincel.\n\nUna sola colección de poses sirve para los dos temas. En oscuro lleva un halo cálido para no perderse en el fondo. Salió con catorce poses y debutó saludando en el inicio del alumno.\n\nEn el camino, un Claude decidió que otro Claude que trabajaba en paralelo estaba caído, guardó su trabajo a un lado y borró su rama. No estaba caído. Se restauró en minutos, pero alcanzaron a salir dos poses viejas.',
    en: 'Rènshi has a mascot: Xiaomo, 小墨, a drop of ink with a red collar and a seal that says 墨, ink. Not a panda, not any other animal. It’s what’s left on the brush.\n\nA single set of poses works for both themes. In dark mode it gets a warm halo so it doesn’t get lost in the background. It launched with fourteen poses and debuted waving on the student home screen.\n\nAlong the way, one Claude decided another Claude working in parallel had crashed, set its work aside and deleted its branch. It hadn’t crashed. It was restored within minutes, but two old poses made it out anyway.',
  },
  {
    key: 'entry-55', date: '2026-12-07', time: '09:00', icon: 'target', tag: 'decision',
    title: ['Practicar por dimensiones', 'Practice by dimension'],
    es: 'La pantalla de practicar era un formulario: ejercicio, cantidad, fuente, botón. Ahora son cinco tarjetas, una por dimensión: vocabulario, comprensión auditiva, fonética, escritura, y contexto y gramática.\n\nEstudiar se fue a otra sección. Practicar es ponerse a prueba, y si no estudiaste antes, no pasa nada: quizá ya lo sabes por la clase.\n\nLa primera versión era sobria y me aburrió. La segunda tiene un color por dimensión, todos apagados como tintas. Sin darme cuenta estaba armando lo que hacía saltando entre apps: una para cada cosa.',
    en: 'The practice screen was a form: exercise, amount, source, button. Now it’s five cards, one per dimension: vocabulary, listening comprehension, phonetics, writing, and context and grammar.\n\nStudying moved to another section. Practice is about testing yourself, and if you didn’t study first, that’s fine: maybe you already know it from class.\n\nThe first version was sober and bored me. The second has a color per dimension, all muted like inks. Without noticing, I was building what I used to do by jumping between apps: one for each thing.',
  },
  {
    key: 'entry-56', date: '2026-12-08', time: '14:30', icon: 'target', tag: 'pivote',
    title: ['El usuario también era yo', 'The user was me too'],
    es: 'Rènshi deja de ser una herramienta para profesoras con un rincón de estudio añadido. Pasa a ser una app para el alumno, con herramientas para la profesora alrededor.\n\nNo fue una iluminación, fue acumulación. Yo practicaba con una app distinta para cada cosa y, sin darme cuenta, ya estaba metiendo en Rènshi lo que me gustaba de cada una y arreglando lo que no. Un día lo dije en voz alta: el usuario también era yo.\n\nEl alumno se diseña primero para el celular. Lo de la profesora sigue, pensado para la pantalla grande, pero en mantenimiento. Tardé dos meses en reconocer al usuario. Lo tenía en el espejo.',
    en: 'Rènshi stops being a tool for teachers with a study corner tacked on. It becomes an app for the student, with tools for the teacher around it.\n\nIt wasn’t an epiphany, it was accumulation. I practiced with a different app for each thing and, without noticing, I was already putting into Rènshi what I liked from each one and fixing what I didn’t. One day I said it out loud: the user was me too.\n\nThe student side is designed for the phone first. The teacher side stays, built for the big screen, but in maintenance mode. It took me two months to recognize the user. He was in the mirror.',
  },
  {
    key: 'entry-57', date: '2026-12-08', time: '15:00', icon: 'flask-conical', tag: 'fallo', img: 'mascotaTapa',
    title: ['La mascota que lo tapaba todo', 'The mascot that covered everything'],
    es: 'Primera auditoría con cuenta de alumno, en una pantalla de 360 por 640, la de un celular pequeño. Emulada, no un teléfono de verdad.\n\nEn Practicar, Xiaomo ocupaba casi 180 píxeles de alto y empujaba todo lo demás debajo de la barra inferior. El mensaje salía cortado y no había ni un botón a la vista sin hacer scroll.\n\nEl día anterior yo había pedido darle más protagonismo a la mascota. Lo tomó todo.',
    en: 'First audit with a student account, on a 360 by 640 screen, a small phone’s. Emulated, not a real phone.\n\nIn Practice, Xiaomo took up almost 180 pixels in height and pushed everything else under the bottom bar. The message was cut off and there wasn’t a single button in sight without scrolling.\n\nThe day before, I had asked to give the mascot more of a starring role. It took the whole stage.',
  },
  {
    key: 'entry-58', date: '2026-12-08', time: '22:00', icon: 'book-open', tag: 'leccion',
    title: ['Juegos que parecían tarea', 'Games that felt like homework'],
    es: 'Le dije a Claude que los juegos se veían planos, que no enganchaban, que parecían ejercicios. Revisó y tenía razón con datos: ni un efecto de sonido, ni una vibración, nada que se guardara entre partidas. Se habían construido desde la pedagogía, no desde las ganas de volver.\n\nBuscó guías de diseño de juegos hechas por otros y decidió no instalarlas: sería copiar instrucciones ajenas que después se obedecen sin leer. Escribió una propia.\n\nRegla nueva: todo juego tiene su historia y su propósito, y un prototipo de pantallas antes de escribir una línea de código. Un juego sin sonido es un formulario con cronómetro.',
    en: 'I told Claude the games looked flat, didn’t hook you, felt like exercises. It checked, and the data agreed: not one sound effect, not one vibration, nothing saved between rounds. They’d been built from teaching, not from the urge to come back.\n\nIt looked for game design guides written by others and chose not to install them: that would mean copying someone else’s instructions to be obeyed without reading. It wrote its own.\n\nNew rule: every game has its story and its purpose, and a prototype of its screens before a single line of code. A game without sound is a form with a stopwatch.',
  },
  {
    key: 'entry-59', date: '2026-12-09', time: '00:30', icon: 'pen-line', tag: 'leccion', imgs: ['taller', 'juegos'],
    title: ['El taller que nadie entendió', 'The workshop nobody understood'],
    es: 'Para la sección de juegos, Claude armó un prototipo con una metáfora: el taller de un grabador de sellos. Tu libro, tus sellos, «estampar». Yo no entendí «el taller», ni «el sello», ni «estampar». Sí entendí que el libro eran mis logros, y eso fue lo único.\n\nEl problema era simple: yo había pedido «insignias» y la palabra cambió por el camino.\n\nLa segunda versión dice Juegos, insignias y Mi colección. Nadie tiene que preguntar nada. Una metáfora que hay que explicar no es una metáfora. Es un manual.',
    en: 'For the games section, Claude built a prototype around a metaphor: a seal engraver’s workshop. Your book, your seals, “stamping”. I didn’t understand “the workshop”, or “the seal”, or “stamping”. I did get that the book was my achievements, and that was all.\n\nThe problem was simple: I had asked for “badges” and the word changed along the way.\n\nThe second version says Games, badges and My collection. Nobody has to ask anything. A metaphor you have to explain isn’t a metaphor. It’s a manual.',
  },
  {
    key: 'entry-60', date: '2026-12-09', time: '04:30', icon: 'cloud', tag: 'hito',
    title: ['Una voz que no depende de tu celular', 'A voice that doesn’t depend on your phone'],
    es: 'Hasta ahora Rènshi hablaba con la voz del navegador: robótica, y distinta en cada teléfono. Cambié a una voz neuronal. Generé muestras de tres voces y elegí de oído.\n\nLa decisión importante fue no pedir el audio en cada clic, sino generarlo una sola vez: 3 198 audios entre palabras y frases, alrededor del 6 % de lo que la cuota gratis permite al mes. Cada frase se genera entera, nunca pegando palabras, porque en chino el tono de algunas cambia según lo que viene después.\n\nSi falta un audio, vuelve la voz de siempre. Lo que nadie ha hecho todavía es escucharlos todos.',
    en: 'Until now Rènshi spoke with the browser’s voice: robotic, and different on every phone. I switched to a neural voice. I generated samples of three voices and picked by ear.\n\nThe key decision was not to request audio on every tap, but to generate it once: 3,198 clips across words and sentences, around 6% of what the free tier allows per month. Each sentence is generated whole, never by gluing words together, because in Chinese the tone of some words changes depending on what follows.\n\nIf a clip is missing, the old voice comes back. What nobody has done yet is listen to all of them.',
  },
  {
    key: 'entry-61', date: '2026-12-09', time: '09:50', icon: 'layers', tag: 'pivote', img: 'radio',
    title: ['Del cazador a la radio', 'From the hunter to the radio'],
    es: 'Cazador de tonos tuvo tres versiones en un día: suena un carácter y cazas su tono antes de que se cierre el anillo. Funcionaba, pero tocar una curva no es lo mismo que sentir un tono.\n\nAsí nació La radio de Xiaomo: hay estática, suena un fragmento y dibujas el tono con el dedo. Cada carácter que recuperas destapa una palabra de la grabación. Para el final propuse 你好 y lo descartamos: ahí el tercer tono cambia y la voz diría otra cosa.\n\nLo probé en el celular y en algunos momentos la zona no respondía al dedo, sin avisar. Ahora dice «Escucha…» y se abre al terminar el audio. El cazador se quedó en el Laboratorio, para comparar.',
    en: 'Tone hunter had three versions in one day: a character plays and you catch its tone before the ring closes. It worked, but tapping a curve isn’t the same as feeling a tone.\n\nThat’s how Xiaomo’s radio was born: there’s static, a fragment plays and you draw the tone with your finger. Each character you recover uncovers a word in the recording. For the ending I proposed 你好 and we dropped it: there the third tone changes and the voice would say something else.\n\nI tried it on my phone and at times the drawing area ignored my finger, with no warning. Now it says “Listen…” and opens when the audio ends. The hunter stayed in the Lab, for comparison.',
  },
  {
    key: 'entry-62', date: '2026-12-09', time: '23:10', icon: 'code-2', tag: 'fallo',
    title: ['La radio muda', 'The silent radio'],
    es: 'Probé La radio en el celular, en dos navegadores, y no sonaba. El resto de la app hablaba perfecto con la voz nueva. La radio, nada.\n\nEl navegador guardaba por seis horas la lista de frases que tienen audio. Yo la había guardado antes de que existieran los audios de la radio, así que para mi teléfono esos audios no existían, y recurría a la voz del navegador, que en mi celular no habla chino.\n\nAhora, si algo no figura en la lista, lo intenta igual. El audio estaba ahí. El navegador simplemente no se había enterado.',
    en: 'I tried the radio on my phone, in two browsers, and it made no sound. The rest of the app spoke perfectly with the new voice. The radio, nothing.\n\nThe browser kept, for six hours, the list of sentences that have audio. I had saved it before the radio’s clips existed, so for my phone those clips didn’t exist, and it fell back to the browser’s voice, which on my phone doesn’t speak Chinese.\n\nNow, if something isn’t on the list, it tries anyway. The audio was there. The browser just hadn’t heard about it.',
  },
  {
    key: 'entry-63', date: '2026-12-09', time: '23:30', icon: 'target', tag: 'decision', img: 'yaLaSe',
    title: ['«Ya la sé», pero demuéstralo', '“I know it”, but prove it'],
    es: 'En el repaso, «Ya la sé» ahora tiene el mismo peso que «Mostrar respuesta» y pasa directo a la siguiente. Pero no es un adiós: la palabra vuelve a los 30 días, después a los 60, y recién ahí se retira. Si al volver la fallas, empieza de nuevo.\n\n«No me la preguntes más» salió de esa pantalla. Era demasiado definitivo para un botón que se toca con el pulgar a medianoche.\n\nConfío en mí. Pero no tanto.',
    en: 'In review, “I know it” now weighs the same as “Show answer” and jumps straight to the next card. But it’s not goodbye: the word comes back after 30 days, then after 60, and only then retires. If you miss it when it returns, it starts over.\n\n“Don’t ask me this again” left that screen. It was too final for a button you hit with your thumb at midnight.\n\nI trust myself. Just not that much.',
  },
  {
    key: 'entry-64', date: '2026-12-10', time: '01:50', icon: 'layers', tag: 'decision', img: 'portada',
    title: ['La portada cambia de público', 'The home page changes audience'],
    es: 'Después del giro al alumno, la portada seguía hablándole solo a la profesora. Ahora arriba hay tres botones que cambian la página entera: para estudiantes, que va primero, para profesores y Laboratorio. Hasta el carácter que se dibuja al entrar cambia: 学生, estudiante, o 老师, profesora.\n\nClaude escribió «beta cerrada». Le dije que no estamos en beta, que diría alfa: el espacio del alumno todavía cambia de forma cada semana y casi nadie lo usa.\n\nLlamar beta a esto habría sido el primer texto de marketing del proyecto. Y el primero falso.',
    en: 'After the shift to the student, the home page was still talking only to the teacher. Now there are three buttons up top that change the whole page: for students, which comes first, for teachers, and Lab. Even the character drawn on entry changes: 学生, student, or 老师, teacher.\n\nClaude wrote “closed beta”. I told it we’re not in beta, I’d say alpha: the student space still changes shape every week and almost nobody uses it.\n\nCalling this a beta would have been the project’s first piece of marketing copy. And its first lie.',
  },
  {
    key: 'entry-65', date: '2026-12-10', time: '10:30', icon: 'lightbulb', tag: 'insight', img: 'descartadas',
    title: ['Las ideas descartadas también se muestran', 'Dropped ideas get shown too'],
    es: 'El Laboratorio ahora muestra lo que descarté: un teclado de pinyin con botones de tono, buscar un carácter con la cámara, lecturas con historias. Cada una con su fecha y su motivo, y un botón para proponer cómo rescatarla.\n\nLa primera versión tenía gracia: tocabas una idea descartada en la portada, llegabas al Laboratorio y la idea no estaba. Descartada dos veces.\n\nDescartar no es olvidar. Es dejar la puerta entornada por si alguien trae una idea mejor que la mía.',
    en: 'The Lab now shows what I dropped: a pinyin keyboard with tone buttons, finding a character with the camera, reading with stories. Each with its date and its reason, and a button to suggest how to rescue it.\n\nThe first version had a funny flaw: you tapped a dropped idea on the home page, landed in the Lab, and the idea wasn’t there. Dropped twice.\n\nDropping isn’t forgetting. It’s leaving the door ajar in case someone brings a better idea than mine.',
  },
  {
    key: 'entry-66', date: '2026-12-12', time: '01:00', icon: 'compass', tag: 'insight', img: 'hablar',
    title: ['Azure oye lo que espera oír', 'Azure hears what it expects to hear'],
    es: 'Nuevo piloto, «Dilo en chino»: ves una tarjeta, la dices en voz alta y Azure decide si se entendió.\n\nAntes de confiar, medimos con los audios de la propia voz de Azure. Si le dices qué palabra esperar, casi no castiga el tono: 卖 dicho en lugar de 买 sacó 74 puntos, más que el 买 correcto, que sacó 64. En cambio, si lo dejas escuchar sin pistas, escribe lo que de verdad oyó. Así que decide la escucha libre, y si la sílaba coincide pero el tono no, sale «Casi: ojo con el tono». Puedo perder el tono, pero no la cercanía.\n\nHasta ahora es una máquina juzgando a otra máquina. Falta que me juzgue a mí.',
    en: 'New pilot, “Say it in Chinese”: you see a card, say it out loud and Azure decides whether it was understood.\n\nBefore trusting it, we measured with clips of Azure’s own voice. If you tell it which word to expect, it barely punishes the tone: 卖 said instead of 买 scored 74, higher than the correct 买, which scored 64. If you let it listen with no hints, though, it writes down what it actually heard. So free listening decides, and if the syllable matches but the tone doesn’t, you get “Almost: watch the tone”. I can lose the tone, but not the closeness.\n\nSo far it’s one machine judging another. It still has to judge me.',
  },
]

// ── Ejecución ─────────────────────────────────────────────────────────────────

function preview() {
  const words = (s) => s.split(/\s+/).filter(Boolean).length
  let md = '# Rènshi — borrador 2026-12-12\n\n## Qué es\n\n' + ideaEs.join('\n\n') +
    '\n\n## Por qué\n\n' + whyEs.join('\n\n') + '\n\n## Bitácora\n'
  for (const e of ENTRIES) {
    const imgs = e.imgs ?? (e.img ? [e.img] : [])
    md += `\n### ${e.key} · ${e.date} ${e.time} · ${e.icon} · ${e.tag}\n**${e.title[0]}** (${words(e.es)} palabras)\n\n${e.es}\n`
    if (imgs.length) md += `\nCapturas: ${imgs.map(i => IMAGES[i][0]).join(', ')}\n`
  }
  return md
}

async function run() {
  // Comprobaciones locales
  for (const [file] of Object.values(IMAGES)) {
    if (!existsSync(`${IMG_DIR}/${file}`)) throw new Error(`Falta la captura: ${file}`)
  }
  const keys = ENTRIES.map(e => e.key)
  if (new Set(keys).size !== keys.length) throw new Error('Claves repetidas')

  if (PREVIEW) { writeFileSync(PREVIEW, preview()); console.log(`Vista previa: ${PREVIEW}`) }

  const doc = await client.getDocument(DOC)
  const existing = doc.logEntries.filter(e => keys.includes(e._key)).map(e => e._key)
  if (existing.length) throw new Error(`Ya existen: ${existing.join(', ')}`)
  const last = doc.logEntries.at(-1)?._key
  console.log(`Sanity: ${doc.logEntries.length} entradas, la última ${last}. Se añaden ${ENTRIES.length} (${keys[0]} a ${keys.at(-1)}) y se reescriben idea y why.`)

  const tagSlugs = [...new Set(ENTRIES.map(e => e.tag))]
  const tagRefs = Object.fromEntries(await Promise.all(tagSlugs.map(async slug => {
    const id = await client.fetch(`*[_type == "logTag" && slug.current == $slug][0]._id`, { slug })
    if (!id) throw new Error(`Tag no encontrado: ${slug}`)
    return [slug, { _type: 'reference', _ref: id }]
  })))
  const dimIds = await client.fetch(`*[_id in $ids]._id`, { ids: ENTRIES.map(e => `dim-${e.icon}`) })
  const missing = ENTRIES.filter(e => !dimIds.includes(`dim-${e.icon}`)).map(e => e.icon)
  if (missing.length) throw new Error(`Dimensiones no encontradas: ${missing.join(', ')}`)

  if (!APLICAR) {
    console.log('Simulación: todo cuadra. No se escribió nada. Para publicar: --aplicar')
    return
  }

  const backup = resolve(process.cwd(), `scripts/renshi-backup-${Date.now()}.json`)
  writeFileSync(backup, JSON.stringify({ idea: doc.idea, why: doc.why, logEntries: doc.logEntries }, null, 2))
  console.log(`Respaldo: ${backup}`)

  console.log(`Subiendo ${Object.keys(IMAGES).length} capturas…`)
  const uploaded = Object.fromEntries(await Promise.all(Object.entries(IMAGES).map(async ([name, [file, key, es, en]]) => {
    const asset = await client.assets.upload('image', createReadStream(`${IMG_DIR}/${file}`), {
      filename: `renshi-${key}${file.slice(file.lastIndexOf('.'))}`,
    })
    return [name, { _type: 'image', _key: key, asset: { _type: 'reference', _ref: asset._id }, caption: { es, en } }]
  })))

  const entries = ENTRIES.map(e => {
    const imgs = (e.imgs ?? (e.img ? [e.img] : [])).map(n => uploaded[n])
    return {
      _key: e.key, date: e.date, time: e.time,
      dimension: dim(e.icon), tag: tagRefs[e.tag],
      ...(imgs.length ? { images: imgs } : {}),
      title: { es: e.title[0], en: e.title[1] },
      description: { es: e.es, en: e.en },
    }
  })

  await client.patch(DOC)
    .set({
      'idea.es': ideaEs.map(p), 'idea.en': ideaEn.map(p),
      'why.es': whyEs.map(p),   'why.en': whyEn.map(p),
    })
    .append('logEntries', entries)
    .commit()
  console.log(`\n✅ Listo: ${entries.length} entradas (${keys[0]} a ${keys.at(-1)}), idea y why reescritos.`)
}

await run()
