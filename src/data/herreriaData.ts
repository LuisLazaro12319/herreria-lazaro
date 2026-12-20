export type CategoryId =
  | 'todo'
  | 'corredizos'
  | 'levadizos'
  | 'rejas-frente'
  | 'ventanas'
  | 'puertas';

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<CategoryId, 'todo'>;
  tags: CategoryId[];
  price: number;
  oldPrice?: number;
  badge?: string;
  badgeTone?: 'blue' | 'yellow' | 'dark';
  image?: string;
  specLabel: string;
  description: string;
  rating: string;
}

export interface BagItem {
  key: string;
  product: Product;
  quantity: number;
  medidas?: string;
}

export const WHATSAPP_NUMBER = '5491156199449';

export const MARCA_HERRERIA = {
  nombre: 'Herrería Lázaro',
  ubicacion: 'Buenos Aires, Argentina',
  direccion: 'Taller propio · Envíos y colocación',
  horario: 'Lun a Sáb · 8:30 AM - 6:30 PM',
  tagline: 'Portones, rejas y trabajos a medida en hierro reforzado',
  descripcion:
    'Fabricación e instalación de portones corredizos, levadizos, rejas de frente, rejas para ventanas y puertas de seguridad. Presupuestos a medida directos por WhatsApp.',
  instagram: 'https://www.instagram.com/',
  facebook: 'https://www.facebook.com/',
};

export const CATEGORIES: Array<{ id: CategoryId; label: string }> = [
  { id: 'todo', label: 'Todos' },
  { id: 'corredizos', label: 'Portones Corredizos' },
  { id: 'levadizos', label: 'Portones Levadizos' },
  { id: 'rejas-frente', label: 'Rejas de Frente' },
  { id: 'ventanas', label: 'Rejas Ventana' },
  { id: 'puertas', label: 'Puertas & Medida' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'porton-corredizo-ciego',
    name: 'Portón Corredizo Chapa Ciega Reforzado',
    subtitle: 'Chapa calibre 18 + guía y rodamientos',
    category: 'corredizos',
    tags: ['todo', 'corredizos'],
    price: 680000,
    oldPrice: 760000,
    badge: 'MÁS PEDIDO',
    badgeTone: 'yellow',
    specLabel: 'A medida · Apto motor',
    description:
      'Portón corredizo fabricado en caño estructural reforzado con chapa plegada calibre 18, carro con rulemanes blindados y antióxido industrial.',
    rating: '5.0',
  },
  {
    id: 'porton-corredizo-listones',
    name: 'Portón Corredizo Estilo Listones Moderno',
    subtitle: 'Tubos horizontales + puerta peatonal',
    category: 'corredizos',
    tags: ['todo', 'corredizos', 'puertas'],
    price: 740000,
    badge: 'MODERNO',
    badgeTone: 'blue',
    specLabel: 'A medida · Con puerta',
    description:
      'Diseño contemporáneo con listones horizontales espaciados, puerta de acceso integrada con cerradura doble paleta y terminación en pintura sintética o epoxi.',
    rating: '4.9',
  },
  {
    id: 'porton-levadizo-contrapeso',
    name: 'Portón Levadizo Automático / Manual',
    subtitle: 'Sistema a contrapeso + marco pesado',
    category: 'levadizos',
    tags: ['todo', 'levadizos'],
    price: 890000,
    oldPrice: 980000,
    badge: 'AUTOMATIZABLE',
    badgeTone: 'yellow',
    specLabel: 'Instalación disponible',
    description:
      'Portón levadizo balanceado de apertura suave, ideal para garages sin espacio lateral. Listo para motor central o lateral con control remoto.',
    rating: '5.0',
  },
  {
    id: 'reja-frente-minimalista',
    name: 'Reja de Frente Horizontal por Metro',
    subtitle: 'Caño estructural 40x20 + planchuela',
    category: 'rejas-frente',
    tags: ['todo', 'rejas-frente'],
    price: 145000,
    badge: 'POR METRO',
    badgeTone: 'blue',
    specLabel: 'Precio ref. x metro lineal',
    description:
      'Reja perimetral de frente con líneas rectas modernas, soldadura reforzada y tratamiento antióxido. Se fabrica a la medida exacta de tu frente.',
    rating: '4.9',
  },
  {
    id: 'reja-frente-clasica-lanzas',
    name: 'Reja de Frente Clásica Hierro Macizo',
    subtitle: 'Hierro redondo 12mm / cuadrado + puntas',
    category: 'rejas-frente',
    tags: ['todo', 'rejas-frente'],
    price: 158000,
    specLabel: 'Hierro macizo · Antióxido',
    description:
      'Reja tradicional de alta seguridad en hierro macizo, resistente a impactos y con terminación lista para amurar o atornillar.',
    rating: '4.8',
  },
  {
    id: 'reja-ventana-seguridad',
    name: 'Reja para Ventana Reforzada',
    subtitle: 'Hierro macizo + marco perimetral',
    category: 'ventanas',
    tags: ['todo', 'ventanas'],
    price: 95000,
    oldPrice: 112000,
    badge: 'OFERTA',
    badgeTone: 'yellow',
    specLabel: 'Medida estándar o a pedido',
    description:
      'Reja de seguridad para ventanas de frente o patio, soldada con marco de planchuela y barras macizas cada 12 cm.',
    rating: '4.9',
  },
  {
    id: 'puerta-reja-seguridad',
    name: 'Puerta Reja de Seguridad Reforzada',
    subtitle: 'Cerradura Acytra + pasadores y bisagras',
    category: 'puertas',
    tags: ['todo', 'puertas', 'rejas-frente'],
    price: 235000,
    badge: 'SEGURIDAD',
    badgeTone: 'dark',
    specLabel: 'Lista para colocar',
    description:
      'Puerta reja con marco reforzado, bisagras munición de alta resistencia, cerradura de seguridad y protección contra palancas.',
    rating: '5.0',
  },
  {
    id: 'porton-doble-hoja-abrir',
    name: 'Portón Doble Hoja de Abrir',
    subtitle: 'Chapa y reja combinada + cerrojos',
    category: 'puertas',
    tags: ['todo', 'puertas', 'corredizos'],
    price: 590000,
    specLabel: 'A medida · Con cerrojos',
    description:
      'Portón batiente de dos hojas con parte inferior ciega y superior en reja, ideal para entradas amplias de viviendas o quintas.',
    rating: '4.8',
  },
];

export function formatARS(amount: number): string {
  return `$${Math.round(amount).toLocaleString('es-AR')}`;
}
