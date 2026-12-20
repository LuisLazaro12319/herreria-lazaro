import React, { useEffect, useState } from 'react';
import { Check, ClipboardList, Heart, Star, Truck, X } from 'lucide-react';
import { formatARS, Product } from '../data/herreriaData';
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

  useEffect(() => {
    if (product) {
      setMedidas('');
      setAdded(false);
    }
  }, [product]);

  if (!product) return null;

  const base = import.meta.env.BASE_URL;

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
        className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="grid sm:grid-cols-12">
          <div className="relative h-52 bg-slate-100 sm:col-span-5 sm:h-auto sm:min-h-[320px]">
            {product.image ? (
              <img
                src={`${base}${product.image}`}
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

          <div className="flex flex-col justify-between p-5 sm:col-span-7 sm:p-6">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1E3A8A]">
                    <Star className="h-3.5 w-3.5 fill-[#FACC15] text-[#EAB308]" />
                    {product.rating} · {product.specLabel}
                  </span>
                  <h3 className="mt-1 font-editorial text-2xl leading-snug text-[#0F172A]">
                    {product.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar detalle"
                  className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 sm:flex"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-2.5 flex items-baseline gap-2.5">
                <span className="text-2xl font-extrabold text-[#0F172A]">
                  {formatARS(product.price)}
                </span>
                {product.oldPrice && (
                  <span className="text-sm font-medium text-slate-400 line-through">
                    {formatARS(product.oldPrice)}
                  </span>
                )}
                <span className="text-[11px] font-medium text-slate-500">ref.</span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-600">
                {product.description}
              </p>

              {/* Campo opcional de medidas */}
              <div className="mt-4">
                <label
                  htmlFor="medidas-trabajo"
                  className="block text-xs font-bold text-[#0F172A]"
                >
                  Medidas aproximadas (opcional)
                </label>
                <input
                  id="medidas-trabajo"
                  type="text"
                  value={medidas}
                  onChange={(e) => setMedidas(e.target.value)}
                  placeholder="Ej: 3.00 m ancho x 2.10 m alto"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-xs text-[#0F172A] placeholder:text-slate-400 outline-none focus:border-[#1E3A8A]"
                />
              </div>

              <p className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-[#1E3A8A]">
                <Truck className="h-3.5 w-3.5" />
                Fabricación a medida · Presupuesto sin cargo
              </p>
            </div>

            <div className="sticky bottom-0 mt-5 flex items-center gap-2.5 border-t border-slate-100 bg-white pt-3">
              <button
                type="button"
                onClick={() => onToggleWish(product.id)}
                aria-label="Guardar en favoritos"
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition ${
                  wished
                    ? 'border-[#1E3A8A] bg-[#EFF6FF] text-[#1E3A8A]'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                <Heart className={`h-5 w-5 ${wished ? 'fill-[#1E3A8A]' : ''}`} />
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
                    ¡Agregado al presupuesto!
                  </>
                ) : (
                  <>
                    <ClipboardList className="h-4 w-4" />
                    Sumar al Presupuesto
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
