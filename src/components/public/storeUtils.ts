import { Badge, KitType, Nameset, Product, Team } from '../../types';
import { getKitTypeInfo, getNamesetInfo, getTeamInfo } from '../../utils/utils';

export type StockStatus = 'in' | 'low' | 'out';

const titleCase = (value: string): string => (value ? value.replace(/\b\w/g, (c) => c.toUpperCase()) : value);

export const formatRON = (n: number): string => {
  const rounded = Math.round((n + Number.EPSILON) * 100) / 100;
  const hasDecimals = rounded % 1 !== 0;
  return `${rounded.toLocaleString('en-US', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  })} RON`;
};

export const productTotalQty = (product: Product): number =>
  product.sizes.reduce((sum, s) => sum + (s.quantity || 0), 0);

export const stockFromQty = (qty: number): StockStatus => (qty <= 0 ? 'out' : qty <= 2 ? 'low' : 'in');

export const stockLabel = (status: StockStatus): string =>
  status === 'out' ? 'Sold out' : status === 'low' ? 'Low stock' : 'In stock';

const pickImage = (
  images: { thumbnailUrl?: string; mediumUrl?: string; largeUrl?: string; imageUrl?: string; isPrimary?: boolean }[]
): string | undefined => {
  if (!images || images.length === 0) return undefined;
  const primary = images.find((i) => i.isPrimary) || images[0];
  return primary.mediumUrl || primary.thumbnailUrl || primary.imageUrl || primary.largeUrl;
};

export const productPrimaryImage = (product: Product): string | undefined => pickImage(product.images || []);

export const badgePrimaryImage = (badge: Badge): string | undefined => pickImage(badge.images || []);

export interface ProductCardVM {
  id: string;
  href: string;
  team: string;
  title: string;
  chips: string[];
  image?: string;
  price: number;
  isOnSale: boolean;
  salePrice: number | null;
  discountPct: number;
  stock: StockStatus;
}

export const buildProductVM = (
  p: Product,
  teams: Team[],
  archivedTeams: Team[],
  namesets: Nameset[],
  archivedNamesets: Nameset[],
  kitTypes: KitType[],
  archivedKitTypes: KitType[]
): ProductCardVM => {
  const team = getTeamInfo(p.teamId, teams, archivedTeams);
  const ns = getNamesetInfo(p.namesetId, namesets, archivedNamesets);
  const kit = getKitTypeInfo(p.kitTypeId, kitTypes, archivedKitTypes);
  const typeLabel = titleCase(p.type);
  const kitLabel = kit && kit !== '-' ? kit : '';
  const composed = [kitLabel, typeLabel].filter(Boolean).join(' ');
  const title = (p.name && p.name.trim()) || composed || typeLabel || 'Football Shirt';

  const chips: string[] = [];
  if (ns.season && ns.season !== '-') chips.push(ns.season);
  if (ns.playerName && ns.playerName !== '-') {
    chips.push(ns.number > 0 ? `${ns.playerName} #${ns.number}` : ns.playerName);
  }
  if (kitLabel && !title.toLowerCase().includes(kitLabel.toLowerCase())) chips.push(kitLabel);

  const isOnSale = !!p.isOnSale && !!p.salePrice;
  const salePrice = p.salePrice ?? null;
  const discountPct =
    isOnSale && salePrice != null && p.price > 0 ? Math.round(((p.price - salePrice) / p.price) * 100) : 0;

  return {
    id: p.id,
    href: `/products/${p.id}`,
    team: team && team !== '-' ? team : 'Calcio Stop',
    title,
    chips: chips.slice(0, 2),
    image: productPrimaryImage(p),
    price: p.price,
    isOnSale,
    salePrice,
    discountPct,
    stock: stockFromQty(productTotalQty(p)),
  };
};

export interface BadgeCardVM {
  id: string;
  href: string;
  name: string;
  season: string;
  image?: string;
  price: number;
  stock: StockStatus;
}

export const buildBadgeVM = (b: Badge): BadgeCardVM => ({
  id: b.id,
  href: `/badges/${b.id}`,
  name: b.name,
  season: b.season,
  image: badgePrimaryImage(b),
  price: b.price,
  stock: stockFromQty(b.quantity),
});
