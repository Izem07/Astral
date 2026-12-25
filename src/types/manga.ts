export type FormatType = 'Paperback' | 'Hardcover' | 'Deluxe' | 'Box Set' | 'Digital';

export type StockStatus = 'In Stock' | 'Low Stock' | 'Backordered' | 'Pre-order' | 'Out of Print';

export interface StoreListing {
  storeId: string;
  storeName: string;
  storeType: 'official' | 'specialty' | 'digital';
  price: number;
  msrp: number;
  discountPercent: number;
  stock: StockStatus;
  url: string;
  shippingNote?: string;
}

export interface PricePoint {
  date: string;
  price: number;
  storeName: string;
}

export interface MangaVolume {
  id: string;
  seriesId: string;
  title: string;
  volumeNumber?: number;
  format: FormatType;
  isbn13: string;
  msrp: number;
  currentBestPrice: number;
  historicalLow: number;
  historicalLowDate: string;
  isHistoricalLow: boolean;
  discountPercent: number;
  listings: StoreListing[];
  priceHistory: PricePoint[];
}

export interface MangaSeries {
  id: string;
  slug: string;
  title: string;
  japaneseTitle: string;
  author: string;
  publisher: string;
  genres: string[];
  status: 'Ongoing' | 'Completed';
  totalVolumes: number;
  coverUrl: string;
  synopsis: string;
  volumes: MangaVolume[];
}
