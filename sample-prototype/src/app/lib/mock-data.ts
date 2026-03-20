// Mock data for Kavacham PWA

export const PLATFORMS = [
  { id: 'swiggy', name: 'Swiggy' },
  { id: 'zomato', name: 'Zomato' },
  { id: 'uber-eats', name: 'Uber Eats' },
  { id: 'dunzo', name: 'Dunzo' },
];

export const CITIES = [
  { id: 'chennai', name: 'Chennai' },
  { id: 'bangalore', name: 'Bangalore' },
  { id: 'mumbai', name: 'Mumbai' },
  { id: 'delhi', name: 'Delhi' },
  { id: 'hyderabad', name: 'Hyderabad' },
];

export const ZONES = {
  chennai: [
    { id: 't-nagar', name: 'T. Nagar' },
    { id: 'anna-nagar', name: 'Anna Nagar' },
    { id: 'velachery', name: 'Velachery' },
    { id: 'tambaram', name: 'Tambaram' },
  ],
  bangalore: [
    { id: 'koramangala', name: 'Koramangala' },
    { id: 'indiranagar', name: 'Indiranagar' },
    { id: 'whitefield', name: 'Whitefield' },
  ],
  mumbai: [
    { id: 'andheri', name: 'Andheri' },
    { id: 'bandra', name: 'Bandra' },
    { id: 'powai', name: 'Powai' },
  ],
};

export const PLANS = [
  {
    id: 'basic',
    name: 'Basic',
    price: 49,
    coverage: 2500,
    maxPayout: 500,
    triggers: ['Rain'],
    description: 'Essential protection for occasional disruptions',
  },
  {
    id: 'standard',
    name: 'Standard',
    price: 99,
    coverage: 5000,
    maxPayout: 1000,
    triggers: ['Rain', 'AQI'],
    description: 'Comprehensive coverage for regular workers',
    recommended: true,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 149,
    coverage: 7500,
    maxPayout: 1500,
    triggers: ['Rain', 'AQI', 'Curfew'],
    description: 'Maximum protection with all trigger types',
  },
];

export const MOCK_CLAIMS = [
  {
    id: 'claim-001',
    date: '2026-03-15',
    type: 'Rain',
    amount: 600,
    status: 'Credited',
    zone: 'T. Nagar',
  },
  {
    id: 'claim-002',
    date: '2026-03-10',
    type: 'AQI',
    amount: 400,
    status: 'Credited',
    zone: 'T. Nagar',
  },
  {
    id: 'claim-003',
    date: '2026-03-05',
    type: 'Rain',
    amount: 600,
    status: 'Credited',
    zone: 'T. Nagar',
  },
  {
    id: 'claim-004',
    date: '2026-02-28',
    type: 'AQI',
    amount: 500,
    status: 'Credited',
    zone: 'Anna Nagar',
  },
];

export const MOCK_NOTIFICATIONS = [
  {
    id: 'notif-001',
    message: 'Heavy rain detected. ₹600 credited to your account.',
    timestamp: '2026-03-15T10:30:00',
    type: 'payout',
  },
  {
    id: 'notif-002',
    message: 'High AQI alert tomorrow. Stay safe!',
    timestamp: '2026-03-14T18:00:00',
    type: 'warning',
  },
  {
    id: 'notif-003',
    message: 'Your policy has been renewed successfully.',
    timestamp: '2026-03-01T09:00:00',
    type: 'info',
  },
];

// Admin Dashboard Mock Data
export const ADMIN_STATS = {
  activePolicies: 12453,
  claimsToday: 342,
  totalPayouts: 8234500,
  lossRatio: 0.68,
};

export const ADMIN_WEEKLY_PAYOUTS = [
  { day: 'Mon', amount: 125000 },
  { day: 'Tue', amount: 89000 },
  { day: 'Wed', amount: 234000 },
  { day: 'Thu', amount: 156000 },
  { day: 'Fri', amount: 198000 },
  { day: 'Sat', amount: 267000 },
  { day: 'Sun', amount: 312000 },
];

export const ADMIN_ZONE_DATA = [
  {
    id: 'zone-1',
    name: 'T. Nagar',
    dcs: 85,
    status: 'triggered',
    activeWorkers: 234,
    expectedPayout: 140400,
    lat: 13.0418,
    lng: 80.2341,
  },
  {
    id: 'zone-2',
    name: 'Anna Nagar',
    dcs: 65,
    status: 'risk',
    activeWorkers: 189,
    expectedPayout: 94500,
    lat: 13.0850,
    lng: 80.2101,
  },
  {
    id: 'zone-3',
    name: 'Velachery',
    dcs: 35,
    status: 'safe',
    activeWorkers: 156,
    expectedPayout: 0,
    lat: 12.9750,
    lng: 80.2167,
  },
  {
    id: 'zone-4',
    name: 'Tambaram',
    dcs: 72,
    status: 'risk',
    activeWorkers: 98,
    expectedPayout: 49000,
    lat: 12.9229,
    lng: 80.1275,
  },
];

export const ADMIN_CLAIMS_PIPELINE = [
  {
    id: 'pipeline-001',
    workerName: 'Ravi Kumar',
    workerId: 'WK-12453',
    zone: 'T. Nagar',
    triggerType: 'Rain',
    amount: 600,
    status: 'Approved',
    timestamp: '2026-03-18T10:30:00',
    fraudFlag: false,
  },
  {
    id: 'pipeline-002',
    workerName: 'Amit Sharma',
    workerId: 'WK-12454',
    zone: 'Anna Nagar',
    triggerType: 'AQI',
    amount: 500,
    status: 'Approved',
    timestamp: '2026-03-18T10:25:00',
    fraudFlag: false,
  },
  {
    id: 'pipeline-003',
    workerName: 'Suresh Patel',
    workerId: 'WK-12455',
    zone: 'Velachery',
    triggerType: 'Rain',
    amount: 600,
    status: 'Flagged',
    timestamp: '2026-03-18T10:20:00',
    fraudFlag: true,
    fraudReason: 'GPS Mismatch',
  },
  {
    id: 'pipeline-004',
    workerName: 'Prakash Singh',
    workerId: 'WK-12456',
    zone: 'T. Nagar',
    triggerType: 'Rain',
    amount: 600,
    status: 'Approved',
    timestamp: '2026-03-18T10:15:00',
    fraudFlag: false,
  },
];

export const FRAUD_REVIEWS = [
  {
    id: 'fraud-001',
    workerName: 'Suresh Patel',
    workerId: 'WK-12455',
    zone: 'Velachery',
    claimAmount: 600,
    fraudProbability: 0.87,
    issues: [
      { type: 'GPS Mismatch', severity: 'high' },
      { type: 'No activity recorded', severity: 'medium' },
    ],
    lastKnownLocation: { lat: 12.9150, lng: 80.1950 },
    claimLocation: { lat: 12.9750, lng: 80.2167 },
  },
  {
    id: 'fraud-002',
    workerName: 'Rajesh Verma',
    workerId: 'WK-12789',
    zone: 'Anna Nagar',
    claimAmount: 500,
    fraudProbability: 0.62,
    issues: [
      { type: 'Suspicious claim pattern', severity: 'medium' },
    ],
    lastKnownLocation: { lat: 13.0750, lng: 80.1901 },
    claimLocation: { lat: 13.0850, lng: 80.2101 },
  },
];

export const PREDICTIVE_DATA = [
  {
    date: 'Mar 19',
    expectedClaims: 287,
    expectedPayout: 172200,
    riskLevel: 'medium',
  },
  {
    date: 'Mar 20',
    expectedClaims: 412,
    expectedPayout: 247200,
    riskLevel: 'high',
  },
  {
    date: 'Mar 21',
    expectedClaims: 156,
    expectedPayout: 93600,
    riskLevel: 'low',
  },
  {
    date: 'Mar 22',
    expectedClaims: 198,
    expectedPayout: 118800,
    riskLevel: 'medium',
  },
  {
    date: 'Mar 23',
    expectedClaims: 523,
    expectedPayout: 313800,
    riskLevel: 'high',
  },
];
