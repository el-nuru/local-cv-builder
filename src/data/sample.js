export const sampleProfile = {
  basics: {
    name: 'Ana Martínez López',
    label: 'Desarrolladora Full-Stack',
    email: 'ana.martinez@email.com',
    phone: '+34 600 123 456',
    location: 'Madrid, España',
    photo: '',
    linkedin: '',
    github: '',
    website: '',
    summary:
      'Desarrolladora full-stack con 6 años de experiencia construyendo aplicaciones web con Vue, Node.js y AWS. Lideré la migración de un monolito a microservicios que redujo los tiempos de despliegue en un 70%. Busco un rol senior donde aportar arquitectura limpia y mentoría técnica.',
  },
  work: [
    {
      company: 'TechCorp',
      position: 'Desarrolladora Full-Stack Senior',
      location: 'Madrid, España',
      startDate: '2022-03',
      endDate: '',
      current: true,
      summary:
        'Lideré un equipo de 5 desarrolladores en la migración de un monolito legacy a microservicios en AWS, reduciendo los tiempos de despliegue en un 70%.',
      highlights: [
        'Diseñé e implementé la API REST que sirve a más de 200.000 usuarios activos mensuales.',
        'Reduje los costes de infraestructura un 30% migrando servicios a contenedores Docker.',
      ],
    },
    {
      company: 'StartupXYZ',
      position: 'Desarrolladora Front-End',
      location: 'Barcelona, España',
      startDate: '2019-06',
      endDate: '2022-02',
      current: false,
      summary: '',
      highlights: [
        'Desarrollé el dashboard principal en Vue 3 con más de 40 componentes reutilizables.',
        'Mejoré el rendimiento de carga inicial un 45% aplicando lazy loading y code splitting.',
      ],
    },
  ],
  education: [
    {
      institution: 'Universidad Politécnica de Madrid',
      area: 'Ingeniería Informática',
      studyType: 'Grado',
      startDate: '2015-09',
      endDate: '2019-06',
    },
  ],
  skills: [
    { name: 'Liderazgo de equipos', level: '' },
    { name: 'Comunicación técnica', level: '' },
    { name: 'Mentoría', level: '' },
  ],
  software: [
    { name: 'Vue.js', level: 5 },
    { name: 'Node.js', level: 5 },
    { name: 'TypeScript', level: 4 },
    { name: 'AWS', level: 3 },
    { name: 'Docker', level: 3 },
  ],
  languages: [
    { language: 'Español', fluency: 'native' },
    { language: 'Inglés', fluency: 'conversational' },
  ],
  projects: [
    {
      name: 'Open Source Dashboard',
      role: 'Creadora y mantenedora',
      startDate: '2023-01',
      endDate: '',
      current: true,
      description:
        'Dashboard de código abierto para visualizar métricas de CI/CD con más de 1.000 estrellas en GitHub. Diseño, desarrollo y comunidad.',
    },
  ],
  customSections: [],
  coverLetter: {
    company: '',
    hiringManager: '',
    position: '',
    body: '',
  },
  meta: {
    hiddenSections: [],
    printLetter: true,
  },
}
