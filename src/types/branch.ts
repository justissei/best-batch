/**
 * Definisi tipe data cabang BEST BATCH.
 * Digunakan oleh: src/data/branches.ts, src/hooks/useBranch.ts,
 * src/components/branches/*, src/components/reservation/ReservationForm.tsx
 */
export interface Branch {
  id: string;
  name: string;
  slug: string;
  address: string;
  mapsUrl: string;
  whatsapp: string;
  openingHours: string;
  hoursDetail: {
    id: string[];
    en: string[];
  };
  note?: {
    id: string;
    en: string;
  };
  facilities: {
    id: string[];
    en: string[];
  };
  image: string;
}

export interface ReviewItem {
  id: string;
  customerName: string;
  branchId: string;
  rating: number;
  comment: {
    id: string;
    en: string;
  };
  date: string;
}