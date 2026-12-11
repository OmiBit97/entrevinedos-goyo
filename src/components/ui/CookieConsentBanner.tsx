import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

const COOKIE_STORAGE_KEY = 'fev_cookie_consent_v1';

export const CookieConsentBanner: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(COOKIE_STORAGE_KEY);
      if (saved) return;
    } catch {
      return;
    }

    // Mostramos con ligera pausa para no coincidir con la pantalla botánica inicial
    const timer = window.setTimeout(() => {
      setVisible(true);
    }, 2400);

    return () => window.clearTimeout(timer);
  }, []);

  const saveChoice = (choice: 'all' | 'essential') => {
    try {
      localStorage.setItem(COOKIE_STORAGE_KEY, choice);
    } catch {
      // ignore
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Aviso de privacidad y cookies"
      className="fixed inset-x-0 bottom-0 z-40 p-3 sm:p-5 pointer-events-none"
    >
      <div className="pointer-events-auto mx-auto flex max-w-4xl flex-col gap-3.5 rounded-2xl border border-[#C5A572]/45 bg-[#141110]/95 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4 text-[#F6F3EE] shadow-2xl backdrop-blur-xl">
        <div className="flex items-start gap-3 text-xs leading-relaxed text-[#D8CFC2]/90">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A572]" />
          <p>
            Utilizamos cookies técnicas necesarias para el motor oficial de reservas y, con tu
            permiso, de análisis para mejorar tu experiencia en{' '}
            <strong className="font-medium text-[#F6F3EE]">Finca Entreviñedos</strong>. Consulta
            nuestra{' '}
            <Link to="/cookies" className="text-[#C5A572] underline underline-offset-2">
              Política de Cookies
            </Link>{' '}
            y{' '}
            <Link
              to="/politica-privacidad"
              className="text-[#C5A572] underline underline-offset-2"
            >
              Privacidad
            </Link>
            .
          </p>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => saveChoice('essential')}
            className="rounded-full border border-white/20 px-3.5 py-2 font-technical text-[10px] uppercase tracking-[0.14em] text-[#EAE3D9] transition hover:border-[#C5A572] hover:text-[#C5A572] cursor-pointer"
          >
            Solo necesarias
          </button>
          <button
            type="button"
            onClick={() => saveChoice('all')}
            className="rounded-full bg-[#C5A572] px-4 py-2 font-technical text-[10px] font-semibold uppercase tracking-[0.14em] text-[#141110] transition hover:bg-[#d8b885] cursor-pointer"
          >
            Aceptar
          </button>
        </div>
      </div>
    </div>
  );
};
