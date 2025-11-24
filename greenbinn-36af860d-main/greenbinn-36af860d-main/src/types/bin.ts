export type BinType = "plastic" | "paper" | "metal" | "organic";
export type BinStatus = "empty" | "low" | "medium" | "high" | "full";

export interface Bin {
  id: string;
  type: BinType;
  fillLevel: number; // 0-100
  status: BinStatus;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  lastEmptied: Date;
  capacity: number; // in liters
}

export interface Collection {
  id: string;
  binId: string;
  binType: BinType;
  collectedAt: Date;
  collectorId: string;
  collectorName: string;
  amount: number; // liters collected
  fillLevelBefore: number; // percentage before collection
  location: string;
}
