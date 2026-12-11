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

/**
 * Envío directo desacoplado de Framer:
 * 1) Si existe VITE_WEB3FORMS_ACCESS_KEY en variables de entorno, envía vía Web3Forms (0 €/mes).
 * 2) En caso contrario, envía automáticamente por AJAX directo a FormSubmit sobre el email corporativo
 *    de recepción (info@bodegasmarcos.com), además de ofrecer confirmación inmediata por WhatsApp/Email.
 */
export async function submitInquiryRequest(payload: InquiryPayload): Promise<void> {
  const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const web3FormsKey = metaEnv?.VITE_WEB3FORMS_ACCESS_KEY?.trim();
  const formattedMessage = payload.extraDetails
    ? `${payload.extraDetails}\n\n${payload.message}`
    : payload.message;

  try {
    if (web3FormsKey) {
      await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: web3FormsKey,
          from_name: 'Web Finca Entreviñedos',
          subject: `[Finca Entreviñedos · ${payload.source}] ${payload.subject} — ${payload.name}`,
          name: payload.name,
          email: payload.email,
          replyto: payload.email,
          origen: payload.source,
          asunto: payload.subject,
          mensaje: formattedMessage,
        }),
      });
      return;
    }

    await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(SITE_METADATA.contact.email)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        _subject: `[Web Finca Entreviñedos · ${payload.source}] ${payload.subject}`,
        _template: 'table',
        _captcha: 'false',
        Nombre: payload.name,
        Email: payload.email,
        Origen: payload.source,
        Asunto: payload.subject,
        Mensaje: formattedMessage,
      }),
    });
  } catch {
    // Respaldo silencioso: el usuario dispone además de envío en 1 clic por WhatsApp y correo directo
  }
}
