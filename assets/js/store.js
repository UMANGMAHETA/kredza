/* ============================================================
   KREDZA - Data Store Layer (localStorage backed)
   Shared across all customer pages & Admin Panel
   ============================================================ */

(function (window) {
  'use strict';

  const STORAGE_KEY = 'kredza_store_v1';
  const SESSION_KEY = 'kredza_admin_session_v1';
  const FLOW_STATE_KEY = 'kredza_loan_flow_state_v1';

  const DEFAULT_DATA = {
    settings: {
      companyName: 'Kredza',
      tagline: 'Loans & Credit, Without the Runaround.',
      agentFee: 999,
      agentPlanTitle: 'Get Dedicated Loan Agent',
      agentPlanSubtitle: 'Priority bank login, document pickup, and fastest approval support.',
      whatsappChannelUrl: 'https://whatsapp.com/channel/0029VaKredzaDemo',
      supportPhone: '+91 98250 12345',
      supportEmail: 'support@kredza.in',
      address: 'SG Highway, Ahmedabad, Gujarat 380054',
      adminEmail: 'admin@kredza.in',
      adminPass: 'kredza123',
      paymentMode: 'Demo Gateway (Razorpay-style Sandbox)',
      gstIncluded: true,
      gstPercent: 18
    },

    bankOffers: [
      {
        id: 'bnk-hdfc',
        name: 'HDFC Bank',
        shortCode: 'HD',
        color: '#004C8F',
        products: ['personal', 'business'],
        minIncome: 25000,
        minAmount: 50000,
        maxAmountPersonal: 4000000,
        maxAmountBusiness: 7500000,
        ratePersonal: 10.50,
        rateBusiness: 12.25,
        processingFee: 'Up to 1.5%',
        tenureMonths: [12, 24, 36, 48, 60],
        disbursalTime: '24 Hours',
        tag: 'Fastest Approval',
        rating: 4.8,
        active: true
      },
      {
        id: 'bnk-icici',
        name: 'ICICI Bank',
        shortCode: 'IC',
        color: '#E35B24',
        products: ['personal', 'business'],
        minIncome: 20000,
        minAmount: 50000,
        maxAmountPersonal: 5000000,
        maxAmountBusiness: 10000000,
        ratePersonal: 10.75,
        rateBusiness: 12.50,
        processingFee: '1.25%',
        tenureMonths: [12, 24, 36, 48, 60, 72],
        disbursalTime: 'Same Day',
        tag: 'Pre-Approved Ready',
        rating: 4.7,
        active: true
      },
      {
        id: 'bnk-axis',
        name: 'Axis Bank',
        shortCode: 'AX',
        color: '#97144D',
        products: ['personal', 'business'],
        minIncome: 18000,
        minAmount: 50000,
        maxAmountPersonal: 4000000,
        maxAmountBusiness: 5000000,
        ratePersonal: 10.99,
        rateBusiness: 13.00,
        processingFee: '1.5% - 2%',
        tenureMonths: [12, 24, 36, 48, 60],
        disbursalTime: '24-48 Hours',
        tag: 'Low Documentation',
        rating: 4.6,
        active: true
      },
      {
        id: 'bnk-kotak',
        name: 'Kotak Mahindra Bank',
        shortCode: 'KM',
        color: '#ED1C24',
        products: ['personal', 'business'],
        minIncome: 20000,
        minAmount: 50000,
        maxAmountPersonal: 3500000,
        maxAmountBusiness: 7500000,
        ratePersonal: 10.99,
        rateBusiness: 12.75,
        processingFee: 'Up to 2%',
        tenureMonths: [12, 24, 36, 48, 60],
        disbursalTime: '24 Hours',
        tag: 'Zero Foreclosure*',
        rating: 4.6,
        active: true
      },
      {
        id: 'bnk-sbi',
        name: 'State Bank of India',
        shortCode: 'SB',
        color: '#1C5B9E',
        products: ['personal', 'business'],
        minIncome: 15000,
        minAmount: 25000,
        maxAmountPersonal: 2000000,
        maxAmountBusiness: 5000000,
        ratePersonal: 10.25,
        rateBusiness: 11.75,
        processingFee: '0.5% - 1%',
        tenureMonths: [12, 24, 36, 48, 60, 72],
        disbursalTime: '2-3 Days',
        tag: 'Lowest Interest Rate',
        rating: 4.5,
        active: true
      },
      {
        id: 'bnk-idfc',
        name: 'IDFC FIRST Bank',
        shortCode: 'ID',
        color: '#9C1D26',
        products: ['personal', 'business'],
        minIncome: 15000,
        minAmount: 20000,
        maxAmountPersonal: 1000000,
        maxAmountBusiness: 4000000,
        ratePersonal: 10.49,
        rateBusiness: 13.50,
        processingFee: '1% flat',
        tenureMonths: [12, 24, 36, 48, 60],
        disbursalTime: '12 Hours',
        tag: '100% Digital',
        rating: 4.7,
        active: true
      },
      {
        id: 'bnk-bajaj',
        name: 'Bajaj Finserv',
        shortCode: 'BF',
        color: '#0072BC',
        products: ['personal', 'business'],
        minIncome: 22000,
        minAmount: 40000,
        maxAmountPersonal: 4000000,
        maxAmountBusiness: 8000000,
        ratePersonal: 11.25,
        rateBusiness: 13.75,
        processingFee: 'Up to 2.5%',
        tenureMonths: [12, 24, 36, 48, 60, 84],
        disbursalTime: '4 Hours',
        tag: 'Flexi Overdraft',
        rating: 4.5,
        active: true
      },
      {
        id: 'bnk-indus',
        name: 'IndusInd Bank',
        shortCode: 'IN',
        color: '#881F2E',
        products: ['business', 'personal'],
        minIncome: 30000,
        minAmount: 100000,
        maxAmountPersonal: 5000000,
        maxAmountBusiness: 10000000,
        ratePersonal: 11.49,
        rateBusiness: 12.90,
        processingFee: '1.5%',
        tenureMonths: [12, 24, 36, 48, 60],
        disbursalTime: '24-36 Hours',
        tag: 'High Ticket Size',
        rating: 4.4,
        active: true
      }
    ],

    creditCards: [
      {
        id: 'cc-hdfc-millennia',
        bank: 'HDFC Bank',
        name: 'HDFC Millennia Credit Card',
        category: 'Cashback',
        joiningFee: '₹1,000',
        annualFee: '₹1,000',
        rewardHighlight: '5% Cashback on Amazon, Flipkart & Swiggy',
        features: ['1% cashback on offline spends', '₹1,000 voucher per quarter milestone', '8 complimentary lounge visits/year'],
        badge: 'Best Seller',
        cardColor: 'linear-gradient(135deg, #0b192c 0%, #1d3a68 60%, #4b45ff 100%)',
        applyUrl: 'https://www.hdfcbank.com/personal/pay/cards/credit-cards',
        rating: 4.8,
        active: true
      },
      {
        id: 'cc-hdfc-regalia',
        bank: 'HDFC Bank',
        name: 'HDFC Regalia Gold Credit Card',
        category: 'Travel',
        joiningFee: '₹2,500',
        annualFee: '₹2,500',
        rewardHighlight: '5X Rewards on Marks & Spencer, Myntra & Reliance Digital',
        features: ['12 domestic & 6 international lounge visits', 'Complimentary Club Vistara Silver', '2% forex markup on select spends'],
        badge: 'Premium Travel',
        cardColor: 'linear-gradient(135deg, #1b1824 0%, #3a3048 55%, #b8964e 100%)',
        applyUrl: 'https://www.hdfcbank.com/personal/pay/cards/credit-cards',
        rating: 4.9,
        active: true
      },
      {
        id: 'cc-icici-amazon',
        bank: 'ICICI Bank',
        name: 'Amazon Pay ICICI Credit Card',
        category: 'Lifetime Free',
        joiningFee: '₹0',
        annualFee: '₹0',
        rewardHighlight: '5% Unlimited Cashback for Prime Members on Amazon',
        features: ['Zero joining & zero annual fee forever', '2% back on Amazon Pay partners', '1% cashback on all other spends'],
        badge: 'Lifetime Free',
        cardColor: 'linear-gradient(135deg, #111827 0%, #1f2937 65%, #f59e0b 100%)',
        applyUrl: 'https://www.icicibank.com/personal-banking/cards/credit-card',
        rating: 4.9,
        active: true
      },
      {
        id: 'cc-icici-coral',
        bank: 'ICICI Bank',
        name: 'ICICI Coral Credit Card',
        category: 'Rewards',
        joiningFee: '₹500',
        annualFee: '₹500',
        rewardHighlight: '2X Reward Points on Dining, Groceries & Supermarkets',
        features: ['25% off on BookMyShow movie tickets', 'Complimentary railway lounge access', '1% fuel surcharge waiver'],
        badge: 'Easy Approval',
        cardColor: 'linear-gradient(135deg, #7c2d12 0%, #c2410c 60%, #fb923c 100%)',
        applyUrl: 'https://www.icicibank.com/personal-banking/cards/credit-card',
        rating: 4.5,
        active: true
      },
      {
        id: 'cc-sbi-cashback',
        bank: 'SBI Card',
        name: 'SBI Cashback Credit Card',
        category: 'Cashback',
        joiningFee: '₹999',
        annualFee: '₹999',
        rewardHighlight: '5% Flat Cashback on All Online Spends',
        features: ['No merchant restriction online', '1% flat cashback offline', 'Annual fee waived at ₹2L spend'],
        badge: 'Top Cashback',
        cardColor: 'linear-gradient(135deg, #0f172a 0%, #1d4ed8 60%, #38bdf8 100%)',
        applyUrl: 'https://www.sbicard.com/en/personal/credit-cards.page',
        rating: 4.9,
        active: true
      },
      {
        id: 'cc-sbi-bpcl',
        bank: 'SBI Card',
        name: 'BPCL SBI Card Octane',
        category: 'Fuel',
        joiningFee: '₹1,499',
        annualFee: '₹1,499',
        rewardHighlight: '7.25% Value Back on BPCL Fuel Spends',
        features: ['25X rewards on BPCL fuel & lubricants', '10X rewards on dining & movies', '4 complimentary lounge visits/year'],
        badge: 'Best for Fuel',
        cardColor: 'linear-gradient(135deg, #0c4a6e 0%, #0284c7 60%, #facc15 100%)',
        applyUrl: 'https://www.sbicard.com/en/personal/credit-cards.page',
        rating: 4.7,
        active: true
      },
      {
        id: 'cc-axis-ace',
        bank: 'Axis Bank',
        name: 'Axis Bank ACE Credit Card',
        category: 'Cashback',
        joiningFee: '₹499',
        annualFee: '₹499',
        rewardHighlight: '5% Cashback on Bill Payments via Google Pay',
        features: ['4% back on Swiggy, Zomato & Ola', '1.5% unlimited back on other spends', '4 domestic airport lounge visits/year'],
        badge: 'Popular Pick',
        cardColor: 'linear-gradient(135deg, #4c0519 0%, #9f1239 65%, #e11d48 100%)',
        applyUrl: 'https://www.axisbank.com/retail/cards/credit-card',
        rating: 4.7,
        active: true
      },
      {
        id: 'cc-axis-atlas',
        bank: 'Axis Bank',
        name: 'Axis Bank Atlas Credit Card',
        category: 'Travel',
        joiningFee: '₹5,000',
        annualFee: '₹5,000',
        rewardHighlight: '5 EDGE Miles per ₹100 on Travel Spends',
        features: ['Transfer miles to 18+ airline partners', 'Global airport lounge access', 'Milestone bonuses up to 5,000 miles'],
        badge: 'Frequent Flyer',
        cardColor: 'linear-gradient(135deg, #111827 0%, #374151 55%, #4f46ff 100%)',
        applyUrl: 'https://www.axisbank.com/retail/cards/credit-card',
        rating: 4.8,
        active: true
      },
      {
        id: 'cc-idfc-millennia',
        bank: 'IDFC FIRST Bank',
        name: 'IDFC FIRST Millennia Card',
        category: 'Lifetime Free',
        joiningFee: '₹0',
        annualFee: '₹0',
        rewardHighlight: 'Up to 10X Reward Points That Never Expire',
        features: ['Zero annual fee for life', 'Low dynamic interest rates', 'Free roadside assistance worth ₹1,399'],
        badge: 'Lifetime Free',
        cardColor: 'linear-gradient(135deg, #450a0a 0%, #7f1d1d 60%, #dc2626 100%)',
        applyUrl: 'https://www.idfcfirstbank.com/credit-card',
        rating: 4.6,
        active: true
      },
      {
        id: 'cc-kotak-league',
        bank: 'Kotak Bank',
        name: 'Kotak League Platinum Card',
        category: 'Rewards',
        joiningFee: '₹499',
        annualFee: '₹499',
        rewardHighlight: '8X Reward Points on Special Categories',
        features: ['4 free PVR tickets every 6 months', 'Fuel surcharge waiver up to ₹3,500/yr', 'Easy EMI conversion'],
        badge: 'Entertainment',
        cardColor: 'linear-gradient(135deg, #1e1b4b 0%, #4338ca 55%, #ef4444 100%)',
        applyUrl: 'https://www.kotak.com/en/personal-banking/cards/credit-cards.html',
        rating: 4.4,
        active: true
      },
      {
        id: 'cc-indus-legend',
        bank: 'IndusInd Bank',
        name: 'IndusInd Legend Credit Card',
        category: 'Lifetime Free',
        joiningFee: '₹0',
        annualFee: '₹0',
        rewardHighlight: '2X Reward Points on Weekend Spends',
        features: ['Buy 1 Get 1 movie ticket on BookMyShow', 'Low 1.8% forex markup', 'Complimentary domestic lounge access'],
        badge: 'Zero Fee',
        cardColor: 'linear-gradient(135deg, #271519 0%, #6b1d2f 65%, #d4af37 100%)',
        applyUrl: 'https://www.indusind.com/in/en/personal/cards/credit-card.html',
        rating: 4.5,
        active: true
      },
      {
        id: 'cc-hdfc-bizgrow',
        bank: 'HDFC Bank',
        name: 'HDFC BizGrow Business Card',
        category: 'Business',
        joiningFee: '₹500',
        annualFee: '₹500',
        rewardHighlight: '10X CashPoints on Business Bills & GST Payments',
        features: ['Up to 55 days interest-free credit', 'Seamless business expense tracking', 'Special travel & software offers'],
        badge: 'For Business',
        cardColor: 'linear-gradient(135deg, #0b192c 0%, #312e81 60%, #d9ff54 100%)',
        applyUrl: 'https://www.hdfcbank.com/personal/pay/cards/business-credit-cards',
        rating: 4.6,
        active: true
      }
    ],

    applications: [
      {
        id: 'KRZ-PL-2401',
        product: 'Personal Loan',
        productSlug: 'personal',
        name: 'Rohan Patel',
        mobile: '9825011223',
        email: 'rohan.patel@gmail.com',
        amount: 500000,
        monthlyIncome: 68000,
        purpose: 'Home Renovation',
        pincode: '380015',
        city: 'Ahmedabad',
        state: 'Gujarat',
        pan: 'ABCPP4821K',
        selectedBank: 'HDFC Bank',
        selectedBankRate: 10.50,
        estimatedEmi: 10747,
        tenure: 60,
        feeAmount: 999,
        paymentStatus: 'Paid',
        transactionId: 'PAY_KRZ8921401',
        status: 'Approved',
        notes: 'CIBIL 772, salary slip verified.',
        createdAt: '2026-12-22T10:15:00.000Z'
      },
      {
        id: 'KRZ-BL-2402',
        product: 'Business Loan',
        productSlug: 'business',
        name: 'Priya Shah',
        mobile: '9898123456',
        email: 'priya@shahpackaging.in',
        amount: 1500000,
        monthlyIncome: 210000,
        purpose: 'Working Capital',
        pincode: '395007',
        city: 'Surat',
        state: 'Gujarat',
        pan: 'BHPPS9102M',
        selectedBank: 'ICICI Bank',
        selectedBankRate: 12.50,
        estimatedEmi: 33747,
        tenure: 60,
        feeAmount: 999,
        paymentStatus: 'Paid',
        transactionId: 'PAY_KRZ8921488',
        status: 'Bank Logged In',
        notes: 'GST returns collected for last 12 months.',
        createdAt: '2026-12-23T08:40:00.000Z'
      },
      {
        id: 'KRZ-PL-2403',
        product: 'Personal Loan',
        productSlug: 'personal',
        name: 'Amit Desai',
        mobile: '9712044556',
        email: 'amit.desai@outlook.com',
        amount: 300000,
        monthlyIncome: 42000,
        purpose: 'Wedding Expenses',
        pincode: '390007',
        city: 'Vadodara',
        state: 'Gujarat',
        pan: 'CDEPD7731Q',
        selectedBank: 'IDFC FIRST Bank',
        selectedBankRate: 10.49,
        estimatedEmi: 6447,
        tenure: 60,
        feeAmount: 999,
        paymentStatus: 'Failed',
        transactionId: 'PAY_FAIL_55120',
        status: 'Payment Pending',
        notes: 'UPI timeout; follow up scheduled.',
        createdAt: '2026-12-23T14:20:00.000Z'
      },
      {
        id: 'KRZ-BL-2404',
        product: 'Business Loan',
        productSlug: 'business',
        name: 'Vikram Mehta',
        mobile: '9820099887',
        email: 'vikram@mehtatex.com',
        amount: 2500000,
        monthlyIncome: 380000,
        purpose: 'Business Expansion',
        pincode: '400053',
        city: 'Mumbai',
        state: 'Maharashtra',
        pan: 'AFQPM1194N',
        selectedBank: 'Axis Bank',
        selectedBankRate: 13.00,
        estimatedEmi: 56882,
        tenure: 60,
        feeAmount: 999,
        paymentStatus: 'Paid',
        transactionId: 'PAY_KRZ8921599',
        status: 'Disbursed',
        notes: 'Disbursed in 36 hours.',
        createdAt: '2026-12-21T11:05:00.000Z'
      },
      {
        id: 'KRZ-PL-2405',
        product: 'Personal Loan',
        productSlug: 'personal',
        name: 'Sneha Joshi',
        mobile: '9904033221',
        email: 'sneha.joshi@yahoo.com',
        amount: 200000,
        monthlyIncome: 35000,
        purpose: 'Medical Emergency',
        pincode: '360001',
        city: 'Rajkot',
        state: 'Gujarat',
        pan: 'BLQPJ6208L',
        selectedBank: 'State Bank of India',
        selectedBankRate: 10.25,
        estimatedEmi: 4274,
        tenure: 60,
        feeAmount: 999,
        paymentStatus: 'Unpaid',
        transactionId: '',
        status: 'New',
        notes: 'Viewed offers, hasn\'t paid agent fee yet.',
        createdAt: '2026-12-24T05:10:00.000Z'
      }
    ],

    leads: [
      {
        id: 'LD-1001',
        product: 'Home Loan',
        name: 'Karan Verma',
        mobile: '9824055112',
        email: 'karan.verma@gmail.com',
        amount: 4500000,
        city: 'Ahmedabad',
        state: 'Gujarat',
        pincode: '380054',
        extra: 'New Flat Purchase - Ready to move',
        status: 'Contacted',
        createdAt: '2026-12-22T12:30:00.000Z'
      },
      {
        id: 'LD-1002',
        product: 'Mortgage Loan',
        name: 'Neha Trivedi',
        mobile: '9879012340',
        email: 'neha.trivedi@gmail.com',
        amount: 3500000,
        city: 'Surat',
        state: 'Gujarat',
        pincode: '395009',
        extra: 'Commercial Property (LAP)',
        status: 'New',
        createdAt: '2026-12-23T09:15:00.000Z'
      },
      {
        id: 'LD-1003',
        product: 'Machinery Loan',
        name: 'Harish Panchal',
        mobile: '9925077889',
        email: 'harish@panchaleng.in',
        amount: 2200000,
        city: 'Rajkot',
        state: 'Gujarat',
        pincode: '360004',
        extra: 'CNC Turning Machine (New)',
        status: 'Qualified',
        createdAt: '2026-12-23T16:45:00.000Z'
      },
      {
        id: 'LD-1004',
        product: 'Balance Transfer',
        name: 'Manish Solanki',
        mobile: '9825566778',
        email: 'manish.solanki@gmail.com',
        amount: 3200000,
        city: 'Vadodara',
        state: 'Gujarat',
        pincode: '390015',
        extra: 'Current ROI: 10.1% at Private Bank',
        status: 'New',
        createdAt: '2026-12-24T04:50:00.000Z'
      }
    ],

    partnerLeads: [
      {
        id: 'PT-501',
        name: 'Siddharth Gohil',
        mobile: '9898011229',
        email: 'siddharth@gohilfin.in',
        city: 'Ahmedabad',
        state: 'Gujarat',
        pincode: '380009',
        partnerType: 'DSA / Loan Consultant',
        monthlyVolume: '₹25L - ₹1Cr / month',
        panGst: 'ABCPG1234F',
        status: 'Approved',
        createdAt: '2026-12-21T15:20:00.000Z'
      },
      {
        id: 'PT-502',
        name: 'Pooja Kothari',
        mobile: '9820144332',
        email: 'pooja@kotharica.com',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001',
        partnerType: 'Chartered Accountant (CA)',
        monthlyVolume: '₹1Cr+ / month',
        panGst: '27AAACK1234A1Z5',
        status: 'Contacted',
        createdAt: '2026-12-23T11:10:00.000Z'
      }
    ]
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        save(DEFAULT_DATA);
        return deepClone(DEFAULT_DATA);
      }
      const parsed = JSON.parse(raw);
      return {
        settings: Object.assign({}, DEFAULT_DATA.settings, parsed.settings || {}),
        bankOffers: Array.isArray(parsed.bankOffers) ? parsed.bankOffers : deepClone(DEFAULT_DATA.bankOffers),
        creditCards: Array.isArray(parsed.creditCards) ? parsed.creditCards : deepClone(DEFAULT_DATA.creditCards),
        applications: Array.isArray(parsed.applications) ? parsed.applications : [],
        leads: Array.isArray(parsed.leads) ? parsed.leads : [],
        partnerLeads: Array.isArray(parsed.partnerLeads) ? parsed.partnerLeads : []
      };
    } catch (err) {
      return deepClone(DEFAULT_DATA);
    }
  }

  function save(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function genId(prefix) {
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `${prefix}-${rand}`;
  }

  const Store = {
    getAll: load,

    resetDemo() {
      const fresh = deepClone(DEFAULT_DATA);
      save(fresh);
      return fresh;
    },

    getSettings() {
      return load().settings;
    },

    updateSettings(patch) {
      const data = load();
      data.settings = Object.assign({}, data.settings, patch);
      save(data);
      return data.settings;
    },

    // --- Applications (Personal & Business Loan full flow) ---
    getApplications() {
      return load().applications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },

    getApplicationById(id) {
      return load().applications.find(a => a.id === id) || null;
    },

    saveApplication(app) {
      const data = load();
      const idx = data.applications.findIndex(a => a.id === app.id);
      if (idx >= 0) {
        data.applications[idx] = Object.assign({}, data.applications[idx], app);
      } else {
        if (!app.id) {
          const code = app.productSlug === 'business' ? 'BL' : 'PL';
          app.id = genId(`KRZ-${code}`);
        }
        app.createdAt = app.createdAt || new Date().toISOString();
        app.status = app.status || 'New';
        app.paymentStatus = app.paymentStatus || 'Unpaid';
        data.applications.unshift(app);
      }
      save(data);
      return app;
    },

    updateApplication(id, patch) {
      const data = load();
      const idx = data.applications.findIndex(a => a.id === id);
      if (idx >= 0) {
        data.applications[idx] = Object.assign({}, data.applications[idx], patch);
        save(data);
        return data.applications[idx];
      }
      return null;
    },

    deleteApplication(id) {
      const data = load();
      data.applications = data.applications.filter(a => a.id !== id);
      save(data);
    },

    // --- Product Leads (Home, Mortgage, Machinery, Balance Transfer) ---
    getLeads() {
      return load().leads.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },

    addLead(lead) {
      const data = load();
      const entry = Object.assign({
        id: genId('LD'),
        status: 'New',
        createdAt: new Date().toISOString()
      }, lead);
      data.leads.unshift(entry);
      save(data);
      return entry;
    },

    updateLead(id, patch) {
      const data = load();
      const idx = data.leads.findIndex(l => l.id === id);
      if (idx >= 0) {
        data.leads[idx] = Object.assign({}, data.leads[idx], patch);
        save(data);
        return data.leads[idx];
      }
      return null;
    },

    deleteLead(id) {
      const data = load();
      data.leads = data.leads.filter(l => l.id !== id);
      save(data);
    },

    // --- Partner Leads ---
    getPartnerLeads() {
      return load().partnerLeads.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },

    addPartnerLead(lead) {
      const data = load();
      const entry = Object.assign({
        id: genId('PT'),
        status: 'New',
        createdAt: new Date().toISOString()
      }, lead);
      data.partnerLeads.unshift(entry);
      save(data);
      return entry;
    },

    updatePartnerLead(id, patch) {
      const data = load();
      const idx = data.partnerLeads.findIndex(p => p.id === id);
      if (idx >= 0) {
        data.partnerLeads[idx] = Object.assign({}, data.partnerLeads[idx], patch);
        save(data);
        return data.partnerLeads[idx];
      }
      return null;
    },

    deletePartnerLead(id) {
      const data = load();
      data.partnerLeads = data.partnerLeads.filter(p => p.id !== id);
      save(data);
    },

    // --- Bank Offers ---
    getBankOffers(productSlug) {
      const offers = load().bankOffers;
      if (!productSlug) return offers;
      return offers.filter(b => b.active !== false && Array.isArray(b.products) && b.products.includes(productSlug));
    },

    saveBankOffer(bank) {
      const data = load();
      if (!bank.id) {
        bank.id = 'bnk-' + Date.now();
        data.bankOffers.push(bank);
      } else {
        const idx = data.bankOffers.findIndex(b => b.id === bank.id);
        if (idx >= 0) data.bankOffers[idx] = Object.assign({}, data.bankOffers[idx], bank);
        else data.bankOffers.push(bank);
      }
      save(data);
      return bank;
    },

    deleteBankOffer(id) {
      const data = load();
      data.bankOffers = data.bankOffers.filter(b => b.id !== id);
      save(data);
    },

    // --- Credit Cards ---
    getCreditCards(onlyActive) {
      const cards = load().creditCards;
      return onlyActive ? cards.filter(c => c.active !== false) : cards;
    },

    saveCreditCard(card) {
      const data = load();
      if (!card.id) {
        card.id = 'cc-' + Date.now();
        data.creditCards.unshift(card);
      } else {
        const idx = data.creditCards.findIndex(c => c.id === card.id);
        if (idx >= 0) data.creditCards[idx] = Object.assign({}, data.creditCards[idx], card);
        else data.creditCards.unshift(card);
      }
      save(data);
      return card;
    },

    deleteCreditCard(id) {
      const data = load();
      data.creditCards = data.creditCards.filter(c => c.id !== id);
      save(data);
    },

    // --- Active Loan Flow State (survives reloads & try-again) ---
    getFlowState(productSlug) {
      try {
        const raw = localStorage.getItem(FLOW_STATE_KEY + '_' + productSlug);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    },

    setFlowState(productSlug, state) {
      localStorage.setItem(FLOW_STATE_KEY + '_' + productSlug, JSON.stringify(state));
    },

    clearFlowState(productSlug) {
      localStorage.removeItem(FLOW_STATE_KEY + '_' + productSlug);
    },

    // --- Admin Auth Session ---
    isAdminLoggedIn() {
      return sessionStorage.getItem(SESSION_KEY) === 'true';
    },

    loginAdmin(email, password) {
      const s = load().settings;
      if (email.trim().toLowerCase() === s.adminEmail.toLowerCase() && password === s.adminPass) {
        sessionStorage.setItem(SESSION_KEY, 'true');
        return true;
      }
      return false;
    },

    logoutAdmin() {
      sessionStorage.removeItem(SESSION_KEY);
    },

    // --- CSV Export ---
    exportCSV(filename, rows) {
      if (!rows || !rows.length) return false;
      const headers = Object.keys(rows[0]);
      const escape = (v) => {
        const str = v == null ? '' : String(v);
        if (/[",\n]/.test(str)) return '"' + str.replace(/"/g, '""') + '"';
        return str;
      };
      const csv = [
        headers.join(','),
        ...rows.map(r => headers.map(h => escape(r[h])).join(','))
      ].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return true;
    }
  };

  window.KredzaStore = Store;
})(window);
