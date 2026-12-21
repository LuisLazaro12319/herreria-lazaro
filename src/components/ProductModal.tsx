import React, { useEffect, useState } from 'react';
import { Check, ClipboardList, Heart, Truck, X } from 'lucide-react';
import { Product } from '../data/herreriaData';
import { optimizarUrlCloudinary } from '../lib/cloudinary';
import { HerreriaPlaceholder } from './HerreriaPlaceholder';

interface ProductModalProps {
  product: Product | null;
  wished: boolean;
  onToggleWish: (id: string) => void;
  onAdd: (product: Product, medidas?: string) => void;
  onClose: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  wished,
  onToggleWish,
  onAdd,
  onClose,
}) => {
  const [medidas, setMedidas] = useState('');
  const [added, setAdded] = useState(false);
  const [fotoIdx, setFotoIdx] = useState(0);

  useEffect(() => {
    if (product) {
      setMedidas('');
      setAdded(false);
      setFotoIdx(0);
    }
  }, [product]);

  if (!product) return null;

  const base = import.meta.env.BASE_URL;
  const galeria = [
    ...(product.image ? [product.image] : []),
    ...(product.images ?? []).filter((u) => u && u !== product.image),
  ];
  const fotoActual = galeria[fotoIdx] ?? galeria[0];

  const handleConfirm = () => {
    onAdd(product, medidas.trim() || undefined);
    setAdded(true);
    window.setTimeout(() => {
      onClose();
    }, 650);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Detalle de ${product.name}`}
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/65 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-[var(--border)] bg-[var(--card)] text-[var(--text)] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="grid sm:grid-cols-12">
          <div className="relative flex flex-col bg-[var(--card-alt)] sm:col-span-5">
            <div className="relative h-56 flex-1 sm:min-h-[300px]">
              {fotoActual ? (
                <img
                  src={
                    fotoActual.startsWith('http')
                      ? optimizarUrlCloudinary(fotoActual, 1200)
                      : `${base}${fotoActual}`
                  }
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <HerreriaPlaceholder category={product.category} title={product.name} />
              )}

              {product.badge && (
                <span className="absolute top-3 left-3 rounded-lg bg-[#FACC15] px-2.5 py-1 text-[11px] font-extrabold text-[#0F172A] shadow-xs">
                  {product.badge}
                </span>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar vista rápida"
                className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white sm:hidden"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {galeria.length > 1 && (
              <div className="flex gap-2 overflow-x-auto border-t border-[var(--border)] bg-[var(--card)] p-2.5">
                {galeria.map((url, idx) => (
                  <button
                    key={url + idx}
                    type="button"
                    onClick={() => setFotoIdx(idx)}
                    className={`h-12 w-12 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                      idx === fotoIdx ? 'border-[#FACC15]' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={
                        url.startsWith('http')
                          ? optimizarUrlCloudinary(url, 200)
                          : `${base}${url}`
                      }
                      alt={`${product.name} ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between p-5 sm:col-span-7 sm:p-6">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FACC15]">
                    <span className="inline-flex items-center gap-1">
                      <Heart
                        className={`h-3.5 w-3.5 ${
                          wished ? 'fill-rose-500 text-rose-500' : 'fill-rose-500/80 text-rose-500'
                        }`}
                      />
                      <span className="text-[var(--text)]">{product.likes + (wished ? 1 : 0)}</span>
                    </span>
                    <span>·</span>
                    <span>{product.specLabel}</span>
                  </span>
                  <h3 className="mt-1 font-editorial text-2xl leading-snug text-[var(--text)]">
                    {product.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar detalle"
                  className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--card-alt)] text-[var(--muted)] hover:text-[var(--text)] sm:flex"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-2 inline-block rounded-lg bg-[#1E3A8A]/15 px-2.5 py-1 text-xs font-bold text-[#FACC15]">
                Presupuesto según medidas y material
              </p>

              <p className="mt-3 text-xs leading-relaxed text-[var(--muted)]">
                {product.description}
              </p>

              {/* Campo opcional de medidas */}
              <div className="mt-4">
                <label
                  htmlFor="medidas-trabajo"
                  className="block text-xs font-bold text-[var(--text)]"
                >
                  Medidas aproximadas / notas (opcional)
                </label>
                <input
                  id="medidas-trabajo"
                  type="text"
                  value={medidas}
                  onChange={(e) => setMedidas(e.target.value)}
                  placeholder="Ej: 3.00 m ancho x 2.10 m alto"
                  className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-xs text-[var(--text)] placeholder:text-[var(--muted)] outline-none focus:border-[#1E3A8A]"
                />
              </div>

              <p className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-[var(--muted)]">
                <Truck className="h-3.5 w-3.5 text-[#FACC15]" />
                Fabricación a medida · Cotización sin cargo por WhatsApp
              </p>
            </div>

            <div className="sticky bottom-0 mt-5 flex items-center gap-2.5 border-t border-[var(--border)] bg-[var(--card)] pt-3">
              <button
                type="button"
                onClick={() => onToggleWish(product.id)}
                aria-label="Guardar en favoritos"
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition ${
                  wished
                    ? 'border-[#FACC15] bg-[#1E3A8A] text-[#FACC15]'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:border-[#FACC15]'
                }`}
              >
                <Heart className={`h-5 w-5 ${wished ? 'fill-[#FACC15]' : ''}`} />
              </button>

              <button
                type="button"
                onClick={handleConfirm}
                className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 py-3 text-sm font-extrabold shadow-md transition active:scale-[0.99] ${
                  added
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#1E3A8A] text-[#FACC15] hover:bg-[#172554]'
                }`}
              >
                {added ? (
                  <>
                    <Check className="h-4 w-4" />
                    ¡Estilo elegido!
                  </>
                ) : (
                  <>
                    <ClipboardList className="h-4 w-4" />
                    Elegir este estilo
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
