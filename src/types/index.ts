export type View =
  | 'dashboard'
  | 'jobs'
  | 'products'
  | 'clients'
  | 'pricing'
  | 'finishedStock'
  | 'spares'
  | 'materials'
  | 'production'
  | 'waste'
  | 'paper'
  | 'dispatch'
  | 'reports';

export type JobStatus =
  | 'Draft'
  | 'Awaiting Artwork'
  | 'Awaiting Proof Approval'
  | 'Ready for Production'
  | 'In Production'
  | 'Quality Check'
  | 'Ready for Dispatch'
  | 'In Storage'
  | 'Partially Dispatched'
  | 'Completed';
export type QuantityUnit = 'kg' | 'sheets' | 'rolls' | 'units';
export type ProductSupplyType = 'Manufactured' | 'Purchased';
export type ProductCategory = 'Paper Bags' | 'Paper Cups' | 'Food Boxes' | 'Wet Wipes' | 'Other Packaging';
export type PricingTierType = 'Wholesale' | 'Retail' | 'Ecommerce' | 'Custom';
export type FinishedStockStatus = 'In Storage' | 'Reserved' | 'Ready to Dispatch' | 'Dispatched';
export type ApprovalStatus = 'Not Sent' | 'Awaiting Approval' | 'Approved' | 'Changes Requested';
export type StockReservationStatus = 'Not Checked' | 'Reserved' | 'Production Needed';

export type WasteReason =
  | 'Setup waste'
  | 'Running waste'
  | 'Misprint'
  | 'Machine issue'
  | 'Paper issue'
  | 'Damaged stock'
  | 'Operator error'
  | 'Other';

export type FscClaimType = 'None' | 'FSC Mix' | 'FSC Recycled' | 'FSC 100%';
export type ProductionLogType = 'Slitting' | 'Flexo Printing' | 'Bag Printing' | 'Bag Making';

export interface PricingTier {
  id: string;
  name: string;
  type: PricingTierType;
  defaultMarginPercent: number;
  brandingMarginPercent: number;
  notes: string;
}

export interface Client {
  id: string;
  name: string;
  code: string;
  pricingTierId: string;
  pricingTierName: string;
  clientType: PricingTierType;
  brandingDefault: boolean;
  defaultMarginPercent: number;
  creditLimit: number;
  currentBalance: number;
  paymentTerms: string;
  accountHold: boolean;
  contactName: string;
  contactEmail: string;
  notes: string;
  active: boolean;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: ProductCategory;
  supplyType: ProductSupplyType;
  brandingAllowed: boolean;
  defaultUnit: QuantityUnit;
  defaultPaperType: string;
  defaultGsm: string;
  notes: string;
  active: boolean;
}

export interface JobCard {
  id: string;
  jobNumber: string;
  createdAt: string;
  jobDate: string;
  dueDate: string;
  clientId: string;
  pricingTierId: string;
  productId: string;
  customerName: string;
  customerReference: string;
  productName: string;
  description: string;
  sizeSpec: string;
  paperType: string;
  gsm: string;
  quantityPlanned: number;
  quantityCompleted: number;
  status: JobStatus;
  artworkReceived: boolean;
  proofSent: boolean;
  approvalStatus: ApprovalStatus;
  approvalDate: string;
  changesRequested: string;
  artworkNotes: string;
  reserveFromStock: boolean;
  reservedFinishedGoodsStockId: string;
  reservedFinishedGoodsStockNumber: string;
  reservedQuantity: number;
  stockReservationStatus: StockReservationStatus;
  dispatchStatus: string;
  qualityNotes: string;
  notes: string;
  fscRelated: boolean;
}

export interface FinishedGoodsStock {
  id: string;
  stockNumber: string;
  createdAt: string;
  storedDate: string;
  productId: string;
  productName: string;
  clientId: string;
  clientName: string;
  jobId: string;
  jobNumber: string;
  quantityOnHand: number;
  quantityReserved: number;
  quantityAvailable: number;
  quantityUnit: QuantityUnit;
  storageLocation: string;
  stockStatus: FinishedStockStatus;
  brandingStatus: string;
  notes: string;
}

export interface SparePart {
  id: string;
  partCode: string;
  createdAt: string;
  partName: string;
  category: string;
  machineReference: string;
  supplierName: string;
  quantityOnHand: number;
  minimumStockLevel: number;
  reorderLevel: number;
  unitOfMeasure: QuantityUnit;
  unitCost: number;
  storageLocation: string;
  lastPurchaseDate: string;
  notes: string;
}

export interface MaterialReceipt {
  id: string;
  receiptNumber: string;
  createdAt: string;
  receivedDate: string;
  supplierName: string;
  supplierBatchNumber: string;
  internalRollCode: string;
  paperType: string;
  gsm: string;
  width: string;
  quantityReceived: number;
  quantityUnit: QuantityUnit;
  fscClaimType: FscClaimType;
  supplierCertificateCode: string;
  invoiceReference: string;
  storageLocation: string;
  inspectionNotes: string;
  fscRelated: boolean;
}

export interface ProductionLogEntry {
  id: string;
  logNumber: string;
  createdAt: string;
  logDate: string;
  logType: ProductionLogType;
  jobId: string;
  jobNumber: string;
  customerName: string;
  operatorName: string;
  machine: string;
  sourceMaterialId: string;
  sourceMaterialCode: string;
  setupTimeMinutes: number;
  notes: string;
  operatorSignature: string;
  fscRelated: boolean;
  rollCode: string;
  height: string;
  gusset: string;
  handleType: string;
  goodBags: number;
  rejectBags: number;
  heightChange: string;
  printingMethod: string;
  bagSize: string;
  numberOfColors: number;
  quantityPrinted: number;
  materialSourceCode: string;
  rollWidth: string;
  metersKgPrinted: number;
  rejectMetersKg: number;
  parentRollCode: string;
  parentWidth: string;
  targetChildWidth: string;
  numberOfChildRolls: number;
  childDiameter: string;
  totalWasteKg: number;
  bladeChange: string;
}

export interface WasteEntry {
  id: string;
  wasteNumber: string;
  createdAt: string;
  wasteDate: string;
  jobId: string;
  jobNumber: string;
  customerName: string;
  productName: string;
  productionLogId: string;
  productionLogNumber: string;
  wasteQuantity: number;
  wasteUnit: QuantityUnit;
  wasteReason: WasteReason;
  notes: string;
  enteredBy: string;
  fscRelated: boolean;
}

export interface PaperLog {
  id: string;
  paperLogNumber: string;
  createdAt: string;
  logDate: string;
  jobId: string;
  jobNumber: string;
  customerName: string;
  materialReceiptId: string;
  materialReceiptNumber: string;
  paperType: string;
  gsm: string;
  width: string;
  quantityUsed: number;
  quantityUnit: QuantityUnit;
  paperCode: string;
  notes: string;
  fscRelated: boolean;
}

export interface DispatchRecord {
  id: string;
  dispatchNumber: string;
  createdAt: string;
  dispatchDate: string;
  jobId: string;
  jobNumber: string;
  customerName: string;
  finishedGoodsStockId: string;
  finishedGoodsStockNumber: string;
  quantityDispatched: number;
  quantityUnit: QuantityUnit;
  labelReference: string;
  deliveryReference: string;
  issueNotes: string;
  fscRelated: boolean;
}

export interface AppData {
  pricingTiers: PricingTier[];
  clients: Client[];
  products: Product[];
  jobs: JobCard[];
  finishedGoodsStock: FinishedGoodsStock[];
  spareParts: SparePart[];
  materialReceipts: MaterialReceipt[];
  productionLogs: ProductionLogEntry[];
  wasteEntries: WasteEntry[];
  paperLogs: PaperLog[];
  dispatchRecords: DispatchRecord[];
}

export interface PricingTierFormState {
  name: string;
  type: PricingTierType;
  defaultMarginPercent: string;
  brandingMarginPercent: string;
  notes: string;
}

export interface ClientFormState {
  name: string;
  code: string;
  pricingTierId: string;
  brandingDefault: boolean;
  defaultMarginPercent: string;
  creditLimit: string;
  currentBalance: string;
  paymentTerms: string;
  accountHold: boolean;
  contactName: string;
  contactEmail: string;
  notes: string;
  active: boolean;
}

export interface ProductFormState {
  name: string;
  sku: string;
  category: ProductCategory;
  supplyType: ProductSupplyType;
  brandingAllowed: boolean;
  defaultUnit: QuantityUnit;
  defaultPaperType: string;
  defaultGsm: string;
  notes: string;
  active: boolean;
}

export interface JobFormState {
  jobDate: string;
  dueDate: string;
  clientId: string;
  pricingTierId: string;
  productId: string;
  customerName: string;
  customerReference: string;
  productName: string;
  description: string;
  sizeSpec: string;
  paperType: string;
  gsm: string;
  quantityPlanned: string;
  quantityCompleted: string;
  status: JobStatus;
  artworkReceived: boolean;
  proofSent: boolean;
  approvalStatus: ApprovalStatus;
  approvalDate: string;
  changesRequested: string;
  artworkNotes: string;
  reserveFromStock: boolean;
  reservedFinishedGoodsStockId: string;
  reservedQuantity: string;
  stockReservationStatus: StockReservationStatus;
  dispatchStatus: string;
  qualityNotes: string;
  notes: string;
  fscRelated: boolean;
}

export interface FinishedGoodsStockFormState {
  storedDate: string;
  productId: string;
  clientId: string;
  jobId: string;
  quantityOnHand: string;
  quantityReserved: string;
  quantityUnit: QuantityUnit;
  storageLocation: string;
  stockStatus: FinishedStockStatus;
  brandingStatus: string;
  notes: string;
}

export interface SparePartFormState {
  partName: string;
  category: string;
  machineReference: string;
  supplierName: string;
  quantityOnHand: string;
  minimumStockLevel: string;
  reorderLevel: string;
  unitOfMeasure: QuantityUnit;
  unitCost: string;
  storageLocation: string;
  lastPurchaseDate: string;
  notes: string;
}

export interface MaterialReceiptFormState {
  receivedDate: string;
  supplierName: string;
  supplierBatchNumber: string;
  internalRollCode: string;
  paperType: string;
  gsm: string;
  width: string;
  quantityReceived: string;
  quantityUnit: QuantityUnit;
  fscClaimType: FscClaimType;
  supplierCertificateCode: string;
  invoiceReference: string;
  storageLocation: string;
  inspectionNotes: string;
  fscRelated: boolean;
}

export interface ProductionLogFormState {
  logDate: string;
  logType: ProductionLogType;
  jobId: string;
  operatorName: string;
  machine: string;
  sourceMaterialId: string;
  setupTimeMinutes: string;
  notes: string;
  operatorSignature: string;
  fscRelated: boolean;
  rollCode: string;
  height: string;
  gusset: string;
  handleType: string;
  goodBags: string;
  rejectBags: string;
  heightChange: string;
  printingMethod: string;
  bagSize: string;
  numberOfColors: string;
  quantityPrinted: string;
  materialSourceCode: string;
  rollWidth: string;
  metersKgPrinted: string;
  rejectMetersKg: string;
  parentRollCode: string;
  parentWidth: string;
  targetChildWidth: string;
  numberOfChildRolls: string;
  childDiameter: string;
  totalWasteKg: string;
  bladeChange: string;
}

export interface WasteFormState {
  wasteDate: string;
  jobId: string;
  productionLogId: string;
  wasteQuantity: string;
  wasteUnit: QuantityUnit;
  wasteReason: WasteReason;
  notes: string;
  enteredBy: string;
  fscRelated: boolean;
}

export interface PaperFormState {
  logDate: string;
  jobId: string;
  materialReceiptId: string;
  paperType: string;
  gsm: string;
  width: string;
  quantityUsed: string;
  quantityUnit: QuantityUnit;
  paperCode: string;
  notes: string;
  fscRelated: boolean;
}

export interface DispatchFormState {
  dispatchDate: string;
  jobId: string;
  finishedGoodsStockId: string;
  quantityDispatched: string;
  quantityUnit: QuantityUnit;
  labelReference: string;
  deliveryReference: string;
  issueNotes: string;
  fscRelated: boolean;
}

export interface JobFilters { search: string; month: string; status: string; customer: string; fsc: string; }
export interface FinishedGoodsStockFilters { search: string; client: string; status: string; product: string; }
export interface SparePartFilters { search: string; category: string; lowStock: string; supplier: string; }
export interface MaterialFilters { search: string; month: string; supplier: string; paperType: string; fsc: string; }
export interface ProductionFilters { search: string; month: string; logType: string; machine: string; fsc: string; }
export interface WasteFilters { search: string; month: string; customer: string; reason: string; fsc: string; }
export interface PaperFilters { search: string; month: string; paperType: string; gsm: string; fsc: string; }
export interface DispatchFilters { search: string; month: string; customer: string; fsc: string; }
export interface ProductFilters { search: string; category: string; supplyType: string; active: string; }
export interface ClientFilters { search: string; clientType: string; active: string; }
export interface PricingTierFilters { search: string; type: string; }
export interface ReportFilters {
  month: string;
  dateFrom: string;
  dateTo: string;
  jobNumber: string;
  customer: string;
  fsc: string;
  status: string;
  wasteReason: string;
  paperType: string;
}
