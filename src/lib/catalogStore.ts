import { doc, getDoc, runTransaction } from 'firebase/firestore';
import {
  MARCA_HERRERIA,
  PRODUCTS,
  WHATSAPP_NUMBER,
  type Product,
} from '../data/herreriaData';
import { db, firebaseConfigurado } from './firebase';

export interface MarcaData {
  nombre: string;
  ubicacion: string;
  direccion: string;
  horario: string;
  tagline: string;
  descripcion: string;
  whatsapp: string;
  instagram: string;
  facebook: string;
  bannerUrl?: string;
  logoUrl?: string;
}

export interface CatalogoData {
  marca: MarcaData;
  productos: Product[];
}

const CACHE_KEY = 'herreria.catalogo.v1';
const TTL_MS = 5 * 60 * 1000; // 5 minutos para cuidar lecturas de Firestore
const MAX_DOC_BYTES = 900 * 1024; // Aviso antes del límite de 1 MiB de Firestore

export const CATALOGO_DEFAULT: CatalogoData = {
  marca: {
    ...MARCA_HERRERIA,
    whatsapp: WHATSAPP_NUMBER,
    bannerUrl: '',
    logoUrl: '',
  },
  productos: PRODUCTS,
};

function leerCache(): { ts: number; data: CatalogoData } | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { ts: number; data: CatalogoData };
    if (parsed?.data?.productos && parsed?.data?.marca) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function guardarCache(data: CatalogoData) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    // Sin espacio o bloqueado.
  }
}

/**
 * Lee todo el catálogo desde un único documento (catalogo/principal) con caché
 * de 5 minutos en localStorage y getDoc (1 lectura por visita).
 */
export async function leerCatalogo(): Promise<CatalogoData> {
  const cached = leerCache();
  if (cached && Date.now() - cached.ts < TTL_MS) {
    return cached.data;
  }

  if (!firebaseConfigurado || !db) {
    return cached?.data ?? CATALOGO_DEFAULT;
  }

  try {
    const snap = await getDoc(doc(db, 'catalogo', 'principal'));
    if (snap.exists()) {
      const remote = snap.data() as Partial<CatalogoData>;
      const merged: CatalogoData = {
        marca: { ...CATALOGO_DEFAULT.marca, ...(remote.marca ?? {}) },
        productos:
          Array.isArray(remote.productos) && remote.productos.length > 0
            ? remote.productos
            : CATALOGO_DEFAULT.productos,
      };
      guardarCache(merged);
      return merged;
    }
    return cached?.data ?? CATALOGO_DEFAULT;
  } catch {
    return cached?.data ?? CATALOGO_DEFAULT;
  }
}

/**
 * Lectura en vivo (sin caché) para el panel /admin.
 */
export async function leerCatalogoAdmin(): Promise<CatalogoData> {
  if (!firebaseConfigurado || !db) {
    return leerCache()?.data ?? CATALOGO_DEFAULT;
  }

  const snap = await getDoc(doc(db, 'catalogo', 'principal'));
  if (!snap.exists()) {
    return CATALOGO_DEFAULT;
  }
  const remote = snap.data() as Partial<CatalogoData>;
  return {
    marca: { ...CATALOGO_DEFAULT.marca, ...(remote.marca ?? {}) },
    productos:
      Array.isArray(remote.productos) && remote.productos.length > 0
        ? remote.productos
        : CATALOGO_DEFAULT.productos,
  };
}

/**
 * Guarda cambios del panel /admin usando transacción, verifica el límite de 900 KB
 * y actualiza al instante la caché del navegador.
 */
export async function guardarCatalogoAdmin(data: CatalogoData): Promise<void> {
  const bytes = new Blob([JSON.stringify(data)]).size;
  if (bytes > MAX_DOC_BYTES) {
    throw new Error(
      `El catálogo supera el límite seguro (${Math.round(bytes / 1024)} KB / 900 KB máx.).`,
    );
  }

  if (!firebaseConfigurado || !db) {
    guardarCache(data);
    return;
  }

  const ref = doc(db, 'catalogo', 'principal');
  await runTransaction(db, async (tx) => {
    tx.set(ref, data);
  });

  guardarCache(data);
}
