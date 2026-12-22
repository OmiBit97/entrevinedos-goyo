import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ACCOMMODATIONS } from '../../data/accommodations';
import { SITE_METADATA } from '../../data/siteMetadata';

const PRIVATE_NOINDEX_PATHS = new Set([
  '/huespedes',
  '/muralla',
  '/check-in',
  '/normas',
  '/clave-wifi',
  '/restauracion',
  '/tiendas',
  '/transporte',
  '/penafiel',
  '/catas-marcos',
  '/catering',
  '/confirmacion',
  '/confirmacion.html',
]);

export function RouteSeoManager(): null {
  const { pathname } = useLocation();

  useEffect(() => {
    let title: string = SITE_METADATA.fullTitle;
    let description: string = SITE_METADATA.metaDescription;
    const isPrivate = PRIVATE_NOINDEX_PATHS.has(pathname);

    if (pathname === '/alojamientos') {
      title = 'Alojamientos Rurales en Peñafiel (11 Estancias) | Finca Entreviñedos';
      description =
        'Descubre nuestros 11 alojamientos en Peñafiel: 9 estancias en Finca Entreviñedos (8 casas completas y 9. Entreviñedos con 5 habitaciones en suite y cocina común opcional) y 2 casas en La Muralla (hasta 16 plazas).';
    } else if (pathname.startsWith('/alojamientos/') && pathname !== '/alojamientos/mapa') {
      const slug = pathname.replace('/alojamientos/', '');
      const house = ACCOMMODATIONS.find((a) => a.slug === slug);
      if (house) {
        const cleanName = house.name.replace(/^\d+\.\s*/, '');
        title = `Casa ${cleanName} (${house.capacityLabel} · ${house.startingPriceLabel}) | Finca Entreviñedos Peñafiel`;
        description = `${house.shortDescription} ${house.startingPriceLabel}. Reserva directa en Peñafiel, Ribera del Duero.`;
      }
    } else if (pathname === '/mapa-finca' || pathname === '/alojamientos/mapa') {
      title = 'Mapa Interactivo 3D de la Finca | Finca Entreviñedos Peñafiel';
      description =
        'Explora en 3D la ubicación de las casas, piscina, bodega y zonas comunes de Finca Entreviñedos frente al Castillo de Peñafiel.';
    } else if (pathname === '/lafinca') {
      title = 'La Finca, Piscina y Zonas Comunes | Finca Entreviñedos Peñafiel';
      description =
        'Conoce las zonas comunes de Finca Entreviñedos en Peñafiel: piscina exterior con vistas al Castillo, barbacoas, jardines y zona infantil.';
    } else if (pathname === '/bodega') {
      title = 'Bodegas Marcos · Vinos Ribera del Duero | Finca Entreviñedos';
      description =
        'Historia, vendimia manual y vinos Reserva, Crianza y Vendimia Seleccionada de Bodegas Marcos en Peñafiel, Ribera del Duero.';
    } else if (pathname === '/catas') {
      title = 'Catas de Vino con Magia en Peñafiel (25€/pers.) | Bodegas Marcos';
      description =
        'Vive una cata de vinos única en la Ribera del Duero con paseo por la finca, degustación desde barrica, aperitivo local y espectáculo de magia en directo.';
    } else if (pathname === '/eventos') {
      title = 'Bodas, Celebraciones y Catering en Peñafiel | Finca Entreviñedos';
      description =
        'Celebra tu boda, aniversario o evento corporativo en Peñafiel con vistas al Castillo, catering personalizado y alojamiento para tus invitados.';
    } else if (pathname === '/contacto') {
      title = 'Contacto, Ubicación y Cómo Llegar | Finca Entreviñedos Peñafiel';
      description =
        'Contacta con Finca Entreviñedos y Bodegas Marcos en Peñafiel (Valladolid). Direcciones de la finca y de La Muralla, teléfonos y atención directa.';
    } else if (pathname === '/reserva-finca') {
      title = 'Reservar Estancia en Finca Entreviñedos | Mejor Tarifa Directa';
    } else if (pathname === '/reserva-muralla') {
      title = 'Reservar La Muralla I y II (Casco Histórico Peñafiel) | Finca Entreviñedos';
    }

    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', description);
    }
    const metaRobots = document.querySelector('meta[name="robots"]');
    if (metaRobots) {
      metaRobots.setAttribute(
        'content',
        isPrivate ? 'noindex, nofollow' : 'max-image-preview:large',
      );
    }
  }, [pathname]);

  return null;
}
