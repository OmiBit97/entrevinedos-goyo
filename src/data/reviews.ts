export interface VerifiedGuestReview {
  id: string;
  author: string;
  origin: string;
  context: string;
  rating: string;
  quote: string;
  source: string;
}

export const GUEST_REVIEWS_SUMMARY = {
  score: '8,9',
  maxScore: '10',
  starsScore: '4,8 / 5',
  totalCountLabel: '+130 reseñas verificadas de huéspedes',
  sourcesLabel: 'Google · Booking.com · Bodas.net',
};

export const VERIFIED_GUEST_REVIEWS: VerifiedGuestReview[] = [
  {
    id: 'beatriz',
    author: 'Beatriz',
    origin: 'España',
    context: 'Estancia familiar en la Finca',
    rating: '10 / 10',
    quote:
      'La amplitud de la finca, las mesas para comer fuera, la barbacoa, la piscina y la disponibilidad de Goyo para cualquier cosa.',
    source: 'Reseña verificada · Alojamiento',
  },
  {
    id: 'daniel',
    author: 'Daniel',
    origin: 'España',
    context: 'Escapada en Peñafiel',
    rating: '9,5 / 10',
    quote:
      'Definitivamente un lugar para volver. La localización es muy buena, las camas muy cómodas y el trato excelente en todo. Las vistas al castillo, de lo mejorcito.',
    source: 'Reseña verificada · Google & Booking',
  },
  {
    id: 'cata-goyo',
    author: 'Elena & Grupo',
    origin: 'España',
    context: 'Alojamiento + Cata con Magia',
    rating: '10 / 10',
    quote:
      'El trato y facilidad de Goyo ayudó enormemente y nos hizo la estancia mucho mejor. Nos aconsejó visitas y restaurantes, y la cata de vinos fue mágica.',
    source: 'Reseña verificada · Enoturismo',
  },
  {
    id: 'carmen',
    author: 'Carmen',
    origin: 'España',
    context: 'Casa para 4 personas',
    rating: '9,2 / 10',
    quote:
      'El alojamiento estaba muy bien para cuatro personas, muy cuidado y limpio. Tiene piscina, barbacoa y la casa cuenta con todas las comodidades.',
    source: 'Reseña verificada · Alojamiento',
  },
];
