import { apiRequest } from './client';

const ITEM_LIST_FIELDS = [
  'name',
  'item_code',
  'item_name',
  'item_group',
  'stock_uom',
  'image',
  'is_stock_item',
  'standard_rate',
  'valuation_rate',
  'disabled',
  'modified',
];

export async function fetchItems({ search = '', itemGroup = '', limit = 40, start = 0 } = {}) {
  const filters = [['disabled', '=', 0]];
  if (itemGroup && itemGroup !== 'ALL') {
    filters.push(['item_group', '=', itemGroup]);
  }

  const trimmed = search.trim();
  const params = {
    fields: JSON.stringify(ITEM_LIST_FIELDS),
    filters: JSON.stringify(filters),
    order_by: 'modified desc',
    limit_start: start,
    limit_page_length: limit,
  };

  if (trimmed) {
    params.or_filters = JSON.stringify([
      ['item_code', 'like', `%${trimmed}%`],
      ['item_name', 'like', `%${trimmed}%`],
      ['description', 'like', `%${trimmed}%`],
    ]);
  }

  const res = await apiRequest('/api/resource/Item', { params });
  return res?.data || [];
}

export async function fetchItemGroups() {
  const res = await apiRequest('/api/resource/Item Group', {
    params: {
      fields: JSON.stringify(['name', 'parent_item_group', 'is_group']),
      order_by: 'name asc',
      limit_page_length: 100,
    },
  });
  return res?.data || [];
}

export async function fetchUoms() {
  const res = await apiRequest('/api/resource/UOM', {
    params: {
      fields: JSON.stringify(['name']),
      filters: JSON.stringify([['enabled', '=', 1]]),
      order_by: 'name asc',
      limit_page_length: 100,
    },
  });
  return res?.data || [];
}

export async function fetchItemDetail(itemCode) {
  const res = await apiRequest(`/api/resource/Item/${encodeURIComponent(itemCode)}`);
  return res?.data || null;
}

export async function createItem(payload) {
  const res = await apiRequest('/api/resource/Item', {
    method: 'POST',
    body: payload,
  });
  return res?.data || null;
}

export async function updateItem(itemCode, payload) {
  const res = await apiRequest(`/api/resource/Item/${encodeURIComponent(itemCode)}`, {
    method: 'PUT',
    body: payload,
  });
  return res?.data || null;
}

export async function fetchItemBins(itemCode) {
  const res = await apiRequest('/api/resource/Bin', {
    params: {
      fields: JSON.stringify([
        'name',
        'item_code',
        'warehouse',
        'actual_qty',
        'reserved_qty',
        'ordered_qty',
        'projected_qty',
        'stock_uom',
        'valuation_rate',
      ]),
      filters: JSON.stringify([['item_code', '=', itemCode]]),
      order_by: 'actual_qty desc',
      limit_page_length: 100,
    },
  });
  return res?.data || [];
}

export async function fetchItemAttachments(itemCode) {
  const res = await apiRequest('/api/resource/File', {
    params: {
      fields: JSON.stringify(['name', 'file_name', 'file_url', 'is_private', 'creation']),
      filters: JSON.stringify([
        ['attached_to_doctype', '=', 'Item'],
        ['attached_to_name', '=', itemCode],
      ]),
      order_by: 'creation desc',
      limit_page_length: 50,
    },
  });
  return res?.data || [];
}

export async function uploadItemPhoto(itemCode, file, isPrivate = false) {
  const formData = new FormData();
  formData.append('file', file, file.name || `part-${Date.now()}.jpg`);
  formData.append('doctype', 'Item');
  formData.append('docname', itemCode);
  formData.append('is_private', isPrivate ? '1' : '0');

  const res = await apiRequest('/api/method/upload_file', {
    method: 'POST',
    body: formData,
    isFormData: true,
  });
  return res?.message || res;
}

export async function lookupItemByBarcode(barcode) {
  const code = String(barcode || '').trim();
  if (!code) return null;

  // 1. Standard ERPNext barcode scan endpoint
  try {
    const scanRes = await apiRequest('/api/method/erpnext.stock.utils.scan_barcode', {
      params: { search_value: code },
    });
    if (scanRes?.message?.item_code) {
      return await fetchItemDetail(scanRes.message.item_code);
    }
  } catch {
    // Fallback to direct queries if method signature differs
  }

  // 2. Direct item_code exact match
  try {
    return await fetchItemDetail(code);
  } catch {
    // 3. Fallback search by item_code / item_name
    const matches = await fetchItems({ search: code, limit: 5 });
    return matches[0] || null;
  }
}

export async function fetchTotalItemCount() {
  try {
    const res = await apiRequest('/api/method/frappe.client.get_count', {
      params: {
        doctype: 'Item',
        filters: JSON.stringify({ disabled: 0 }),
      },
    });
    return Number(res?.message || 0);
  } catch {
    return null;
  }
}
