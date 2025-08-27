

// Mock Firebase User
export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  role: 'admin' | 'consultant';
}

export enum ClientStatus {
  Active = 'Activo',
  Pending = 'Pendiente',
  Inactive = 'Inactivo',
  Overdue = 'Vencido',
}

export interface Client {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  status: ClientStatus;
  nextPaymentDate: string; // ISO string
  creationDate: string; // ISO string
}

export enum PaymentStatus {
    Pending = 'Pendiente',
    Approved = 'Aprobado',
    Rejected = 'Rechazado',
}

export interface Payment {
  id: string;
  clientId: string;
  amount: number;
  date: string; // ISO string
  status: PaymentStatus;
  proofUrl?: string; // Should be a URL, but for the mock it can be the filename
  fileName?: string;
}

export interface Notification {
  id: string;
  clientId: string;
  date: string; // ISO string
  type: string;
  content: string;
  read: boolean;
}

export interface TimeLog {
  id: string;
  clientId:string;
  date: string; // ISO string
  phase: string;
  hours: number;
  cost: number;
}

export interface AuditLog {
  id:string;
  date: string; // ISO string
  user: string; // email or name
  action: string;
  details: string;
}

export enum CommissionType {
  Percentage = 'Porcentaje',
  Fixed = 'Fijo',
}

export interface Referral {
  id: string;
  name: string;
  email: string;
  phone: string; // for WhatsApp
  commissionType: CommissionType;
  commissionValue: number;
  linkedClientIds: string[];
  periodIsUnlimited: boolean;
  commissionStartDate: string; // ISO string
  commissionEndDate?: string; // ISO string, optional if unlimited
  creationDate: string; // ISO string
}

export enum PayoutStatus {
    Pending = 'Pendiente',
    Paid = 'Pagado',
}

export interface Payout {
    id: string;
    referralId: string;
    clientId: string;
    clientPaymentId: string;
    clientPaymentAmount: number;
    clientPaymentDate: string; // ISO string
    commissionAmount: number;
    status: PayoutStatus;
    payoutDate?: string; // ISO string, date commission was paid
}

export enum ContractStatus {
    Draft = 'Borrador',
    Sent = 'Enviado',
    Signed = 'Firmado',
    Voided = 'Anulado',
}

export interface Contract {
  id: string;
  clientId: string;
  creationDate: string; // ISO string
  sentDate?: string; // ISO string
  signedDate?: string; // ISO string
  status: ContractStatus;
  serviceType: string;
  price: number;
  content: string; // The full contract text
  signedByName?: string;
  signatureDataUrl?: string; // For a canvas signature
  shareableId?: string;
}


// For System Status Page
export enum SystemStatus {
  Operational = 'Operacional',
  Degraded = 'Rendimiento Degradado',
  Outage = 'Interrupción del Servicio',
}

export interface SystemComponent {
  id: string;
  name: string;
  status: SystemStatus;
  uptime90d: number; // percentage
  icon: React.FC<React.SVGProps<SVGSVGElement>>;
}

export interface Incident {
  id: string;
  date: string; // ISO string
  resolvedDate?: string; // ISO string
  title: string;
  updates: {
    timestamp: string; // ISO string
    status: SystemStatus;
    description: string;
  }[];
}

// For Product Analytics
export interface ProductMetrics {
  dau: number;
  mau: number;
  churnRate: number; // percentage
  newSignups: number;
}

export interface CohortData {
  cohortName: string; // e.g., "Semana del 1 de Ago"
  totalUsers: number;
  retention: (number | null)[]; // percentage retention week by week
}

export interface FunnelStep {
  name: string;
  value: number;
  color: string;
}

// For AI Churn Risk
export interface ChurnRiskPrediction {
    riskLevel: 'Bajo' | 'Medio' | 'Alto';
    justification: string;
    recommendations?: string[];
}
