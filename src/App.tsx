import { useMemo, useState } from 'react';
import { AppLayout } from './components/Layout/AppLayout';
import { ClientsPage } from './pages/Clients/ClientsPage';
import { useProductionData } from './hooks/useProductionData';
import { DashboardPage } from './pages/Dashboard/DashboardPage';
import { DispatchPage } from './pages/Dispatch/DispatchPage';
import { FinishedGoodsStockPage } from './pages/FinishedGoodsStock/FinishedGoodsStockPage';
import { JobCardsPage } from './pages/JobCards/JobCardsPage';
import { MaterialsReceivingPage } from './pages/MaterialsReceiving/MaterialsReceivingPage';
import { PaperLogPage } from './pages/PaperLog/PaperLogPage';
import { PricingTiersPage } from './pages/PricingTiers/PricingTiersPage';
import { ProductsPage } from './pages/Products/ProductsPage';
import { ProductionLogsPage } from './pages/ProductionLogs/ProductionLogsPage';
import { ReportsPage } from './pages/Reports/ReportsPage';
import { SparePartsPage } from './pages/SpareParts/SparePartsPage';
import { WasteLogPage } from './pages/WasteLog/WasteLogPage';
import {
  Client,
  ClientFilters,
  ClientFormState,
  DispatchFilters,
  DispatchFormState,
  DispatchRecord,
  FinishedGoodsStock,
  FinishedGoodsStockFilters,
  FinishedGoodsStockFormState,
  JobCard,
  JobFilters,
  JobFormState,
  MaterialFilters,
  MaterialReceipt,
  MaterialReceiptFormState,
  PaperFilters,
  PaperFormState,
  PaperLog,
  PricingTier,
  PricingTierFilters,
  PricingTierFormState,
  Product,
  ProductFilters,
  ProductFormState,
  ProductionFilters,
  ProductionLogEntry,
  ProductionLogFormState,
  ReportFilters,
  SparePart,
  SparePartFilters,
  SparePartFormState,
  View,
  WasteEntry,
  WasteFilters,
  WasteFormState,
} from './types';
import {
  PRODUCTION_LOG_TYPES,
  calculateAverageWastePerCompletedJob,
  calculateAverageWastePerJob,
  downloadCsv,
  formatFlag,
  getCurrentMonthValue,
  getMonthKey,
  getMonthOptions,
  getPaperUsedForJob,
  getProductionLogsForJob,
  getToday,
  getWasteForJob,
  getWastePercentForJob,
  groupTotals,
  isWithinDateRange,
  matchesText,
} from './utils/calculations';
import { generateCode } from './utils/codeGenerator';

const currentMonth = getCurrentMonthValue();

const createInitialJobForm = (): JobFormState => ({
  jobDate: getToday(),
  dueDate: getToday(),
  clientId: '',
  pricingTierId: '',
  productId: '',
  customerName: '',
  customerReference: '',
  productName: '',
  description: '',
  sizeSpec: '',
  paperType: '',
  gsm: '',
  quantityPlanned: '',
  quantityCompleted: '',
  status: 'Draft',
  artworkReceived: false,
  proofSent: false,
  approvalStatus: 'Not Sent',
  approvalDate: '',
  changesRequested: '',
  artworkNotes: '',
  reserveFromStock: false,
  reservedFinishedGoodsStockId: '',
  reservedQuantity: '',
  stockReservationStatus: 'Not Checked',
  dispatchStatus: '',
  qualityNotes: '',
  notes: '',
  fscRelated: false,
});

const createInitialFinishedStockForm = (): FinishedGoodsStockFormState => ({
  storedDate: getToday(),
  productId: '',
  clientId: '',
  jobId: '',
  quantityOnHand: '',
  quantityReserved: '0',
  quantityUnit: 'units',
  storageLocation: '',
  stockStatus: 'In Storage',
  brandingStatus: '',
  notes: '',
});

const createInitialSpareForm = (): SparePartFormState => ({
  partName: '',
  category: '',
  machineReference: '',
  supplierName: '',
  quantityOnHand: '',
  minimumStockLevel: '',
  reorderLevel: '',
  unitOfMeasure: 'units',
  unitCost: '',
  storageLocation: '',
  lastPurchaseDate: getToday(),
  notes: '',
});

const createInitialMaterialForm = (): MaterialReceiptFormState => ({
  receivedDate: getToday(),
  supplierName: '',
  supplierBatchNumber: '',
  internalRollCode: '',
  paperType: '',
  gsm: '',
  width: '',
  quantityReceived: '',
  quantityUnit: 'kg',
  fscClaimType: 'None',
  supplierCertificateCode: '',
  invoiceReference: '',
  storageLocation: '',
  inspectionNotes: '',
  fscRelated: false,
});

const createInitialProductionForm = (): ProductionLogFormState => ({
  logDate: getToday(),
  logType: 'Bag Making',
  jobId: '',
  operatorName: '',
  machine: '',
  sourceMaterialId: '',
  setupTimeMinutes: '',
  notes: '',
  operatorSignature: '',
  fscRelated: false,
  rollCode: '',
  height: '',
  gusset: '',
  handleType: '',
  goodBags: '',
  rejectBags: '',
  heightChange: '',
  printingMethod: '',
  bagSize: '',
  numberOfColors: '',
  quantityPrinted: '',
  materialSourceCode: '',
  rollWidth: '',
  metersKgPrinted: '',
  rejectMetersKg: '',
  parentRollCode: '',
  parentWidth: '',
  targetChildWidth: '',
  numberOfChildRolls: '',
  childDiameter: '',
  totalWasteKg: '',
  bladeChange: '',
});

const createInitialWasteForm = (): WasteFormState => ({
  wasteDate: getToday(),
  jobId: '',
  productionLogId: '',
  wasteQuantity: '',
  wasteUnit: 'kg',
  wasteReason: 'Setup waste',
  notes: '',
  enteredBy: '',
  fscRelated: false,
});

const createInitialPaperForm = (): PaperFormState => ({
  logDate: getToday(),
  jobId: '',
  materialReceiptId: '',
  paperType: '',
  gsm: '',
  width: '',
  quantityUsed: '',
  quantityUnit: 'kg',
  paperCode: '',
  notes: '',
  fscRelated: false,
});

const createInitialDispatchForm = (): DispatchFormState => ({
  dispatchDate: getToday(),
  jobId: '',
  finishedGoodsStockId: '',
  quantityDispatched: '',
  quantityUnit: 'units',
  labelReference: '',
  deliveryReference: '',
  issueNotes: '',
  fscRelated: false,
});

const createInitialPricingTierForm = (): PricingTierFormState => ({
  name: '',
  type: 'Wholesale',
  defaultMarginPercent: '',
  brandingMarginPercent: '',
  notes: '',
});

const createInitialClientForm = (): ClientFormState => ({
  name: '',
  code: '',
  pricingTierId: '',
  brandingDefault: false,
  defaultMarginPercent: '',
  creditLimit: '',
  currentBalance: '',
  paymentTerms: '30 Days',
  accountHold: false,
  contactName: '',
  contactEmail: '',
  notes: '',
  active: true,
});

const createInitialProductForm = (): ProductFormState => ({
  name: '',
  sku: '',
  category: 'Paper Bags',
  supplyType: 'Manufactured',
  brandingAllowed: true,
  defaultUnit: 'units',
  defaultPaperType: '',
  defaultGsm: '',
  notes: '',
  active: true,
});

function App() {
  const { data, setData, loading } = useProductionData();
  const [view, setView] = useState<View>('dashboard');
  const [dashboardMonth, setDashboardMonth] = useState(currentMonth);

  const [jobForm, setJobForm] = useState(createInitialJobForm);
  const [jobEditingId, setJobEditingId] = useState<string | null>(null);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [jobMessage, setJobMessage] = useState('');
  const [jobFilters, setJobFilters] = useState<JobFilters>({ search: '', month: '', status: '', customer: '', fsc: 'all' });

  const [stockForm, setStockForm] = useState(createInitialFinishedStockForm);
  const [stockEditingId, setStockEditingId] = useState<string | null>(null);
  const [stockMessage, setStockMessage] = useState('');
  const [stockFilters, setStockFilters] = useState<FinishedGoodsStockFilters>({ search: '', client: '', status: '', product: '' });

  const [spareForm, setSpareForm] = useState(createInitialSpareForm);
  const [spareEditingId, setSpareEditingId] = useState<string | null>(null);
  const [spareMessage, setSpareMessage] = useState('');
  const [spareFilters, setSpareFilters] = useState<SparePartFilters>({ search: '', category: '', lowStock: 'all', supplier: '' });

  const [tierForm, setTierForm] = useState(createInitialPricingTierForm);
  const [tierEditingId, setTierEditingId] = useState<string | null>(null);
  const [tierMessage, setTierMessage] = useState('');
  const [tierFilters, setTierFilters] = useState<PricingTierFilters>({ search: '', type: '' });

  const [clientForm, setClientForm] = useState(createInitialClientForm);
  const [clientEditingId, setClientEditingId] = useState<string | null>(null);
  const [clientMessage, setClientMessage] = useState('');
  const [clientFilters, setClientFilters] = useState<ClientFilters>({ search: '', clientType: '', active: 'all' });

  const [productForm, setProductForm] = useState(createInitialProductForm);
  const [productEditingId, setProductEditingId] = useState<string | null>(null);
  const [productMessage, setProductMessage] = useState('');
  const [productFilters, setProductFilters] = useState<ProductFilters>({ search: '', category: '', supplyType: '', active: 'all' });

  const [materialForm, setMaterialForm] = useState(createInitialMaterialForm);
  const [materialEditingId, setMaterialEditingId] = useState<string | null>(null);
  const [materialMessage, setMaterialMessage] = useState('');
  const [materialFilters, setMaterialFilters] = useState<MaterialFilters>({ search: '', month: '', supplier: '', paperType: '', fsc: 'all' });

  const [productionForm, setProductionForm] = useState(createInitialProductionForm);
  const [productionEditingId, setProductionEditingId] = useState<string | null>(null);
  const [productionMessage, setProductionMessage] = useState('');
  const [productionFilters, setProductionFilters] = useState<ProductionFilters>({ search: '', month: '', logType: '', machine: '', fsc: 'all' });

  const [wasteForm, setWasteForm] = useState(createInitialWasteForm);
  const [wasteEditingId, setWasteEditingId] = useState<string | null>(null);
  const [wasteMessage, setWasteMessage] = useState('');
  const [wasteFilters, setWasteFilters] = useState<WasteFilters>({ search: '', month: '', customer: '', reason: '', fsc: 'all' });

  const [paperForm, setPaperForm] = useState(createInitialPaperForm);
  const [paperEditingId, setPaperEditingId] = useState<string | null>(null);
  const [paperMessage, setPaperMessage] = useState('');
  const [paperFilters, setPaperFilters] = useState<PaperFilters>({ search: '', month: '', paperType: '', gsm: '', fsc: 'all' });

  const [dispatchForm, setDispatchForm] = useState(createInitialDispatchForm);
  const [dispatchEditingId, setDispatchEditingId] = useState<string | null>(null);
  const [dispatchMessage, setDispatchMessage] = useState('');
  const [dispatchFilters, setDispatchFilters] = useState<DispatchFilters>({ search: '', month: '', customer: '', fsc: 'all' });

  const [reportFilters, setReportFilters] = useState<ReportFilters>({
    month: currentMonth,
    dateFrom: '',
    dateTo: '',
    jobNumber: '',
    customer: '',
    fsc: 'all',
    status: '',
    wasteReason: '',
    paperType: '',
  });

  const monthOptions = useMemo(() => getMonthOptions(data), [data]);
  const tiersById = useMemo(() => new Map(data.pricingTiers.map((tier) => [tier.id, tier])), [data.pricingTiers]);
  const clientsById = useMemo(() => new Map(data.clients.map((client) => [client.id, client])), [data.clients]);
  const productsById = useMemo(() => new Map(data.products.map((product) => [product.id, product])), [data.products]);
  const jobsById = useMemo(() => new Map(data.jobs.map((job) => [job.id, job])), [data.jobs]);
  const finishedStockById = useMemo(() => new Map(data.finishedGoodsStock.map((item) => [item.id, item])), [data.finishedGoodsStock]);
  const materialsById = useMemo(() => new Map(data.materialReceipts.map((receipt) => [receipt.id, receipt])), [data.materialReceipts]);
  const productionLogsById = useMemo(() => new Map(data.productionLogs.map((log) => [log.id, log])), [data.productionLogs]);

  const dashboardJobs = useMemo(() => data.jobs.filter((job) => getMonthKey(job.jobDate) === dashboardMonth), [dashboardMonth, data.jobs]);
  const dashboardMaterials = useMemo(() => data.materialReceipts.filter((receipt) => getMonthKey(receipt.receivedDate) === dashboardMonth), [dashboardMonth, data.materialReceipts]);
  const dashboardProductionLogs = useMemo(() => data.productionLogs.filter((log) => getMonthKey(log.logDate) === dashboardMonth), [dashboardMonth, data.productionLogs]);
  const dashboardWaste = useMemo(() => data.wasteEntries.filter((entry) => getMonthKey(entry.wasteDate) === dashboardMonth), [dashboardMonth, data.wasteEntries]);
  const dashboardPaper = useMemo(() => data.paperLogs.filter((log) => getMonthKey(log.logDate) === dashboardMonth), [dashboardMonth, data.paperLogs]);
  const dashboardDispatch = useMemo(() => data.dispatchRecords.filter((record) => getMonthKey(record.dispatchDate) === dashboardMonth), [dashboardMonth, data.dispatchRecords]);
  const dashboardFinishedStock = useMemo(() => data.finishedGoodsStock.filter((item) => getMonthKey(item.storedDate) === dashboardMonth), [dashboardMonth, data.finishedGoodsStock]);

  const filteredPricingTiers = useMemo(() => data.pricingTiers.filter((tier) => {
    const matchesSearch = !tierFilters.search || [tier.name, tier.type].some((value) => matchesText(value, tierFilters.search));
    const matchesType = !tierFilters.type || tier.type === tierFilters.type;
    return matchesSearch && matchesType;
  }), [data.pricingTiers, tierFilters]);

  const filteredClients = useMemo(() => data.clients.filter((client) => {
    const matchesSearch = !clientFilters.search || [client.name, client.code, client.pricingTierName].some((value) => matchesText(value, clientFilters.search));
    const matchesType = !clientFilters.clientType || client.clientType === clientFilters.clientType;
    const matchesActive = clientFilters.active === 'all' || (clientFilters.active === 'yes' ? client.active : !client.active);
    return matchesSearch && matchesType && matchesActive;
  }), [data.clients, clientFilters]);

  const filteredProducts = useMemo(() => data.products.filter((product) => {
    const matchesSearch = !productFilters.search || [product.name, product.sku, product.category].some((value) => matchesText(value, productFilters.search));
    const matchesCategory = !productFilters.category || product.category === productFilters.category;
    const matchesSupply = !productFilters.supplyType || product.supplyType === productFilters.supplyType;
    const matchesActive = productFilters.active === 'all' || (productFilters.active === 'yes' ? product.active : !product.active);
    return matchesSearch && matchesCategory && matchesSupply && matchesActive;
  }), [data.products, productFilters]);

  const filteredJobs = useMemo(() => data.jobs.filter((job) => {
    const matchesSearch = !jobFilters.search || [job.jobNumber, job.customerName, job.productName, job.paperType, job.customerReference].some((value) => matchesText(value, jobFilters.search));
    const matchesMonth = !jobFilters.month || getMonthKey(job.jobDate) === jobFilters.month;
    const matchesStatus = !jobFilters.status || job.status === jobFilters.status;
    const matchesCustomer = !jobFilters.customer || matchesText(job.customerName, jobFilters.customer);
    const matchesFsc = jobFilters.fsc === 'all' || (jobFilters.fsc === 'yes' ? job.fscRelated : !job.fscRelated);
    return matchesSearch && matchesMonth && matchesStatus && matchesCustomer && matchesFsc;
  }), [data.jobs, jobFilters]);

  const filteredFinishedStock = useMemo(() => data.finishedGoodsStock.filter((item) => {
    const matchesSearch = !stockFilters.search || [item.stockNumber, item.productName, item.clientName, item.jobNumber, item.storageLocation].some((value) => matchesText(value, stockFilters.search));
    const matchesClient = !stockFilters.client || matchesText(item.clientName, stockFilters.client);
    const matchesStatus = !stockFilters.status || item.stockStatus === stockFilters.status;
    const matchesProduct = !stockFilters.product || matchesText(item.productName, stockFilters.product);
    return matchesSearch && matchesClient && matchesStatus && matchesProduct;
  }), [data.finishedGoodsStock, stockFilters]);

  const filteredSpareParts = useMemo(() => data.spareParts.filter((part) => {
    const matchesSearch = !spareFilters.search || [part.partName, part.partCode, part.machineReference, part.storageLocation].some((value) => matchesText(value, spareFilters.search));
    const matchesCategory = !spareFilters.category || matchesText(part.category, spareFilters.category);
    const matchesSupplier = !spareFilters.supplier || matchesText(part.supplierName, spareFilters.supplier);
    const isLowStock = part.quantityOnHand <= (part.reorderLevel || part.minimumStockLevel);
    const matchesLowStock = spareFilters.lowStock === 'all' || (spareFilters.lowStock === 'yes' ? isLowStock : !isLowStock);
    return matchesSearch && matchesCategory && matchesSupplier && matchesLowStock;
  }), [data.spareParts, spareFilters]);

  const filteredMaterialReceipts = useMemo(() => data.materialReceipts.filter((receipt) => {
    const matchesSearch = !materialFilters.search || [receipt.receiptNumber, receipt.internalRollCode, receipt.supplierName, receipt.supplierBatchNumber].some((value) => matchesText(value, materialFilters.search));
    const matchesMonth = !materialFilters.month || getMonthKey(receipt.receivedDate) === materialFilters.month;
    const matchesSupplier = !materialFilters.supplier || matchesText(receipt.supplierName, materialFilters.supplier);
    const matchesPaperType = !materialFilters.paperType || matchesText(receipt.paperType, materialFilters.paperType);
    const matchesFsc = materialFilters.fsc === 'all' || (materialFilters.fsc === 'yes' ? receipt.fscRelated : !receipt.fscRelated);
    return matchesSearch && matchesMonth && matchesSupplier && matchesPaperType && matchesFsc;
  }), [data.materialReceipts, materialFilters]);

  const filteredProductionLogs = useMemo(() => data.productionLogs.filter((log) => {
    const matchesSearch = !productionFilters.search || [log.logNumber, log.jobNumber, log.operatorName, log.machine, log.sourceMaterialCode].some((value) => matchesText(value, productionFilters.search));
    const matchesMonth = !productionFilters.month || getMonthKey(log.logDate) === productionFilters.month;
    const matchesType = !productionFilters.logType || log.logType === productionFilters.logType;
    const matchesMachine = !productionFilters.machine || matchesText(log.machine, productionFilters.machine);
    const matchesFsc = productionFilters.fsc === 'all' || (productionFilters.fsc === 'yes' ? log.fscRelated : !log.fscRelated);
    return matchesSearch && matchesMonth && matchesType && matchesMachine && matchesFsc;
  }), [data.productionLogs, productionFilters]);

  const filteredWasteEntries = useMemo(() => data.wasteEntries.filter((entry) => {
    const matchesSearch = !wasteFilters.search || [entry.wasteNumber, entry.jobNumber, entry.customerName, entry.productName, entry.productionLogNumber].some((value) => matchesText(value, wasteFilters.search));
    const matchesMonth = !wasteFilters.month || getMonthKey(entry.wasteDate) === wasteFilters.month;
    const matchesCustomer = !wasteFilters.customer || matchesText(entry.customerName, wasteFilters.customer);
    const matchesReason = !wasteFilters.reason || entry.wasteReason === wasteFilters.reason;
    const matchesFsc = wasteFilters.fsc === 'all' || (wasteFilters.fsc === 'yes' ? entry.fscRelated : !entry.fscRelated);
    return matchesSearch && matchesMonth && matchesCustomer && matchesReason && matchesFsc;
  }), [data.wasteEntries, wasteFilters]);

  const filteredPaperLogs = useMemo(() => data.paperLogs.filter((log) => {
    const matchesSearch = !paperFilters.search || [log.paperLogNumber, log.jobNumber, log.paperType, log.paperCode, log.customerName, log.materialReceiptNumber].some((value) => matchesText(value, paperFilters.search));
    const matchesMonth = !paperFilters.month || getMonthKey(log.logDate) === paperFilters.month;
    const matchesPaperType = !paperFilters.paperType || matchesText(log.paperType, paperFilters.paperType);
    const matchesGsm = !paperFilters.gsm || matchesText(log.gsm, paperFilters.gsm);
    const matchesFsc = paperFilters.fsc === 'all' || (paperFilters.fsc === 'yes' ? log.fscRelated : !log.fscRelated);
    return matchesSearch && matchesMonth && matchesPaperType && matchesGsm && matchesFsc;
  }), [data.paperLogs, paperFilters]);

  const filteredDispatchRecords = useMemo(() => data.dispatchRecords.filter((record) => {
    const matchesSearch = !dispatchFilters.search || [record.dispatchNumber, record.jobNumber, record.customerName, record.labelReference, record.deliveryReference].some((value) => matchesText(value, dispatchFilters.search));
    const matchesMonth = !dispatchFilters.month || getMonthKey(record.dispatchDate) === dispatchFilters.month;
    const matchesCustomer = !dispatchFilters.customer || matchesText(record.customerName, dispatchFilters.customer);
    const matchesFsc = dispatchFilters.fsc === 'all' || (dispatchFilters.fsc === 'yes' ? record.fscRelated : !record.fscRelated);
    return matchesSearch && matchesMonth && matchesCustomer && matchesFsc;
  }), [data.dispatchRecords, dispatchFilters]);

  const reportJobs = useMemo(() => data.jobs.filter((job) => {
    const matchesMonth = !reportFilters.month || getMonthKey(job.jobDate) === reportFilters.month;
    const matchesDate = isWithinDateRange(job.jobDate, reportFilters.dateFrom, reportFilters.dateTo);
    const matchesJobNumber = !reportFilters.jobNumber || matchesText(job.jobNumber, reportFilters.jobNumber);
    const matchesCustomer = !reportFilters.customer || matchesText(job.customerName, reportFilters.customer);
    const matchesStatus = !reportFilters.status || job.status === reportFilters.status;
    const matchesFsc = reportFilters.fsc === 'all' || (reportFilters.fsc === 'yes' ? job.fscRelated : !job.fscRelated);
    return matchesMonth && matchesDate && matchesJobNumber && matchesCustomer && matchesStatus && matchesFsc;
  }), [data.jobs, reportFilters]);

  const reportJobIds = useMemo(() => new Set(reportJobs.map((job) => job.id)), [reportJobs]);

  const reportWasteEntries = useMemo(() => data.wasteEntries.filter((entry) => {
    const matchesJob = !reportJobIds.size || reportJobIds.has(entry.jobId);
    const matchesMonth = !reportFilters.month || getMonthKey(entry.wasteDate) === reportFilters.month;
    const matchesDate = isWithinDateRange(entry.wasteDate, reportFilters.dateFrom, reportFilters.dateTo);
    const matchesJobNumber = !reportFilters.jobNumber || matchesText(entry.jobNumber, reportFilters.jobNumber);
    const matchesCustomer = !reportFilters.customer || matchesText(entry.customerName, reportFilters.customer);
    const matchesReason = !reportFilters.wasteReason || entry.wasteReason === reportFilters.wasteReason;
    const matchesFsc = reportFilters.fsc === 'all' || (reportFilters.fsc === 'yes' ? entry.fscRelated : !entry.fscRelated);
    return matchesJob && matchesMonth && matchesDate && matchesJobNumber && matchesCustomer && matchesReason && matchesFsc;
  }), [data.wasteEntries, reportFilters, reportJobIds]);

  const reportPaperLogs = useMemo(() => data.paperLogs.filter((log) => {
    const matchesJob = !reportJobIds.size || reportJobIds.has(log.jobId);
    const matchesMonth = !reportFilters.month || getMonthKey(log.logDate) === reportFilters.month;
    const matchesDate = isWithinDateRange(log.logDate, reportFilters.dateFrom, reportFilters.dateTo);
    const matchesJobNumber = !reportFilters.jobNumber || matchesText(log.jobNumber, reportFilters.jobNumber);
    const matchesCustomer = !reportFilters.customer || matchesText(log.customerName, reportFilters.customer);
    const matchesPaperType = !reportFilters.paperType || matchesText(log.paperType, reportFilters.paperType);
    const matchesFsc = reportFilters.fsc === 'all' || (reportFilters.fsc === 'yes' ? log.fscRelated : !log.fscRelated);
    return matchesJob && matchesMonth && matchesDate && matchesJobNumber && matchesCustomer && matchesPaperType && matchesFsc;
  }), [data.paperLogs, reportFilters, reportJobIds]);

  const dashboardWasteByReason = useMemo(() => groupTotals(dashboardWaste, (entry) => entry.wasteReason, (entry) => entry.wasteQuantity).slice(0, 5), [dashboardWaste]);
  const dashboardTopPaper = useMemo(() => groupTotals(dashboardPaper, (log) => log.paperType, (log) => log.quantityUsed).slice(0, 5), [dashboardPaper]);
  const reportWasteByReason = useMemo(() => groupTotals(reportWasteEntries, (entry) => entry.wasteReason, (entry) => entry.wasteQuantity), [reportWasteEntries]);
  const reportWasteByJob = useMemo(() => groupTotals(reportWasteEntries, (entry) => entry.jobNumber, (entry) => entry.wasteQuantity), [reportWasteEntries]);
  const reportPaperByJob = useMemo(() => groupTotals(reportPaperLogs, (log) => log.jobNumber, (log) => log.quantityUsed), [reportPaperLogs]);
  const reportPaperByType = useMemo(() => groupTotals(reportPaperLogs, (log) => log.paperType, (log) => log.quantityUsed), [reportPaperLogs]);

  const reportProductionRows = useMemo(() => reportJobs.map((job) => ({
    jobNumber: job.jobNumber,
    jobDate: job.jobDate,
    customerName: job.customerName,
    productName: job.productName,
    status: job.status,
    quantityPlanned: job.quantityPlanned,
    quantityCompleted: job.quantityCompleted,
    paperUsed: getPaperUsedForJob(job.id, reportPaperLogs),
    totalWaste: getWasteForJob(job.id, reportWasteEntries),
    wastePercent: Number(getWastePercentForJob(job, reportWasteEntries).toFixed(2)),
    fscRelated: formatFlag(job.fscRelated),
  })), [reportJobs, reportPaperLogs, reportWasteEntries]);

  const selectedWasteJob = wasteForm.jobId ? jobsById.get(wasteForm.jobId) : undefined;
  const selectedPaperJob = paperForm.jobId ? jobsById.get(paperForm.jobId) : undefined;
  const selectedJob = selectedJobId ? jobsById.get(selectedJobId) ?? null : null;
  const selectedJobMaterials = useMemo(() => {
    if (!selectedJob) return [];
    const receiptIds = new Set(
      data.paperLogs.filter((log) => log.jobId === selectedJob.id && log.materialReceiptId).map((log) => log.materialReceiptId),
    );
    data.productionLogs
      .filter((log) => log.jobId === selectedJob.id && log.sourceMaterialId)
      .forEach((log) => receiptIds.add(log.sourceMaterialId));
    return data.materialReceipts.filter((receipt) => receiptIds.has(receipt.id));
  }, [data.materialReceipts, data.paperLogs, data.productionLogs, selectedJob]);
  const selectedJobProductionLogs = useMemo(() => selectedJob ? data.productionLogs.filter((log) => log.jobId === selectedJob.id) : [], [data.productionLogs, selectedJob]);
  const selectedJobWasteEntries = useMemo(() => selectedJob ? data.wasteEntries.filter((entry) => entry.jobId === selectedJob.id) : [], [data.wasteEntries, selectedJob]);
  const selectedJobPaperLogs = useMemo(() => selectedJob ? data.paperLogs.filter((log) => log.jobId === selectedJob.id) : [], [data.paperLogs, selectedJob]);
  const selectedJobDispatchRecords = useMemo(() => selectedJob ? data.dispatchRecords.filter((record) => record.jobId === selectedJob.id) : [], [data.dispatchRecords, selectedJob]);

  function resetJobEditor() { setJobForm(createInitialJobForm()); setJobEditingId(null); setJobMessage(''); }
  function resetStockEditor() { setStockForm(createInitialFinishedStockForm()); setStockEditingId(null); setStockMessage(''); }
  function resetSpareEditor() { setSpareForm(createInitialSpareForm()); setSpareEditingId(null); setSpareMessage(''); }
  function resetTierEditor() { setTierForm(createInitialPricingTierForm()); setTierEditingId(null); setTierMessage(''); }
  function resetClientEditor() { setClientForm(createInitialClientForm()); setClientEditingId(null); setClientMessage(''); }
  function resetProductEditor() { setProductForm(createInitialProductForm()); setProductEditingId(null); setProductMessage(''); }
  function resetMaterialEditor() { setMaterialForm(createInitialMaterialForm()); setMaterialEditingId(null); setMaterialMessage(''); }
  function resetProductionEditor() { setProductionForm(createInitialProductionForm()); setProductionEditingId(null); setProductionMessage(''); }
  function resetWasteEditor() { setWasteForm(createInitialWasteForm()); setWasteEditingId(null); setWasteMessage(''); }
  function resetPaperEditor() { setPaperForm(createInitialPaperForm()); setPaperEditingId(null); setPaperMessage(''); }
  function resetDispatchEditor() { setDispatchForm(createInitialDispatchForm()); setDispatchEditingId(null); setDispatchMessage(''); }

  function handleSaveJob() {
    if (!jobForm.jobDate || !jobForm.customerName || !jobForm.productName || !jobForm.quantityPlanned || !jobForm.status) {
      setJobMessage('Job date, customer, product, quantity planned, and status are required.');
      return;
    }
    const previousJob = jobEditingId ? data.jobs.find((job) => job.id === jobEditingId) : undefined;
    const linkedReservationStock = jobForm.reservedFinishedGoodsStockId ? finishedStockById.get(jobForm.reservedFinishedGoodsStockId) : undefined;
    const reservedQuantity = Number(jobForm.reservedQuantity || 0);
    if (jobForm.reserveFromStock) {
      if (!linkedReservationStock || !reservedQuantity) {
        setJobMessage('Select a stock batch and reserved quantity when reserving stock.');
        return;
      }
      const restoredAvailable =
        previousJob && previousJob.reservedFinishedGoodsStockId === linkedReservationStock.id
          ? linkedReservationStock.quantityAvailable + previousJob.reservedQuantity
          : linkedReservationStock.quantityAvailable;
      if (reservedQuantity > restoredAvailable) {
        setJobMessage(`Reserved quantity exceeds available stock. Available: ${restoredAvailable} ${linkedReservationStock.quantityUnit}.`);
        return;
      }
    }
    setJobMessage('');
    if (jobEditingId) {
      setData((current) => {
        let nextFinishedStock = current.finishedGoodsStock.map((item) => ({ ...item }));
        if (previousJob?.reservedFinishedGoodsStockId) {
          nextFinishedStock = nextFinishedStock.map((item) => item.id === previousJob.reservedFinishedGoodsStockId ? {
            ...item,
            quantityReserved: Math.max(item.quantityReserved - previousJob.reservedQuantity, 0),
            quantityAvailable: item.quantityAvailable + previousJob.reservedQuantity,
            stockStatus: Math.max(item.quantityReserved - previousJob.reservedQuantity, 0) > 0 ? item.stockStatus : 'In Storage',
          } : item);
        }
        if (jobForm.reserveFromStock && linkedReservationStock) {
          nextFinishedStock = nextFinishedStock.map((item) => item.id === linkedReservationStock.id ? {
            ...item,
            quantityReserved: item.quantityReserved + reservedQuantity,
            quantityAvailable: Math.max(item.quantityAvailable - reservedQuantity, 0),
            stockStatus: 'Reserved',
          } : item);
        }
        return {
          ...current,
          finishedGoodsStock: nextFinishedStock,
          jobs: current.jobs.map((job) => job.id === jobEditingId ? {
            ...job,
            jobDate: jobForm.jobDate,
            dueDate: jobForm.dueDate,
            clientId: jobForm.clientId,
            pricingTierId: jobForm.pricingTierId,
            productId: jobForm.productId,
            customerName: jobForm.customerName,
            customerReference: jobForm.customerReference,
            productName: jobForm.productName,
            description: jobForm.description,
            sizeSpec: jobForm.sizeSpec,
            paperType: jobForm.paperType,
            gsm: jobForm.gsm,
            quantityPlanned: Number(jobForm.quantityPlanned),
            quantityCompleted: Number(jobForm.quantityCompleted || 0),
            status: jobForm.status,
            artworkReceived: jobForm.artworkReceived,
            proofSent: jobForm.proofSent,
            approvalStatus: jobForm.approvalStatus,
            approvalDate: jobForm.approvalDate,
            changesRequested: jobForm.changesRequested,
            artworkNotes: jobForm.artworkNotes,
            reserveFromStock: jobForm.reserveFromStock,
            reservedFinishedGoodsStockId: jobForm.reserveFromStock ? linkedReservationStock?.id ?? '' : '',
            reservedFinishedGoodsStockNumber: jobForm.reserveFromStock ? linkedReservationStock?.stockNumber ?? '' : '',
            reservedQuantity: jobForm.reserveFromStock ? reservedQuantity : 0,
            stockReservationStatus: jobForm.reserveFromStock && linkedReservationStock ? 'Reserved' : 'Production Needed',
            dispatchStatus: jobForm.dispatchStatus,
            qualityNotes: jobForm.qualityNotes,
            notes: jobForm.notes,
            fscRelated: jobForm.fscRelated,
          } : job),
        };
      });
    } else {
      const jobNumber = generateCode('JOB', data.jobs.map((job) => job.jobNumber), jobForm.jobDate);
      const newJob: JobCard = {
        id: jobNumber,
        jobNumber,
        createdAt: new Date().toISOString(),
        jobDate: jobForm.jobDate,
        dueDate: jobForm.dueDate,
        clientId: jobForm.clientId,
        pricingTierId: jobForm.pricingTierId,
        productId: jobForm.productId,
        customerName: jobForm.customerName,
        customerReference: jobForm.customerReference,
        productName: jobForm.productName,
        description: jobForm.description,
        sizeSpec: jobForm.sizeSpec,
        paperType: jobForm.paperType,
        gsm: jobForm.gsm,
        quantityPlanned: Number(jobForm.quantityPlanned),
        quantityCompleted: Number(jobForm.quantityCompleted || 0),
        status: jobForm.status,
        artworkReceived: jobForm.artworkReceived,
        proofSent: jobForm.proofSent,
        approvalStatus: jobForm.approvalStatus,
        approvalDate: jobForm.approvalDate,
        changesRequested: jobForm.changesRequested,
        artworkNotes: jobForm.artworkNotes,
        reserveFromStock: jobForm.reserveFromStock,
        reservedFinishedGoodsStockId: jobForm.reserveFromStock ? linkedReservationStock?.id ?? '' : '',
        reservedFinishedGoodsStockNumber: jobForm.reserveFromStock ? linkedReservationStock?.stockNumber ?? '' : '',
        reservedQuantity: jobForm.reserveFromStock ? reservedQuantity : 0,
        stockReservationStatus: jobForm.reserveFromStock && linkedReservationStock ? 'Reserved' : 'Production Needed',
        dispatchStatus: jobForm.dispatchStatus,
        qualityNotes: jobForm.qualityNotes,
        notes: jobForm.notes,
        fscRelated: jobForm.fscRelated,
      };
      setData((current) => ({
        ...current,
        finishedGoodsStock: current.finishedGoodsStock.map((item) => jobForm.reserveFromStock && linkedReservationStock && item.id === linkedReservationStock.id ? {
          ...item,
          quantityReserved: item.quantityReserved + reservedQuantity,
          quantityAvailable: Math.max(item.quantityAvailable - reservedQuantity, 0),
          stockStatus: 'Reserved',
        } : item),
        jobs: [newJob, ...current.jobs],
      }));
    }
    resetJobEditor();
  }

  function handleSaveFinishedStock() {
    if (!stockForm.storedDate || !stockForm.productId || !stockForm.quantityOnHand) {
      setStockMessage('Stored date, product, and quantity on hand are required.');
      return;
    }
    const linkedProduct = productsById.get(stockForm.productId);
    if (!linkedProduct) {
      setStockMessage('Select a valid product before saving.');
      return;
    }
    const linkedClient = stockForm.clientId ? clientsById.get(stockForm.clientId) : undefined;
    const linkedJob = stockForm.jobId ? jobsById.get(stockForm.jobId) : undefined;
    const quantityOnHand = Number(stockForm.quantityOnHand);
    const quantityReserved = Number(stockForm.quantityReserved || 0);
    const payload = {
      storedDate: stockForm.storedDate,
      productId: linkedProduct.id,
      productName: linkedProduct.name,
      clientId: linkedClient?.id ?? '',
      clientName: linkedClient?.name ?? '',
      jobId: linkedJob?.id ?? '',
      jobNumber: linkedJob?.jobNumber ?? '',
      quantityOnHand,
      quantityReserved,
      quantityAvailable: Math.max(quantityOnHand - quantityReserved, 0),
      quantityUnit: stockForm.quantityUnit,
      storageLocation: stockForm.storageLocation,
      stockStatus: stockForm.stockStatus,
      brandingStatus: stockForm.brandingStatus,
      notes: stockForm.notes,
    };
    if (stockEditingId) {
      setData((current) => ({
        ...current,
        finishedGoodsStock: current.finishedGoodsStock.map((item) => item.id === stockEditingId ? { ...item, ...payload } : item),
      }));
    } else {
      const stockNumber = generateCode('FGS', data.finishedGoodsStock.map((item) => item.stockNumber), stockForm.storedDate);
      const newItem: FinishedGoodsStock = {
        id: stockNumber,
        stockNumber,
        createdAt: new Date().toISOString(),
        ...payload,
      };
      setData((current) => ({ ...current, finishedGoodsStock: [newItem, ...current.finishedGoodsStock] }));
    }
    resetStockEditor();
  }

  function handleSaveSparePart() {
    if (!spareForm.partName || !spareForm.quantityOnHand) {
      setSpareMessage('Part name and quantity on hand are required.');
      return;
    }
    const payload = {
      partName: spareForm.partName,
      category: spareForm.category,
      machineReference: spareForm.machineReference,
      supplierName: spareForm.supplierName,
      quantityOnHand: Number(spareForm.quantityOnHand),
      minimumStockLevel: Number(spareForm.minimumStockLevel || 0),
      reorderLevel: Number(spareForm.reorderLevel || 0),
      unitOfMeasure: spareForm.unitOfMeasure,
      unitCost: Number(spareForm.unitCost || 0),
      storageLocation: spareForm.storageLocation,
      lastPurchaseDate: spareForm.lastPurchaseDate,
      notes: spareForm.notes,
    };
    if (spareEditingId) {
      setData((current) => ({
        ...current,
        spareParts: current.spareParts.map((part) => part.id === spareEditingId ? { ...part, ...payload } : part),
      }));
    } else {
      const partCode = generateCode('SPR', data.spareParts.map((part) => part.partCode), spareForm.lastPurchaseDate || getToday());
      const newPart: SparePart = {
        id: partCode,
        partCode,
        createdAt: new Date().toISOString(),
        ...payload,
      };
      setData((current) => ({ ...current, spareParts: [newPart, ...current.spareParts] }));
    }
    resetSpareEditor();
  }

  function handleSaveTier() {
    if (!tierForm.name || !tierForm.defaultMarginPercent) {
      setTierMessage('Tier name and default margin are required.');
      return;
    }
    const payload = {
      name: tierForm.name,
      type: tierForm.type,
      defaultMarginPercent: Number(tierForm.defaultMarginPercent),
      brandingMarginPercent: Number(tierForm.brandingMarginPercent || 0),
      notes: tierForm.notes,
    };
    if (tierEditingId) {
      setData((current) => ({ ...current, pricingTiers: current.pricingTiers.map((tier) => tier.id === tierEditingId ? { ...tier, ...payload } : tier) }));
    } else {
      setData((current) => ({ ...current, pricingTiers: [{ id: `tier-${Date.now()}`, ...payload }, ...current.pricingTiers] }));
    }
    resetTierEditor();
  }

  function handleSaveClient() {
    if (!clientForm.name) {
      setClientMessage('Client name is required.');
      return;
    }
    const tier = clientForm.pricingTierId ? tiersById.get(clientForm.pricingTierId) : undefined;
    const payload = {
      name: clientForm.name,
      code: clientForm.code,
      pricingTierId: clientForm.pricingTierId,
      pricingTierName: tier?.name ?? '',
      clientType: tier?.type ?? 'Custom',
      brandingDefault: clientForm.brandingDefault,
      defaultMarginPercent: Number(clientForm.defaultMarginPercent || tier?.defaultMarginPercent || 0),
      creditLimit: Number(clientForm.creditLimit || 0),
      currentBalance: Number(clientForm.currentBalance || 0),
      paymentTerms: clientForm.paymentTerms,
      accountHold: clientForm.accountHold,
      contactName: clientForm.contactName,
      contactEmail: clientForm.contactEmail,
      notes: clientForm.notes,
      active: clientForm.active,
    };
    if (clientEditingId) {
      setData((current) => ({ ...current, clients: current.clients.map((client) => client.id === clientEditingId ? { ...client, ...payload } : client) }));
    } else {
      setData((current) => ({ ...current, clients: [{ id: `client-${Date.now()}`, ...payload }, ...current.clients] }));
    }
    resetClientEditor();
  }

  function handleSaveProduct() {
    if (!productForm.name) {
      setProductMessage('Product name is required.');
      return;
    }
    if (productEditingId) {
      setData((current) => ({ ...current, products: current.products.map((product) => product.id === productEditingId ? { ...product, ...productForm } : product) }));
    } else {
      setData((current) => ({ ...current, products: [{ id: `product-${Date.now()}`, ...productForm }, ...current.products] }));
    }
    resetProductEditor();
  }

  function handleSaveMaterial() {
    if (!materialForm.receivedDate || !materialForm.supplierName || !materialForm.internalRollCode || !materialForm.quantityReceived) {
      setMaterialMessage('Received date, supplier, internal roll code, and quantity are required.');
      return;
    }
    setMaterialMessage('');
    if (materialEditingId) {
      setData((current) => ({
        ...current,
        materialReceipts: current.materialReceipts.map((receipt) => receipt.id === materialEditingId ? {
          ...receipt,
          receivedDate: materialForm.receivedDate,
          supplierName: materialForm.supplierName,
          supplierBatchNumber: materialForm.supplierBatchNumber,
          internalRollCode: materialForm.internalRollCode,
          paperType: materialForm.paperType,
          gsm: materialForm.gsm,
          width: materialForm.width,
          quantityReceived: Number(materialForm.quantityReceived),
          quantityUnit: materialForm.quantityUnit,
          fscClaimType: materialForm.fscClaimType,
          supplierCertificateCode: materialForm.supplierCertificateCode,
          invoiceReference: materialForm.invoiceReference,
          storageLocation: materialForm.storageLocation,
          inspectionNotes: materialForm.inspectionNotes,
          fscRelated: materialForm.fscRelated,
        } : receipt),
      }));
    } else {
      const receiptNumber = generateCode('RCV', data.materialReceipts.map((receipt) => receipt.receiptNumber), materialForm.receivedDate);
      const newReceipt: MaterialReceipt = {
        id: receiptNumber,
        receiptNumber,
        createdAt: new Date().toISOString(),
        receivedDate: materialForm.receivedDate,
        supplierName: materialForm.supplierName,
        supplierBatchNumber: materialForm.supplierBatchNumber,
        internalRollCode: materialForm.internalRollCode,
        paperType: materialForm.paperType,
        gsm: materialForm.gsm,
        width: materialForm.width,
        quantityReceived: Number(materialForm.quantityReceived),
        quantityUnit: materialForm.quantityUnit,
        fscClaimType: materialForm.fscClaimType,
        supplierCertificateCode: materialForm.supplierCertificateCode,
        invoiceReference: materialForm.invoiceReference,
        storageLocation: materialForm.storageLocation,
        inspectionNotes: materialForm.inspectionNotes,
        fscRelated: materialForm.fscRelated,
      };
      setData((current) => ({ ...current, materialReceipts: [newReceipt, ...current.materialReceipts] }));
    }
    resetMaterialEditor();
  }

  function handleSaveProduction() {
    if (!productionForm.logDate || !productionForm.jobId || !productionForm.logType || !productionForm.operatorName) {
      setProductionMessage('Log date, process type, linked job, and operator are required.');
      return;
    }
    const linkedJob = jobsById.get(productionForm.jobId);
    if (!linkedJob) {
      setProductionMessage('Select a valid job card before saving.');
      return;
    }
    const linkedMaterial = productionForm.sourceMaterialId ? materialsById.get(productionForm.sourceMaterialId) : undefined;
    setProductionMessage('');
    const payload = {
      logDate: productionForm.logDate,
      logType: productionForm.logType,
      jobId: linkedJob.id,
      jobNumber: linkedJob.jobNumber,
      customerName: linkedJob.customerName,
      operatorName: productionForm.operatorName,
      machine: productionForm.machine,
      sourceMaterialId: productionForm.sourceMaterialId,
      sourceMaterialCode: linkedMaterial?.internalRollCode ?? '',
      setupTimeMinutes: Number(productionForm.setupTimeMinutes || 0),
      notes: productionForm.notes,
      operatorSignature: productionForm.operatorSignature,
      fscRelated: productionForm.fscRelated,
      rollCode: productionForm.rollCode,
      height: productionForm.height,
      gusset: productionForm.gusset,
      handleType: productionForm.handleType,
      goodBags: Number(productionForm.goodBags || 0),
      rejectBags: Number(productionForm.rejectBags || 0),
      heightChange: productionForm.heightChange,
      printingMethod: productionForm.printingMethod,
      bagSize: productionForm.bagSize,
      numberOfColors: Number(productionForm.numberOfColors || 0),
      quantityPrinted: Number(productionForm.quantityPrinted || 0),
      materialSourceCode: productionForm.materialSourceCode,
      rollWidth: productionForm.rollWidth,
      metersKgPrinted: Number(productionForm.metersKgPrinted || 0),
      rejectMetersKg: Number(productionForm.rejectMetersKg || 0),
      parentRollCode: productionForm.parentRollCode,
      parentWidth: productionForm.parentWidth,
      targetChildWidth: productionForm.targetChildWidth,
      numberOfChildRolls: Number(productionForm.numberOfChildRolls || 0),
      childDiameter: productionForm.childDiameter,
      totalWasteKg: Number(productionForm.totalWasteKg || 0),
      bladeChange: productionForm.bladeChange,
    };
    if (productionEditingId) {
      setData((current) => ({
        ...current,
        productionLogs: current.productionLogs.map((log) => log.id === productionEditingId ? { ...log, ...payload } : log),
      }));
    } else {
      const logNumber = generateCode('PRD', data.productionLogs.map((log) => log.logNumber), productionForm.logDate);
      const newLog: ProductionLogEntry = { id: logNumber, logNumber, createdAt: new Date().toISOString(), ...payload };
      setData((current) => ({ ...current, productionLogs: [newLog, ...current.productionLogs] }));
    }
    resetProductionEditor();
  }

  function handleSaveWaste() {
    if (!wasteForm.wasteDate || !wasteForm.jobId || !wasteForm.wasteQuantity || !wasteForm.wasteReason) {
      setWasteMessage('Date, linked job, waste quantity, and waste reason are required.');
      return;
    }
    const linkedJob = jobsById.get(wasteForm.jobId);
    if (!linkedJob) {
      setWasteMessage('Select a valid job card before saving.');
      return;
    }
    const linkedLog = wasteForm.productionLogId ? productionLogsById.get(wasteForm.productionLogId) : undefined;
    setWasteMessage('');
    const payload = {
      wasteDate: wasteForm.wasteDate,
      jobId: linkedJob.id,
      jobNumber: linkedJob.jobNumber,
      customerName: linkedJob.customerName,
      productName: linkedJob.productName,
      productionLogId: wasteForm.productionLogId,
      productionLogNumber: linkedLog?.logNumber ?? '',
      wasteQuantity: Number(wasteForm.wasteQuantity),
      wasteUnit: wasteForm.wasteUnit,
      wasteReason: wasteForm.wasteReason,
      notes: wasteForm.notes,
      enteredBy: wasteForm.enteredBy,
      fscRelated: wasteForm.fscRelated,
    };
    if (wasteEditingId) {
      setData((current) => ({ ...current, wasteEntries: current.wasteEntries.map((entry) => entry.id === wasteEditingId ? { ...entry, ...payload } : entry) }));
    } else {
      const wasteNumber = generateCode('WST', data.wasteEntries.map((entry) => entry.wasteNumber), wasteForm.wasteDate);
      const newEntry: WasteEntry = { id: wasteNumber, wasteNumber, createdAt: new Date().toISOString(), ...payload };
      setData((current) => ({ ...current, wasteEntries: [newEntry, ...current.wasteEntries] }));
    }
    resetWasteEditor();
  }

  function handleSavePaper() {
    if (!paperForm.logDate || !paperForm.jobId || !paperForm.paperType || !paperForm.quantityUsed) {
      setPaperMessage('Date, linked job, paper type, and quantity used are required.');
      return;
    }
    const linkedJob = jobsById.get(paperForm.jobId);
    if (!linkedJob) {
      setPaperMessage('Select a valid job card before saving.');
      return;
    }
    const linkedReceipt = paperForm.materialReceiptId ? materialsById.get(paperForm.materialReceiptId) : undefined;
    setPaperMessage('');
    const payload = {
      logDate: paperForm.logDate,
      jobId: linkedJob.id,
      jobNumber: linkedJob.jobNumber,
      customerName: linkedJob.customerName,
      materialReceiptId: paperForm.materialReceiptId,
      materialReceiptNumber: linkedReceipt?.receiptNumber ?? '',
      paperType: paperForm.paperType,
      gsm: paperForm.gsm,
      width: paperForm.width,
      quantityUsed: Number(paperForm.quantityUsed),
      quantityUnit: paperForm.quantityUnit,
      paperCode: paperForm.paperCode,
      notes: paperForm.notes,
      fscRelated: paperForm.fscRelated,
    };
    if (paperEditingId) {
      setData((current) => ({ ...current, paperLogs: current.paperLogs.map((log) => log.id === paperEditingId ? { ...log, ...payload } : log) }));
    } else {
      const paperLogNumber = generateCode('PPR', data.paperLogs.map((log) => log.paperLogNumber), paperForm.logDate);
      const newLog: PaperLog = { id: paperLogNumber, paperLogNumber, createdAt: new Date().toISOString(), ...payload };
      setData((current) => ({ ...current, paperLogs: [newLog, ...current.paperLogs] }));
    }
    resetPaperEditor();
  }

  function handleSaveDispatch() {
    if (!dispatchForm.dispatchDate || !dispatchForm.jobId || !dispatchForm.quantityDispatched) {
      setDispatchMessage('Dispatch date, linked job, and quantity dispatched are required.');
      return;
    }
    const linkedJob = jobsById.get(dispatchForm.jobId);
    if (!linkedJob) {
      setDispatchMessage('Select a valid job card before saving.');
      return;
    }
    const dispatchQuantity = Number(dispatchForm.quantityDispatched);
    const previousRecord = dispatchEditingId ? data.dispatchRecords.find((record) => record.id === dispatchEditingId) : undefined;
    const linkedStock = dispatchForm.finishedGoodsStockId ? finishedStockById.get(dispatchForm.finishedGoodsStockId) : undefined;
    if (dispatchForm.finishedGoodsStockId && !linkedStock) {
      setDispatchMessage('Select a valid finished stock batch before saving.');
      return;
    }
    if (linkedStock) {
      const restoredAvailable =
        previousRecord && previousRecord.finishedGoodsStockId === linkedStock.id
          ? linkedStock.quantityAvailable + previousRecord.quantityDispatched
          : linkedStock.quantityAvailable;
      if (dispatchQuantity > restoredAvailable) {
        setDispatchMessage(`Dispatch quantity exceeds available stock. Available: ${restoredAvailable} ${linkedStock.quantityUnit}.`);
        return;
      }
    }
    setDispatchMessage('');
    const payload = {
      dispatchDate: dispatchForm.dispatchDate,
      jobId: linkedJob.id,
      jobNumber: linkedJob.jobNumber,
      customerName: linkedJob.customerName,
      finishedGoodsStockId: linkedStock?.id ?? '',
      finishedGoodsStockNumber: linkedStock?.stockNumber ?? '',
      quantityDispatched: dispatchQuantity,
      quantityUnit: dispatchForm.quantityUnit,
      labelReference: dispatchForm.labelReference,
      deliveryReference: dispatchForm.deliveryReference,
      issueNotes: dispatchForm.issueNotes,
      fscRelated: dispatchForm.fscRelated,
    };
    setData((current) => {
      let nextFinishedStock = current.finishedGoodsStock.map((item) => ({ ...item }));

      if (previousRecord?.finishedGoodsStockId) {
        nextFinishedStock = nextFinishedStock.map((item) => item.id === previousRecord.finishedGoodsStockId ? {
          ...item,
          quantityOnHand: item.quantityOnHand + previousRecord.quantityDispatched,
          quantityAvailable: item.quantityAvailable + previousRecord.quantityDispatched,
        } : item);
      }

      if (payload.finishedGoodsStockId) {
        nextFinishedStock = nextFinishedStock.map((item) => item.id === payload.finishedGoodsStockId ? {
          ...item,
          quantityOnHand: Math.max(item.quantityOnHand - payload.quantityDispatched, 0),
          quantityAvailable: Math.max(item.quantityAvailable - payload.quantityDispatched, 0),
          stockStatus: item.quantityOnHand - payload.quantityDispatched <= 0 ? 'Dispatched' : item.stockStatus,
        } : item);
      }

      if (dispatchEditingId) {
        return {
          ...current,
          finishedGoodsStock: nextFinishedStock,
          dispatchRecords: current.dispatchRecords.map((record) => record.id === dispatchEditingId ? { ...record, ...payload } : record),
        };
      }

      const dispatchNumber = generateCode('DSP', current.dispatchRecords.map((record) => record.dispatchNumber), dispatchForm.dispatchDate);
      const newRecord: DispatchRecord = { id: dispatchNumber, dispatchNumber, createdAt: new Date().toISOString(), ...payload };
      return {
        ...current,
        finishedGoodsStock: nextFinishedStock,
        dispatchRecords: [newRecord, ...current.dispatchRecords],
      };
    });
    resetDispatchEditor();
  }

  function editJob(job: JobCard) {
    setJobEditingId(job.id);
    setSelectedJobId(job.id);
    setJobForm({
      jobDate: job.jobDate,
      dueDate: job.dueDate,
      clientId: job.clientId,
      pricingTierId: job.pricingTierId,
      productId: job.productId,
      customerName: job.customerName,
      customerReference: job.customerReference,
      productName: job.productName,
      description: job.description,
      sizeSpec: job.sizeSpec,
      paperType: job.paperType,
      gsm: job.gsm,
      quantityPlanned: String(job.quantityPlanned),
      quantityCompleted: String(job.quantityCompleted),
      status: job.status,
      artworkReceived: job.artworkReceived,
      proofSent: job.proofSent,
      approvalStatus: job.approvalStatus,
      approvalDate: job.approvalDate,
      changesRequested: job.changesRequested,
      artworkNotes: job.artworkNotes,
      reserveFromStock: job.reserveFromStock,
      reservedFinishedGoodsStockId: job.reservedFinishedGoodsStockId,
      reservedQuantity: String(job.reservedQuantity),
      stockReservationStatus: job.stockReservationStatus,
      dispatchStatus: job.dispatchStatus,
      qualityNotes: job.qualityNotes,
      notes: job.notes,
      fscRelated: job.fscRelated,
    });
    setView('jobs');
  }

  function editFinishedStock(item: FinishedGoodsStock) {
    setStockEditingId(item.id);
    setStockForm({
      storedDate: item.storedDate,
      productId: item.productId,
      clientId: item.clientId,
      jobId: item.jobId,
      quantityOnHand: String(item.quantityOnHand),
      quantityReserved: String(item.quantityReserved),
      quantityUnit: item.quantityUnit,
      storageLocation: item.storageLocation,
      stockStatus: item.stockStatus,
      brandingStatus: item.brandingStatus,
      notes: item.notes,
    });
    setView('finishedStock');
  }

  function editSparePart(part: SparePart) {
    setSpareEditingId(part.id);
    setSpareForm({
      partName: part.partName,
      category: part.category,
      machineReference: part.machineReference,
      supplierName: part.supplierName,
      quantityOnHand: String(part.quantityOnHand),
      minimumStockLevel: String(part.minimumStockLevel),
      reorderLevel: String(part.reorderLevel),
      unitOfMeasure: part.unitOfMeasure,
      unitCost: String(part.unitCost),
      storageLocation: part.storageLocation,
      lastPurchaseDate: part.lastPurchaseDate,
      notes: part.notes,
    });
    setView('spares');
  }

  function duplicateJob(job: JobCard) {
    setJobEditingId(null);
    setJobForm({
      jobDate: getToday(),
      dueDate: job.dueDate,
      clientId: job.clientId,
      pricingTierId: job.pricingTierId,
      productId: job.productId,
      customerName: job.customerName,
      customerReference: job.customerReference,
      productName: job.productName,
      description: job.description,
      sizeSpec: job.sizeSpec,
      paperType: job.paperType,
      gsm: job.gsm,
      quantityPlanned: String(job.quantityPlanned),
      quantityCompleted: '0',
      status: 'Draft',
      artworkReceived: job.artworkReceived,
      proofSent: job.proofSent,
      approvalStatus: job.approvalStatus,
      approvalDate: job.approvalDate,
      changesRequested: job.changesRequested,
      artworkNotes: job.artworkNotes,
      reserveFromStock: false,
      reservedFinishedGoodsStockId: '',
      reservedQuantity: '',
      stockReservationStatus: 'Not Checked',
      dispatchStatus: '',
      qualityNotes: job.qualityNotes,
      notes: job.notes,
      fscRelated: job.fscRelated,
    });
    setJobMessage('Duplicate loaded. Saving will create a new job number.');
    setView('jobs');
  }

  function quickAddProduction(job: JobCard) {
    setProductionForm((current) => ({
      ...createInitialProductionForm(),
      jobId: job.id,
      bagSize: job.sizeSpec,
      fscRelated: job.fscRelated,
    }));
    setProductionEditingId(null);
    setProductionMessage('');
    setView('production');
  }

  function quickAddWaste(job: JobCard) {
    setWasteForm({ ...createInitialWasteForm(), jobId: job.id, fscRelated: job.fscRelated });
    setWasteEditingId(null);
    setWasteMessage('');
    setView('waste');
  }

  function quickAddPaper(job: JobCard) {
    setPaperForm({
      ...createInitialPaperForm(),
      jobId: job.id,
      paperType: job.paperType,
      gsm: job.gsm,
      fscRelated: job.fscRelated,
    });
    setPaperEditingId(null);
    setPaperMessage('');
    setView('paper');
  }

  function quickAddDispatch(job: JobCard) {
    setDispatchForm({
      ...createInitialDispatchForm(),
      jobId: job.id,
      fscRelated: job.fscRelated,
    });
    setDispatchEditingId(null);
    setDispatchMessage('');
    setView('dispatch');
  }

  function editMaterial(receipt: MaterialReceipt) {
    setMaterialEditingId(receipt.id);
    setMaterialForm({
      receivedDate: receipt.receivedDate,
      supplierName: receipt.supplierName,
      supplierBatchNumber: receipt.supplierBatchNumber,
      internalRollCode: receipt.internalRollCode,
      paperType: receipt.paperType,
      gsm: receipt.gsm,
      width: receipt.width,
      quantityReceived: String(receipt.quantityReceived),
      quantityUnit: receipt.quantityUnit,
      fscClaimType: receipt.fscClaimType,
      supplierCertificateCode: receipt.supplierCertificateCode,
      invoiceReference: receipt.invoiceReference,
      storageLocation: receipt.storageLocation,
      inspectionNotes: receipt.inspectionNotes,
      fscRelated: receipt.fscRelated,
    });
    setView('materials');
  }

  function editTier(tier: PricingTier) {
    setTierEditingId(tier.id);
    setTierForm({
      name: tier.name,
      type: tier.type,
      defaultMarginPercent: String(tier.defaultMarginPercent),
      brandingMarginPercent: String(tier.brandingMarginPercent),
      notes: tier.notes,
    });
    setView('pricing');
  }

  function editClient(client: Client) {
    setClientEditingId(client.id);
    setClientForm({
      name: client.name,
      code: client.code,
      pricingTierId: client.pricingTierId,
      brandingDefault: client.brandingDefault,
      defaultMarginPercent: String(client.defaultMarginPercent),
      creditLimit: String(client.creditLimit),
      currentBalance: String(client.currentBalance),
      paymentTerms: client.paymentTerms,
      accountHold: client.accountHold,
      contactName: client.contactName,
      contactEmail: client.contactEmail,
      notes: client.notes,
      active: client.active,
    });
    setView('clients');
  }

  function editProduct(product: Product) {
    setProductEditingId(product.id);
    setProductForm({
      name: product.name,
      sku: product.sku,
      category: product.category,
      supplyType: product.supplyType,
      brandingAllowed: product.brandingAllowed,
      defaultUnit: product.defaultUnit,
      defaultPaperType: product.defaultPaperType,
      defaultGsm: product.defaultGsm,
      notes: product.notes,
      active: product.active,
    });
    setView('products');
  }

  function editProduction(log: ProductionLogEntry) {
    setProductionEditingId(log.id);
    setProductionForm({
      logDate: log.logDate,
      logType: log.logType,
      jobId: log.jobId,
      operatorName: log.operatorName,
      machine: log.machine,
      sourceMaterialId: log.sourceMaterialId,
      setupTimeMinutes: String(log.setupTimeMinutes),
      notes: log.notes,
      operatorSignature: log.operatorSignature,
      fscRelated: log.fscRelated,
      rollCode: log.rollCode,
      height: log.height,
      gusset: log.gusset,
      handleType: log.handleType,
      goodBags: String(log.goodBags),
      rejectBags: String(log.rejectBags),
      heightChange: log.heightChange,
      printingMethod: log.printingMethod,
      bagSize: log.bagSize,
      numberOfColors: String(log.numberOfColors),
      quantityPrinted: String(log.quantityPrinted),
      materialSourceCode: log.materialSourceCode,
      rollWidth: log.rollWidth,
      metersKgPrinted: String(log.metersKgPrinted),
      rejectMetersKg: String(log.rejectMetersKg),
      parentRollCode: log.parentRollCode,
      parentWidth: log.parentWidth,
      targetChildWidth: log.targetChildWidth,
      numberOfChildRolls: String(log.numberOfChildRolls),
      childDiameter: log.childDiameter,
      totalWasteKg: String(log.totalWasteKg),
      bladeChange: log.bladeChange,
    });
    setView('production');
  }

  function editWaste(entry: WasteEntry) {
    setWasteEditingId(entry.id);
    setWasteForm({
      wasteDate: entry.wasteDate,
      jobId: entry.jobId,
      productionLogId: entry.productionLogId,
      wasteQuantity: String(entry.wasteQuantity),
      wasteUnit: entry.wasteUnit,
      wasteReason: entry.wasteReason,
      notes: entry.notes,
      enteredBy: entry.enteredBy,
      fscRelated: entry.fscRelated,
    });
    setView('waste');
  }

  function editPaper(log: PaperLog) {
    setPaperEditingId(log.id);
    setPaperForm({
      logDate: log.logDate,
      jobId: log.jobId,
      materialReceiptId: log.materialReceiptId,
      paperType: log.paperType,
      gsm: log.gsm,
      width: log.width,
      quantityUsed: String(log.quantityUsed),
      quantityUnit: log.quantityUnit,
      paperCode: log.paperCode,
      notes: log.notes,
      fscRelated: log.fscRelated,
    });
    setView('paper');
  }

  function editDispatch(record: DispatchRecord) {
    setDispatchEditingId(record.id);
    setDispatchForm({
      dispatchDate: record.dispatchDate,
      jobId: record.jobId,
      finishedGoodsStockId: record.finishedGoodsStockId,
      quantityDispatched: String(record.quantityDispatched),
      quantityUnit: record.quantityUnit,
      labelReference: record.labelReference,
      deliveryReference: record.deliveryReference,
      issueNotes: record.issueNotes,
      fscRelated: record.fscRelated,
    });
    setView('dispatch');
  }

  function exportReports() {
    downloadCsv(
      `jomopak-report-${reportFilters.month || 'custom-range'}.csv`,
      reportProductionRows.map((row) => ({
        'Job Number': row.jobNumber,
        'Job Date': row.jobDate,
        Customer: row.customerName,
        Product: row.productName,
        Status: row.status,
        'Qty Planned': row.quantityPlanned,
        'Qty Completed': row.quantityCompleted,
        'Production Logs': getProductionLogsForJob(reportJobs.find((job) => job.jobNumber === row.jobNumber)?.id ?? '', data.productionLogs),
        'Paper Used': row.paperUsed,
        'Total Waste': row.totalWaste,
        'Waste %': row.wastePercent,
        FSC: row.fscRelated,
      })),
    );
  }

  return (
    <AppLayout view={view} onViewChange={setView}>
      {loading && (
        <div className="card">
          <p className="muted">Loading shared JomoPak data from Supabase...</p>
        </div>
      )}

      {!loading && (
        <>
      {view === 'dashboard' && (
        <DashboardPage
          dashboardMonth={dashboardMonth}
          setDashboardMonth={setDashboardMonth}
          monthOptions={monthOptions}
          jobs={data.jobs}
          clients={data.clients}
          finishedGoodsStock={data.finishedGoodsStock}
          spareParts={data.spareParts}
          materialReceipts={data.materialReceipts}
          productionLogs={data.productionLogs}
          wasteEntries={data.wasteEntries}
          paperLogs={data.paperLogs}
          dispatchRecords={data.dispatchRecords}
          dashboardJobs={dashboardJobs}
          dashboardMaterials={dashboardMaterials}
          dashboardProductionLogs={dashboardProductionLogs}
          dashboardWaste={dashboardWaste}
          dashboardPaper={dashboardPaper}
          dashboardDispatch={dashboardDispatch}
          dashboardFinishedStock={dashboardFinishedStock}
          dashboardWasteByReason={dashboardWasteByReason}
          dashboardTopPaper={dashboardTopPaper}
        />
      )}

      {view === 'jobs' && (
        <JobCardsPage
          monthOptions={monthOptions}
          clients={data.clients}
          products={data.products}
          pricingTiers={data.pricingTiers}
          finishedGoodsStock={data.finishedGoodsStock}
          jobForm={jobForm}
          setJobForm={setJobForm}
          jobEditingId={jobEditingId}
          jobMessage={jobMessage}
          onSave={handleSaveJob}
          onReset={resetJobEditor}
          jobFilters={jobFilters}
          setJobFilters={setJobFilters}
          filteredJobs={filteredJobs}
          selectedJobId={selectedJobId}
          onSelectJob={setSelectedJobId}
          selectedJobMaterials={selectedJobMaterials}
          selectedJobProductionLogs={selectedJobProductionLogs}
          selectedJobWasteEntries={selectedJobWasteEntries}
          selectedJobPaperLogs={selectedJobPaperLogs}
          selectedJobDispatchRecords={selectedJobDispatchRecords}
          onEdit={editJob}
          onDuplicate={duplicateJob}
          onQuickAddProduction={quickAddProduction}
          onQuickAddWaste={quickAddWaste}
          onQuickAddPaper={quickAddPaper}
          onQuickAddDispatch={quickAddDispatch}
        />
      )}

      {view === 'products' && (
        <ProductsPage
          productForm={productForm}
          setProductForm={setProductForm}
          productEditingId={productEditingId}
          productMessage={productMessage}
          onSave={handleSaveProduct}
          onReset={resetProductEditor}
          productFilters={productFilters}
          setProductFilters={setProductFilters}
          filteredProducts={filteredProducts}
          onEdit={editProduct}
        />
      )}

      {view === 'clients' && (
        <ClientsPage
          pricingTiers={data.pricingTiers}
          clientForm={clientForm}
          setClientForm={setClientForm}
          clientEditingId={clientEditingId}
          clientMessage={clientMessage}
          onSave={handleSaveClient}
          onReset={resetClientEditor}
          clientFilters={clientFilters}
          setClientFilters={setClientFilters}
          filteredClients={filteredClients}
          onEdit={editClient}
        />
      )}

      {view === 'pricing' && (
        <PricingTiersPage
          tierForm={tierForm}
          setTierForm={setTierForm}
          tierEditingId={tierEditingId}
          tierMessage={tierMessage}
          onSave={handleSaveTier}
          onReset={resetTierEditor}
          tierFilters={tierFilters}
          setTierFilters={setTierFilters}
          filteredPricingTiers={filteredPricingTiers}
          onEdit={editTier}
        />
      )}

      {view === 'finishedStock' && (
        <FinishedGoodsStockPage
          products={data.products}
          clients={data.clients}
          jobs={data.jobs}
          stockForm={stockForm}
          setStockForm={setStockForm}
          stockEditingId={stockEditingId}
          stockMessage={stockMessage}
          onSave={handleSaveFinishedStock}
          onReset={resetStockEditor}
          stockFilters={stockFilters}
          setStockFilters={setStockFilters}
          filteredStock={filteredFinishedStock}
          onEdit={editFinishedStock}
        />
      )}

      {view === 'spares' && (
        <SparePartsPage
          spareForm={spareForm}
          setSpareForm={setSpareForm}
          spareEditingId={spareEditingId}
          spareMessage={spareMessage}
          onSave={handleSaveSparePart}
          onReset={resetSpareEditor}
          spareFilters={spareFilters}
          setSpareFilters={setSpareFilters}
          filteredSpares={filteredSpareParts}
          onEdit={editSparePart}
        />
      )}

      {view === 'materials' && (
        <MaterialsReceivingPage
          monthOptions={monthOptions}
          materialForm={materialForm}
          setMaterialForm={setMaterialForm}
          materialEditingId={materialEditingId}
          materialMessage={materialMessage}
          onSave={handleSaveMaterial}
          onReset={resetMaterialEditor}
          materialFilters={materialFilters}
          setMaterialFilters={setMaterialFilters}
          filteredMaterialReceipts={filteredMaterialReceipts}
          onEdit={editMaterial}
        />
      )}

      {view === 'production' && (
        <ProductionLogsPage
          jobs={data.jobs}
          materialReceipts={data.materialReceipts}
          monthOptions={monthOptions}
          productionForm={productionForm}
          setProductionForm={setProductionForm}
          productionEditingId={productionEditingId}
          productionMessage={productionMessage}
          onSave={handleSaveProduction}
          onReset={resetProductionEditor}
          productionFilters={productionFilters}
          setProductionFilters={setProductionFilters}
          filteredProductionLogs={filteredProductionLogs}
          onEdit={editProduction}
        />
      )}

      {view === 'waste' && (
        <WasteLogPage
          jobs={data.jobs}
          productionLogs={data.productionLogs}
          monthOptions={monthOptions}
          wasteForm={wasteForm}
          setWasteForm={setWasteForm}
          wasteEditingId={wasteEditingId}
          wasteMessage={wasteMessage}
          onSave={handleSaveWaste}
          onReset={resetWasteEditor}
          selectedWasteJob={selectedWasteJob}
          wasteFilters={wasteFilters}
          setWasteFilters={setWasteFilters}
          filteredWasteEntries={filteredWasteEntries}
          onEdit={editWaste}
        />
      )}

      {view === 'paper' && (
        <PaperLogPage
          jobs={data.jobs}
          materialReceipts={data.materialReceipts}
          monthOptions={monthOptions}
          paperForm={paperForm}
          setPaperForm={setPaperForm}
          paperEditingId={paperEditingId}
          paperMessage={paperMessage}
          onSave={handleSavePaper}
          onReset={resetPaperEditor}
          selectedPaperJob={selectedPaperJob}
          paperFilters={paperFilters}
          setPaperFilters={setPaperFilters}
          filteredPaperLogs={filteredPaperLogs}
          onEdit={editPaper}
        />
      )}

      {view === 'dispatch' && (
        <DispatchPage
          jobs={data.jobs}
          finishedGoodsStock={data.finishedGoodsStock}
          monthOptions={monthOptions}
          dispatchForm={dispatchForm}
          setDispatchForm={setDispatchForm}
          dispatchEditingId={dispatchEditingId}
          dispatchMessage={dispatchMessage}
          onSave={handleSaveDispatch}
          onReset={resetDispatchEditor}
          dispatchFilters={dispatchFilters}
          setDispatchFilters={setDispatchFilters}
          filteredDispatchRecords={filteredDispatchRecords}
          onEdit={editDispatch}
        />
      )}

      {view === 'reports' && (
        <ReportsPage
          monthOptions={monthOptions}
          reportFilters={reportFilters}
          setReportFilters={setReportFilters}
          reportJobsCount={reportJobs.length}
          reportWasteTotal={reportWasteEntries.reduce((sum, entry) => sum + entry.wasteQuantity, 0)}
          reportPaperLogsCount={reportPaperLogs.length}
          reportFscTaggedCount={
            reportJobs.filter((job) => job.fscRelated).length +
            reportWasteEntries.filter((entry) => entry.fscRelated).length +
            reportPaperLogs.filter((log) => log.fscRelated).length
          }
          averageWastePerJob={calculateAverageWastePerJob(reportWasteEntries, reportJobs)}
          averageWastePerCompletedJob={calculateAverageWastePerCompletedJob(reportWasteEntries, reportJobs)}
          productionRows={reportProductionRows}
          wasteByReason={reportWasteByReason}
          wasteByJob={reportWasteByJob}
          paperByJob={reportPaperByJob}
          paperByType={reportPaperByType}
          onExport={exportReports}
          onPrint={() => window.print()}
        />
      )}
        </>
      )}
    </AppLayout>
  );
}

export default App;
