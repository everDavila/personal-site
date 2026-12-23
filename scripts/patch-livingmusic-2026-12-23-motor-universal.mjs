/**
 * Patch — LivingMusic: del 5 de julio (después de Lewis Capaldi) al 23 de diciembre
 * entry-16 a entry-34. Las tres del 5/07 que van antes de entry-15 (03:58–04:33) se
 * insertan después de entry-14 (la bitácora se muestra en el orden del arreglo).
 * Amplía «Qué es» (idea) y «Por qué» (why) en es y en, sin tocar los párrafos existentes.
 * Sube 9 capturas (revisadas: sin datos personales).
 *
 * Uso:
 *   node scripts/patch-livingmusic-2026-12-23-motor-universal.mjs                 → simula
 *   node scripts/patch-livingmusic-2026-12-23-motor-universal.mjs --preview a.md  → además vuelca los textos
 *   node scripts/patch-livingmusic-2026-12-23-motor-universal.mjs --aplicar       → respaldo + escribe en Sanity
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

const DOC = 'living-music-experiment'
const REPO = 'D:/reposGIT/livingMusic'
const k = () => randomUUID().replace(/-/g, '').slice(0, 12)
const p = (text) => ({
  _type: 'block', _key: k(), style: 'normal', markDefs: [],
  children: [{ _type: 'span', _key: k(), text, marks: [] }],
})
const dim = (icon) => ({ _type: 'reference', _ref: `dim-${icon}` })

// ── Qué es: se agregan dos párrafos al final ──────────────────────────────────

const ideaAddEs = [
  'La primera idea era un catálogo pequeño: cinco canciones, cada una con su dirección artística hecha a mano. Cinco meses después cambió la escala. LivingMusic va a ser una app para teléfonos y televisores que lee la letra de la canción que estés escuchando, cualquiera, y la convierte en tipografía en movimiento. Nadie dirige cada canción: se cura la dirección artística general y un director automático la aplica.',
  'La app no oye el audio, porque los reproductores no se lo comparten a nadie. Trabaja con la letra, sus tiempos y el título. Manda la letra, no el género. Hoy es un prototipo que corre en el navegador y se acomoda a tres pantallas: teléfono vertical, teléfono acostado y televisor. El teléfono y el televisor de verdad todavía esperan su turno.',
]
const ideaAddEn = [
  'The first idea was a small catalog: five songs, each with its art direction made by hand. Five months later the scale changed. LivingMusic is going to be an app for phones and TVs that reads the lyrics of whatever song you’re listening to, any song, and turns them into typography in motion. Nobody directs each song: the overall art direction is curated, and an automatic director applies it.',
  'The app doesn’t hear the audio, because players don’t share it with anyone. It works with the lyrics, their timing and the title. The lyrics lead, not the genre. Today it’s a prototype that runs in the browser and adapts to three screens: portrait phone, landscape phone and TV. The real phone and the real TV are still waiting their turn.',
]

// ── Por qué: se agrega un párrafo al final ────────────────────────────────────

const whyAddEs = [
  'Con el tiempo la curiosidad se puso ambiciosa. Dirigir cinco canciones a mano demostraba que la idea podía funcionar, no que funcionara con la canción que alguien pone un martes cualquiera. La pregunta pasó de cómo interpreta la tipografía esta canción a cómo se le enseña criterio a un motor para que interprete cualquiera sin que todas se parezcan. Más que un algoritmo, hacía falta un modelo de pensamiento.',
]
const whyAddEn = [
  'Over time the curiosity got ambitious. Directing five songs by hand proved the idea could work, not that it would work with the song someone plays on any given Tuesday. The question shifted from how typography interprets this song to how you teach an engine judgment so it can interpret any song without them all looking alike. More than an algorithm, it needed a way of thinking.',
]

// ── Capturas ──────────────────────────────────────────────────────────────────

const CAP = 'bitacora-capturas/2026-12-23'
const IMAGES = {
  pesos: ['references/screenshots/voice-fonts-live-weight-spike.png', 'pesos-en-vivo',
    'Las cinco familias variables, cada una con su peso cambiando en vivo.',
    'The five variable families, each with its weight changing live.'],
  coroAntes: [`${CAP}/02a-coro-tension-antes-t69.0.png`, 'coro-antes',
    'Antes: el coro como un párrafo que se mece.',
    'Before: the chorus as a paragraph that sways.'],
  coroDespues: [`${CAP}/02b-coro-tension-despues-t69.0.png`, 'coro-despues',
    'Después: las palabras golpean y arman un bloque.',
    'After: the words land hard and build a block.'],
  horizontal: [`${CAP}/05-movil-horizontal-coro-tension.png`, 'telefono-horizontal',
    'Teléfono acostado, cuadro a cuadro: el bloque del coro gira y se aparta a una columna.',
    'Landscape phone, frame by frame: the chorus block turns and steps aside into a column.'],
  tv: [`${CAP}/06-tv-coro-tension.png`, 'televisor',
    'Televisor: la columna lateral y la frase nueva al centro.',
    'TV: the side column, and the new line in the middle.'],
  masAntes: [`${CAP}/12a-mas-sostenido-antes-t61.0.png`, 'mas-antes',
    'Antes: «más» crece un poco y frena.',
    'Before: «más» grows a little and stops.'],
  masDespues: [`${CAP}/12b-mas-sostenido-despues-t61.0.png`, 'mas-despues',
    'Después: crece hasta que la voz suelta, y las líneas de arriba le hacen sitio.',
    'After: it grows until the voice lets go, and the lines above make room.'],
  bsb: [`${CAP}/13-director-bsb-t101.0.png`, 'director-bsb',
    'As Long As You Love Me, dirigida por el director automático.',
    'As Long As You Love Me, directed by the automatic director.'],
  china: [`${CAP}/16-cancion-china-t24.0.png`, 'balada-china',
    'La balada china con su letra cargada: pantalla en negro.',
    'The Chinese ballad with its lyrics loaded: a black screen.'],
}

// ── Entradas ──────────────────────────────────────────────────────────────────
// after: 'entry-14' → se insertan antes de entry-15 (orden cronológico del 5/07).

const ENTRIES = [
  {
    key: 'entry-16', after: 'entry-14', date: '2026-07-05', time: '03:58', icon: 'code-2', tag: 'avance', img: 'pesos',
    title: ['El peso se mueve en vivo', 'Weight moves live'],
    es: 'Desde que elegí fuentes variables tenía una pregunta pendiente: ¿se puede cambiar el peso de una letra en vivo, a mitad de canción, o era una fantasía de diseñador?\n\nSe puede. Pero no por la puerta de entrada. La forma sencilla de dibujar texto no deja tocar los ejes de la fuente; hay que ir por otra más trabajosa, que arma el párrafo pieza por pieza. Antes de escribir código revisamos el de la propia librería para confirmarlo. Y de paso apareció un bug suyo: una función que espera un objeto y revienta si le das un texto, mientras su hermana acepta las dos cosas sin quejarse.\n\nLas cinco familias quedaron latiendo en pantalla, cada una con su propio ritmo de peso. No es una canción todavía. Es el músculo.',
    en: 'Ever since I picked variable fonts I had an open question: can you change a letter’s weight live, mid-song, or was that a designer’s fantasy?\n\nYou can. Just not through the front door. The simple way of drawing text won’t let you touch the font’s axes; you have to go through a more laborious one that builds the paragraph piece by piece. Before writing any code we read the library’s own code to confirm it. And along the way one of its bugs showed up: a function that expects an object and blows up if you give it text, while its sister happily accepts both.\n\nThe five families ended up pulsing on screen, each with its own weight rhythm. It’s not a song yet. It’s the muscle.',
  },
  {
    key: 'entry-17', after: 'entry-14', date: '2026-07-05', time: '04:13', icon: 'target', tag: 'hito',
    title: ['Wonderwall se mueve por primera vez', 'Wonderwall moves for the first time'],
    es: 'Pedí ver cómo estaba funcionando el motor, y la respuesta fue la primera demo real: las cuatro frases de Wonderwall, cada una con su voz, su verbo y su materia. El polvo que se asienta, el papel que se resiste, la cuerda que se tensa, el aire que revela.\n\nNo es el sistema que algún día decidirá solo cómo se mueve cada frase. Son cuatro casos escritos a mano, a propósito: construir el intérprete antes de saber si la sensación funciona habría sido diseñar el auto antes de saber si a alguien le gusta manejar.\n\nHasta la memoria entre frases está ahí: un pequeño desplazamiento que se acumula y nunca vuelve del todo a cero. La canción recuerda, aunque sea en píxeles.',
    en: 'I asked to see how the engine was doing, and the answer was the first real demo: the four lines of Wonderwall, each with its voice, its verb and its matter. Dust that settles, paper that resists, a string that tightens, air that reveals.\n\nIt’s not the system that will one day decide on its own how each line moves. It’s four cases written by hand, on purpose: building the interpreter before knowing whether the feeling works would have been designing the car before knowing whether anyone likes to drive.\n\nEven the memory between lines is there: a small offset that builds up and never quite returns to zero. The song remembers, even if it’s in pixels.',
  },
  {
    key: 'entry-18', after: 'entry-14', date: '2026-07-05', time: '04:33', icon: 'book-open', tag: 'leccion',
    title: ['Te pasaste', 'You overdid it'],
    es: 'Para explorar formas menos lineales probamos de todo: espirales por palabra, resortes con física real, frecuencias que se aceleran, trayectorias que se enroscan. Matemáticamente impecable. Para leer, un desastre. La espiral de la primera frase mandaba cada palabra a su propio rincón y la frase dejaba de ser frase.\n\nYo había pedido ondulado. No fuegos artificiales.\n\nVolvimos a ondas simples, un solo bloque por frase, ninguna palabra fuera de su lugar. La prueba del manifiesto ya lo decía: si no se puede imprimir como un póster, algo sobra. La sofisticación matemática nunca fue la meta. Lo era que se leyera y se sintiera, en ese orden.',
    en: 'To explore less linear shapes we tried everything: spirals per word, springs with real physics, frequencies that speed up, paths that curl around themselves. Mathematically flawless. To read, a disaster. The spiral in the first line sent each word to its own corner, and the line stopped being a line.\n\nI had asked for wavy. Not fireworks.\n\nWe went back to simple waves, one block per line, no word out of place. The manifesto’s test already said it: if it can’t be printed as a poster, something is too much. Mathematical sophistication was never the goal. Being read and being felt was, in that order.',
  },
  {
    key: 'entry-19', date: '2026-07-05', time: '05:50', icon: 'eye', tag: 'exploracion',
    title: ['Aprender mirando sin copiar', 'Learning by watching without copying'],
    es: 'Después de Lewis Capaldi vinieron tres referencias más: un video de Charlie Puth, otro de Maroon 5 y una infografía premiada llamada Curiosity. Bajamos cada uno y lo convertimos en hojas de contacto, un cuadro cada pocos segundos, para ver el video entero de un vistazo.\n\nLo interesante no fue lo nuevo, sino lo repetido. Que cada parte de la canción tenga su propio color de fondo apareció en dos videos que no tienen nada que ver entre sí. La frase que se arma palabra por palabra, en vez de reemplazarse, también.\n\nY quedó una lista de lo que no se copia: el corazón literal cuando cantan «loving», el destello de plantilla en el golpe del coro, el cohete de la infografía. Aprender de una referencia también es saber qué dejarle.',
    en: 'After Lewis Capaldi came three more references: a Charlie Puth video, a Maroon 5 one, and an award-winning infographic called Curiosity. We downloaded each one and turned it into contact sheets, one frame every few seconds, to see the whole video at a glance.\n\nThe interesting part wasn’t what was new, but what repeated. Each part of the song having its own background color showed up in two videos that have nothing to do with each other. The line that builds word by word, instead of being replaced, too.\n\nAnd a list of what doesn’t get copied came out of it: the literal heart when they sing “loving”, the template flash on the chorus hit, the infographic’s rocket. Learning from a reference is also knowing what to leave with it.',
  },
  {
    key: 'entry-20', date: '2026-07-05', time: '06:15', icon: 'route', tag: 'fallo',
    title: ['Creep no pasó el filtro', 'Creep didn’t make it past the filter'],
    es: 'El segundo caso de estudio iba a ser Creep, de Radiohead: verso casi susurrado, coro que explota, el contraste perfecto frente al arco continuo de Wonderwall. Al generar el documento, la API lo bloqueó por su política de contenido, probablemente un falso positivo por citar la letra junto al nombre. Una canción sobre sentirse fuera de lugar, rechazada. Algo de poesía hay.\n\nMi instrucción fue simple: si da error, elige otra. Salió Bohemian Rhapsody, que encima era mejor para la prueba: confesión, ópera, hard rock y disolución en una sola canción.\n\nY respondió una duda que Wonderwall no podía responder: la memoria entre frases sí puede volver a cero cuando la canción de verdad resuelve. «Nothing really matters», y la pantalla se vacía.',
    en: 'The second case study was going to be Radiohead’s Creep: an almost whispered verse, a chorus that explodes, the perfect contrast to Wonderwall’s continuous arc. When generating the document, the API blocked it under its content policy, probably a false positive from quoting the lyrics next to the title. A song about not fitting in, rejected. There’s some poetry in that.\n\nMy instruction was simple: if it errors, pick another one. Out came Bohemian Rhapsody, which turned out to be better for the test anyway: confession, opera, hard rock and dissolution in a single song.\n\nAnd it answered a question Wonderwall couldn’t: the memory between lines can go back to zero when the song truly resolves. “Nothing really matters”, and the screen empties.',
  },
  {
    key: 'entry-21', date: '2026-07-29', time: '15:07', icon: 'lightbulb', tag: 'decision',
    title: ['«Matando» no sangra', '“Matando” doesn’t bleed'],
    es: 'Propuse enseñarle al motor con ejemplos literales: si la letra dice «cae», la palabra cae; si dice «boom», explota. Claude se negó, y con razón: es exactamente el karaoke que el proyecto juró no ser. Ilustrar la palabra es lo fácil. Interpretarla es lo otro.\n\nPara probar que el vocabulario aguantaba texto nuevo sin caer en eso, inventé un fragmento sin canción detrás: «Oh amor, ¿dónde estás? Tu indiferencia me está matando. Siento que me pierdo, que desaparezco».\n\n«Matando» no sangra: salta de golpe, más grande, y tiembla. «Desaparezco» se desarma letra por letra, cada una desde la forma real de su glifo, hasta que la frase queda sin terminar: «Siento que me pierdo, que». Sin objeto. Así se siente desaparecer.',
    en: 'I proposed teaching the engine with literal examples: if the lyric says “falls”, the word falls; if it says “boom”, it explodes. Claude refused, and rightly so: that’s exactly the karaoke the project swore never to be. Illustrating the word is the easy part. Interpreting it is the other thing.\n\nTo prove the vocabulary could handle new text without falling into that, I made up a fragment with no song behind it: “Oh amor, ¿dónde estás? Tu indiferencia me está matando. Siento que me pierdo, que desaparezco” (Oh love, where are you? Your indifference is killing me. I feel I’m losing myself, that I disappear).\n\n“Matando” doesn’t bleed: it jumps in suddenly, bigger, and trembles. “Desaparezco” comes apart letter by letter, each from the real shape of its glyph, until the line is left unfinished: “Siento que me pierdo, que”. No object. That’s what disappearing feels like.',
  },
  {
    key: 'entry-22', date: '2026-07-29', time: '15:30', icon: 'eye', tag: 'leccion',
    title: ['La lista negra tenía matices', 'The blacklist had nuance'],
    es: 'Bajé siete videos para que Claude aprendiera de ellos. Antes de empezar cuestioné una regla del manifiesto, la que prohíbe rebotes, zoom y efectos de PowerPoint: «no sé qué entiendes por PowerPoint, y eso nos puede limitar».\n\nNo aceptó soltarla en bloque, pero me dio la razón en el fondo: nuestra propia demo ya usaba un temblor elástico en «matando», y la cuerda del vocabulario vibra por definición. La prohibición contradecía código que ya funcionaba. Quedó así: un rebote vale si expresa una materia; como entrada por defecto, no.\n\nDe los siete, uno era el tutorial de una herramienta de plantillas. Hasta ese sirvió: es el mejor ejemplo de lo que no queremos ser.',
    en: 'I downloaded seven videos for Claude to learn from. Before starting I questioned a rule in the manifesto, the one banning bounces, zooms and PowerPoint effects: “I don’t know what you mean by PowerPoint, and that could limit us”.\n\nIt wouldn’t drop the rule wholesale, but it agreed with the point underneath: our own demo already used an elastic tremble on “matando”, and the string in our vocabulary vibrates by definition. The ban contradicted code that already worked. It ended up like this: a bounce is fine if it expresses a matter; as a default entrance, no.\n\nOf the seven, one was a tutorial for a template tool. Even that one helped: it’s the best example of what we don’t want to be.',
  },
  {
    key: 'entry-23', date: '2026-07-29', time: '19:40', icon: 'target', tag: 'hito',
    title: ['Whisper oyó «no gente»', 'Whisper heard “no gente”'],
    es: 'Pregunté si el producto final necesitaría el audio. No: Spotify y compañía solo serían el reloj, y bajar audio es trabajo de preparación, no algo que viva en la app. Con eso claro, pasé un link de Recuerdos de Amor, de Víctor e Leo, y probamos el camino completo por primera vez.\n\nUna base abierta de letras dio los tiempos por línea; un modelo de transcripción, los tiempos por palabra. Coincidieron con 70 milésimas de diferencia. Y el modelo transcribió «urgente» como «no gente», así que hubo corrección a mano, como estaba previsto.\n\nLo mejor apareció solo en los datos: una pausa real de dos segundos y medio, y dos palabras sostenidas, «Mi» y «no». Nadie las habría inventado con tanta honestidad.',
    en: 'I asked whether the final product would need the audio. No: Spotify and company would only be the clock, and downloading audio is preparation work, not something that lives in the app. With that settled, I passed along a link to Víctor e Leo’s Recuerdos de Amor, and we tried the full path for the first time.\n\nAn open lyrics database gave the timing per line; a transcription model, the timing per word. They matched within 70 milliseconds. And the model transcribed “urgente” as “no gente”, so there was a manual fix, as planned.\n\nThe best part showed up on its own in the data: a real pause of two and a half seconds, and two held words, “Mi” and “no”. Nobody would have invented them that honestly.',
  },
  {
    key: 'entry-24', date: '2026-07-29', time: '20:19', icon: 'layers', tag: 'leccion',
    title: ['Un tráiler no es una canción', 'A trailer isn’t a song'],
    es: 'La demo saltaba entre cuatro frases elegidas y dejaba sin sonar el 85 % de la canción. Le dije que debería ser la experiencia completa. Ahora suena corrida de punta a punta, y en la intro y en el puente instrumental la pantalla se queda vacía. El silencio también ocurre.\n\nDe paso marqué otra cosa: todo se veía plano, párrafos enteros. No era un límite técnico. Las palabras que todavía no se cantaban estaban casi visibles todo el tiempo, en vez de ausentes. Tercera vez que aparecía el mismo error, en tres demos distintas.\n\nY el coro, que vuelve tres veces, ya no es un copia y pega: la tensión se acumula en cada vuelta. La canción repite. La pantalla recuerda.',
    en: 'The demo jumped between four chosen lines and left 85% of the song unplayed. I said it should be the whole experience. Now it plays straight through, start to finish, and during the intro and the instrumental bridge the screen stays empty. Silence happens too.\n\nAlong the way I pointed out something else: everything looked flat, whole paragraphs at once. It wasn’t a technical limit. The words not yet sung were almost visible all the time, instead of absent. Third time the same mistake had appeared, in three different demos.\n\nAnd the chorus, which comes back three times, is no longer a copy and paste: the tension builds with each round. The song repeats. The screen remembers.',
  },
  {
    key: 'entry-25', date: '2026-07-29', time: '21:00', icon: 'code-2', tag: 'fallo',
    title: ['Todo era un bloque', 'It was all one block'],
    es: 'Subimos la amplitud del movimiento y yo seguía sin verlo: «hay movimiento pero no hay seguimiento palabra a palabra, no hay intención, todo es un bloque de texto». Tenía razón desde el primer día. Cada frase era un solo párrafo y se movía entero. Que una palabra brillara más nunca significó que se moviera distinto.\n\nAhora cada palabra es su propia capa, con su propio movimiento. La que se canta salta; las demás esperan.\n\nLa alegría duró poco: «la canción se corta, todo se corta». Estábamos midiendo la frase completa sesenta veces por segundo. Ahora se mide una vez por frase y en cada cuadro solo se pinta. La palabra por fin tenía cuerpo. Faltaba que no le costara la vida a la canción.',
    en: 'We turned up the motion’s amplitude and I still couldn’t see it: “there’s movement but no word-by-word tracking, no intention, it’s all one block of text”. It had been true since day one. Each line was a single paragraph and moved as a whole. One word glowing brighter never meant it moved differently.\n\nNow each word is its own layer, with its own motion. The one being sung jumps; the rest wait.\n\nThe joy didn’t last: “the song stutters, everything stutters”. We were measuring the whole line sixty times a second. Now it’s measured once per line, and each frame only paints. The word finally had a body. It just couldn’t cost the song its life.',
  },
  {
    key: 'entry-26', date: '2026-12-23', time: '02:30', icon: 'lightbulb', tag: 'insight', imgs: ['coroAntes', 'coroDespues'],
    title: ['El movimiento vive en las transiciones', 'Motion lives in the transitions'],
    es: 'Cinco meses después volví con una queja: el motor se movía, pero no expresaba la canción. Animaciones sosas. Yo quería el espíritu del Lyric Speaker, no un párrafo meciéndose.\n\nVolvimos a dos de mis videos de referencia, esta vez a seis cuadros por segundo en vez de uno. A uno por segundo solo se ven composición y color; a seis se ve lo que faltaba: letras que entran una a una, bloques que giran para dejarle sitio a la frase nueva, salidas que se desarman. Y quietud total mientras se lee.\n\nNosotros hacíamos lo contrario: todo se movía todo el tiempo. Habíamos corregido de más aquel «te pasaste» de julio; legible no era ondular suave sin parar. El movimiento vive en las transiciones. La lectura, quieta.',
    en: 'Five months later I came back with a complaint: the engine moved, but it didn’t express the song. Bland animations. I wanted the spirit of the Lyric Speaker, not a swaying paragraph.\n\nWe went back to two of my reference videos, this time at six frames per second instead of one. At one per second you only see composition and color; at six you see what was missing: letters entering one by one, blocks turning to make room for the new line, exits that come apart. And total stillness while you read.\n\nWe were doing the opposite: everything moved all the time. We had overcorrected that “you overdid it” from July; readable didn’t mean gently waving nonstop. Motion lives in the transitions. Reading stays still.',
  },
  {
    key: 'entry-27', date: '2026-12-23', time: '02:45', icon: 'code-2', tag: 'fallo',
    title: ['Fundidos invisibles', 'Invisible fades'],
    es: 'Al armar el motor nuevo, las palabras entraban y salían, pero los fundidos no se veían. Ni un error, ni un aviso. Simplemente no pasaba nada.\n\nResulta que en la librería con la que dibujamos, bajarle la opacidad a un grupo no afecta al texto que tiene adentro: el texto pinta con su propio color y se desentiende. Cada fundido que diseñábamos se estaba ignorando en silencio, con una disciplina admirable.\n\nAhora cada línea se pinta en su propia capa mientras algo es translúcido, y solo entonces, para no pagar ese costo todo el tiempo. El bug peligroso no es el que grita. Es el que obedece sin hacer nada.',
    en: 'While building the new engine, words came in and went out, but the fades never showed. Not an error, not a warning. Nothing simply happened.\n\nTurns out that in the library we draw with, lowering a group’s opacity doesn’t affect the text inside it: the text paints with its own color and couldn’t care less. Every fade we designed was being ignored in silence, with admirable discipline.\n\nNow each line is painted on its own layer while something is translucent, and only then, so we don’t pay that cost all the time. The dangerous bug isn’t the one that screams. It’s the one that obeys and does nothing.',
  },
  {
    key: 'entry-28', date: '2026-12-23', time: '03:00', icon: 'layout-grid', tag: 'avance', imgs: ['horizontal', 'tv'],
    title: ['Una canción, tres pantallas', 'One song, three screens'],
    es: 'El otro pedido: que se acomode a la pantalla. Teléfono vertical, teléfono acostado y televisor, que es más horizontal que vertical.\n\nEl motor ahora recibe el tamaño real del escenario y decide. En horizontal, el bloque que se aparta gira noventa grados y se va a una columna lateral. En vertical, se encoge a una franja arriba. Y si una línea no cabe en una pantalla angosta, se reparte en más líneas en vez de achicar la letra hasta volverla hormiga.\n\nLo probé en las tres medidas, a unos 56 cuadros por segundo, con un tirón de 54 milésimas cada vez que entra una frase nueva. En un teléfono de verdad, todavía no. En un televisor, tampoco. Por ahora el televisor es una ventana grande de mi navegador.',
    en: 'The other request: make it fit the screen. Portrait phone, landscape phone and TV, which is more horizontal than vertical.\n\nThe engine now gets the stage’s real size and decides. In landscape, the block stepping aside turns ninety degrees and moves to a side column. In portrait, it shrinks to a band at the top. And if a line doesn’t fit on a narrow screen, it splits into more lines instead of shrinking the letters down to ant size.\n\nI tested it at all three sizes, at about 56 frames per second, with a 54-millisecond hitch every time a new line comes in. On a real phone, not yet. On a TV, not either. For now the TV is a big window in my browser.',
  },
  {
    key: 'entry-29', date: '2026-12-23', time: '03:10', icon: 'target', tag: 'pivote',
    title: ['No vamos a curar millones de canciones', 'We’re not curating millions of songs'],
    es: 'Esa madrugada escribimos una hoja de ruta para que el sistema oyera la música: separar la voz, medir la energía, encontrar el coro. Duró lo que un café. Partía de un supuesto equivocado.\n\nLivingMusic va a ser una app instalable en teléfonos y televisores, y tiene que funcionar con lo que la persona esté escuchando. Hay millones de canciones. No vamos a curarlas una por una. Curamos la dirección artística en general, y que se vea bien.\n\nAdemás, la app no puede oír: los reproductores no le comparten el audio a nadie. Tiene la letra con sus tiempos, el reloj y el título. Y alcanza, porque manda la letra, no el género. Si es un rock, no vamos a cambiar la animación por eso.',
    en: 'That night we wrote a roadmap for the system to hear the music: separate the voice, measure the energy, find the chorus. It lasted about as long as a coffee. It started from a wrong assumption.\n\nLivingMusic is going to be an installable app for phones and TVs, and it has to work with whatever the person is listening to. There are millions of songs. We’re not going to curate them one by one. We curate the art direction in general, and make it look good.\n\nBesides, the app can’t hear: players don’t share their audio with anyone. It has the lyrics with their timing, the clock and the title. And that’s enough, because the lyrics lead, not the genre. If it’s rock, we’re not changing the animation because of it.',
  },
  {
    key: 'entry-30', date: '2026-12-23', time: '03:40', icon: 'book-open', tag: 'insight',
    title: ['Pasó, pasa', 'Pasó, pasa'],
    es: 'Si nadie va a dirigir cada canción, alguien tiene que leerla. Así nació el lector de letra: sin IA, dentro del teléfono, encuentra la estructura, el ritmo, los silencios y las palabras que cargan peso.\n\nEl primer examen fue Recuerdos de Amor con solo tiempos por línea. Encontró la intro, los versos, el coro tres veces y el puente instrumental al primer intento.\n\nY descubrió algo que yo había sentido sin nombrarlo: esta canción casi no repite palabras entre líneas, las repite dentro de ellas. «Pasó» y «pasa». «Sufrido» y «sufriré». El segundo término es el giro, y el lector eligió «pasa» como ancla de la línea sin que nadie se lo dijera. El mejor gesto que dirigí a mano salió de ahí. Ahora lo encuentra solo.',
    en: 'If nobody is going to direct each song, something has to read it. That’s how the lyric reader was born: no AI, running on the phone, it finds the structure, the rhythm, the silences and the words that carry weight.\n\nThe first exam was Recuerdos de Amor with line-level timing only. It found the intro, the verses, the chorus three times and the instrumental bridge on the first try.\n\nAnd it discovered something I had felt without naming: this song barely repeats words across lines, it repeats them within them. “Pasó” and “pasa” (it passed, it passes). “Sufrido” and “sufriré” (suffered, will suffer). The second term is the twist, and the reader picked “pasa” as the line’s anchor without anyone telling it. The best gesture I directed by hand came from there. Now it finds it on its own.',
  },
  {
    key: 'entry-31', date: '2026-12-23', time: '08:40', icon: 'flask-conical', tag: 'leccion',
    title: ['Funciona con una canción', 'It works with one song'],
    es: 'El lector aprobó con Recuerdos. Faltaba ver si había aprendido a leer o solo se había aprendido Recuerdos. Le pasamos dos canciones muy distintas: Lose Yourself, un rap denso sin repeticiones, y Get Lucky, un pop que repite el mismo gancho hasta el cansancio.\n\nFallaron las dos. El puente de 50 segundos de Get Lucky quedaba tragado dentro de un coro de 55. El gancho que da vueltas salía como dieciséis coros distintos. El primer verso del rap se leía entero como intro.\n\nLo arreglamos con reglas generales, ninguna con nombre de canción. Y el rap dejó una lección: ahí ninguna palabra pesa más que otra; lo que carga la línea es la rima. Esa señal todavía no existe. Una canción es una anécdota. Tres empiezan a ser un examen.',
    en: 'The reader passed with Recuerdos. What remained was whether it had learned to read or just learned Recuerdos. We gave it two very different songs: Lose Yourself, a dense rap with no repetition, and Get Lucky, a pop song that repeats the same hook ad nauseam.\n\nBoth failed. Get Lucky’s 50-second bridge got swallowed inside a 55-second chorus. The looping hook came out as sixteen different choruses. The rap’s first verse was read, whole, as an intro.\n\nWe fixed it with general rules, none of them named after a song. And the rap left a lesson: there, no word weighs more than another; what carries the line is the rhyme. That signal doesn’t exist yet. One song is an anecdote. Three start being an exam.',
  },
  {
    key: 'entry-32', date: '2026-12-23', time: '09:35', icon: 'activity', tag: 'avance', imgs: ['masAntes', 'masDespues'],
    title: ['Crece lo que dura la voz', 'It grows as long as the voice lasts'],
    es: 'Lo vi en mi teléfono: en el verso de Recuerdos, «más» se canta estirado, unos dos segundos, la palabra más sostenida de la canción. Y el motor la agrandaba un poco, siempre lo mismo, y frenaba antes de que la voz soltara.\n\nAhora crece lo que dura la voz. Una palabra corta casi no cambia; «más» llega a más del doble de su tamaño y sigue creciendo hasta el último instante. Es una regla general: cualquier palabra sostenida, de cualquier canción.\n\nAl crecer tanto pisaba la línea de arriba. En vez de achicarla, la palabra se hace espacio: las líneas anteriores suben lo mismo que ella crece. Si alguien estira una palabra así, lo mínimo es dejarle lugar.',
    en: 'I saw it on my phone: in the verse of Recuerdos, “más” is sung stretched out, about two seconds, the most sustained word in the song. And the engine made it a little bigger, always the same amount, and stopped before the voice let go.\n\nNow it grows as long as the voice lasts. A short word barely changes; “más” reaches more than double its size and keeps growing until the last instant. It’s a general rule: any held word, in any song.\n\nGrowing that much, it ran over the line above. Instead of shrinking it, the word makes room for itself: the previous lines rise as much as it grows. If someone stretches a word like that, the least you can do is give it space.',
  },
  {
    key: 'entry-33', date: '2026-12-23', time: '09:45', icon: 'zap', tag: 'hito', img: 'bsb',
    title: ['Backstreet Boys sin una línea de código', 'Backstreet Boys without a line of code'],
    es: 'Bohemian Rhapsody se veía pobre: seguía siendo el boceto de julio, cinco frases con tiempos inventados. Dirigirla a mano habría contradicho todo lo decidido esa madrugada. Así que construimos la primera versión del director automático: lee la canción y decide la voz, el verbo y el gesto de cada parte, siempre igual para la misma canción.\n\nY un reproductor que pide la letra mientras suena, sin guardar ninguna en el proyecto. Le puse un mp3 de Backstreet Boys y se vio con el motor nuevo, en escritorio y en vertical, sin una línea de código para esa canción.\n\nCon defectos: encontró el coro solo dos veces, porque en cada vuelta cambian algunas palabras. Pero es la primera canción que nadie dirigió. Y se movió igual.',
    en: 'Bohemian Rhapsody looked poor: it was still July’s sketch, five lines with made-up timing. Directing it by hand would have contradicted everything decided that night. So we built the first version of the automatic director: it reads the song and decides the voice, the verb and the gesture for each part, always the same for the same song.\n\nAnd a player that fetches the lyrics while it plays, without storing any in the project. I gave it a Backstreet Boys mp3 and it played with the new engine, on desktop and in portrait, without a single line of code for that song.\n\nWith flaws: it found the chorus only twice, because each round changes a few words. But it’s the first song nobody directed. And it moved anyway.',
  },
  {
    key: 'entry-34', date: '2026-12-23', time: '09:53', icon: 'code-2', tag: 'fallo', img: 'china',
    title: ['La balada que se quedó a oscuras', 'The ballad left in the dark'],
    es: 'También dejé una balada china para probar. La búsqueda de su letra dijo que no existía. Mentira: sí existe, sincronizada y con la misma duración del mp3. El que fallaba era el comando de prueba, que mandaba los caracteres chinos mal codificados y recibía un «no encontrado» muy convencido. Desde el navegador, la letra llega sin problema.\n\nLección: una ausencia se verifica por el mismo camino que va a usar el producto.\n\nCon la letra cargada, la pantalla se queda en negro. La sospecha es que ninguna de nuestras cinco tipografías tiene caracteres chinos, pero eso todavía no está confirmado. Faltan una fuente que sepa chino y un lector que entienda que ahí no hay espacios entre palabras. Por ahora la balada suena. Lo que no se ve es su letra.',
    en: 'I also left a Chinese ballad to test. The search for its lyrics said they didn’t exist. A lie: they do, synced and with the same length as the mp3. What failed was the test command, which sent the Chinese characters badly encoded and got back a very confident “not found”. From the browser, the lyrics arrive just fine.\n\nLesson: verify an absence through the same path the product will use.\n\nWith the lyrics loaded, the screen goes black. The suspicion is that none of our five typefaces has Chinese characters, but that isn’t confirmed yet. It needs a font that knows Chinese and a reader that understands there are no spaces between words there. For now the ballad plays. What you can’t see is its lyrics.',
  },
]

// ── Ejecución ─────────────────────────────────────────────────────────────────

function preview() {
  const words = (s) => s.split(/\s+/).filter(Boolean).length
  let md = '# LivingMusic — borrador 2026-12-23\n\n## Qué es (se agrega al final)\n\n' + ideaAddEs.join('\n\n') +
    '\n\n## Por qué (se agrega al final)\n\n' + whyAddEs.join('\n\n') + '\n\n## Bitácora\n'
  for (const e of ENTRIES) {
    const imgs = e.imgs ?? (e.img ? [e.img] : [])
    md += `\n### ${e.key} · ${e.date} ${e.time} · ${e.icon} · ${e.tag}${e.after ? ' · antes de entry-15' : ''}\n**${e.title[0]}** (${words(e.es)} palabras)\n\n${e.es}\n`
    if (imgs.length) md += `\nCapturas: ${imgs.map(i => IMAGES[i][0]).join(', ')}\n`
  }
  return md
}

async function run() {
  for (const [file] of Object.values(IMAGES)) {
    if (!existsSync(`${REPO}/${file}`)) throw new Error(`Falta la captura: ${file}`)
  }
  const keys = ENTRIES.map(e => e.key)
  if (new Set(keys).size !== keys.length) throw new Error('Claves repetidas')

  if (PREVIEW) { writeFileSync(PREVIEW, preview()); console.log(`Vista previa: ${PREVIEW}`) }

  const doc = await client.getDocument(DOC)
  const existing = doc.logEntries.filter(e => keys.includes(e._key)).map(e => e._key)
  if (existing.length) throw new Error(`Ya existen: ${existing.join(', ')}`)
  if (!doc.logEntries.some(e => e._key === 'entry-14')) throw new Error('No existe entry-14')
  console.log(`Sanity: ${doc.logEntries.length} entradas, la última ${doc.logEntries.at(-1)?._key}. Se añaden ${ENTRIES.length} (${keys[0]} a ${keys.at(-1)}); ${ENTRIES.filter(e => e.after).length} van antes de entry-15. Idea +${ideaAddEs.length} párrafos, why +${whyAddEs.length}.`)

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

  const backup = resolve(process.cwd(), `scripts/livingmusic-backup-${Date.now()}.json`)
  writeFileSync(backup, JSON.stringify({ idea: doc.idea, why: doc.why, logEntries: doc.logEntries }, null, 2))
  console.log(`Respaldo: ${backup}`)

  console.log(`Subiendo ${Object.keys(IMAGES).length} capturas…`)
  const uploaded = Object.fromEntries(await Promise.all(Object.entries(IMAGES).map(async ([name, [file, key, es, en]]) => {
    const asset = await client.assets.upload('image', createReadStream(`${REPO}/${file}`), {
      filename: `livingmusic-${key}${file.slice(file.lastIndexOf('.'))}`,
    })
    return [name, { _type: 'image', _key: key, asset: { _type: 'reference', _ref: asset._id }, caption: { es, en } }]
  })))

  const build = (e) => {
    const imgs = (e.imgs ?? (e.img ? [e.img] : [])).map(n => uploaded[n])
    return {
      _key: e.key, date: e.date, time: e.time,
      dimension: dim(e.icon), tag: tagRefs[e.tag],
      ...(imgs.length ? { images: imgs } : {}),
      title: { es: e.title[0], en: e.title[1] },
      description: { es: e.es, en: e.en },
    }
  }
  const early = ENTRIES.filter(e => e.after).map(build)
  const late  = ENTRIES.filter(e => !e.after).map(build)

  // Un patch por inserción: en @sanity/client varias insert/append en el mismo patch se pisan.
  await client.transaction()
    .patch(DOC, (q) => q.setIfMissing({ 'idea.es': [], 'idea.en': [], 'why.es': [], 'why.en': [] }))
    .patch(DOC, (q) => q.append('idea.es', ideaAddEs.map(p)))
    .patch(DOC, (q) => q.append('idea.en', ideaAddEn.map(p)))
    .patch(DOC, (q) => q.append('why.es', whyAddEs.map(p)))
    .patch(DOC, (q) => q.append('why.en', whyAddEn.map(p)))
    .patch(DOC, (q) => q.insert('after', 'logEntries[_key=="entry-14"]', early))
    .patch(DOC, (q) => q.append('logEntries', late))
    .commit()
  console.log(`\n✅ Listo: ${ENTRIES.length} entradas (${keys[0]} a ${keys.at(-1)}), idea y why ampliados.`)
}

await run()
