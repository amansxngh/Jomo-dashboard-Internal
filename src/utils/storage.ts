import { buildSeedData } from '../data/seedData';
import {
  AppData,
  DispatchRecord,
  JobCard,
  MaterialReceipt,
  PaperLog,
  ProductionLogEntry,
  WasteEntry,
} from '../types';
import { getToday } from './calculations';

const STORAGE_KEY = 'jomopak-dashboard-data-v4';

function normalizeJob(raw: any): JobCard {
  const code = raw.jobNumber ?? raw.id;
  return {
    id: code,
    jobNumber: code,
    createdAt: raw.createdAt ?? new Date(`${raw.jobDate ?? raw.date ?? getToday()}T08:00:00.000Z`).toISOString(),
    jobDate: raw.jobDate ?? raw.date ?? getToday(),
    dueDate: raw.dueDate ?? raw.jobDate ?? raw.date ?? getToday(),
    clientId: raw.clientId ?? '',
    pricingTierId: raw.pricingTierId ?? '',
    productId: raw.productId ?? '',
    customerName: raw.customerName ?? raw.customer ?? '',
    customerReference: raw.customerReference ?? '',
    productName: raw.productName ?? raw.product ?? '',
    description: raw.description ?? '',
    sizeSpec: raw.sizeSpec ?? raw.size ?? '',
    paperType: raw.paperType ?? '',
    gsm: raw.gsm ?? '',
    quantityPlanned: Number(raw.quantityPlanned ?? 0),
    quantityCompleted: Number(raw.quantityCompleted ?? 0),
    status: raw.status ?? 'Draft',
    artworkReceived: Boolean(raw.artworkReceived),
    proofSent: Boolean(raw.proofSent),
    approvalStatus: raw.approvalStatus ?? 'Not Sent',
    approvalDate: raw.approvalDate ?? '',
    changesRequested: raw.changesRequested ?? '',
    artworkNotes: raw.artworkNotes ?? '',
    reserveFromStock: Boolean(raw.reserveFromStock),
    reservedFinishedGoodsStockId: raw.reservedFinishedGoodsStockId ?? '',
    reservedFinishedGoodsStockNumber: raw.reservedFinishedGoodsStockNumber ?? '',
    reservedQuantity: Number(raw.reservedQuantity ?? 0),
    stockReservationStatus: raw.stockReservationStatus ?? 'Not Checked',
    dispatchStatus: raw.dispatchStatus ?? '',
    qualityNotes: raw.qualityNotes ?? '',
    notes: raw.notes ?? '',
    fscRelated: Boolean(raw.fscRelated),
  };
}

function normalizeMaterialReceipt(raw: any): MaterialReceipt {
  const code = raw.receiptNumber ?? raw.id ?? '';
  return {
    id: code,
    receiptNumber: code,
    createdAt: raw.createdAt ?? new Date(`${raw.receivedDate ?? getToday()}T08:00:00.000Z`).toISOString(),
    receivedDate: raw.receivedDate ?? getToday(),
    supplierName: raw.supplierName ?? '',
    supplierBatchNumber: raw.supplierBatchNumber ?? '',
    internalRollCode: raw.internalRollCode ?? raw.paperCode ?? '',
    paperType: raw.paperType ?? '',
    gsm: raw.gsm ?? '',
    width: raw.width ?? '',
    quantityReceived: Number(raw.quantityReceived ?? 0),
    quantityUnit: raw.quantityUnit ?? 'kg',
    fscClaimType: raw.fscClaimType ?? (raw.fscRelated ? 'FSC Mix' : 'None'),
    supplierCertificateCode: raw.supplierCertificateCode ?? '',
    invoiceReference: raw.invoiceReference ?? '',
    storageLocation: raw.storageLocation ?? '',
    inspectionNotes: raw.inspectionNotes ?? '',
    fscRelated: Boolean(raw.fscRelated),
  };
}

function normalizeProductionLog(raw: any): ProductionLogEntry {
  const code = raw.logNumber ?? raw.id ?? '';
  return {
    id: code,
    logNumber: code,
    createdAt: raw.createdAt ?? new Date(`${raw.logDate ?? getToday()}T08:00:00.000Z`).toISOString(),
    logDate: raw.logDate ?? getToday(),
    logType: raw.logType ?? 'Bag Making',
    jobId: raw.jobId ?? '',
    jobNumber: raw.jobNumber ?? raw.jobId ?? '',
    customerName: raw.customerName ?? '',
    operatorName: raw.operatorName ?? raw.enteredBy ?? '',
    machine: raw.machine ?? '',
    sourceMaterialId: raw.sourceMaterialId ?? '',
    sourceMaterialCode: raw.sourceMaterialCode ?? raw.paperCode ?? '',
    setupTimeMinutes: Number(raw.setupTimeMinutes ?? 0),
    notes: raw.notes ?? '',
    operatorSignature: raw.operatorSignature ?? '',
    fscRelated: Boolean(raw.fscRelated),
    rollCode: raw.rollCode ?? '',
    height: raw.height ?? '',
    gusset: raw.gusset ?? '',
    handleType: raw.handleType ?? '',
    goodBags: Number(raw.goodBags ?? 0),
    rejectBags: Number(raw.rejectBags ?? 0),
    heightChange: raw.heightChange ?? '',
    printingMethod: raw.printingMethod ?? '',
    bagSize: raw.bagSize ?? raw.sizeSpec ?? '',
    numberOfColors: Number(raw.numberOfColors ?? 0),
    quantityPrinted: Number(raw.quantityPrinted ?? 0),
    materialSourceCode: raw.materialSourceCode ?? '',
    rollWidth: raw.rollWidth ?? '',
    metersKgPrinted: Number(raw.metersKgPrinted ?? 0),
    rejectMetersKg: Number(raw.rejectMetersKg ?? 0),
    parentRollCode: raw.parentRollCode ?? '',
    parentWidth: raw.parentWidth ?? '',
    targetChildWidth: raw.targetChildWidth ?? '',
    numberOfChildRolls: Number(raw.numberOfChildRolls ?? 0),
    childDiameter: raw.childDiameter ?? '',
    totalWasteKg: Number(raw.totalWasteKg ?? 0),
    bladeChange: raw.bladeChange ?? '',
  };
}

function normalizeWaste(raw: any): WasteEntry {
  const code = raw.wasteNumber ?? raw.id;
  return {
    id: code,
    wasteNumber: code,
    createdAt: raw.createdAt ?? new Date(`${raw.wasteDate ?? raw.date ?? getToday()}T08:00:00.000Z`).toISOString(),
    wasteDate: raw.wasteDate ?? raw.date ?? getToday(),
    jobId: raw.jobId ?? '',
    jobNumber: raw.jobNumber ?? raw.jobId ?? '',
    customerName: raw.customerName ?? '',
    productName: raw.productName ?? '',
    productionLogId: raw.productionLogId ?? '',
    productionLogNumber: raw.productionLogNumber ?? '',
    wasteQuantity: Number(raw.wasteQuantity ?? raw.wasteQty ?? 0),
    wasteUnit: raw.wasteUnit ?? 'kg',
    wasteReason: raw.wasteReason ?? 'Other',
    notes: raw.notes ?? '',
    enteredBy: raw.enteredBy ?? '',
    fscRelated: Boolean(raw.fscRelated),
  };
}

function normalizePaper(raw: any): PaperLog {
  const code = raw.paperLogNumber ?? raw.id;
  return {
    id: code,
    paperLogNumber: code,
    createdAt: raw.createdAt ?? new Date(`${raw.logDate ?? raw.date ?? getToday()}T08:00:00.000Z`).toISOString(),
    logDate: raw.logDate ?? raw.date ?? getToday(),
    jobId: raw.jobId ?? '',
    jobNumber: raw.jobNumber ?? raw.jobId ?? '',
    customerName: raw.customerName ?? '',
    materialReceiptId: raw.materialReceiptId ?? '',
    materialReceiptNumber: raw.materialReceiptNumber ?? '',
    paperType: raw.paperType ?? '',
    gsm: raw.gsm ?? '',
    width: raw.width ?? '',
    quantityUsed: Number(raw.quantityUsed ?? raw.qtyUsed ?? 0),
    quantityUnit: raw.quantityUnit ?? 'kg',
    paperCode: raw.paperCode ?? '',
    notes: raw.notes ?? '',
    fscRelated: Boolean(raw.fscRelated),
  };
}

function normalizeDispatch(raw: any): DispatchRecord {
  const code = raw.dispatchNumber ?? raw.id ?? '';
  return {
    id: code,
    dispatchNumber: code,
    createdAt: raw.createdAt ?? new Date(`${raw.dispatchDate ?? getToday()}T08:00:00.000Z`).toISOString(),
    dispatchDate: raw.dispatchDate ?? getToday(),
    jobId: raw.jobId ?? '',
    jobNumber: raw.jobNumber ?? raw.jobId ?? '',
    customerName: raw.customerName ?? '',
    finishedGoodsStockId: raw.finishedGoodsStockId ?? '',
    finishedGoodsStockNumber: raw.finishedGoodsStockNumber ?? '',
    quantityDispatched: Number(raw.quantityDispatched ?? 0),
    quantityUnit: raw.quantityUnit ?? 'units',
    labelReference: raw.labelReference ?? '',
    deliveryReference: raw.deliveryReference ?? '',
    issueNotes: raw.issueNotes ?? '',
    fscRelated: Boolean(raw.fscRelated),
  };
}

export function saveData(key: string, data: unknown): void {
  localStorage.setItem(key, JSON.stringify(data));
}

export function getData<T>(key: string, fallback: T): T {
  const saved = localStorage.getItem(key);

  if (!saved) {
    return fallback;
  }

  try {
    return JSON.parse(saved) as T;
  } catch {
    return fallback;
  }
}

export function updateData<T extends { id: string }>(key: string, id: string, newData: Partial<T>): T[] {
  const current = getData<T[]>(key, []);
  const updated = current.map((item) => (item.id === id ? { ...item, ...newData } : item));
  saveData(key, updated);
  return updated;
}

export function loadAppData(): AppData {
  const saved =
    localStorage.getItem(STORAGE_KEY) ??
    localStorage.getItem('jomopak-dashboard-data-v2') ??
    localStorage.getItem('jomopak-dashboard-data-v1');

  if (!saved) {
    return buildSeedData();
  }

  try {
    const parsed = JSON.parse(saved) as Partial<AppData>;
    return {
      pricingTiers: parsed.pricingTiers ?? [],
      clients: parsed.clients ?? [],
      products: parsed.products ?? [],
      jobs: (parsed.jobs ?? []).map(normalizeJob),
      finishedGoodsStock: parsed.finishedGoodsStock ?? [],
      spareParts: parsed.spareParts ?? [],
      materialReceipts: (parsed.materialReceipts ?? []).map(normalizeMaterialReceipt),
      productionLogs: (parsed.productionLogs ?? []).map(normalizeProductionLog),
      wasteEntries: (parsed.wasteEntries ?? []).map(normalizeWaste),
      paperLogs: (parsed.paperLogs ?? []).map(normalizePaper),
      dispatchRecords: (parsed.dispatchRecords ?? []).map(normalizeDispatch),
    };
  } catch {
    return buildSeedData();
  }
}

export function saveAppData(data: AppData): void {
  saveData(STORAGE_KEY, data);
}
