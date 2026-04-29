import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';

/* ─── Toast ─────────────────────────────────────────────────────────────────── */
const Toast = ({ toast }) => toast ? (
   <div className={`fixed top-4 right-4 z-[99999] flex items-center space-x-2 px-5 py-3 rounded-xl shadow-xl text-white text-sm font-semibold ${toast.type === 'error' ? 'bg-red-500' : 'bg-emerald-500'}`}
      style={{ animation: 'slideDown .3s ease' }}>
      <span>{toast.type === 'error' ? '❌' : '✅'}</span><span>{toast.msg}</span>
   </div>
) : null;

/* ─── Phonebook ──────────────────────────────────────────────────────────────── */
const Phonebook = () => {
   const [lists, setLists] = useState([]);
   const [selectedList, setSelectedList] = useState(null); // null = All Contacts
   const [contacts, setContacts] = useState([]);
   const [pagination, setPagination] = useState({ count: 0, next: null, previous: null });
   const [currentPage, setCurrentPage] = useState(1);
   const [searchQuery, setSearchQuery] = useState('');
   const [selectedIds, setSelectedIds] = useState([]);
   const [loading, setLoading] = useState(false);
   const [toast, setToast] = useState(null);

   // Modals
   const [showCreateList, setShowCreateList] = useState(false);
   const [showContact, setShowContact] = useState(false);
   const [showMoveToList, setShowMoveToList] = useState(false);
   const [showOrderPicker, setShowOrderPicker] = useState(false);

   // Form state
   const [editingContact, setEditingContact] = useState(null);
   const [newListName, setNewListName] = useState('');
   const [moveTargetList, setMoveTargetList] = useState('');
   const [contactForm, setContactForm] = useState({ phone: '', name: '', email: '', tags: '', list_name: '', opted_in: true });

   // Order picker
   const [orderRows, setOrderRows] = useState([]);
   const [orderChecked, setOrderChecked] = useState({});
   const [orderListTarget, setOrderListTarget] = useState('');
   const [orderLoading, setOrderLoading] = useState(false);

   const showToast = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3500); };

   /* ── Fetch helpers ── */
   const fetchLists = useCallback(async () => {
      try {
         const res = await api.get('/whatsapp-marketing/contacts/get_lists/');
         setLists(res.results || []);
      } catch { }
   }, []);

   const fetchContacts = useCallback(async (page = 1, listParam = selectedList, query = searchQuery) => {
      setLoading(true);
      try {
         let url = `/whatsapp-marketing/contacts/?page=${page}`;
         if (listParam) url += `&list_name=${encodeURIComponent(listParam)}`;
         if (query) url += `&search=${encodeURIComponent(query)}`;
         const res = await api.get(url);
         // Hide placeholder entries from display
         const real = (res.results || []).filter(
            c => !c.tags?.includes('__placeholder__') && !c.phone?.startsWith('__ph_') && !c.phone?.startsWith('__list__')
         );
         setContacts(real);
         setPagination({ count: res.count || 0, next: res.next, previous: res.previous });
         setCurrentPage(page);
      } catch { }
      setLoading(false);
   }, [selectedList, searchQuery]);

   useEffect(() => { fetchLists(); fetchContacts(1, null, ''); }, []);

   const handleListClick = (name) => {
      setSelectedList(name);
      setSelectedIds([]);
      setSearchQuery('');
      fetchContacts(1, name, '');
   };

   const handleAllClick = () => {
      setSelectedList(null);
      setSelectedIds([]);
      setSearchQuery('');
      fetchContacts(1, null, '');
   };

   /* ── List ops ── */
   const createList = async () => {
      if (!newListName.trim()) return;
      try {
         const res = await api.post('/whatsapp-marketing/contacts/create_list/', { list_name: newListName.trim() });
         showToast(res.message);
         setShowCreateList(false);
         setNewListName('');
         fetchLists();
      } catch (e) { showToast(e.message || 'Failed', 'error'); }
   };

   const deleteList = async (listName, e) => {
      e.stopPropagation();
      if (!window.confirm(`Delete list "${listName}"? This also removes all contacts in it.`)) return;
      setLoading(true);
      try {
         // Fetch all contacts in list and delete them (including placeholder)
         let page = 1, hasMore = true;
         while (hasMore) {
            const res = await api.get(`/whatsapp-marketing/contacts/?list_name=${encodeURIComponent(listName)}&page=${page}&page_size=100`);
            const ids = (res.results || []).map(c => c.id);
            for (const id of ids) { try { await api.delete(`/whatsapp-marketing/contacts/${id}/`); } catch { } }
            hasMore = !!res.next;
            page++;
         }
         showToast(`List "${listName}" deleted`);
         if (selectedList === listName) { setSelectedList(null); fetchContacts(1, null, ''); }
         else fetchContacts(currentPage, selectedList, searchQuery);
         fetchLists();
      } catch { showToast('Delete failed', 'error'); }
      setLoading(false);
   };

   /* ── Contact ops ── */
   const openAddContact = () => {
      setEditingContact(null);
      // Default list_name to whichever list is selected
      setContactForm({ phone: '', name: '', email: '', tags: '', list_name: selectedList || '', opted_in: true });
      setShowContact(true);
   };

   const openEditContact = (c) => {
      setEditingContact(c);
      setContactForm({ phone: c.phone, name: c.name || '', email: c.email || '', tags: c.tags || '', list_name: c.list_name || selectedList || '', opted_in: c.opted_in });
      setShowContact(true);
   };

   const saveContact = async () => {
      if (!contactForm.phone.trim()) { showToast('Phone is required', 'error'); return; }
      // Enforce: if inside a list, save to that list
      const payload = { ...contactForm, list_name: contactForm.list_name || selectedList || '' };
      try {
         if (editingContact) {
            await api.patch(`/whatsapp-marketing/contacts/${editingContact.id}/`, payload);
            showToast('Contact updated');
         } else {
            await api.post('/whatsapp-marketing/contacts/', payload);
            showToast('Contact added');
         }
         setShowContact(false);
         setEditingContact(null);
         fetchContacts(1, selectedList, searchQuery);
         fetchLists();
      } catch (e) { showToast(e.message || 'Save failed', 'error'); }
   };

   const deleteContact = async (id) => {
      if (!window.confirm('Delete this contact?')) return;
      try {
         await api.delete(`/whatsapp-marketing/contacts/${id}/`);
         showToast('Deleted');
         fetchContacts(currentPage, selectedList, searchQuery);
         fetchLists();
      } catch { showToast('Failed', 'error'); }
   };

   const toggleBlock = async (c) => {
      try {
         await api.post(`/whatsapp-marketing/contacts/${c.id}/${c.is_blocked ? 'unblock' : 'block'}/`);
         fetchContacts(currentPage, selectedList, searchQuery);
      } catch { showToast('Failed', 'error'); }
   };

   /* ── Bulk ops ── */
   const allSelected = contacts.length > 0 && selectedIds.length === contacts.length;
   const toggleAll = () => setSelectedIds(allSelected ? [] : contacts.map(c => c.id));
   const toggleId = (id) => setSelectedIds(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);

   const moveSelectedToList = async () => {
      if (!moveTargetList || selectedIds.length === 0) return;
      try {
         const res = await api.post('/whatsapp-marketing/contacts/add_to_list/', { list_name: moveTargetList, contact_ids: selectedIds });
         showToast(res.message);
         setShowMoveToList(false);
         setSelectedIds([]);
         fetchContacts(1, selectedList, searchQuery);
         fetchLists();
      } catch { showToast('Failed', 'error'); }
   };

   /* ── Import CSV ── */
   const importCSV = async (e) => {
      const file = e.target.files[0]; if (!file) return;
      const fd = new FormData();
      fd.append('file', file);
      if (selectedList) fd.append('list_name', selectedList);
      setLoading(true);
      try {
         const token = localStorage.getItem('access_token');
         const base = process.env.REACT_APP_API_BASE_URL || 'https://internal.nurserynisarga.com/api';
         const res = await fetch(`${base}/v1/whatsapp-marketing/contacts/import_csv/`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: fd,
         });
         const data = await res.json();
         if (data.status === 'success') {
            showToast(data.message);
            fetchContacts(1, selectedList, searchQuery);
            fetchLists();
         } else {
            showToast(data.message || 'Import failed', 'error');
         }
      } catch { showToast('Import failed', 'error'); }
      setLoading(false); e.target.value = '';
   };

   /* ── Order picker ── */
   const openOrderPicker = async () => {
      setOrderLoading(true);
      setOrderChecked({});
      setOrderListTarget(selectedList || '');
      setShowOrderPicker(true);
      try {
         const res = await api.get('/whatsapp-marketing/contacts/get_order_numbers/');
         setOrderRows(res.results || []);
      } catch { showToast('Failed to load orders', 'error'); }
      setOrderLoading(false);
   };

   const toggleOrderRow = (phone) => setOrderChecked(p => ({ ...p, [phone]: !p[phone] }));
   const toggleAllOrders = () => {
      const allOn = orderRows.every(r => orderChecked[r.phone]);
      const next = {};
      orderRows.forEach(r => { next[r.phone] = !allOn; });
      setOrderChecked(next);
   };

   const importSelectedOrders = async () => {
      const phones = orderRows.filter(r => orderChecked[r.phone]).map(r => r.phone);
      if (!phones.length) { showToast('Select at least one number', 'error'); return; }
      const targetList = orderListTarget || 'Order Customers';
      setOrderLoading(true);
      try {
         let added = 0;
         for (const row of orderRows.filter(r => orderChecked[r.phone])) {
            try {
               await api.post('/whatsapp-marketing/contacts/', {
                  phone: row.phone, name: row.name, email: row.email,
                  tags: 'order,customer', list_name: targetList, opted_in: true,
               });
               added++;
            } catch { } // Skip duplicates
         }
         showToast(`${added} contacts added to "${targetList}"`);
         setShowOrderPicker(false);
         fetchContacts(1, selectedList, searchQuery);
         fetchLists();
      } catch { showToast('Import failed', 'error'); }
      setOrderLoading(false);
   };

   /* ── Export ── */
   const exportCSV = async () => {
      try {
         const token = localStorage.getItem('access_token');
         const base = process.env.REACT_APP_API_BASE_URL || 'https://internal.nurserynisarga.com/api';
         const q = selectedList ? `?list_name=${encodeURIComponent(selectedList)}` : '';
         const res = await fetch(`${base}/v1/whatsapp-marketing/contacts/export_csv/${q}`, {
            headers: { 'Authorization': `Bearer ${token}` },
         });
         if (!res.ok) { showToast('Export failed', 'error'); return; }
         const blob = await res.blob();
         const fname = selectedList ? `${selectedList}.csv` : 'all_contacts.csv';
         const url = URL.createObjectURL(blob);
         const a = document.createElement('a');
         a.href = url; a.download = fname; a.click();
         URL.revokeObjectURL(url);
      } catch { showToast('Export failed', 'error'); }
   };

   const downloadSample = () => {
      const csv = `phone,name,email,tags\n+919876543210,Ramesh Kumar,ramesh@email.com,customer\n+918765432109,Priya Sharma,priya@email.com,vip`;
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })), download: 'sample_contacts.csv' });
      a.click();
   };

   // Real count from pagination when all contacts, list count from sidebar
   const sidebarCount = (name) => (lists.find(l => l.list_name === name)?.contact_count ?? 0);

   return (
      <div className="flex h-screen bg-gray-50 overflow-hidden">
         <Toast toast={toast} />

         {/* ══ LEFT SIDEBAR ═════════════════════════════════════════════════════ */}
         <div className="w-60 bg-white border-r flex flex-col flex-shrink-0">
            <div className="px-4 py-4 border-b">
               <h2 className="font-bold text-gray-900 text-sm">📒 Phonebook</h2>
               <p className="text-[11px] text-gray-400 mt-0.5">Contact Lists</p>
            </div>

            <div className="flex-1 overflow-y-auto py-1">
               {/* All Contacts */}
               <button onClick={handleAllClick}
                  className={`w-full text-left flex items-center justify-between px-4 py-2.5 transition-colors hover:bg-gray-50 ${!selectedList ? 'bg-green-50 border-l-[3px] border-green-600 text-green-700' : 'text-gray-700'}`}>
                  <span className="flex items-center space-x-2">
                     <span>👥</span>
                     <span className="text-sm font-semibold">All Contacts</span>
                  </span>
               </button>

               <div className="mx-4 my-1 border-t border-dashed border-gray-100"></div>
               <p className="px-4 py-1 text-[10px] text-gray-400 uppercase font-bold tracking-widest">Lists</p>

               {lists.filter(l => !l.list_name?.startsWith('__')).map(l => (
                  <div key={l.list_name} onClick={() => handleListClick(l.list_name)}
                     className={`group flex items-center justify-between px-4 py-2.5 cursor-pointer transition-colors hover:bg-gray-50 ${selectedList === l.list_name ? 'bg-green-50 border-l-[3px] border-green-600' : ''}`}>
                     <span className="flex items-center space-x-2 min-w-0">
                        <span className="flex-shrink-0">{l.list_name === 'Chats' ? '💬' : '📋'}</span>
                        <span className={`text-sm font-medium truncate ${selectedList === l.list_name ? 'text-green-700' : 'text-gray-700'}`}>{l.list_name}</span>
                     </span>
                     <div className="flex items-center space-x-1 flex-shrink-0 ml-1">
                        <span className="text-[11px] text-gray-400 font-medium min-w-[18px] text-right">{l.contact_count}</span>
                        <button onClick={(e) => deleteList(l.list_name, e)}
                           className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 text-xs font-bold ml-0.5 w-4 text-center transition-opacity">✕</button>
                     </div>
                  </div>
               ))}

               {lists.length === 0 && (
                  <div className="px-4 py-6 text-center text-xs text-gray-400">
                     <p className="text-2xl mb-1">📭</p>
                     <p>No lists yet.</p>
                     <p>Create one below.</p>
                  </div>
               )}
            </div>

            <div className="p-3 border-t">
               <button onClick={() => setShowCreateList(true)}
                  className="w-full flex items-center justify-center space-x-1.5 py-2.5 bg-[#075E54] text-white rounded-xl text-sm font-semibold hover:bg-green-800 transition-colors">
                  <span className="text-lg leading-none">+</span><span>New List</span>
               </button>
            </div>
         </div>

         {/* ══ MAIN PANEL ═══════════════════════════════════════════════════════ */}
         <div className="flex-1 flex flex-col overflow-hidden">
            {/* Topbar */}
            <div className="bg-white border-b px-6 py-4 flex items-center justify-between flex-shrink-0">
               <div>
                  <h1 className="text-lg font-bold text-gray-900">
                     {selectedList ? (selectedList === 'Chats' ? '💬' : '📋') + ` ${selectedList}` : '👥 All Contacts'}
                  </h1>
                  <p className="text-xs text-gray-400 mt-0.5">
                     {selectedList ? `${sidebarCount(selectedList)} contacts in list` : `${pagination.count} total contacts`}
                  </p>
               </div>
               <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                  {selectedIds.length > 0 && (
                     <button onClick={() => { setMoveTargetList(''); setShowMoveToList(true); }}
                        className="flex items-center space-x-1 px-3 py-2 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-semibold hover:bg-indigo-100">
                        📦 Move {selectedIds.length}
                     </button>
                  )}
                  <button onClick={downloadSample} className="px-3 py-2 border border-gray-200 rounded-lg text-xs text-gray-600 hover:bg-gray-50 font-medium">📄 Sample</button>
                  <label className="flex items-center space-x-1 px-3 py-2 bg-purple-50 text-purple-700 border border-purple-200 rounded-lg text-xs font-semibold cursor-pointer hover:bg-purple-100">
                     📤 CSV Import
                     <input type="file" accept=".csv" className="hidden" onChange={importCSV} />
                  </label>
                  <button onClick={openOrderPicker}
                     className="flex items-center space-x-1 px-3 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg text-xs font-semibold hover:bg-blue-100">
                     🛒 Orders
                  </button>
                  <button onClick={exportCSV}
                     className="flex items-center space-x-1 px-3 py-2 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg text-xs font-semibold hover:bg-amber-100">
                     📥 Export
                  </button>
                  <button onClick={openAddContact}
                     className="flex items-center space-x-1 px-4 py-2 bg-[#075E54] text-white rounded-lg text-xs font-semibold hover:bg-green-800 shadow-sm">
                     + Add Contact
                  </button>
               </div>
            </div>

            {/* Search */}
            <div className="bg-white border-b px-6 py-2.5 flex items-center space-x-3 flex-shrink-0">
               <div className="relative flex-1 max-w-sm">
                  <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" strokeLinecap="round" /></svg>
                  <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                     onKeyDown={e => e.key === 'Enter' && fetchContacts(1, selectedList, searchQuery)}
                     placeholder="Search name, phone, email…"
                     className="w-full pl-8 pr-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-gray-50" />
               </div>
               <button onClick={() => fetchContacts(1, selectedList, searchQuery)}
                  className="px-4 py-2 bg-[#075E54] text-white rounded-xl text-sm font-medium hover:bg-green-800">Search</button>
               {searchQuery && <button onClick={() => { setSearchQuery(''); fetchContacts(1, selectedList, ''); }} className="text-xs text-gray-400 hover:text-gray-600">Clear</button>}
            </div>

            {/* Table */}
            <div className="flex-1 overflow-auto">
               <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b sticky top-0 z-10">
                     <tr>
                        <th className="w-10 px-4 py-3">
                           <input type="checkbox" checked={allSelected} onChange={toggleAll} className="rounded" />
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Name / Phone</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Email</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">List</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Tags</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                     {loading ? (
                        <tr><td colSpan={7} className="py-16 text-center">
                           <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                           <p className="text-gray-400 text-sm">Loading…</p>
                        </td></tr>
                     ) : contacts.length === 0 ? (
                        <tr><td colSpan={7} className="py-16 text-center">
                           <div className="text-5xl mb-3">📭</div>
                           <p className="text-gray-500 font-semibold">{selectedList ? `No contacts in "${selectedList}"` : 'No contacts yet'}</p>
                           <p className="text-gray-400 text-xs mt-1">Add manually, import CSV from Orders</p>
                        </td></tr>
                     ) : contacts.map(c => (
                        <tr key={c.id} className={`hover:bg-gray-50 transition-colors ${selectedIds.includes(c.id) ? 'bg-green-50/50' : ''}`}>
                           <td className="px-4 py-3">
                              <input type="checkbox" checked={selectedIds.includes(c.id)} onChange={() => toggleId(c.id)} className="rounded" />
                           </td>
                           <td className="px-4 py-3">
                              <div className="flex items-center space-x-2.5">
                                 <div className="w-8 h-8 rounded-full bg-green-100 text-green-700 font-bold text-xs flex items-center justify-center flex-shrink-0">
                                    {(c.name || c.phone)[0]?.toUpperCase()}
                                 </div>
                                 <div>
                                    <p className="font-semibold text-gray-800 text-sm">{c.name || '—'}</p>
                                    <p className="text-xs text-gray-400 font-mono">{c.phone}</p>
                                 </div>
                              </div>
                           </td>
                           <td className="px-4 py-3 text-gray-500 text-sm">{c.email || '—'}</td>
                           <td className="px-4 py-3">
                              {c.list_name ? (
                                 <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium border border-blue-100">{c.list_name}</span>
                              ) : <span className="text-gray-300 text-xs">—</span>}
                           </td>
                           <td className="px-4 py-3">
                              <div className="flex flex-wrap gap-1">
                                 {c.tags?.split(',').filter(t => t.trim() && !t.includes('__placeholder__')).slice(0, 3).map((tag, i) => (
                                    <span key={i} className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">{tag.trim()}</span>
                                 ))}
                              </div>
                           </td>
                           <td className="px-4 py-3">
                              <span className={`text-xs px-2 py-1 rounded-full font-semibold ${c.is_blocked ? 'bg-red-100 text-red-700' : c.opted_in ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                 {c.is_blocked ? '🚫 Blocked' : c.opted_in ? '✅ Active' : '⭕ Opted Out'}
                              </span>
                           </td>
                           <td className="px-4 py-3">
                              <div className="flex items-center space-x-1">
                                 <button onClick={() => openEditContact(c)} title="Edit"
                                    className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                                 </button>
                                 <button onClick={() => toggleBlock(c)} title={c.is_blocked ? 'Unblock' : 'Block'}
                                    className={`p-1.5 rounded-lg transition-colors ${c.is_blocked ? 'text-green-500 hover:bg-green-50' : 'text-orange-500 hover:bg-orange-50'}`}>
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><line x1="4.93" y1="4.93" x2="19.07" y2="19.07" /></svg>
                                 </button>
                                 <button onClick={() => deleteContact(c.id)} title="Delete"
                                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" /><path d="M10 11v6M14 11v6" /></svg>
                                 </button>
                              </div>
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>

            {/* Pagination */}
            <div className="bg-white border-t px-6 py-3 flex items-center justify-between flex-shrink-0">
               <p className="text-sm text-gray-500">
                  Showing <span className="font-semibold">{contacts.length}</span> of <span className="font-semibold">{pagination.count}</span>
                  {selectedIds.length > 0 && <span className="ml-2 text-green-600 font-semibold">• {selectedIds.length} selected</span>}
               </p>
               <div className="flex items-center space-x-2">
                  <button onClick={() => fetchContacts(currentPage - 1, selectedList, searchQuery)} disabled={!pagination.previous}
                     className="px-3 py-1.5 text-sm border rounded-lg disabled:opacity-40 hover:bg-gray-50">← Prev</button>
                  <span className="px-3 py-1.5 text-sm bg-gray-100 rounded-lg font-medium">Page {currentPage}</span>
                  <button onClick={() => fetchContacts(currentPage + 1, selectedList, searchQuery)} disabled={!pagination.next}
                     className="px-3 py-1.5 text-sm border rounded-lg disabled:opacity-40 hover:bg-gray-50">Next →</button>
               </div>
            </div>
         </div>

         {/* ══ MODALS ═══════════════════════════════════════════════════════════ */}

         {/* Create List */}
         {showCreateList && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
               <div className="bg-white rounded-2xl shadow-2xl w-80 overflow-hidden">
                  <div className="bg-gradient-to-r from-[#075E54] to-emerald-500 px-5 py-4 text-white">
                     <h3 className="font-bold">📋 Create New List</h3>
                     <p className="text-xs text-green-100 mt-0.5">Group contacts by a name</p>
                  </div>
                  <div className="p-5">
                     <input value={newListName} onChange={e => setNewListName(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && createList()}
                        placeholder="e.g. VIP Customers, Leads 2024"
                        className="w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-gray-50" autoFocus />
                  </div>
                  <div className="px-5 pb-5 flex justify-end space-x-2">
                     <button onClick={() => { setShowCreateList(false); setNewListName(''); }} className="px-4 py-2 border rounded-lg text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
                     <button onClick={createList} className="px-5 py-2 bg-[#075E54] text-white rounded-lg text-sm font-semibold hover:bg-green-800">Create</button>
                  </div>
               </div>
            </div>
         )}

         {/* Add / Edit Contact */}
         {showContact && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
               <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                  <div className="bg-gradient-to-r from-[#075E54] to-emerald-500 px-5 py-4 text-white flex items-center justify-between">
                     <div>
                        <h3 className="font-bold">{editingContact ? '✏️ Edit Contact' : '➕ Add Contact'}</h3>
                        {selectedList && <p className="text-xs text-green-100 mt-0.5">Adding to: <strong>{selectedList}</strong></p>}
                     </div>
                     <button onClick={() => { setShowContact(false); setEditingContact(null); }} className="text-white/70 hover:text-white text-xl">✕</button>
                  </div>
                  <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
                     <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Phone *</label>
                        <input value={contactForm.phone} onChange={e => setContactForm(f => ({ ...f, phone: e.target.value }))}
                           placeholder="+919876543210" autoFocus
                           className="w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-gray-50 font-mono" />
                     </div>
                     <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Name</label>
                        <input value={contactForm.name} onChange={e => setContactForm(f => ({ ...f, name: e.target.value }))}
                           placeholder="Customer name"
                           className="w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-gray-50" />
                     </div>
                     <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Email</label>
                        <input type="email" value={contactForm.email} onChange={e => setContactForm(f => ({ ...f, email: e.target.value }))}
                           placeholder="email@example.com"
                           className="w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-gray-50" />
                     </div>
                     <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">List</label>
                        <select value={contactForm.list_name} onChange={e => setContactForm(f => ({ ...f, list_name: e.target.value }))}
                           className="w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-gray-50">
                           <option value="">No list (All Contacts only)</option>
                           {lists.filter(l => !l.list_name?.startsWith('__')).map(l => (
                              <option key={l.list_name} value={l.list_name}>{l.list_name}</option>
                           ))}
                        </select>
                     </div>
                     <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Tags <span className="text-gray-400 font-normal normal-case">(comma separated)</span></label>
                        <input value={contactForm.tags} onChange={e => setContactForm(f => ({ ...f, tags: e.target.value }))}
                           placeholder="customer, vip"
                           className="w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-gray-50" />
                     </div>
                     <label className="flex items-center space-x-2 cursor-pointer">
                        <input type="checkbox" checked={contactForm.opted_in} onChange={e => setContactForm(f => ({ ...f, opted_in: e.target.checked }))} className="rounded" />
                        <span className="text-sm text-gray-600">Opted in for WhatsApp messages</span>
                     </label>
                  </div>
                  <div className="px-5 pb-5 flex justify-end space-x-2">
                     <button onClick={() => { setShowContact(false); setEditingContact(null); }} className="px-4 py-2 border rounded-lg text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
                     <button onClick={saveContact} className="px-5 py-2 bg-[#075E54] text-white rounded-lg text-sm font-semibold hover:bg-green-800">{editingContact ? 'Save Changes' : 'Add Contact'}</button>
                  </div>
               </div>
            </div>
         )}

         {/* Move to List */}
         {showMoveToList && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
               <div className="bg-white rounded-2xl shadow-2xl w-80 overflow-hidden">
                  <div className="bg-gradient-to-r from-indigo-600 to-indigo-500 px-5 py-4 text-white">
                     <h3 className="font-bold">📦 Move to List</h3>
                     <p className="text-xs text-indigo-100 mt-0.5">{selectedIds.length} contact{selectedIds.length > 1 ? 's' : ''} selected</p>
                  </div>
                  <div className="p-5">
                     <label className="block text-xs font-semibold text-gray-600 mb-2">Select Target List</label>
                     <select value={moveTargetList} onChange={e => setMoveTargetList(e.target.value)}
                        className="w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50">
                        <option value="">Choose a list…</option>
                        {lists.filter(l => !l.list_name?.startsWith('__')).map(l => (
                           <option key={l.list_name} value={l.list_name}>{l.list_name}</option>
                        ))}
                     </select>
                  </div>
                  <div className="px-5 pb-5 flex justify-end space-x-2">
                     <button onClick={() => setShowMoveToList(false)} className="px-4 py-2 border rounded-lg text-sm text-gray-600">Cancel</button>
                     <button onClick={moveSelectedToList} disabled={!moveTargetList} className="px-5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold disabled:opacity-50">Move</button>
                  </div>
               </div>
            </div>
         )}

         {/* Order Number Picker */}
         {showOrderPicker && (
            <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
               <div className="bg-white rounded-2xl shadow-2xl w-full flex flex-col overflow-hidden" style={{ maxWidth: 700, maxHeight: '88vh' }}>
                  <div className="bg-gradient-to-r from-blue-700 to-blue-500 px-5 py-4 text-white flex items-start justify-between flex-shrink-0">
                     <div>
                        <h3 className="font-bold">🛒 Import from Orders</h3>
                        <p className="text-xs text-blue-100 mt-0.5">Select which customer phone numbers to add</p>
                     </div>
                     <button onClick={() => setShowOrderPicker(false)} className="text-white/70 hover:text-white text-xl">✕</button>
                  </div>

                  {/* Target list selector */}
                  <div className="px-5 py-3 border-b bg-blue-50 flex items-center space-x-3 flex-shrink-0">
                     <label className="text-xs font-semibold text-blue-700 whitespace-nowrap">Add to List:</label>
                     <select value={orderListTarget} onChange={e => setOrderListTarget(e.target.value)}
                        className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                        <option value="">Order Customers (new list)</option>
                        {lists.filter(l => !l.list_name?.startsWith('__')).map(l => (
                           <option key={l.list_name} value={l.list_name}>{l.list_name}</option>
                        ))}
                     </select>
                  </div>

                  {/* Rows */}
                  <div className="flex-1 overflow-y-auto">
                     {orderLoading ? (
                        <div className="py-16 text-center">
                           <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                           <p className="text-gray-400">Loading orders…</p>
                        </div>
                     ) : orderRows.length === 0 ? (
                        <div className="py-16 text-center text-gray-400">
                           <p className="text-3xl mb-2">🛒</p>
                           <p>No order customer numbers found.</p>
                        </div>
                     ) : (
                        <table className="w-full text-sm">
                           <thead className="bg-gray-50 border-b sticky top-0">
                              <tr>
                                 <th className="w-10 px-4 py-3">
                                    <input type="checkbox" checked={orderRows.every(r => orderChecked[r.phone])} onChange={toggleAllOrders} className="rounded" />
                                 </th>
                                 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Phone</th>
                                 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Name</th>
                                 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Order Date</th>
                              </tr>
                           </thead>
                           <tbody className="divide-y divide-gray-100">
                              {orderRows.map(row => (
                                 <tr key={row.phone} className={`hover:bg-blue-50 transition-colors cursor-pointer ${orderChecked[row.phone] ? 'bg-blue-50/50' : ''}`}
                                    onClick={() => toggleOrderRow(row.phone)}>
                                    <td className="px-4 py-3">
                                       <input type="checkbox" checked={!!orderChecked[row.phone]} onChange={() => toggleOrderRow(row.phone)} className="rounded" onClick={e => e.stopPropagation()} />
                                    </td>
                                    <td className="px-4 py-3 font-mono text-sm text-gray-700">{row.phone}</td>
                                    <td className="px-4 py-3 text-sm text-gray-700">{row.name || '—'}</td>
                                    <td className="px-4 py-3 text-xs text-gray-500">{row.order_date || '—'}</td>
                                 </tr>
                              ))}
                           </tbody>
                        </table>
                     )}
                  </div>

                  {/* Footer */}
                  <div className="px-5 py-4 border-t bg-gray-50 flex items-center justify-between flex-shrink-0">
                     <p className="text-sm text-gray-500">
                        <span className="font-semibold text-blue-600">{Object.values(orderChecked).filter(Boolean).length}</span> of {orderRows.length} selected
                     </p>
                     <div className="flex space-x-2">
                        <button onClick={() => setShowOrderPicker(false)} className="px-4 py-2 border rounded-lg text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
                        <button onClick={importSelectedOrders} disabled={orderLoading || !Object.values(orderChecked).some(Boolean)}
                           className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold disabled:opacity-50 flex items-center space-x-2 hover:bg-blue-700">
                           {orderLoading ? <><div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"></div><span>Adding…</span></> : <span>✅ Add Selected</span>}
                        </button>
                     </div>
                  </div>
               </div>
            </div>
         )}

         <style>{`
        @keyframes slideDown { from { transform: translateY(-16px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes spin { to { transform: rotate(360deg); } }
        .animate-spin { animation: spin 1s linear infinite; }
      `}</style>
      </div>
   );
};

export default Phonebook;
