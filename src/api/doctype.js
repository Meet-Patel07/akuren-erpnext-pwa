import { apiRequest } from './client';

const metaCache = new Map();

export async function getDocTypeMeta(doctype) {
  if (metaCache.has(doctype)) return metaCache.get(doctype);

  try {
    const res = await apiRequest('/api/method/frappe.desk.form.load.getdoctype', {
      params: { doctype, with_parent: 1 },
    });
    const docs = res?.docs || [];
    const main = docs.find((d) => d.name === doctype) || docs[0];
    if (main) {
      const childMetas = {};
      docs.forEach((d) => {
        if (d.name !== doctype) childMetas[d.name] = d;
      });
      const result = { meta: main, childMetas };
      metaCache.set(doctype, result);
      return result;
    }
  } catch {
    // Fallback below
  }

  const res = await apiRequest(`/api/resource/DocType/${encodeURIComponent(doctype)}`);
  const main = res?.data;
  const result = { meta: main, childMetas: {} };
  if (main) metaCache.set(doctype, result);
  return result;
}

export function pickListFields(meta) {
  const fields = new Set(['name', 'modified']);
  if (meta?.is_submittable) fields.add('docstatus');
  if (meta?.title_field) fields.add(meta.title_field);

  const listCandidates = (meta?.fields || []).filter(
    (f) =>
      f.in_list_view &&
      !['Section Break', 'Column Break', 'Tab Break', 'HTML', 'Table', 'Button'].includes(
        f.fieldtype
      )
  );
  for (const f of listCandidates.slice(0, 5)) {
    fields.add(f.fieldname);
  }
  const hasStatus = (meta?.fields || []).some((f) => f.fieldname === 'status');
  if (hasStatus) fields.add('status');

  return Array.from(fields);
}

export async function listDocs(doctype, { fields, search = '', filters = [], start = 0, limit = 30 } = {}) {
  const params = {
    fields: JSON.stringify(fields || ['name', 'modified']),
    order_by: 'modified desc',
    limit_start: start,
    limit_page_length: limit,
  };

  if (filters.length > 0) {
    params.filters = JSON.stringify(filters);
  }

  const trimmed = search.trim();
  if (trimmed) {
    const orFilters = [['name', 'like', `%${trimmed}%`]];
    (fields || []).forEach((f) => {
      if (!['name', 'modified', 'docstatus', 'creation'].includes(f)) {
        orFilters.push([f, 'like', `%${trimmed}%`]);
      }
    });
    params.or_filters = JSON.stringify(orFilters.slice(0, 4));
  }

  const res = await apiRequest(`/api/resource/${encodeURIComponent(doctype)}`, { params });
  return res?.data || [];
}

export async function getDoc(doctype, name) {
  const target = name || doctype;
  const res = await apiRequest(
    `/api/resource/${encodeURIComponent(doctype)}/${encodeURIComponent(target)}`
  );
  return res?.data || null;
}

export async function saveDoc(doctype, doc, { isNew = false, isSingle = false } = {}) {
  if (isSingle) {
    const res = await apiRequest(
      `/api/resource/${encodeURIComponent(doctype)}/${encodeURIComponent(doctype)}`,
      { method: 'PUT', body: doc }
    );
    return res?.data || doc;
  }

  if (isNew) {
    const res = await apiRequest(`/api/resource/${encodeURIComponent(doctype)}`, {
      method: 'POST',
      body: { doctype, ...doc },
    });
    return res?.data;
  }

  const res = await apiRequest(
    `/api/resource/${encodeURIComponent(doctype)}/${encodeURIComponent(doc.name)}`,
    { method: 'PUT', body: doc }
  );
  return res?.data;
}

export async function submitDoc(doc) {
  const res = await apiRequest('/api/method/frappe.client.submit', {
    method: 'POST',
    body: { doc },
  });
  return res?.message || doc;
}

export async function cancelDoc(doctype, name) {
  const res = await apiRequest('/api/method/frappe.client.cancel', {
    method: 'POST',
    body: { doctype, name },
  });
  return res?.message;
}

export async function deleteDoc(doctype, name) {
  return apiRequest(
    `/api/resource/${encodeURIComponent(doctype)}/${encodeURIComponent(name)}`,
    { method: 'DELETE' }
  );
}

export async function searchLinkOptions(doctype, txt = '', filters = undefined) {
  try {
    const res = await apiRequest('/api/method/frappe.desk.search.search_link', {
      method: 'POST',
      body: {
        doctype,
        txt,
        page_length: 25,
        filters: filters || undefined,
      },
    });
    return (res?.message || res?.results || []).map((r) => ({
      value: r.value || r.name,
      description: r.description || '',
    }));
  } catch {
    const list = await listDocs(doctype, {
      fields: ['name'],
      search: txt,
      limit: 25,
    }).catch(() => []);
    return list.map((d) => ({ value: d.name, description: '' }));
  }
}

export async function getDocAttachments(doctype, name) {
  const res = await apiRequest('/api/resource/File', {
    params: {
      fields: JSON.stringify(['name', 'file_name', 'file_url', 'is_private', 'creation']),
      filters: JSON.stringify([
        ['attached_to_doctype', '=', doctype],
        ['attached_to_name', '=', name],
      ]),
      order_by: 'creation desc',
      limit_page_length: 40,
    },
  });
  return res?.data || [];
}

export async function uploadDocFile(doctype, name, file, isPrivate = false) {
  const formData = new FormData();
  formData.append('file', file, file.name || `attachment-${Date.now()}`);
  formData.append('doctype', doctype);
  formData.append('docname', name);
  formData.append('is_private', isPrivate ? '1' : '0');

  const res = await apiRequest('/api/method/upload_file', {
    method: 'POST',
    body: formData,
    isFormData: true,
  });
  return res?.message || res;
}
