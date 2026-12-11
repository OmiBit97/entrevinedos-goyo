import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Car, ExternalLink, Mail, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react';
import { FAQS } from '../data/faqsAndPolicies';
import { SITE_METADATA } from '../data/siteMetadata';
import { EditorialAccordion } from '../components/ui/EditorialAccordion';
import {
  buildInquiryLinks,
  submitInquiryRequest,
  type InquiryPayload,
} from '../utils/inquirySubmission';

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Alojamientos');
  const [message, setMessage] = useState('');
  const [submittedPayload, setSubmittedPayload] = useState<InquiryPayload | null>(null);

  const faqItems = useMemo(
    () =>
      FAQS.map((f, idx) => ({
        id: `contact-faq-${idx}`,
        title: f.question,
        paragraphs: f.answer,
        badge: String(idx + 1).padStart(2, '0'),
      })),
    [],
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: InquiryPayload = {
      source: 'Contacto',
      name,
      email,
      subject,
      message,
    };
    setSubmittedPayload(payload);
    await submitInquiryRequest(payload);
  };

  const followUpLinks = submittedPayload ? buildInquiryLinks(submittedPayload) : null;

  return (
    <main className="bg-[#F6F3EE] pt-24 sm:pt-28 text-[#1A1615]">
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-12 md:px-8">
        <div className="max-w-3xl">
          <p className="font-technical text-[11px] uppercase tracking-[0.24em] text-[#9A7B56]">
            Atención Personalizada &amp; Ubicación
          </p>
          <h1 className="mt-2 font-editorial text-4xl sm:text-5xl font-medium text-[#1A1615] md:text-6xl">
            Contacta con nosotros
          </h1>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#5C5349]">
            En Finca Entreviñedos estaremos encantados de atenderte. Escríbenos, llámanos o ven a
            conocernos: te ayudaremos a planear tu estancia, reservar una cata con magia o resolver
            cualquier duda. ¡Será un placer recibirte en Peñafiel!
          </p>
        </div>

        <div className="mt-8 sm:mt-12 grid grid-cols-1 gap-8 sm:gap-10 lg:grid-cols-12">
          {/* Información Corporativa + Canal Directo */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-[#D8CFC2] bg-[#141110] p-5 sm:p-8 text-[#F6F3EE] space-y-5 sm:space-y-6">
              <div>
                <p className="font-technical text-[10px] uppercase tracking-[0.22em] text-[#C5A572]">
                  Finca Entreviñedos · Bodegas Marcos
                </p>
                <h2 className="mt-1 font-editorial text-2xl sm:text-3xl font-medium">
                  Recepción &amp; Reservas
                </h2>
              </div>

              <div className="space-y-4 text-sm text-[#D8CFC2]/85">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#C5A572]" />
                  <div>
                    <p className="font-semibold text-[#F6F3EE]">
                      Enclave 1 · Finca Entreviñedos (Casas 1 a 8)
                    </p>
                    <p>{SITE_METADATA.contact.addressLine1}</p>
                    <p className="text-xs text-[#D8CFC2]/70">{SITE_METADATA.contact.addressLine2}</p>
                    <a
                      href={SITE_METADATA.contact.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 text-xs text-[#C5A572] hover:underline"
                    >
                      Abrir Finca en Google Maps
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t border-white/10 pt-3.5">
                  <Navigation className="mt-1 h-4 w-4 shrink-0 text-[#C5A572]" />
                  <div>
                    <p className="font-semibold text-[#F6F3EE]">
                      Enclave 2 · La Muralla I y II (Casco Histórico)
                    </p>
                    <p className="text-xs sm:text-sm">{SITE_METADATA.contact.murallaAddress}</p>
                    <a
                      href={SITE_METADATA.contact.murallaMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 text-xs text-[#C5A572] hover:underline"
                    >
                      Ver Casco Histórico en Google Maps
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t border-white/10 pt-3.5">
                  <Phone className="mt-1 h-4 w-4 shrink-0 text-[#C5A572]" />
                  <div>
                    <p className="font-semibold text-[#F6F3EE]">Teléfono Directo</p>
                    <p className="text-xs text-[#D8CFC2]/70">Reservas, alojamientos y catas:</p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <a
                        href={`tel:${SITE_METADATA.contact.primaryPhone}`}
                        className="text-[#C5A572] hover:underline"
                      >
                        {SITE_METADATA.contact.primaryPhoneFormatted}
                      </a>
                      <span className="text-white/30">|</span>
                      <a
                        href={`tel:${SITE_METADATA.contact.secondaryPhone}`}
                        className="text-[#C5A572] hover:underline"
                      >
                        {SITE_METADATA.contact.secondaryPhoneFormatted}
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="mt-1 h-4 w-4 shrink-0 text-[#C5A572]" />
                  <div className="min-w-0">
                    <p className="font-semibold text-[#F6F3EE]">Email</p>
                    <a
                      href={`mailto:${SITE_METADATA.contact.email}`}
                      className="text-[#C5A572] break-all sm:break-normal hover:underline"
                    >
                      {SITE_METADATA.contact.email}
                    </a>
                  </div>
                </div>
              </div>

              <a
                href={`https://wa.me/${SITE_METADATA.contact.whatsappNumber}?text=${encodeURIComponent('Hola Finca Entreviñedos, me gustaría hacer una consulta.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full border border-[#C5A572]/55 bg-[#1B1715] px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#C5A572] transition hover:bg-[#C5A572] hover:text-[#141110]"
              >
                <MessageCircle className="h-4 w-4" />
                Escribir por WhatsApp
              </a>

              <div className="border-t border-white/10 pt-4 text-xs text-[#D8CFC2]/70">
                <p>Horario de atención: {SITE_METADATA.contact.supportHours}</p>
              </div>
            </div>
          </div>

          {/* Formulario conectado */}
          <div className="lg:col-span-7 rounded-2xl border border-[#D8CFC2] bg-white p-5 sm:p-8 md:p-10 shadow-sm">
            {submittedPayload && followUpLinks ? (
              <div className="rounded-xl border border-[#4A1521]/25 bg-[#EAE3D9]/55 p-6 space-y-4">
                <div>
                  <span className="font-technical text-[10px] uppercase tracking-[0.2em] text-[#9A7B56]">
                    Solicitud registrada
                  </span>
                  <h2 className="mt-1 font-editorial text-3xl font-medium text-[#4A1521]">
                    Gracias, {submittedPayload.name}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#5C5349]">
                    Hemos registrado tu consulta sobre <strong>{submittedPayload.subject}</strong>.
                    Si deseas atención inmediata de recepción, puedes enviarla en un clic por
                    WhatsApp o correo directo:
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 pt-1">
                  <a
                    href={followUpLinks.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#4A1521] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#F6F3EE] transition hover:bg-[#631D2C]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#C5A572]" />
                    Confirmar por WhatsApp
                  </a>
                  <a
                    href={followUpLinks.mailtoUrl}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#1A1615] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#1A1615] transition hover:bg-[#1A1615] hover:text-[#F6F3EE]"
                  >
                    <Mail className="h-4 w-4" />
                    Enviar copia por Email
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmittedPayload(null)}
                    className="px-3 py-2 text-xs text-[#5C5349] underline underline-offset-4 hover:text-[#1A1615] cursor-pointer"
                  >
                    Enviar otra consulta
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-medium text-[#1A1615]">Nombre</span>
                    <input
                      required
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Escribe tu nombre"
                      className="w-full rounded-xl border border-[#D8CFC2] bg-[#F6F3EE] px-4 py-3 text-sm focus:border-[#4A1521] focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-medium text-[#1A1615]">Email</span>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Introduce tu email"
                      className="w-full rounded-xl border border-[#D8CFC2] bg-[#F6F3EE] px-4 py-3 text-sm focus:border-[#4A1521] focus:outline-none"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-[#1A1615]">Asunto</span>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full rounded-xl border border-[#D8CFC2] bg-[#F6F3EE] px-4 py-3 text-sm focus:border-[#4A1521] focus:outline-none"
                  >
                    <option value="Alojamientos">Alojamientos</option>
                    <option value="Catas de Vino con Magia">Catas de Vino con Magia</option>
                    <option value="Eventos y celebraciones">Eventos y celebraciones</option>
                    <option value="Compra de vinos Bodegas Marcos">
                      Compra de vinos Bodegas Marcos
                    </option>
                    <option value="Peticiones especiales">Peticiones especiales</option>
                    <option value="Otros">Otros</option>
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-[#1A1615]">Mensaje</span>
                  <textarea
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Indícanos fechas aproximadas, número de personas o cualquier consulta..."
                    className="w-full rounded-xl border border-[#D8CFC2] bg-[#F6F3EE] px-4 py-3 text-sm focus:border-[#4A1521] focus:outline-none"
                  />
                </label>

                <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#5C5349] cursor-pointer">
                  <input
                    required
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#4A1521]"
                  />
                  <span>
                    He leído y acepto la{' '}
                    <Link
                      to="/politica-privacidad"
                      className="font-semibold text-[#4A1521] underline underline-offset-2"
                    >
                      Política de Privacidad
                    </Link>{' '}
                    para que Finca Entreviñedos gestione mi consulta.
                  </span>
                </label>

                <button
                  type="submit"
                  className="w-full rounded-full bg-[#4A1521] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#F6F3EE] transition hover:bg-[#631D2C] cursor-pointer"
                >
                  Enviar Consulta
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Cómo llegar y tiempos de viaje */}
        <div className="mt-10 sm:mt-14 rounded-2xl border border-[#D8CFC2] bg-white p-5 sm:p-8 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-[#D8CFC2]/80 pb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 font-technical text-[10px] uppercase tracking-[0.2em] text-[#9A7B56]">
                <Car className="h-3.5 w-3.5 text-[#4A1521]" />
                Cómo llegar a Peñafiel
              </span>
              <h2 className="mt-1 font-editorial text-2xl sm:text-3xl font-medium text-[#1A1615]">
                Distancias y accesos principales
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#5C5349]">
              Aparcamiento exterior gratuito en la propia finca y zonas de estacionamiento junto a La Muralla.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {SITE_METADATA.contact.travelTimes.map((item) => (
              <div
                key={item.origin}
                className="rounded-xl border border-[#D8CFC2]/80 bg-[#F6F3EE] p-4"
              >
                <p className="font-technical text-[10px] uppercase tracking-wider text-[#9A7B56]">
                  Desde {item.origin}
                </p>
                <p className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold text-[#4A1521]">
                  {item.duration}
                </p>
                <p className="mt-0.5 font-technical text-[11px] text-[#5C5349]">{item.distance}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Preguntas Frecuentes */}
      <section className="cv-auto border-t border-[#D8CFC2] bg-[#EAE3D9]/45 py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 md:px-8">
          <div className="mb-8 text-center">
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1A1615]">
              Preguntas Frecuentes
            </h2>
            <p className="mt-2 text-sm text-[#5C5349]">
              Todo lo que necesitas saber sobre horarios, mascotas, cancelación y servicios.
            </p>
          </div>
          <EditorialAccordion items={faqItems} defaultOpenIndex={0} />
        </div>
      </section>
    </main>
  );
};
