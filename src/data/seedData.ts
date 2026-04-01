import { AppData } from '../types';

export function buildSeedData(): AppData {
  return {
    pricingTiers: [],
    clients: [],
    products: [],
    jobs: [],
    finishedGoodsStock: [],
    spareParts: [],
    materialReceipts: [],
    productionLogs: [],
    wasteEntries: [],
    paperLogs: [],
    dispatchRecords: [],
  };
}
