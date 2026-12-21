import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import {
  ArrowLeft,
  Check,
  Image as ImageIcon,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { CATEGORIES, type CategoryId, type Product } from '../data/herreriaData';
import {
  guardarCatalogoAdmin,
  leerCatalogoAdmin,
  type CatalogoData,
} from '../lib/catalogStore';
import {
  cloudinaryConfigurado,
  optimizarUrlCloudinary,
  subirBlobACloudinary,
} from '../lib/cloudinary';
import { auth, firebaseConfigurado } from '../lib/firebase';
import { RecortadorFotoModal } from './RecortadorFotoModal';

type RecortePendiente = {
  file: File;
  key: string;
  targetWidth: number;
  targetHeight: number;
  titulo: string;
  circular?: boolean;
  onUrl: (url: string) => void;
};

export function AdminPanel({
  onExit,
  onSaved,
}: {
  onExit: () => void;
  onSaved: (data: CatalogoData) => void;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!firebaseConfigurado);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [data, setData] = useState<CatalogoData | null>(null);
  const [tab, setTab] = useState<'productos' | 'marca'>('productos');
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const [saveError, setSaveError] = useState('');
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [recortePendiente, setRecortePendiente] = useState<RecortePendiente | null>(null);

  // Estado del formulario de producto (solo se abre al agregar o editar)
  const [editandoProducto, setEditandoProducto] = useState<{
    index: number | null; // null = nuevo producto
    draft: Product;
  } | null>(null);

  useEffect(() => {
    if (!firebaseConfigurado || !auth) return;
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (firebaseConfigurado && !user) return;
    leerCatalogoAdmin()
      .then((d) => setData(d))
      .catch(() => setSaveError('No se pudo leer el catálogo desde Firebase.'));
  }, [authReady, user]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setAuthError('');
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch {
      setAuthError('Email o contraseña incorrectos.');
    }
  };

  const abrirRecortador = (
    file: File | undefined,
    key: string,
    targetWidth: number,
    targetHeight: number,
    titulo: string,
    onUrl: (url: string) => void,
    circular = false,
  ) => {
    if (!file) return;
    setRecortePendiente({ file, key, targetWidth, targetHeight, titulo, circular, onUrl });
  };

  const handleUploadBlob = async (blob: Blob) => {
    if (!recortePendiente) return;
    const { key, onUrl } = recortePendiente;
    setRecortePendiente(null);
    setUploadingKey(key);
    setSaveError('');
    try {
      const url = await subirBlobACloudinary(blob);
      onUrl(url);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Error al subir la foto.');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleSave = async (datosAGuardar?: CatalogoData) => {
    const payload = datosAGuardar ?? data;
    if (!payload) return;
    setSaving(true);
    setSaveMsg('');
    setSaveError('');
    try {
      await guardarCatalogoAdmin(payload);
      onSaved(payload);
      setSaveMsg('¡Cambios guardados y publicados!');
      setTimeout(() => setSaveMsg(''), 3500);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Error al guardar en Firebase.');
    } finally {
      setSaving(false);
    }
  };

  const abrirNuevoProducto = () => {
    const nuevo: Product = {
      id: `producto-${Date.now()}`,
      name: '',
      subtitle: '',
      category: 'corredizos',
      tags: ['todo', 'corredizos'],
      badge: '',
      badgeTone: 'yellow',
      specLabel: 'A medida · Consultar',
      description: '',
      likes: 1,
      image: '',
      images: [],
    };
    setEditandoProducto({ index: null, draft: nuevo });
  };

  const abrirEditarProducto = (index: number) => {
    if (!data) return;
    setEditandoProducto({ index, draft: { ...data.productos[index] } });
  };

  const confirmarProducto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!data || !editandoProducto) return;
    const { index, draft } = editandoProducto;
    const limpio: Product = {
      ...draft,
      name: draft.name.trim() || 'Producto sin nombre',
      tags: ['todo', draft.category],
    };

    const nextProductos = [...data.productos];
    if (index === null) {
      nextProductos.unshift(limpio);
    } else {
      nextProductos[index] = limpio;
    }

    const nextData = { ...data, productos: nextProductos };
    setData(nextData);
    setEditandoProducto(null);
    void handleSave(nextData);
  };

  const removeProduct = (index: number) => {
    if (!data) return;
    const nextData = {
      ...data,
      productos: data.productos.filter((_, i) => i !== index),
    };
    setData(nextData);
    void handleSave(nextData);
  };

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] p-6 text-sm text-[var(--muted)]">
        Cargando panel...
      </div>
    );
  }

  if (firebaseConfigurado && !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] p-4 text-[var(--text)]">
        <div className="w-full max-w-sm rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl">
          <button
            type="button"
            onClick={onExit}
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--muted)] hover:text-[var(--text)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver a la web
          </button>

          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1E3A8A] text-[#FACC15]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold">Panel Herrería Lázaro</h1>
              <p className="text-xs text-[var(--muted)]">Ingresá con tu cuenta de Firebase</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-3">
            <div>
              <label className="block text-xs font-bold">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@herrerialazaro.com"
                className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#1E3A8A]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold">Contraseña</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[#1E3A8A]"
              />
            </div>

            {authError && <p className="text-xs font-semibold text-red-500">{authError}</p>}

            <button
              type="submit"
              className="mt-2 w-full rounded-xl bg-[#1E3A8A] py-3 text-xs font-extrabold tracking-wider text-[#FACC15] uppercase shadow hover:bg-[#172554]"
            >
              Ingresar al panel
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] pb-24 text-[var(--text)]">
      {/* Topbar del admin */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--card)]/95 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold hover:border-[#FACC15]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Ver web
            </button>
            <h1 className="text-sm font-black sm:text-base">Panel Admin</h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={saving || !data}
              onClick={() => handleSave()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A8A] px-4 py-2 text-xs font-extrabold text-[#FACC15] shadow disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Guardando...' : 'Guardar'}
            </button>

            {firebaseConfigurado && auth && (
              <button
                type="button"
                onClick={() => signOut(auth!)}
                aria-label="Cerrar sesión"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:text-red-500"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-4 p-4">
        {!firebaseConfigurado && (
          <div className="rounded-2xl border border-[#FACC15]/50 bg-[#FEF9C3]/20 p-3.5 text-xs">
            <strong>Modo demo local:</strong> todavía faltan las variables de{' '}
            <code>VITE_FIREBASE_*</code>. Los cambios se guardan solo en este navegador hasta que
            conectemos Firebase.
          </div>
        )}

        {saveMsg && (
          <div className="flex items-center gap-2 rounded-2xl bg-emerald-600/15 px-4 py-3 text-xs font-bold text-emerald-500">
            <Check className="h-4 w-4" />
            {saveMsg}
          </div>
        )}

        {saveError && (
          <div className="rounded-2xl bg-red-500/15 px-4 py-3 text-xs font-bold text-red-500">
            {saveError}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('productos')}
            className={`rounded-xl px-4 py-2 text-xs font-extrabold ${
              tab === 'productos'
                ? 'bg-[#1E3A8A] text-[#FACC15]'
                : 'border border-[var(--border)] bg-[var(--card)] text-[var(--muted)]'
            }`}
          >
            Productos ({data?.productos.length ?? 0})
          </button>
          <button
            type="button"
            onClick={() => setTab('marca')}
            className={`rounded-xl px-4 py-2 text-xs font-extrabold ${
              tab === 'marca'
                ? 'bg-[#1E3A8A] text-[#FACC15]'
                : 'border border-[var(--border)] bg-[var(--card)] text-[var(--muted)]'
            }`}
          >
            Datos, Logo y Banner
          </button>
        </div>

        {!data ? (
          <p className="text-xs text-[var(--muted)]">Cargando datos...</p>
        ) : tab === 'marca' ? (
          <div className="space-y-4 rounded-3xl border border-[var(--border)] bg-[var(--card)] p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold">Nombre de la herrería</label>
                <input
                  type="text"
                  value={data.marca.nombre}
                  onChange={(e) =>
                    setData({ ...data, marca: { ...data.marca, nombre: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-[#1E3A8A]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold">WhatsApp (ej: 5491156199449)</label>
                <input
                  type="text"
                  value={data.marca.whatsapp}
                  onChange={(e) =>
                    setData({ ...data, marca: { ...data.marca, whatsapp: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-[#1E3A8A]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold">Ubicación</label>
                <input
                  type="text"
                  value={data.marca.ubicacion}
                  onChange={(e) =>
                    setData({ ...data, marca: { ...data.marca, ubicacion: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-[#1E3A8A]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold">Dirección / Modalidad</label>
                <input
                  type="text"
                  value={data.marca.direccion}
                  onChange={(e) =>
                    setData({ ...data, marca: { ...data.marca, direccion: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-[#1E3A8A]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold">Instagram URL</label>
                <input
                  type="text"
                  value={data.marca.instagram}
                  onChange={(e) =>
                    setData({ ...data, marca: { ...data.marca, instagram: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-[#1E3A8A]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold">Facebook URL</label>
                <input
                  type="text"
                  value={data.marca.facebook}
                  onChange={(e) =>
                    setData({ ...data, marca: { ...data.marca, facebook: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-[#1E3A8A]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold">Frase corta (tagline)</label>
              <input
                type="text"
                value={data.marca.tagline}
                onChange={(e) =>
                  setData({ ...data, marca: { ...data.marca, tagline: e.target.value } })
                }
                className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-[#1E3A8A]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold">Descripción</label>
              <textarea
                rows={3}
                value={data.marca.descripcion}
                onChange={(e) =>
                  setData({ ...data, marca: { ...data.marca, descripcion: e.target.value } })
                }
                className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-[#1E3A8A]"
              />
            </div>

            {/* Banner y Logo */}
            <div className="grid gap-4 border-t border-[var(--border)] pt-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="block text-xs font-bold">Foto de Banner horizontal</label>
                <div className="flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1E3A8A] px-3.5 py-2 text-xs font-bold text-[#FACC15]">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingKey === 'banner' ? 'Subiendo...' : 'Subir foto'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        abrirRecortador(
                          e.target.files?.[0],
                          'banner',
                          1200,
                          675,
                          'Banner horizontal (16:9)',
                          (url) => setData({ ...data, marca: { ...data.marca, bannerUrl: url } }),
                        );
                        e.currentTarget.value = '';
                      }}
                    />
                  </label>
                  <span className="text-[11px] text-[var(--muted)]">
                    {cloudinaryConfigurado ? 'Cloudinary listo' : 'o pegá una URL'}
                  </span>
                </div>
                <input
                  type="text"
                  value={data.marca.bannerUrl ?? ''}
                  onChange={(e) =>
                    setData({ ...data, marca: { ...data.marca, bannerUrl: e.target.value } })
                  }
                  placeholder="https://... (opcional)"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold">Logo circular</label>
                <div className="flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1E3A8A] px-3.5 py-2 text-xs font-bold text-[#FACC15]">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingKey === 'logo' ? 'Subiendo...' : 'Subir logo'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        abrirRecortador(
                          e.target.files?.[0],
                          'logo',
                          400,
                          400,
                          'Logo circular',
                          (url) => setData({ ...data, marca: { ...data.marca, logoUrl: url } }),
                          true,
                        );
                        e.currentTarget.value = '';
                      }}
                    />
                  </label>
                  <span className="text-[11px] text-[var(--muted)]">
                    {cloudinaryConfigurado ? 'Cloudinary listo' : 'o pegá una URL'}
                  </span>
                </div>
                <input
                  type="text"
                  value={data.marca.logoUrl ?? ''}
                  onChange={(e) =>
                    setData({ ...data, marca: { ...data.marca, logoUrl: e.target.value } })
                  }
                  placeholder="https://... (opcional)"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs outline-none"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              onClick={abrirNuevoProducto}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1E3A8A] px-4 py-2.5 text-xs font-extrabold text-[#FACC15] shadow"
            >
              <Plus className="h-4 w-4" />
              Agregar nuevo producto
            </button>

            {/* LISTA COMPACTA DE PRODUCTOS */}
            <div className="divide-y divide-[var(--border)] overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)]">
              {data.productos.map((prod, idx) => {
                const catNombre =
                  CATEGORIES.find((c) => c.id === prod.category)?.label ?? prod.category;
                return (
                  <div
                    key={prod.id}
                    className="flex items-center justify-between gap-3 p-3 sm:px-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-14 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)]">
                        {prod.image ? (
                          <img
                            src={optimizarUrlCloudinary(prod.image, 200)}
                            alt={prod.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="h-5 w-5 text-[var(--muted)]" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-xs font-extrabold text-[var(--text)] sm:text-sm">
                          {prod.name}
                        </p>
                        <p className="truncate text-[11px] text-[var(--muted)]">
                          {catNombre} · {prod.specLabel}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => abrirEditarProducto(idx)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-bold text-[var(--text)] hover:border-[#1E3A8A]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Editar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => removeProduct(idx)}
                        aria-label={`Eliminar ${prod.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:border-red-500 hover:text-red-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* MODAL AGREGAR / EDITAR PRODUCTO */}
      {editandoProducto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editandoProducto.index === null ? 'Agregar nuevo producto' : 'Editar producto'}
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setEditandoProducto(null)}
        >
          <form
            onSubmit={confirmarProducto}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-[var(--border)] bg-[var(--card)] p-5 text-[var(--text)] shadow-2xl sm:rounded-3xl"
          >
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h2 className="text-base font-extrabold">
                {editandoProducto.index === null ? 'Agregar nuevo producto' : 'Editar producto'}
              </h2>
              <button
                type="button"
                onClick={() => setEditandoProducto(null)}
                aria-label="Cerrar"
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--bg)] text-[var(--muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row">
              {/* Foto + Subir / URL */}
              <div className="w-full shrink-0 space-y-2 sm:w-44">
                <div className="flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg)]">
                  {editandoProducto.draft.image ? (
                    <img
                      src={optimizarUrlCloudinary(editandoProducto.draft.image, 400)}
                      alt={editandoProducto.draft.name || 'Vista previa'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="h-8 w-8 text-[var(--muted)]" />
                  )}
                </div>

                <label className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#1E3A8A] py-2 text-xs font-bold text-[#FACC15]">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingKey === 'draft' ? 'Subiendo...' : 'Subir foto'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      abrirRecortador(
                        e.target.files?.[0],
                        'draft',
                        960,
                        1200,
                        editandoProducto.draft.name || 'Nuevo producto',
                        (url) =>
                          setEditandoProducto((prev) =>
                            prev ? { ...prev, draft: { ...prev.draft, image: url } } : null,
                          ),
                      );
                      e.currentTarget.value = '';
                    }}
                  />
                </label>

                <input
                  type="text"
                  value={editandoProducto.draft.image ?? ''}
                  onChange={(e) =>
                    setEditandoProducto({
                      ...editandoProducto,
                      draft: { ...editandoProducto.draft, image: e.target.value },
                    })
                  }
                  placeholder="o pegá una URL"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-[11px] outline-none"
                />

                {/* Galería de fotos extra */}
                <div className="border-t border-[var(--border)] pt-2">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[var(--muted)]">
                      Fotos extra ({editandoProducto.draft.images?.length ?? 0})
                    </span>
                    <label className="cursor-pointer text-[11px] font-extrabold text-[#FACC15] hover:underline">
                      {uploadingKey === 'draft-extra' ? 'Subiendo...' : '+ Sumar foto'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          abrirRecortador(
                            e.target.files?.[0],
                            'draft-extra',
                            960,
                            1200,
                            `${editandoProducto.draft.name || 'Producto'} (extra)`,
                            (url) =>
                              setEditandoProducto((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      draft: {
                                        ...prev.draft,
                                        images: [...(prev.draft.images ?? []), url],
                                      },
                                    }
                                  : null,
                              ),
                          );
                          e.currentTarget.value = '';
                        }}
                      />
                    </label>
                  </div>

                  {(editandoProducto.draft.images?.length ?? 0) > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {editandoProducto.draft.images?.map((extraUrl, i) => (
                        <div
                          key={extraUrl + i}
                          className="relative h-12 w-10 overflow-hidden rounded-lg border border-[var(--border)]"
                        >
                          <img
                            src={optimizarUrlCloudinary(extraUrl, 200)}
                            alt={`Extra ${i + 1}`}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setEditandoProducto((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      draft: {
                                        ...prev.draft,
                                        images: (prev.draft.images ?? []).filter((_, j) => j !== i),
                                      },
                                    }
                                  : null,
                              )
                            }
                            aria-label="Quitar foto extra"
                            className="absolute top-0.5 right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-black/75 text-[9px] text-white"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Campos */}
              <div className="flex-1 space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-bold text-[var(--muted)]">
                      Nombre del producto
                    </label>
                    <input
                      type="text"
                      required
                      value={editandoProducto.draft.name}
                      onChange={(e) =>
                        setEditandoProducto({
                          ...editandoProducto,
                          draft: { ...editandoProducto.draft, name: e.target.value },
                        })
                      }
                      placeholder="Ej: Portón Corredizo Moderno"
                      className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold outline-none focus:border-[#1E3A8A]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[var(--muted)]">
                      Categoría
                    </label>
                    <select
                      value={editandoProducto.draft.category}
                      onChange={(e) =>
                        setEditandoProducto({
                          ...editandoProducto,
                          draft: {
                            ...editandoProducto.draft,
                            category: e.target.value as Exclude<CategoryId, 'todo'>,
                          },
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs outline-none focus:border-[#1E3A8A]"
                    >
                      {CATEGORIES.filter((c) => c.id !== 'todo').map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[var(--muted)]">
                      Subtítulo corto
                    </label>
                    <input
                      type="text"
                      value={editandoProducto.draft.subtitle}
                      onChange={(e) =>
                        setEditandoProducto({
                          ...editandoProducto,
                          draft: { ...editandoProducto.draft, subtitle: e.target.value },
                        })
                      }
                      placeholder="Ej: Chapa 18 + guía"
                      className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[var(--muted)]">
                      Etiqueta técnica
                    </label>
                    <input
                      type="text"
                      value={editandoProducto.draft.specLabel}
                      onChange={(e) =>
                        setEditandoProducto({
                          ...editandoProducto,
                          draft: { ...editandoProducto.draft, specLabel: e.target.value },
                        })
                      }
                      placeholder="Ej: A medida · Apto motor"
                      className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[var(--muted)]">
                      Badge (opcional)
                    </label>
                    <input
                      type="text"
                      value={editandoProducto.draft.badge ?? ''}
                      onChange={(e) =>
                        setEditandoProducto({
                          ...editandoProducto,
                          draft: { ...editandoProducto.draft, badge: e.target.value },
                        })
                      }
                      placeholder="Ej: MÁS PEDIDO"
                      className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[var(--muted)]">
                    Descripción
                  </label>
                  <textarea
                    rows={3}
                    value={editandoProducto.draft.description}
                    onChange={(e) =>
                      setEditandoProducto({
                        ...editandoProducto,
                        draft: { ...editandoProducto.draft, description: e.target.value },
                      })
                    }
                    placeholder="Detalles de material, terminación, etc."
                    className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 flex gap-2.5 border-t border-[var(--border)] pt-4">
              <button
                type="button"
                onClick={() => setEditandoProducto(null)}
                className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] py-2.5 text-xs font-bold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1E3A8A] py-2.5 text-xs font-extrabold text-[#FACC15] shadow"
              >
                <Check className="h-4 w-4" />
                {editandoProducto.index === null ? 'Guardar nuevo producto' : 'Guardar cambios'}
              </button>
            </div>
          </form>
        </div>
      )}

      <RecortadorFotoModal
        file={recortePendiente?.file ?? null}
        targetWidth={recortePendiente?.targetWidth ?? 960}
        targetHeight={recortePendiente?.targetHeight ?? 1200}
        titulo={recortePendiente?.titulo ?? ''}
        circular={recortePendiente?.circular}
        onCancel={() => setRecortePendiente(null)}
        onConfirm={handleUploadBlob}
      />
    </div>
  );
}
