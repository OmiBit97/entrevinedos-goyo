import { SITE_METADATA } from '../data/siteMetadata';

export interface InquiryPayload {
  source: 'Contacto' | 'Catas con Magia' | 'Eventos y Bodas';
  name: string;
  email: string;
  subject: string;
  message: string;
  extraDetails?: string;
}

export function buildInquiryLinks(payload: InquiryPayload): {
  whatsappUrl: string;
  mailtoUrl: string;
} {
  const lines = [
    `Hola Finca Entreviñedos, envío consulta desde ${payload.source}:`,
    `• Nombre: ${payload.name}`,
    `• Email: ${payload.email}`,
    `• Asunto: ${payload.subject}`,
    payload.extraDetails ? `• Detalles: ${payload.extraDetails}` : '',
    `• Mensaje: ${payload.message}`,
  ].filter(Boolean);

  const fullText = lines.join('\n');
  const whatsappUrl = `https://wa.me/${SITE_METADATA.contact.whatsappNumber}?text=${encodeURIComponent(fullText)}`;
  const mailtoUrl = `mailto:${SITE_METADATA.contact.email}?subject=${encodeURIComponent(`[Web ${payload.source}] ${payload.subject} - ${payload.name}`)}&body=${encodeURIComponent(fullText)}`;

  return { whatsappUrl, mailtoUrl };
}

export async function submitInquiryRequest(payload: InquiryPayload): Promise<void> {
  try {
    await fetch(SITE_METADATA.assets.framerFormEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source: payload.source,
        name: payload.name,
        email: payload.email,
        subject: payload.subject,
        message: payload.extraDetails
          ? `${payload.extraDetails}\n\n${payload.message}`
          : payload.message,
      }),
      mode: 'no-cors',
    });
  } catch {
    // Fallback silencioso: el usuario dispone además de confirmación directa por Email/WhatsApp
  }
}
