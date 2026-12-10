export interface TerroirPillar {
  id: string;
  title: string;
  description: string[];
  image: string;
  imageAlt: string;
}

export interface WineRange {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  variety: string;
  aging: string;
  pairing: string;
  image: string;
}

export interface TastingStep {
  number: string;
  title: string;
  description: string;
}

export interface TastingNarrativeBlock {
  id: string;
  subtitle: string;
  title: string;
  paragraphs: string[];
  image: string;
}

export const WINERY_DATA = {
  eyebrow: 'Esencia del vino',
  title: 'La Bodega',
  heroImages: [
    '/media/fAuQfYB4GmL4CDjHdAl4bFwSMs.jpg',
    '/media/S1efwolLgMlxCOnI73MPou6qOo.jpg',
    '/media/i7EKYJh4PHW6iosRZbEoR94pBUI.jpg',
  ],
  storyHeading: 'Nuestra historia',
  storyParagraphs: [
    'Bodegas Marcos es una empresa dedicada a la producción y distribución de vinos de alta calidad. Ubicados en la región vinícola más prestigiosa del país, nuestros expertos enólogos y viticultores se dedican a cultivar y cosechar las mejores uvas para crear vinos de renombre.',
    'Nuestro compromiso con la calidad comienza en los viñedos, donde trabajamos con técnicas tradicionales y respetuosas con el medio ambiente para producir uvas sanas con un gran sabor. Después de la cosecha, nuestro equipo de expertos utiliza técnicas de vinificación innovadoras para producir vinos que reflejan la personalidad única de la tierra y el clima donde se cultivaron las uvas.',
    'En nuestras bodegas, ofrecemos una amplia selección de vinos que van desde vinos jóvenes y frescos hasta vinos de guarda de alta gama. Todos nuestros vinos son elaborados con uvas seleccionadas cuidadosamente y pasan por rigurosos controles de calidad para asegurar que cumplen con nuestros requisitos y estándares.',
    'Además de nuestra selección de vinos, ofrecemos visitas guiadas a nuestras bodegas para que nuestros invitados puedan aprender sobre la historia y la cultura de la región vinícola y disfrutar de una experiencia de cata única. También ofrecemos servicios de venta y envío de vinos a nivel nacional e internacional.',
    'En Bodegas Marcos, estamos comprometidos con la excelencia en cada paso del proceso de producción de nuestros vinos. Ya sea que esté buscando una botella para disfrutar en una cena especial o para agregar a su colección personal, nuestros vinos son la elección perfecta para los amantes del buen vino.',
  ],
  characteristicsHeading: 'Características',
  terroirPillars: [
    {
      id: 'vendimia',
      title: 'La vendimia',
      description: [
        'Se realiza cuando la uva se encuentra en el punto óptimo de maduración, a mano y en cajas de 20 kilos para cuidar su transporte hasta la bodega donde se seleccionan los racimos.',
      ],
      image: '/media/6Ei4yEvVxXTbB6bXjB2tkcnNBeY.jpg',
      imageAlt: 'La vendimia manual en cajas de 20 kilos en Bodegas Marcos',
    },
    {
      id: 'suelo',
      title: 'El suelo',
      description: [
        'Los suelos predominantes son los calcáreo pedregosos y algo de tierra arcillosa roja. Ideales para el cultivo de la vid que tanto destaca en nuestra Ribera del Duero, y en particular en Peñafiel.',
      ],
      image: '/media/Ux6VLLYuNPTiF8N11NNyQA7wqI.jpg',
      imageAlt: 'Vino Marcos sobre suelo calcáreo pedregoso',
    },
    {
      id: 'clima',
      title: 'El Clima',
      description: [
        'La climatología se caracteriza por una pluviometría moderada baja de rigurosos inviernos fríos, veranos cálidos y secos, y amplios contrastes térmicos entre el día y la noche.',
      ],
      image: '/media/5PnL8cVRjrsR0q4UwR9NrvfpPs.jpeg',
      imageAlt: 'Clima continental extremo de la Ribera del Duero',
    },
    {
      id: 'vinedos',
      title: 'Los Viñedos',
      description: [
        'Nuestras parcelas están situadas en una tierra excepcional para el nacimiento de vinos de extraordinaria calidad, con suaves laderas y largas horas de insolación frente al Castillo de Peñafiel.',
        'El equipo enológico cuida cada cepa durante todo el ciclo anual para lograr un vino honesto y elegante que acompaña las catas y mesas de todo el mundo.',
      ],
      image: '/media/a2CBYtwP5bzjstu7WYchp4a27pE.jpeg',
      imageAlt: 'Cepas en suaves laderas en Peñafiel',
    },
    {
      id: 'uva',
      title: 'La Uva',
      description: [
        'Cultivamos principalmente Tinta del País (Tempranillo), variedad reina de la Ribera del Duero, junto a cepas seleccionadas de bajo rendimiento que aportan concentración aromática, fruta negra madura, tanino sedoso y gran potencial de envejecimiento.',
      ],
      image: '/media/K2dd8LdnQXqBt6EjLM51be4Eps.jpg',
      imageAlt: 'Selección de racimos de Tinta del País en Ribera del Duero',
    },
  ] as TerroirPillar[],
  winesSection: {
    eyebrow: 'Nuestra exclusiva selección enológica',
    title: 'Nuestros vinos',
    subtitle: 'Descubre todos nuestros vinos',
    summaryCardTitle: 'Vinos',
    summaryCardDescription:
      'Disfruta de nuestra gama de vinos de Reserva, Crianza y Vendimia Seleccionada.',
    summaryImage: '/media/psqLXGaeWGbaRFAKxOZDmCYT0.jpg',
    ranges: [
      {
        id: 'reserva',
        name: 'Reserva',
        subtitle: 'Envejecimiento mínimo 36 meses',
        description:
          'Mínimo 36 meses de envejecimiento entre barrica de roble y reposo en botella. Complejidad, estructura profunda y una evolución sedosa: un clásico atemporal de la Ribera del Duero.',
        variety: '100 % Tinta del País (Tempranillo)',
        aging: '12+ meses en roble y afinado en botella hasta 36 meses',
        pairing: 'Lechazo asado al horno de leña, carnes rojas y quesos curados',
        image: '/media/EZ48KDSbsk3dTH23cpmrOtRdQQ.jpeg',
      },
      {
        id: 'crianza',
        name: 'Crianza',
        subtitle: 'Mínimo 12 meses en barrica',
        description:
          'Equilibrio vibrante entre la intensidad de la fruta negra madura y las notas especiadas y tostadas del roble. Versátil, redondo y muy expresivo en copa.',
        variety: '100 % Tinta del País (Tempranillo)',
        aging: 'Mínimo 12 meses en barrica de roble y reposo en bodega',
        pairing: 'Ibéricos, brasas de sarmiento, guisos castellanos y tapas',
        image: '/media/kvJVk6jFv0B9eQThh9SML8V2Psw.jpeg',
      },
      {
        id: 'vendimia-seleccionada',
        name: 'Vendimia Seleccionada',
        subtitle: 'Máxima expresión del suelo calcáreo',
        description:
          'Elaborado a partir de racimos seleccionados manualmente de nuestras parcelas más singulares en añadas destacadas. Gran carácter, finura mineral y largo recuerdo.',
        variety: 'Tinta del País de parcelas seleccionadas',
        aging: 'Crianza selectiva en barricas de grano fino',
        pairing: 'Caza mayor, chuletón a la brasa y alta gastronomía',
        image: '/media/qZVi9IFrYXLeODAKsEhSiTNeTw.jpeg',
      },
    ] as WineRange[],
  },
  galleryTitle: 'Nuestra bodega',
  gallerySubtitle: 'En esta galería podrás conocer nuestra bodega de una forma más gráfica.',
  galleryImages: [
    '/media/EZ48KDSbsk3dTH23cpmrOtRdQQ.jpeg',
    '/media/YJrPE13zo8MwsS1bYRolj97VlaY.png',
    '/media/kvJVk6jFv0B9eQThh9SML8V2Psw.jpeg',
    '/media/qZVi9IFrYXLeODAKsEhSiTNeTw.jpeg',
    '/media/juaV1gPjRWa02jhsUkrwHPsiv8A.jpeg',
  ],
};

export const TASTINGS_DATA = {
  eyebrow: 'Descubre más',
  title: 'Catas en Bodegas Marcos',
  heroImage: '/media/9q0keEhpzKbAytb9pJp8VJOqnM.png',
  secondaryHeroImage: '/media/g6eNUmTFFQKfzriq8irr45DJY.png',
  sectionHeading: 'Catas de Bodegas Marcos',
  intro:
    'En Finca Entreviñedos – Bodegas Marcos, te invitamos a disfrutar de una experiencia diferente en pleno corazón de la Ribera del Duero. Una cata premium donde el buen vino se une a la diversión, la magia y el encanto de una finca con personalidad propia.',
  priceTag: 'Cata Premium – 25€/persona · Duración aproximada: 90 min',
  pricePerPerson: 25,
  durationMinutes: 90,
  includesLabel: 'Incluye:',
  steps: [
    {
      number: '1',
      title: '1- Paseo a pie de cepa:',
      description:
        'Comenzamos con una caminata relajada por la finca, donde descubrirás el estado fenológico actual de las cepas, el suelo calcáreo de Peñafiel y curiosidades sobre su cultivo.',
    },
    {
      number: '2',
      title: '2- Visita guiada a la bodega + espectáculo de magia en directo:',
      description:
        'Te contamos de forma cercana y entretenida cómo elaboramos nuestros vinos blancos, rosados y tintos... mientras un mago profesional convierte la visita en un show divertido, original y totalmente participativo. Una cata con magia única en la Ribera del Duero.',
    },
    {
      number: '3',
      title: '3- Degustación de 3 vinos + aperitivo local:',
      description:
        'Cerramos la experiencia con tres vinos seleccionados y un aperitivo con productos típicos de la zona.',
    },
  ] as TastingStep[],
  kidsNote: {
    title: 'Para los más pequeños',
    description:
      'También son bienvenidos. Disfrutarán del show de magia, formarán parte de él y brindarán con su propio "vino especial" (mosto).',
  },
  closingCallout: 'Reserva tu cata con magia y vive la Ribera del Duero de una forma diferente.',
  ctaLabel: 'Reserva tu Cata Aquí',
  narrativeBlocks: [
    {
      id: 'brindis',
      subtitle: 'Catas Mágicas',
      title: 'Brindis con Sentido',
      paragraphs: [
        'Nuestra Cata Premium se vive en un ambiente distendido, donde el vino se convierte en el hilo conductor de una experiencia llena de interacción y buen humor. No es una cata para observar en silencio, sino para participar, comentar y disfrutar entre copas.',
        'Cada grupo vive su propia dinámica: se brindan anécdotas, se despiertan los sentidos y se descubren matices del vino de una forma fácil y entretenida. Aquí el protagonismo lo tienen las personas y los momentos compartidos.',
      ],
      image: '/media/juaV1gPjRWa02jhsUkrwHPsiv8A.jpeg',
    },
    {
      id: 'grupo',
      subtitle: 'Experiencia compartida',
      title: 'Disfruta en grupo',
      paragraphs: [
        'Pensada para quienes quieren algo más que una visita típica a bodega, nuestra propuesta combina vino, cercanía y un toque inesperado que hace que cada grupo lo viva como algo único. El ambiente es relajado y familiar, ideal para celebrar, aprender y disfrutar sin prisas.',
        'Adaptamos la experiencia al ritmo del grupo para que todos se sientan cómodos, desde los más curiosos hasta los que ya tienen experiencia en el mundo del vino. La idea es sencilla: pasarlo bien mientras se descubre la Ribera del Duero desde dentro.',
      ],
      image: '/media/HQ9qrXOymzYasS7b1PmVQTYOJ4.jpeg',
    },
    {
      id: 'magia',
      subtitle: 'De barrica a la copa',
      title: 'La Magia de la Cata',
      paragraphs: [
        'Durante la cata probamos vinos directamente desde barrica, acompañados de explicaciones claras y ligeras que permiten entender la evolución del vino sin tecnicismos. Cada copa abre una conversación e invita a mirar el vino con otros ojos.',
        'Y porque nos gusta sorprender, en medio de la experiencia aparecen momentos inesperados que rompen el guion y hacen que la visita no solo se recuerde por el vino, sino por la emoción compartida en grupo.',
      ],
      image: '/media/M0PMg5TnIMsQoigZqOQQTxxzkFw.jpeg',
    },
  ] as TastingNarrativeBlock[],
  galleryTitle: 'Galería de Imágenes',
  gallerySubtitle:
    'En esta galería podrás conocer mejor la dinámica de nuestras catas con magia únicas en la Ribera del Duero.',
  galleryImages: [
    '/media/juaV1gPjRWa02jhsUkrwHPsiv8A.jpeg',
    '/media/HQ9qrXOymzYasS7b1PmVQTYOJ4.jpeg',
    '/media/M0PMg5TnIMsQoigZqOQQTxxzkFw.jpeg',
    '/media/pHVTzSqrhHX3yeo0PiQcC8Yu9SQ.jpeg',
    '/media/7x7hAa3JKeBpnbbx1Ge3kwjPG14.jpeg',
    '/media/qZVi9IFrYXLeODAKsEhSiTNeTw.jpeg',
    '/media/us3RunrmeCOGOCvSN3P4UFRSJm4.jpeg',
  ],
  formHeading: 'Reserva a través de este formulario',
  formDisclaimer:
    '*El envío de formulario no es una confirmación de reserva. La confirmación de la reserva será validada mediante un email de confirmación por parte de Finca Entreviñedos.',
};
