import React, { useMemo, useState } from 'react';
import { ClipboardList, MessageCircle, Minus, Plus, Trash2, X } from 'lucide-react';
import {
  BagItem,
  formatARS,
  MARCA_HERRERIA,
  WHATSAPP_NUMBER,
} from '../data/herreriaData';
import { HerreriaPlaceholder } from './HerreriaPlaceholder';

interface PresupuestoDrawerProps {
  open: boolean;
  onClose: () => void;
  items: BagItem[];
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onClear: () => void;
}

export const PresupuestoDrawer: React.FC<PresupuestoDrawerProps> = ({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onClear,
}) => {
  const [nombre, setNombre] = useState('');
  const [direccion, setDireccion] = useState('');
  const [entrega, setEntrega] = useState('Con colocación a domicilio');
  const [errorNombre, setErrorNombre] = useState(false);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [items],
  );

  if (!open) return null;

  const base = import.meta.env.BASE_URL;

  const enviarWhatsApp = () => {
    if (!nombre.trim()) {
      setErrorNombre(true);
      return;
    }

    const detalle = items
      .map(
        (item) =>
          `• ${item.quantity}x ${item.product.name}` +
          (item.medidas ? ` (Medidas: ${item.medidas})` : '') +
          ` — Ref: ${formatARS(item.product.price * item.quantity)}`,
      )
      .join('\n');

    const mensaje = [
      `¡Hola *${MARCA_HERRERIA.nombre}*! Quiero pedir presupuesto por:`,
      '',
      detalle,
      '',
      `Subtotal estimado: *${formatARS(subtotal)}*`,
      `Nombre: ${nombre.trim()}`,
      direccion.trim() ? `Dirección / Zona: ${direccion.trim()}` : '',
      `Modalidad: ${entrega}`,
      '',
      '¡Quedo atento para coordinar!',
    ]
      .filter(Boolean)
      .join('\n');

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensaje)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tu presupuesto de herrería"
      className="fixed inset-0 z-[70] flex justify-end bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between bg-[#0F172A] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <ClipboardList className="h-5 w-5 text-[#FACC15]" />
            <div>
              <h2 className="text-base font-extrabold">Mi Presupuesto</h2>
              <p className="text-[11px] text-slate-300">
                Consultá medidas finales y colocación por WhatsApp
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar presupuesto"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Cuerpo scrolleable */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1E3A8A]">
                <ClipboardList className="h-8 w-8" />
              </div>
              <h3 className="mt-4 font-editorial text-2xl text-[#0F172A]">
                Tu lista está vacía
              </h3>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-500">
                Elegí portones, rejas o trabajos del catálogo y envianos todo armado por WhatsApp.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 rounded-xl bg-[#1E3A8A] px-5 py-2.5 text-xs font-extrabold text-[#FACC15]"
              >
                Ver catálogo
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.key}
                    className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-3"
                  >
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                      {item.product.image ? (
                        <img
                          src={`${base}${item.product.image}`}
                          alt={item.product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <HerreriaPlaceholder category={item.product.category} />
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-xs font-extrabold text-[#0F172A]">
                            {item.product.name}
                          </h4>
                          <p className="text-[11px] text-slate-500">
                            {item.medidas ? `Medidas: ${item.medidas}` : item.product.specLabel}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(item.key)}
                          aria-label={`Quitar ${item.product.name}`}
                          className="text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-[#F8FAFC]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, -1)}
                            aria-label="Restar"
                            className="p-1.5 text-slate-600 hover:text-[#0F172A]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-extrabold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, 1)}
                            aria-label="Sumar"
                            className="p-1.5 text-slate-600 hover:text-[#0F172A]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="text-sm font-extrabold text-[#1E3A8A]">
                          {formatARS(item.product.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={onClear}
                  className="text-xs font-medium text-slate-500 underline hover:text-[#0F172A]"
                >
                  Vaciar lista
                </button>
              </div>

              {/* Formulario de datos del cliente */}
              <div className="space-y-3 border-t border-slate-200 pt-4">
                <div>
                  <label
                    htmlFor="pres-nombre"
                    className="block text-xs font-bold text-[#0F172A]"
                  >
                    Tu nombre
                  </label>
                  <input
                    id="pres-nombre"
                    type="text"
                    value={nombre}
                    onChange={(e) => {
                      setNombre(e.target.value);
                      if (errorNombre) setErrorNombre(false);
                    }}
                    placeholder="Ej: Lucas Gómez"
                    className={`mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${
                      errorNombre
                        ? 'border-red-500 bg-red-50'
                        : 'border-slate-200 bg-[#F8FAFC] focus:border-[#1E3A8A]'
                    }`}
                  />
                  {errorNombre && (
                    <p className="mt-1 text-[11px] font-semibold text-red-600">
                      Ingresá tu nombre para enviar el presupuesto.
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="pres-dir"
                    className="block text-xs font-bold text-[#0F172A]"
                  >
                    Dirección / Localidad
                  </label>
                  <input
                    id="pres-dir"
                    type="text"
                    value={direccion}
                    onChange={(e) => setDireccion(e.target.value)}
                    placeholder="Ej: Av. San Martín 1250, Morón"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm outline-none focus:border-[#1E3A8A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="pres-entrega"
                    className="block text-xs font-bold text-[#0F172A]"
                  >
                    Método de entrega / colocación
                  </label>
                  <select
                    id="pres-entrega"
                    value={entrega}
                    onChange={(e) => setEntrega(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm outline-none focus:border-[#1E3A8A]"
                  >
                    <option value="Con colocación a domicilio">Con colocación a domicilio</option>
                    <option value="Envío por flete (sin colocar)">Envío por flete (sin colocar)</option>
                    <option value="Retiro por taller">Retiro por taller</option>
                  </select>
                </div>

                <div className="rounded-2xl bg-slate-100 p-3.5 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Subtotal estimado</span>
                    <span className="font-bold text-[#0F172A]">{formatARS(subtotal)}</span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-slate-600">
                    <span>Envío / Colocación</span>
                    <span className="font-bold text-[#1E3A8A]">A coordinar</span>
                  </div>
                  <div className="mt-2.5 flex items-baseline justify-between border-t border-slate-200 pt-2.5">
                    <span className="text-sm font-extrabold text-[#0F172A]">Total ref.</span>
                    <span className="text-lg font-black text-[#1E3A8A]">
                      {formatARS(subtotal)}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer botón WhatsApp */}
        {items.length > 0 && (
          <div className="border-t border-slate-200 bg-white p-4">
            <button
              type="button"
              onClick={enviarWhatsApp}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#1E3A8A] px-5 py-3 text-xs font-extrabold tracking-wider text-[#FACC15] uppercase shadow-md transition hover:bg-[#172554] active:scale-[0.99]"
            >
              <MessageCircle className="h-4 w-4" />
              Enviar por WhatsApp ({formatARS(subtotal)})
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
