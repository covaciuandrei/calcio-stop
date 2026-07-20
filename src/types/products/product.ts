import { Badge } from '../badges/badge';
import { KitType } from '../kittypes/kittype';
import { Nameset } from '../namesets/nameset';
import { Team } from '../teams/team';

export enum ProductType {
  SHIRT = 'shirt',
  SHORTS = 'shorts',
  KID_KIT = 'kid kit',
  ADULT_KIT = 'adult kit',
}

// size string unions
export type AdultSize = 'S' | 'M' | 'L' | 'XL' | 'XXL';
export type KidSize = '22' | '24' | '26' | '28';

export interface ProductSizeQuantity {
  size: AdultSize | KidSize | string;
  quantity: number;
}

export interface ProductImage {
  id: string;
  productId: string;
  imageUrl: string; // Legacy field, kept for backwards compatibility
  thumbnailUrl: string;
  mediumUrl: string;
  largeUrl: string;
  altText?: string;
  isPrimary: boolean;
  displayOrder: number;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  type: ProductType;
  sizes: ProductSizeQuantity[]; // list of sizes + quantities
  namesetId: string | null; // reference to nameset, null if no nameset
  teamId: string | null; // reference to team, null if no team
  kitTypeId: string; // reference to kit type (required, defaults to '1st Kit')
  badgeId: string | null; // reference to badge, null if no badge
  price: number; // default price per unit
  olxLink?: string | null; // OLX listing URL
  location?: string | null; // location where the product is stored
  isOnSale?: boolean; // whether the product is on sale
  salePrice?: number | null; // special sale price (only used when isOnSale is true)
  trackStockAlerts?: boolean; // include in low/out-of-stock alerts (default true; turn off to ignore in alerts)
  createdAt: string; // ISO date string
  images?: ProductImage[]; // product images
  nameset?: Nameset | null; // full nameset object (fetched in same request)
  team?: Team | null; // full team object (fetched in same request)
  kitType?: KitType | null; // full kit type object (fetched in same request)
  badge?: Badge | null; // full badge object (fetched in same request)
}
