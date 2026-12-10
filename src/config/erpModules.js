export const ERP_MODULES = [
  {
    id: 'home',
    label: 'Home',
    icon: 'Home',
    route: '/',
    description: 'Akuren ERP Workspace, Shortcuts & Live KPIs',
  },
  {
    id: 'stock',
    label: 'Stock',
    icon: 'Package',
    route: '/module/stock',
    description: 'Items, Warehouses, Stock Entries, Reconciliation & Bins',
    groups: [
      {
        title: 'Items & Catalogue',
        items: [
          { label: 'Item (Mobile Parts)', route: '/parts', doctype: 'Item' },
          { label: 'Item Group', route: '/doctype/Item%20Group', doctype: 'Item Group' },
          { label: 'UOM', route: '/doctype/UOM', doctype: 'UOM' },
          { label: 'Brand', route: '/doctype/Brand', doctype: 'Brand' },
        ],
      },
      {
        title: 'Stock Transactions',
        items: [
          { label: 'Stock Entry (Quick Mobile)', route: '/stock', doctype: 'Stock Entry' },
          { label: 'Stock Entry (All Docs)', route: '/doctype/Stock%20Entry', doctype: 'Stock Entry' },
          { label: 'Material Request', route: '/doctype/Material%20Request', doctype: 'Material Request' },
          { label: 'Stock Reconciliation', route: '/stock/count', doctype: 'Stock Reconciliation' },
          { label: 'Delivery Note', route: '/doctype/Delivery%20Note', doctype: 'Delivery Note' },
          { label: 'Purchase Receipt', route: '/doctype/Purchase%20Receipt', doctype: 'Purchase Receipt' },
        ],
      },
      {
        title: 'Warehouses & Tracking',
        items: [
          { label: 'Warehouses & Bins', route: '/warehouses', doctype: 'Warehouse' },
          { label: 'Warehouse Master', route: '/doctype/Warehouse', doctype: 'Warehouse' },
          { label: 'Batch', route: '/doctype/Batch', doctype: 'Batch' },
          { label: 'Serial No', route: '/doctype/Serial%20No', doctype: 'Serial No' },
          { label: 'Quality Inspection', route: '/doctype/Quality%20Inspection', doctype: 'Quality Inspection' },
        ],
      },
    ],
  },
  {
    id: 'buying',
    label: 'Buying',
    icon: 'ShoppingBag',
    route: '/module/buying',
    description: 'Suppliers, RFQs, Purchase Orders, Receipts & Invoices',
    groups: [
      {
        title: 'Purchasing',
        items: [
          { label: 'Material Request', route: '/doctype/Material%20Request', doctype: 'Material Request' },
          { label: 'Request for Quotation', route: '/doctype/Request%20for%20Quotation', doctype: 'Request for Quotation' },
          { label: 'Supplier Quotation', route: '/doctype/Supplier%20Quotation', doctype: 'Supplier Quotation' },
          { label: 'Purchase Order', route: '/doctype/Purchase%20Order', doctype: 'Purchase Order' },
          { label: 'Purchase Receipt', route: '/doctype/Purchase%20Receipt', doctype: 'Purchase Receipt' },
          { label: 'Purchase Invoice', route: '/doctype/Purchase%20Invoice', doctype: 'Purchase Invoice' },
        ],
      },
      {
        title: 'Suppliers',
        items: [
          { label: 'Supplier', route: '/doctype/Supplier', doctype: 'Supplier' },
          { label: 'Supplier Group', route: '/doctype/Supplier%20Group', doctype: 'Supplier Group' },
        ],
      },
    ],
  },
  {
    id: 'selling',
    label: 'Selling',
    icon: 'TrendingUp',
    route: '/module/selling',
    description: 'CRM Leads, Quotations, Sales Orders & Deliveries',
    groups: [
      {
        title: 'Sales Pipeline',
        items: [
          { label: 'Lead', route: '/doctype/Lead', doctype: 'Lead' },
          { label: 'Opportunity', route: '/doctype/Opportunity', doctype: 'Opportunity' },
          { label: 'Quotation', route: '/doctype/Quotation', doctype: 'Quotation' },
          { label: 'Sales Order', route: '/doctype/Sales%20Order', doctype: 'Sales Order' },
          { label: 'Delivery Note', route: '/doctype/Delivery%20Note', doctype: 'Delivery Note' },
          { label: 'Sales Invoice', route: '/doctype/Sales%20Invoice', doctype: 'Sales Invoice' },
        ],
      },
      {
        title: 'Customers',
        items: [
          { label: 'Customer', route: '/doctype/Customer', doctype: 'Customer' },
          { label: 'Customer Group', route: '/doctype/Customer%20Group', doctype: 'Customer Group' },
          { label: 'Territory', route: '/doctype/Territory', doctype: 'Territory' },
        ],
      },
    ],
  },
  {
    id: 'manufacturing',
    label: 'Manufacturing',
    icon: 'Factory',
    route: '/module/manufacturing',
    description: 'Bill of Materials, Work Orders, Production Plans & Job Cards',
    groups: [
      {
        title: 'Production',
        items: [
          { label: 'BOM (Bill of Materials)', route: '/doctype/BOM', doctype: 'BOM' },
          { label: 'Work Order', route: '/doctype/Work%20Order', doctype: 'Work Order' },
          { label: 'Production Plan', route: '/doctype/Production%20Plan', doctype: 'Production Plan' },
          { label: 'Job Card', route: '/doctype/Job%20Card', doctype: 'Job Card' },
        ],
      },
      {
        title: 'Shop Floor Setup',
        items: [
          { label: 'Workstation', route: '/doctype/Workstation', doctype: 'Workstation' },
          { label: 'Operation', route: '/doctype/Operation', doctype: 'Operation' },
          { label: 'Routing', route: '/doctype/Routing', doctype: 'Routing' },
        ],
      },
    ],
  },
  {
    id: 'accounting',
    label: 'Accounting',
    icon: 'Landmark',
    route: '/module/accounting',
    description: 'Invoices, Payments, Journal Entries, Accounts & Cost Centers',
    groups: [
      {
        title: 'Billing & Payments',
        items: [
          { label: 'Sales Invoice', route: '/doctype/Sales%20Invoice', doctype: 'Sales Invoice' },
          { label: 'Purchase Invoice', route: '/doctype/Purchase%20Invoice', doctype: 'Purchase Invoice' },
          { label: 'Payment Entry', route: '/doctype/Payment%20Entry', doctype: 'Payment Entry' },
          { label: 'Journal Entry', route: '/doctype/Journal%20Entry', doctype: 'Journal Entry' },
        ],
      },
      {
        title: 'Chart & Masters',
        items: [
          { label: 'Account', route: '/doctype/Account', doctype: 'Account' },
          { label: 'Company', route: '/doctype/Company', doctype: 'Company' },
          { label: 'Cost Center', route: '/doctype/Cost%20Center', doctype: 'Cost Center' },
          { label: 'Mode of Payment', route: '/doctype/Mode%20of%20Payment', doctype: 'Mode of Payment' },
          { label: 'Fiscal Year', route: '/doctype/Fiscal%20Year', doctype: 'Fiscal Year' },
        ],
      },
    ],
  },
  {
    id: 'hr_projects',
    label: 'HR & Assets',
    icon: 'Users',
    route: '/module/hr_projects',
    description: 'Employees, Projects, Tasks, Assets & Users',
    groups: [
      {
        title: 'People & HR',
        items: [
          { label: 'Employee', route: '/doctype/Employee', doctype: 'Employee' },
          { label: 'Department', route: '/doctype/Department', doctype: 'Department' },
          { label: 'Designation', route: '/doctype/Designation', doctype: 'Designation' },
          { label: 'Attendance', route: '/doctype/Attendance', doctype: 'Attendance' },
          { label: 'Leave Application', route: '/doctype/Leave%20Application', doctype: 'Leave Application' },
        ],
      },
      {
        title: 'Projects & Assets',
        items: [
          { label: 'Project', route: '/doctype/Project', doctype: 'Project' },
          { label: 'Task', route: '/doctype/Task', doctype: 'Task' },
          { label: 'Asset', route: '/doctype/Asset', doctype: 'Asset' },
          { label: 'Asset Category', route: '/doctype/Asset%20Category', doctype: 'Asset Category' },
        ],
      },
      {
        title: 'Users & Permissions',
        items: [
          { label: 'User', route: '/doctype/User', doctype: 'User' },
          { label: 'Role', route: '/doctype/Role', doctype: 'Role' },
        ],
      },
    ],
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: 'BarChart3',
    route: '/reports',
    description: 'Stock Balance, Stock Ledger, General Ledger & Orders',
    groups: [
      {
        title: 'Inventory Reports',
        items: [
          { label: 'Stock Balance', route: '/reports?tab=balance' },
          { label: 'Stock Ledger', route: '/reports?tab=ledger' },
          { label: 'Low Stock Alerts', route: '/reports?tab=low' },
        ],
      },
      {
        title: 'Finance & Operations',
        items: [
          { label: 'General Ledger', route: '/reports?tab=gl' },
          { label: 'Sales Orders', route: '/reports?tab=so' },
          { label: 'Purchase Orders', route: '/reports?tab=po' },
          { label: 'Work Orders', route: '/reports?tab=wo' },
        ],
      },
    ],
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: 'Settings',
    route: '/module/settings',
    description: 'ERPNext System, Stock, Buying, Selling, Accounts & App Settings',
    groups: [
      {
        title: 'ERPNext Module Settings',
        items: [
          { label: 'Stock Settings', route: '/settings/Stock%20Settings', doctype: 'Stock Settings', isSingle: true },
          { label: 'Buying Settings', route: '/settings/Buying%20Settings', doctype: 'Buying Settings', isSingle: true },
          { label: 'Selling Settings', route: '/settings/Selling%20Settings', doctype: 'Selling Settings', isSingle: true },
          { label: 'Manufacturing Settings', route: '/settings/Manufacturing%20Settings', doctype: 'Manufacturing Settings', isSingle: true },
          { label: 'Accounts Settings', route: '/settings/Accounts%20Settings', doctype: 'Accounts Settings', isSingle: true },
        ],
      },
      {
        title: 'System & Branding',
        items: [
          { label: 'System Settings', route: '/settings/System%20Settings', doctype: 'System Settings', isSingle: true },
          { label: 'Global Defaults', route: '/settings/Global%20Defaults', doctype: 'Global Defaults', isSingle: true },
          { label: 'Website Settings', route: '/settings/Website%20Settings', doctype: 'Website Settings', isSingle: true },
          { label: 'Navbar Settings', route: '/settings/Navbar%20Settings', doctype: 'Navbar Settings', isSingle: true },
          { label: 'PWA & Theme Preferences', route: '/more' },
        ],
      },
    ],
  },
];

export const ALL_DOCTYPES_INDEX = ERP_MODULES.flatMap((mod) =>
  (mod.groups || []).flatMap((grp) =>
    grp.items
      .filter((i) => i.doctype || i.route)
      .map((i) => ({
        ...i,
        moduleId: mod.id,
        moduleLabel: mod.label,
        groupTitle: grp.title,
      }))
  )
);
