import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  Search, 
  Plus, 
  ArrowUpDown, 
  Check, 
  AlertCircle,
  X,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Filter
} from 'lucide-react';

export default function Transactions() {
  // State variables
  const [transactions, setTransactions] = useState([]);
  const [sharesList, setSharesList] = useState([]); // Used for dropdown in create transaction
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Filters
  const [typeFilter, setTypeFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Sorting
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTxs, setTotalTxs] = useState(0);

  // Modal visibility
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    type: 'Top-up',
    value: '',
    share_id: '',
    quantity: ''
  });
  const [validationErrors, setValidationErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Fetch transactions from API
  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const response = await api.get('/transactions', {
        params: {
          search,
          type: typeFilter,
          start_date: startDate,
          end_date: endDate,
          sort_by: sortBy,
          sort_order: sortOrder,
          page,
          per_page: 10
        }
      });
      setTransactions(response.data.data);
      setTotalPages(response.data.last_page);
      setTotalTxs(response.data.total);
    } catch (err) {
      console.error(err);
      setGlobalError('Failed to fetch transactions.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch shares to populate dropdown
  const fetchAllShares = async () => {
    try {
      // Fetch a larger page size or a custom endpoint to get all shares for selection
      const response = await api.get('/shares', { params: { per_page: 100 } });
      setSharesList(response.data.data);
    } catch (err) {
      console.error('Failed to load shares dropdown list', err);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [search, typeFilter, startDate, endDate, sortBy, sortOrder, page]);

  useEffect(() => {
    fetchAllShares();
  }, []);

  // Handle Sort
  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
    setPage(1);
  };

  // Open Create Modal
  const openCreate = () => {
    setFormData({
      type: 'Top-up',
      value: '',
      share_id: sharesList.length > 0 ? sharesList[0].id : '',
      quantity: ''
    });
    setValidationErrors({});
    setGlobalError('');
    setShowCreateModal(true);
  };

  // Handle Create Submit
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setValidationErrors({});
    setGlobalError('');

    const payload = {
      type: formData.type,
      value: parseFloat(formData.value)
    };

    if (formData.type !== 'Top-up') {
      payload.share_id = formData.share_id;
    }

    if (formData.type === 'Buy Share' || formData.type === 'Sell Share') {
      payload.quantity = parseFloat(formData.quantity);
    }

    try {
      await api.post('/transactions', payload);
      setSuccessMessage('Transaction created successfully!');
      setShowCreateModal(false);
      fetchTransactions();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      if (err.response && err.response.data && err.response.data.errors) {
        setValidationErrors(err.response.data.errors);
      } else if (err.response && err.response.data && err.response.data.message) {
        setGlobalError(err.response.data.message);
      } else {
        setGlobalError('Failed to record transaction.');
      }
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val);
  };

  const formatDateTime = (dateStr) => {
    const d = new Date(dateStr);
    return {
      date: d.toLocaleDateString(),
      time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  };

  return (
    <div className="space-y-6">
      {/* Notifications */}
      {successMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 bg-emerald-500 text-white px-4 py-3 rounded-xl shadow-lg border border-emerald-400/20 animate-slide-in">
          <Check size={18} />
          <span className="text-sm font-semibold">{successMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Transactions Ledger</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Browse and filter your investment records, capital top-ups, and dividend yields.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-md shadow-blue-500/10 flex items-center justify-center gap-2 cursor-pointer transition-all self-start sm:self-auto"
        >
          <Plus size={16} />
          Create Transaction
        </button>
      </div>

      {/* Filters and search bar */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap gap-4">
          {/* Search */}
          <div className="relative flex-1 min-w-[240px]">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search size={16} />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by ticker or keyword..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-600 focus:border-transparent transition-all"
            />
          </div>

          {/* Type Filter */}
          <div className="min-w-[180px]">
            <select
              value={typeFilter}
              onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Types</option>
              <option value="Top-up">Top-up</option>
              <option value="Buy Share">Buy Share</option>
              <option value="Sell Share">Sell Share</option>
              <option value="Collect Dividend Yield">Collect Dividend Yield</option>
            </select>
          </div>

          {/* Date range filters */}
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Filter size={16} />
            <input
              type="date"
              value={startDate}
              onChange={(e) => { setStartDate(e.target.value); setPage(1); }}
              className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none text-slate-700 dark:text-slate-300 text-xs"
            />
            <span>to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => { setEndDate(e.target.value); setPage(1); }}
              className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none text-slate-700 dark:text-slate-300 text-xs"
            />
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700/50 bg-slate-50/50 dark:bg-slate-800/50">
                {/* Headers */}
                {[
                  { label: 'ID', sortKey: 'id' },
                  { label: 'Type', sortKey: 'type' },
                  { label: 'Share Name', sortKey: null },
                  { label: 'Value', sortKey: 'value' },
                  { label: 'Quantity', sortKey: 'quantity' },
                  { label: 'Date', sortKey: 'created_at' },
                  { label: 'Time', sortKey: null },
                ].map((col) => (
                  <th
                    key={col.label}
                    onClick={() => col.sortKey && handleSort(col.sortKey)}
                    className={`p-4 text-xs font-semibold text-slate-400 dark:text-slate-500 ${col.sortKey ? 'cursor-pointer select-none hover:text-slate-600 dark:hover:text-slate-350' : ''}`}
                  >
                    <div className="flex items-center gap-1">
                      {col.label}
                      {col.sortKey && <ArrowUpDown size={12} className="opacity-50" />}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 dark:divide-slate-700/50">
              {loading ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-600 dark:text-blue-500" />
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-sm text-slate-400 dark:text-slate-500">
                    No transactions found matching filters.
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => {
                  const dt = formatDateTime(tx.created_at);
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 text-slate-700 dark:text-slate-300 text-sm">
                      <td className="p-4 font-mono text-xs">{tx.id}</td>
                      <td className="p-4 text-xs font-medium">
                        <span className={`px-2.5 py-1 rounded-full ${
                          tx.type === 'Top-up' ? 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400' :
                          tx.type === 'Buy Share' ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400' :
                          tx.type === 'Sell Share' ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' :
                          'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400'
                        }`}>
                          {tx.type}
                        </span>
                      </td>
                      <td className="p-4 font-semibold text-slate-800 dark:text-white">
                        {tx.type === 'Top-up' ? '--' : tx.share ? `${tx.share.name} (${tx.share.short_code})` : '--'}
                      </td>
                      <td className="p-4 font-bold">{formatCurrency(tx.value)}</td>
                      <td className="p-4 font-mono">
                        {tx.type === 'Buy Share' || tx.type === 'Sell Share' ? tx.quantity : '--'}
                      </td>
                      <td className="p-4">{dt.date}</td>
                      <td className="p-4 text-xs text-slate-400">{dt.time}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-200 dark:border-slate-700/50 flex items-center justify-between">
            <span className="text-xs text-slate-400">Page {page} of {totalPages}</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(p => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
                className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* CREATE TRANSACTION MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-2xl space-y-6 relative animate-zoom-in">
            <button onClick={() => setShowCreateModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer">
              <X size={18} />
            </button>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white font-sans">Record Transaction</h3>

            {globalError && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 text-red-600 dark:text-red-400 p-3 rounded-lg text-xs flex gap-2">
                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                {globalError}
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 mb-1.5">Transaction Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => {
                    // Update type, set default share if required
                    setFormData({
                      ...formData,
                      type: e.target.value,
                      share_id: e.target.value !== 'Top-up' && !formData.share_id && sharesList.length > 0 ? sharesList[0].id : formData.share_id
                    });
                  }}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Top-up">Top-up (Add Cash)</option>
                  <option value="Buy Share">Buy Share (Spend Cash)</option>
                  <option value="Sell Share">Sell Share (Gain Cash)</option>
                  <option value="Collect Dividend Yield">Collect Dividend (Earn Yield)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 mb-1.5">Value ($ Amount)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={formData.value}
                  onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                  placeholder="0.00"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                {validationErrors.value && <span className="text-red-500 text-xs mt-1 block">{validationErrors.value[0]}</span>}
              </div>

              {formData.type !== 'Top-up' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 mb-1.5">Select Asset / Share</label>
                  {sharesList.length === 0 ? (
                    <div className="text-xs text-red-500 py-2">
                      No shares exist yet. Please create a share in the Shares page first.
                    </div>
                  ) : (
                    <select
                      value={formData.share_id}
                      onChange={(e) => setFormData({ ...formData, share_id: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      {sharesList.map((s) => (
                        <option key={s.id} value={s.id}>{s.name} ({s.short_code})</option>
                      ))}
                    </select>
                  )}
                  {validationErrors.share_id && <span className="text-red-500 text-xs mt-1 block">{validationErrors.share_id[0]}</span>}
                </div>
              )}

              {(formData.type === 'Buy Share' || formData.type === 'Sell Share') && (
                <div>
                  <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 mb-1.5">Quantity (Share count)</label>
                  <input
                    type="number"
                    step="0.0001"
                    min="0.0001"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    placeholder="0.0"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  {validationErrors.quantity && <span className="text-red-500 text-xs mt-1 block">{validationErrors.quantity[0]}</span>}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formData.type !== 'Top-up' && sharesList.length === 0}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-sm font-semibold cursor-pointer shadow-md shadow-blue-500/10"
                >
                  Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
