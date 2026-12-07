export const agency = {
  name: 'Rodrigo Cuahonte Agency',
  headline: ['Para quienes rechazan', 'lo ordinario.'],
  description: 'Edición de video, producción en vivo y sitios web para creadores.',
  introTitle: 'Dale forma a lo que quieres lanzar.',
  intro: 'Editamos video para redes, producimos transmisiones en vivo y diseñamos sitios web para creadores. Con Private Clients, también creamos contenido automotriz y dirigimos marcas personales.',
  ribbonCaption: 'Cada formato tiene su ritmo. Encuentra el que le queda a tu proyecto.',
  trust: 'Agencia creativa y tecnológica',
  contact: 'https://wa.me/525574123521',
}

export const navigation = [
  { id: 'card', label: 'La agencia' },
  { id: 'features', label: 'Servicios' },
  { id: 'anywhere', label: 'Proceso' },
  { id: 'contact', label: 'Contacto' },
]

export const services = [
  { name: 'Edición de video', platforms: 'TikTok · YouTube · Instagram', icon: 4, perks: ['Reels, TikToks y Shorts', 'Edición de videos largos', 'Subtítulos y diseño sonoro'], cta: 'Ver edición de video', href: './edicion-de-video/' },
  { name: 'Producción en vivo', platforms: 'Twitch · Kick', icon: 3, perks: ['Configuración de OBS', 'Overlays y escenas', 'Multistream y chat integrado'], cta: 'Cotizar live', href: './live-studio/' },
  { name: 'Diseño web', platforms: 'Sitios para creadores', icon: 0, perks: ['Landing pages para creadores', 'Diseño adaptable a móvil', 'Integración de redes y contacto'], cta: 'Cotizar sitio', href: './web-leasing/#planes' },
]

export const processTitle = 'De la idea al aire'

export const steps = [
  { label: 'Brief', line: 'Definimos a quién le hablas y qué quieres lograr.', icon: null },
  { label: 'Formato', line: 'Elegimos el formato según dónde se va a ver.', icon: 1 },
  { label: 'Edición', line: 'Damos ritmo al material y revisamos el primer corte.', icon: 4 },
  { label: 'Instagram', line: 'Afinamos los detalles visuales para Reels.', icon: 5 },
  { label: 'Prueba', line: 'Probamos la señal, el audio y el chat antes del directo.', icon: 3 },
  { label: 'Lanzamiento', line: 'Dejamos el contenido listo para publicar.', icon: 0 },
]

export const privateClients = {
  title: 'Tu estilo de vida. Tu identidad.',
  name: 'Private Clients',
  description: 'Fotografía, producción audiovisual y dirección creativa para propietarios de vehículos de lujo.',
  href: './private-clients/#private-application',
  cta: 'Aplicar a Private Clients',
  capabilities: [
    { title: 'Contenido automotriz', description: 'Sesiones editoriales y Reels cinematográficos que cuentan la historia de tu vehículo.' },
    { title: 'Dirección de marca personal', description: 'Identidad visual, narrativa y orientación creativa para tu perfil de Instagram.' },
    { title: 'Producciones privadas', description: 'Sesiones planeadas según los vehículos, la ubicación y el alcance de tu proyecto.' },
  ],
}

export const ribbon = [
  { name: 'Clips verticales', icon: 1 }, { name: 'Video largo', icon: 4 },
  { name: 'Producción en vivo', icon: 3 }, { name: 'Multistream', icon: 2 },
  { name: 'Diseño web', icon: 0 }, { name: 'Reels de Instagram', icon: 5 },
  { name: 'Lives en Kick', icon: 2 }, { name: 'Lives en Twitch', icon: 3 },
  { name: 'Edición YouTube', icon: 4 },
]

export const serviceScene = [
  { label: 'Material', line: 'Partimos de tus grabaciones y de las referencias que mejor representan tu estilo.' },
  { label: 'Montaje', line: 'Ajustamos el ritmo, el sonido y los subtítulos al formato.' },
  { label: 'Ensayo', line: 'Probamos las escenas y la transición entre plataformas.' },
  { label: 'Entrega', line: 'Revisamos el resultado contigo antes del lanzamiento.' },
]

export const agencyPages = [
  { label: 'Video Studio', href: './edicion-de-video/' },
  { label: privateClients.name, href: privateClients.href },
  { label: 'Web Studio', href: './web-leasing/' },
  { label: 'Live Studio', href: './live-studio/' },
  { label: 'Planes', href: './planes/' },
]

export const questions = [
  { question: '¿Qué servicio necesito?', answer: 'Private Clients está enfocado en contenido automotriz y marca personal. Para una transmisión o un sitio web, consulta Live Studio o Web Leasing.' },
  { question: '¿Necesito saber de tecnología para contratar?', answer: 'No. Te explicamos los requisitos y revisamos contigo el equipo o proyecto disponible antes de acordar el trabajo.' },
  { question: '¿Puedo contratar un solo servicio?', answer: 'Sí. Podemos trabajar en una necesidad específica o combinar varias disciplinas según los objetivos de tu proyecto.' },
  { question: '¿Cuánto tarda un proyecto?', answer: 'Depende de su alcance, complejidad e integraciones. Después de conocer tus necesidades, definimos una estimación de tiempos.' },
  { question: '¿Trabajan con clientes internacionales?', answer: 'Sí. Rodrigo Cuahonte Agency opera desde México y puede colaborar de manera remota con clientes de otros países.' },
  { question: '¿Pueden encargarse del diseño y desarrollo?', answer: 'Sí. Integramos diseño e ingeniería para desarrollar experiencias digitales desde la interfaz hasta su implementación.' },
  { question: '¿Cómo comenzamos?', answer: 'Cuéntanos tu idea y los requisitos del proyecto. Revisaremos la información para definir los siguientes pasos.' },
]
