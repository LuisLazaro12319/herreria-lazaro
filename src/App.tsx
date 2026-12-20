import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ClipboardList,
  Hammer,
  Heart,
  Home,
  LayoutGrid,
  MessageCircle,
  Moon,
  Search,
  Shield,
  ShieldCheck,
  Sun,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
import { AdminPanel } from './components/AdminPanel';
import { BotonWhatsApp } from './components/BotonWhatsApp';
import { HeroPerfilMovil } from './components/HeroPerfilMovil';
import { HerreriaPlaceholder } from './components/HerreriaPlaceholder';
import { PresupuestoDrawer } from './components/PresupuestoDrawer';
import { ProductModal } from './components/ProductModal';
import {
  BagItem,
  CATEGORIES,
  CategoryId,
  Product,
} from './data/herreriaData';
import { CATALOGO_DEFAULT, leerCatalogo, type CatalogoData } from './lib/catalogStore';
import { optimizarUrlCloudinary } from './lib/cloudinary';

export default function App() {
  const [catalogo, setCatalogo] = useState<CatalogoData>(CATALOGO_DEFAULT);
  const [esAdmin, setEsAdmin] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.location.pathname.replace(/\/+$/, '').endsWith('/admin') ||
      window.location.hash === '#admin'
    );
  });
  const [dark, setDark] = useState(false);
  const [activeCat, setActiveCat] = useState<CategoryId>('todo');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const [wishlist, setWishlist] = useState<string[]>([]);
  const [bag, setBag] = useState<BagItem[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [addedCardId, setAddedCardId] = useState<string | null>(null);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileCatsOpen, setMobileCatsOpen] = useState(false);

  const catalogRef = useRef<HTMLElement | null>(null);
  const mobileSearchRef = useRef<HTMLInputElement | null>(null);
  const base = import.meta.env.BASE_URL;
  const { marca, productos } = catalogo;

  useEffect(() => {
    leerCatalogo().then((data) => setCatalogo(data));
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('herreria.tema');
      if (saved === 'dark') {
        setDark(true);
        document.documentElement.setAttribute('data-theme', 'dark');
      }
    } catch {
      // Sin acceso a localStorage.
    }
  }, []);

  const toggleDark = () => {
    setDark((prev) => {
      const next = !prev;
      document.documentElement.setAttribute('data-theme', next ? 'dark' : 'light');
      try {
        localStorage.setItem('herreria.tema', next ? 'dark' : 'light');
      } catch {
        // Sin acceso a localStorage.
      }
      return next;
    });
  };

  useEffect(() => {
    const anyOverlay = bagOpen || Boolean(quickViewProduct) || mobileCatsOpen;
    document.body.style.overflow = anyOverlay ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [bagOpen, quickViewProduct, mobileCatsOpen]);

  const totalBagCount = useMemo(
    () => bag.reduce((sum, item) => sum + item.quantity, 0),
    [bag],
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return productos.filter((p) => {
      if (onlyFavorites && !wishlist.includes(p.id)) return false;
      if (activeCat !== 'todo' && !p.tags.includes(activeCat)) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.subtitle.toLowerCase().includes(q) &&
        !p.specLabel.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [productos, activeCat, searchQuery, onlyFavorites, wishlist]);

  const toggleWishlist = (id: string) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const addProductToBag = (product: Product, medidas?: string) => {
    const key = `${product.id}::${medidas ?? 'estandar'}`;
    setBag((prev) => {
      const found = prev.find((i) => i.key === key);
      if (found) {
        return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { key, product, quantity: 1, medidas }];
    });
  };

  const handleQuickCardAdd = (product: Product) => {
    addProductToBag(product);
    setAddedCardId(product.id);
    window.setTimeout(() => {
      setAddedCardId((curr) => (curr === product.id ? null : curr));
    }, 1100);
  };

  const updateQty = (key: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const removeBagItem = (key: string) => {
    setBag((prev) => prev.filter((item) => item.key !== key));
  };

  const scrollToCatalog = () => {
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const badgeClasses = (tone?: 'blue' | 'yellow' | 'dark') => {
    if (tone === 'blue') return 'bg-[#1E3A8A] text-white';
    if (tone === 'dark') return 'bg-[#0F172A] text-[#FACC15]';
    return 'bg-[#FACC15] text-[#0F172A]';
  };

  if (esAdmin) {
    return (
      <AdminPanel
        onExit={() => {
          setEsAdmin(false);
          if (typeof window !== 'undefined' && window.location.hash === '#admin') {
            window.history.replaceState(null, '', window.location.pathname);
          }
        }}
        onSaved={(nuevo) => setCatalogo(nuevo)}
      />
    );
  }

  return (
    <div id="top" className="relative min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Barra superior (solo PC; en móvil abre directo en el banner) */}
      <div className="relative z-40 hidden bg-[#0F172A] px-3.5 py-2 text-xs text-white md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-semibold">
            <Hammer className="h-3.5 w-3.5 text-[#FACC15]" />
            <span>
              Fabricación a medida en hierro estructural · Presupuestos sin cargo por WhatsApp
            </span>
          </div>
          <span className="font-bold text-[#FACC15]">Envíos y colocación</span>
        </div>
      </div>

      {/* Header principal (solo PC) */}
      <header className="sticky top-0 z-40 hidden border-b border-[var(--border)] bg-[var(--card)]/95 backdrop-blur-md md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-6 py-3">
          <a href="#top" className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1E3A8A] shadow-xs">
              <Shield className="h-5 w-5 text-[#FACC15]" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-extrabold tracking-tight text-[var(--text)] sm:text-2xl">
                {marca.nombre}
              </span>
              <span className="rounded-md bg-[#FEF9C3] px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-[#854D0E] uppercase">
                Portones &amp; Rejas
              </span>
            </div>
          </a>

          {/* Buscador desktop */}
          <div className="relative max-w-sm flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar portón corredizo, levadizo, reja..."
              className="w-full rounded-full border border-[var(--border)] bg-[var(--bg)] py-2 pr-8 pl-10 text-xs font-medium text-[var(--text)] outline-none transition focus:border-[#1E3A8A]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Limpiar búsqueda"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--text)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={toggleDark}
              aria-label={dark ? 'Cambiar a modo claro' : 'Cambiar a modo nocturno'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] transition hover:border-[#FACC15]"
            >
              {dark ? <Sun className="h-4 w-4 text-[#FACC15]" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setOnlyFavorites((v) => !v);
                scrollToCatalog();
              }}
              aria-label="Ver favoritos"
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition ${
                onlyFavorites
                  ? 'border-[#FACC15] bg-[#1E3A8A] text-[#FACC15]'
                  : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:border-[#FACC15]'
              }`}
            >
              <Heart className={`h-4 w-4 ${onlyFavorites ? 'fill-[#FACC15]' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full bg-[#1E3A8A] px-4 text-xs font-extrabold text-[#FACC15] shadow-xs transition hover:bg-[#172554]"
            >
              <ClipboardList className="h-4 w-4" />
              <span>Presupuesto</span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FACC15] px-1.5 text-[11px] font-black text-[#0F172A]">
                {totalBagCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* HERO PERFIL MÓVIL */}
      <HeroPerfilMovil dark={dark} onToggleDark={toggleDark} marca={marca} />

      {/* HERO PRINCIPAL (PC) */}
      <section className="hidden px-6 pt-7 pb-10 md:block">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#172554] text-white shadow-[0_24px_60px_-20px_rgba(30,58,138,0.45)]">
          <div className="grid items-center lg:grid-cols-12">
            <div className="p-8 lg:col-span-7 lg:p-11">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FACC15]/40 bg-white/10 px-3 py-1 text-xs font-bold text-[#FACC15]">
                <Wrench className="h-3.5 w-3.5" />
                {marca.nombre} · Trabajos a medida
              </span>

              <h1 className="mt-4 font-editorial text-4xl leading-[1.08] text-white sm:text-5xl">
                Portones y rejas <span className="italic text-[#FACC15]">hechos para durar.</span>
              </h1>

              <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-200">
                {marca.descripcion}
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={scrollToCatalog}
                  className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-xl bg-[#FACC15] px-6 py-3 text-sm font-extrabold text-[#0F172A] shadow-lg transition hover:bg-[#EAB308]"
                >
                  Elegir Estilo
                </button>
                <a
                  href={`https://wa.me/${marca.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-white/20"
                >
                  <MessageCircle className="h-4 w-4 text-[#FACC15]" />
                  Consultar por WhatsApp
                </a>
              </div>

              <div className="mt-7 grid grid-cols-3 gap-4 border-t border-white/15 pt-5">
                <div>
                  <p className="text-base font-extrabold text-[#FACC15]">A Medida</p>
                  <p className="text-[11px] text-slate-300">Hierro reforzado</p>
                </div>
                <div>
                  <p className="text-base font-extrabold text-[#FACC15]">Colocación</p>
                  <p className="text-[11px] text-slate-300">En obra o domicilio</p>
                </div>
                <div>
                  <p className="text-base font-extrabold text-[#FACC15]">Sin Cargo</p>
                  <p className="text-[11px] text-slate-300">Presupuesto rápido</p>
                </div>
              </div>
            </div>

            <div className="relative h-full min-h-[340px] lg:col-span-5">
              <HerreriaPlaceholder category="corredizos" title="Herrería Lázaro" />
            </div>
          </div>
        </div>
      </section>

      {/* CATÁLOGO DE ESTILOS (2 columnas en móvil, 3 en PC) */}
      <section ref={catalogRef} id="catalogo" className="mx-auto max-w-6xl px-3.5 pt-4 pb-12 sm:px-6 md:pt-0">
        <div>
          <h2 className="font-editorial text-2xl text-[var(--text)] sm:text-3xl">
            {onlyFavorites ? 'Tus Estilos Guardados' : 'Catálogo de Portones y Rejas'}
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Elegí el estilo que más te guste; el presupuesto se arma según tus medidas y material
          </p>
        </div>

        {/* BARRA MÓVIL: lupa + filtros + categorías deslizantes con el dedo */}
        <div className="mt-3 md:hidden">
          <div className="flex items-center border-b border-[var(--border)]">
            <div className="flex shrink-0 items-center gap-1 pr-2">
              <button
                type="button"
                onClick={() => {
                  setMobileSearchOpen((prev) => {
                    const next = !prev;
                    if (next) setTimeout(() => mobileSearchRef.current?.focus(), 60);
                    return next;
                  });
                }}
                aria-label="Buscar trabajo"
                className={`flex h-10 w-10 items-center justify-center rounded-lg transition-colors ${
                  mobileSearchOpen || searchQuery ? 'text-[#FACC15]' : 'text-[var(--text)]'
                }`}
              >
                <Search className="h-[19px] w-[19px]" />
              </button>

              <button
                type="button"
                onClick={() => setMobileCatsOpen(true)}
                aria-label="Ver todas las categorías"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[var(--text)]"
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="4" x2="20" y1="6" y2="6" />
                  <line x1="4" x2="20" y1="12" y2="12" />
                  <line x1="4" x2="20" y1="18" y2="18" />
                  <circle cx="9" cy="6" r="1.5" fill="currentColor" />
                  <circle cx="15" cy="12" r="1.5" fill="currentColor" />
                  <circle cx="11" cy="18" r="1.5" fill="currentColor" />
                </svg>
              </button>
            </div>

            <div className="flex flex-1 items-center gap-5 overflow-x-auto px-1 whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {CATEGORIES.map((cat) => {
                const active = !onlyFavorites && activeCat === cat.id;
                if (esAdmin) {
    return (
      <AdminPanel
        onExit={() => {
          setEsAdmin(false);
          if (typeof window !== 'undefined' && window.location.hash === '#admin') {
            window.history.replaceState(null, '', window.location.pathname);
          }
        }}
        onSaved={(nuevo) => setCatalogo(nuevo)}
      />
    );
  }

  return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setOnlyFavorites(false);
                      setActiveCat(cat.id);
                    }}
                    className={`shrink-0 border-b-2 py-2.5 text-xs font-extrabold tracking-wider uppercase transition-colors ${
                      active
                        ? dark
                          ? 'border-[#FACC15] text-[#FACC15]'
                          : 'border-[#1E3A8A] text-[#1E3A8A]'
                        : 'border-transparent text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {(mobileSearchOpen || searchQuery.length > 0) && (
            <div className="relative mt-3">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
              <input
                ref={mobileSearchRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar portón, reja, puerta..."
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--card)] pr-9 pl-10 text-sm text-[var(--text)] placeholder:text-[var(--muted)] outline-none focus:border-[#1E3A8A]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Borrar búsqueda"
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--muted)]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          )}

          {onlyFavorites && (
            <div className="mt-2.5">
              <button
                type="button"
                onClick={() => setOnlyFavorites(false)}
                className="rounded-full bg-[#1E3A8A] px-3.5 py-1 text-xs font-bold text-[#FACC15]"
              >
                ✕ Quitar filtro Guardados ({wishlist.length})
              </button>
            </div>
          )}
        </div>

        {/* Categorías PC */}
        <div className="no-scrollbar mt-3.5 hidden items-center gap-2 overflow-x-auto pb-1 md:flex">
          {CATEGORIES.map((cat) => {
            const active = !onlyFavorites && activeCat === cat.id;
            if (esAdmin) {
    return (
      <AdminPanel
        onExit={() => {
          setEsAdmin(false);
          if (typeof window !== 'undefined' && window.location.hash === '#admin') {
            window.history.replaceState(null, '', window.location.pathname);
          }
        }}
        onSaved={(nuevo) => setCatalogo(nuevo)}
      />
    );
  }

  return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setOnlyFavorites(false);
                  setActiveCat(cat.id);
                }}
                className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'bg-[#1E3A8A] text-[#FACC15] shadow-xs'
                    : 'border border-[var(--border)] bg-[var(--card)] text-[var(--text)] hover:border-[#FACC15]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* GRILLA 2 COLUMNAS MÓVIL, 3 PC */}
        {filteredProducts.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-[var(--border)] bg-[var(--card)] p-10 text-center">
            <p className="font-editorial text-2xl text-[var(--text)]">
              No encontramos trabajos con ese filtro
            </p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Probá limpiando la búsqueda o volviendo a ver todo el catálogo.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setOnlyFavorites(false);
                setActiveCat('todo');
              }}
              className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-xl bg-[#1E3A8A] px-5 py-2 text-xs font-extrabold text-[#FACC15]"
            >
              Ver todos los estilos
            </button>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {filteredProducts.map((product) => {
              const wished = wishlist.includes(product.id);
              const isJustAdded = addedCardId === product.id;

              if (esAdmin) {
    return (
      <AdminPanel
        onExit={() => {
          setEsAdmin(false);
          if (typeof window !== 'undefined' && window.location.hash === '#admin') {
            window.history.replaceState(null, '', window.location.pathname);
          }
        }}
        onSaved={(nuevo) => setCatalogo(nuevo)}
      />
    );
  }

  return (
                <article
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-2xs transition hover:border-[#FACC15]/60 hover:shadow-md sm:rounded-3xl"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-[var(--card-alt)]">
                    <button
                      type="button"
                      onClick={() => setQuickViewProduct(product)}
                      className="block h-full w-full text-left"
                      aria-label={`Ver detalle de ${product.name}`}
                    >
                      {product.image ? (
                        <img
                          src={
                            product.image.startsWith('http')
                              ? optimizarUrlCloudinary(product.image, 600)
                              : `${base}${product.image}`
                          }
                          alt={product.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <HerreriaPlaceholder category={product.category} title={product.name} />
                      )}
                    </button>

                    {product.badge && (
                      <span
                        className={`pointer-events-none absolute top-2.5 left-2.5 max-w-[calc(100%-3.25rem)] truncate rounded-md px-2 py-0.5 text-[10px] font-extrabold tracking-wide shadow-xs sm:px-2.5 sm:py-1 sm:text-[11px] ${badgeClasses(
                          product.badgeTone,
                        )}`}
                      >
                        {product.badge}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      aria-label={wished ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                      className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#0F172A] shadow-xs transition hover:scale-105 sm:h-9 sm:w-9"
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          wished ? 'fill-[#1E3A8A] text-[#1E3A8A]' : 'text-slate-700'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-[10px] font-bold tracking-wide text-[#FACC15] uppercase">
                          {product.specLabel}
                        </span>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] font-bold transition-transform ${
                            wished
                              ? 'scale-105 bg-rose-500/15 text-rose-500'
                              : 'text-[var(--muted)]'
                          }`}
                        >
                          <Heart
                            className={`h-3.5 w-3.5 transition-all ${
                              wished ? 'fill-rose-500 text-rose-500' : 'fill-rose-500/75 text-rose-500'
                            }`}
                          />
                          <span className="tabular-nums">{product.likes + (wished ? 1 : 0)}</span>
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setQuickViewProduct(product)}
                        className="mt-1.5 block text-left"
                      >
                        <h3 className="line-clamp-2 min-h-[2.1rem] text-xs leading-snug font-extrabold text-[var(--text)] group-hover:text-[#FACC15] sm:min-h-0 sm:text-base">
                          {product.name}
                        </h3>
                        <p className="mt-0.5 line-clamp-1 text-[11px] text-[var(--muted)] sm:text-xs">
                          {product.subtitle}
                        </p>
                      </button>

                      <p className="mt-2 text-[11px] font-bold text-[#FACC15]">
                        A medida · Consultar presupuesto
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleQuickCardAdd(product)}
                      className={`mt-3 inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-extrabold shadow-2xs transition active:scale-[0.98] sm:min-h-[42px] sm:text-sm ${
                        isJustAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#1E3A8A] text-[#FACC15] hover:bg-[#172554]'
                      }`}
                    >
                      {isJustAdded ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>¡Elegido!</span>
                        </>
                      ) : (
                        <>
                          <ClipboardList className="h-3.5 w-3.5" />
                          <span>Elegir estilo</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* BENEFICIOS / CONFIANZA */}
      <section className="mx-auto max-w-6xl px-3.5 pb-12 sm:px-6">
        <div className="grid grid-cols-3 gap-2.5 rounded-3xl border border-[var(--border)] bg-[var(--card)] p-4 sm:gap-6 sm:p-7">
          <div className="flex flex-col items-center text-center sm:flex-row sm:text-left sm:gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#1E3A8A]/15 text-[#FACC15]">
              <Hammer className="h-5 w-5" />
            </div>
            <div>
              <h3 className="mt-2 text-xs font-extrabold text-[var(--text)] sm:mt-0 sm:text-sm">
                Hierro estructural
              </h3>
              <p className="hidden text-xs text-[var(--muted)] sm:block">
                Materiales reforzados y antióxido
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center text-center sm:flex-row sm:text-left sm:gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FEF9C3] text-[#854D0E]">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="mt-2 text-xs font-extrabold text-[var(--text)] sm:mt-0 sm:text-sm">
                Envío y colocación
              </h3>
              <p className="hidden text-xs text-[var(--muted)] sm:block">
                Llevamos e instalamos en domicilio
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center text-center sm:flex-row sm:text-left sm:gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#1E3A8A]/15 text-[#FACC15]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="mt-2 text-xs font-extrabold text-[var(--text)] sm:mt-0 sm:text-sm">
                Trato directo
              </h3>
              <p className="hidden text-xs text-[var(--muted)] sm:block">
                Presupuestos sin cargo por WhatsApp
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--card)] pt-8 pb-24 md:pb-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1E3A8A] text-[#FACC15]">
              <Shield className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-[var(--text)]">{marca.nombre}</p>
              <p className="text-[11px] text-[var(--muted)]">{marca.tagline}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs text-[var(--muted)]">
            <span>{marca.nombre} · Portones &amp; Rejas a medida</span>
            <button
              type="button"
              onClick={() => setEsAdmin(true)}
              className="underline hover:text-[#FACC15]"
            >
              Panel Admin
            </button>
          </div>
        </div>
      </footer>

      <BotonWhatsApp marca={marca} />

      {/* BARRA INFERIOR FIJA EN MÓVIL */}
      <nav
        aria-label="Navegación rápida móvil"
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-[var(--border)] bg-[var(--card)]/95 px-2 py-1.5 backdrop-blur-md md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-3 gap-1">
          <a
            href="#top"
            onClick={() => {
              setOnlyFavorites(false);
              setActiveCat('todo');
            }}
            className="flex flex-col items-center justify-center rounded-xl py-1 text-[11px] font-bold text-[#FACC15]"
          >
            <Home className="h-5 w-5" />
            <span className="mt-0.5">Inicio</span>
          </a>

          <button
            type="button"
            onClick={scrollToCatalog}
            className="flex flex-col items-center justify-center rounded-xl py-1 text-[11px] font-bold text-[var(--muted)] hover:text-[var(--text)]"
          >
            <LayoutGrid className="h-5 w-5" />
            <span className="mt-0.5">Catálogo</span>
          </button>

          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="relative flex flex-col items-center justify-center rounded-xl py-1 text-[11px] font-bold text-[var(--text)]"
          >
            <div className="relative">
              <ClipboardList className="h-5 w-5 text-[#FACC15]" />
              {totalBagCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FACC15] px-1 text-[10px] font-black text-[#0F172A]">
                  {totalBagCount}
                </span>
              )}
            </div>
            <span className="mt-0.5">Presupuesto</span>
          </button>
        </div>
      </nav>

      {/* Modal listado de categorías móvil */}
      {mobileCatsOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/60 backdrop-blur-xs md:hidden"
          onClick={() => setMobileCatsOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Categorías"
            className="w-full rounded-t-3xl border-t border-[var(--border)] bg-[var(--card)] p-5 text-[var(--text)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h3 className="text-sm font-black tracking-wider uppercase">Categorías</h3>
              <button
                type="button"
                onClick={() => setMobileCatsOpen(false)}
                aria-label="Cerrar categorías"
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1E3A8A] text-[#FACC15]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-col gap-1.5">
              {CATEGORIES.map((cat) => {
                const active = !onlyFavorites && activeCat === cat.id;
                if (esAdmin) {
    return (
      <AdminPanel
        onExit={() => {
          setEsAdmin(false);
          if (typeof window !== 'undefined' && window.location.hash === '#admin') {
            window.history.replaceState(null, '', window.location.pathname);
          }
        }}
        onSaved={(nuevo) => setCatalogo(nuevo)}
      />
    );
  }

  return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setOnlyFavorites(false);
                      setActiveCat(cat.id);
                      setMobileCatsOpen(false);
                    }}
                    className={`rounded-xl px-3.5 py-2.5 text-left text-xs font-bold tracking-wider uppercase ${
                      active
                        ? 'bg-[#1E3A8A] text-[#FACC15]'
                        : 'bg-[var(--bg)] text-[var(--text)]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <ProductModal
        product={quickViewProduct}
        wished={quickViewProduct ? wishlist.includes(quickViewProduct.id) : false}
        onToggleWish={toggleWishlist}
        onAdd={addProductToBag}
        onClose={() => setQuickViewProduct(null)}
      />

      <PresupuestoDrawer
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        items={bag}
        marca={marca}
        onUpdateQty={updateQty}
        onRemove={removeBagItem}
        onClear={() => setBag([])}
      />
    </div>
  );
}
