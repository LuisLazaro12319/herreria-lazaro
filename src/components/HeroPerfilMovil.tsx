import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronDown,
  Clock,
  ExternalLink,
  Info,
  Moon,
  Share2,
  Shield,
  Sun,
  X,
} from 'lucide-react';
import { type MarcaData } from '../lib/catalogStore';
import { optimizarUrlCloudinary } from '../lib/cloudinary';

const DIAS_HORARIO = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
];

type SeccionAcordeon = 'horario' | 'descripcion' | 'redes' | null;

export function HeroPerfilMovil({
  dark,
  onToggleDark,
  marca,
}: {
  dark: boolean;
  onToggleDark: () => void;
  marca: MarcaData;
}) {
  const [verMasAbierto, setVerMasAbierto] = useState(false);
  const [seccionAbierta, setSeccionAbierta] = useState<SeccionAcordeon>('redes');
  const [copiado, setCopiado] = useState(false);

  const toggleSeccion = (sec: Exclude<SeccionAcordeon, null>) => {
    setSeccionAbierta((actual) => (actual === sec ? null : sec));
  };

  const compartir = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: marca.nombre,
          text: marca.tagline,
          url,
        });
        return;
      } catch {
        // Cancelado; pasamos a copiar.
      }
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard && url) {
      try {
        await navigator.clipboard.writeText(url);
        setCopiado(true);
        setTimeout(() => setCopiado(false), 2000);
      } catch {
        // Sin permisos.
      }
    }
  };

  return (
    <section className="bg-[var(--bg)] text-[var(--text)] md:hidden">
      {/* BANNER SUPERIOR AZUL Y AMARILLO */}
      <div className="relative h-48 w-full overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#0F172A]">
        {marca.bannerUrl ? (
          <img
            src={optimizarUrlCloudinary(marca.bannerUrl, 1200)}
            alt={`Banner ${marca.nombre}`}
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                'radial-gradient(circle at 30% 40%, rgba(250, 204, 21, 0.35), transparent 60%), linear-gradient(to right, rgba(250, 204, 21, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(250, 204, 21, 0.14) 1px, transparent 1px)',
              backgroundSize: '100% 100%, 28px 28px, 28px 28px',
            }}
          />
        )}
        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/40 to-transparent" />

        {/* Botones flotantes arriba a la derecha (Compartir + Modo nocturno) */}
        <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
          <button
            type="button"
            onClick={compartir}
            aria-label="Compartir catálogo"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#0F172A] shadow-md transition hover:scale-105"
          >
            <Share2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleDark}
            aria-label={dark ? 'Cambiar a modo claro' : 'Cambiar a modo nocturno'}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FACC15] text-[#0F172A] shadow-md transition hover:scale-105"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        {copiado && (
          <div className="absolute top-3 left-3 z-10 rounded-full bg-[#FACC15] px-3 py-1 text-[11px] font-bold text-[#0F172A] shadow">
            Link copiado
          </div>
        )}
      </div>

      {/* TARJETA DE PERFIL SUPERPUESTA */}
      <div className="relative -mt-5 rounded-t-3xl border-t border-[var(--border)] bg-[var(--card)] px-4 pb-5">
        <button
          type="button"
          onClick={() => {
            setSeccionAbierta('redes');
            setVerMasAbierto(true);
          }}
          className="absolute top-3 right-4 rounded-xl bg-[#1E3A8A] px-3.5 py-1.5 text-xs font-bold text-[#FACC15] shadow transition active:scale-95"
        >
          Ver Más
        </button>

        {/* Logo circular centrado justo en el punto medio de la línea de corte */}
        <div className="pointer-events-none -mt-12 mb-3 flex justify-center">
          <div className="pointer-events-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-[#FACC15] bg-[#1E3A8A] shadow-xl ring-4 ring-[var(--card)]">
            {marca.logoUrl ? (
              <img
                src={optimizarUrlCloudinary(marca.logoUrl, 400)}
                alt={marca.nombre}
                className="h-full w-full object-cover"
              />
            ) : (
              <Shield className="h-10 w-10 text-[#FACC15]" />
            )}
          </div>
        </div>

        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-black tracking-tight text-[var(--text)] uppercase">
            {marca.nombre}
          </h1>

          <p className="text-xs text-[var(--muted)]">
            {marca.direccion} · {marca.ubicacion}
          </p>

          <p className="text-xs text-[var(--text)]">
            <span className="font-bold text-[#FACC15] sm:text-[#1E3A8A]">
              {dark ? (
                <span className="text-[#FACC15]">Abierto</span>
              ) : (
                <span className="text-[#1E3A8A]">Abierto</span>
              )}
            </span>
            <span className="mx-1.5 text-[var(--muted)]">·</span>
            <span>8:30 AM - 6:30 PM</span>
          </p>

          <p className="mx-auto max-w-xs pt-1 text-xs leading-relaxed text-[var(--muted)]">
            {marca.tagline}
          </p>
        </div>
      </div>

      {/* MODAL "MÁS SOBRE HERRERÍA LÁZARO" CON ACORDEONES */}
      {verMasAbierto &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
            onClick={() => setVerMasAbierto(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Más sobre ${marca.nombre}`}
              className="max-h-[85dvh] w-full max-w-sm overflow-y-auto rounded-3xl border border-[var(--border)] bg-[var(--card)] p-5 text-[var(--text)] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-base font-extrabold text-[var(--text)]">
                  Más sobre {marca.nombre}
                </h2>
                <button
                  type="button"
                  onClick={() => setVerMasAbierto(false)}
                  aria-label="Cerrar información"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1E3A8A] text-[#FACC15]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mb-3 rounded-xl bg-[var(--card-alt)] px-3.5 py-2.5 text-xs text-[var(--text)]">
                <span className="font-bold">{marca.nombre}</span> ·{' '}
                <span className="font-bold text-[#FACC15]">Abierto</span> · 8:30 AM - 6:30 PM
              </div>

              {/* Acordeón 1: Horario */}
              <div className="border-b border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => toggleSeccion('horario')}
                  className="flex w-full items-center justify-between py-3.5 text-left text-sm font-bold text-[var(--text)]"
                >
                  <span className="flex items-center gap-2.5">
                    <Clock className="h-4 w-4 text-[#FACC15]" />
                    Horario
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-[var(--muted)] transition-transform ${
                      seccionAbierta === 'horario' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {seccionAbierta === 'horario' && (
                  <div className="mb-3 divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3">
                    {DIAS_HORARIO.map((dia) => {
                      const cerrado = dia === 'Domingo';
                      return (
                        <div key={dia} className="flex items-center justify-between py-2 text-xs">
                          <span className="font-medium text-[var(--text)]">{dia}</span>
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase ${
                              cerrado
                                ? 'bg-[var(--card-alt)] text-[var(--muted)]'
                                : 'bg-[#FEF9C3] text-[#854D0E]'
                            }`}
                          >
                            {cerrado ? 'Cerrado' : 'Abierto'}
                          </span>
                          <span className="text-[var(--muted)]">
                            {cerrado ? '—' : '8:30 AM - 6:30 PM'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Acordeón 2: Descripción */}
              <div className="border-b border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => toggleSeccion('descripcion')}
                  className="flex w-full items-center justify-between py-3.5 text-left text-sm font-bold text-[var(--text)]"
                >
                  <span className="flex items-center gap-2.5">
                    <Info className="h-4 w-4 text-[#FACC15]" />
                    Descripción
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-[var(--muted)] transition-transform ${
                      seccionAbierta === 'descripcion' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {seccionAbierta === 'descripcion' && (
                  <div className="mb-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs leading-relaxed text-[var(--muted)]">
                    <p>{marca.descripcion}</p>
                  </div>
                )}
              </div>

              {/* Acordeón 3: Redes sociales */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleSeccion('redes')}
                  className="flex w-full items-center justify-between py-3.5 text-left text-sm font-bold text-[var(--text)]"
                >
                  <span className="flex items-center gap-2.5">
                    <Share2 className="h-4 w-4 text-[#FACC15]" />
                    Redes sociales
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-[var(--muted)] transition-transform ${
                      seccionAbierta === 'redes' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {seccionAbierta === 'redes' && (
                  <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--bg)]">
                    <a
                      href={marca.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between px-3.5 py-3 text-xs font-semibold text-[var(--text)] hover:text-[#FACC15]"
                    >
                      <span>Instagram</span>
                      <ExternalLink className="h-3.5 w-3.5 text-[var(--muted)]" />
                    </a>
                    <a
                      href={marca.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between px-3.5 py-3 text-xs font-semibold text-[var(--text)] hover:text-[#FACC15]"
                    >
                      <span>Facebook</span>
                      <ExternalLink className="h-3.5 w-3.5 text-[var(--muted)]" />
                    </a>
                    <a
                      href={`https://wa.me/${marca.whatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between px-3.5 py-3 text-xs font-semibold text-[var(--text)] hover:text-[#FACC15]"
                    >
                      <span>WhatsApp</span>
                      <ExternalLink className="h-3.5 w-3.5 text-[var(--muted)]" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
