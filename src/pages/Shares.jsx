import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  Search, 
  Plus, 
  Edit2, 
  History, 
  PlusCircle, 
  ArrowUpDown, 
  Check, 
  AlertCircle,
  X,
  ChevronLeft,
  ChevronRight,
  Loader2
} from 'lucide-react';

export default function Shares() {
  // State variables
  const [shares, setShares] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('id');
  const [sortOrder, setSortOrder] = useState('asc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalShares, setTotalShares] = useState(0);

  // Modals visibility
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showTxModal, setShowTxModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  // Selected Item states
  const [currentShare, setCurrentShare] = useState(null);
  const [shareHistory, setShareHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Form states
  const [formData, setFormData] = useState({ name: '', short_code: '', type: 'Stock' });
  const [txData, setTxData] = useState({ type: 'Buy Share', value: '', quantity: '' });
  const [validationErrors, setValidationErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Fetch Shares from Laravel API
  const fetchShares = async () => {
    try {
      setLoading(true);
      const response = await api.get('/shares', {
        params: {
          search,
          sort_by: sortBy,
          sort_order: sortOrder,
          page,
          per_page: 10
        }
      });
      setShares(response.data.data);
      setTotalPages(response.data.last_page);
      setTotalShares(response.data.total);
    } catch (err) {
      console.error(err);
      setGlobalError('Failed to fetch shares list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShares();
  }, [search, sortBy, sortOrder, page]);

  // Handle Search Input Change with Debounce or directly
  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  // Toggle Sorting column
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
    setFormData({ name: '', short_code: '', type: 'Stock' });
    setValidationErrors({});
    setGlobalError('');
    setShowCreateModal(true);
  };

  // Handle Create Submit
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setValidationErrors({});
    setGlobalError('');
    try {
      await api.post('/shares', formData);
      setSuccessMessage('Share created successfully!');
      setShowCreateModal(false);
      fetchShares();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      if (err.response && err.response.data && err.response.data.errors) {
        setValidationErrors(err.response.data.errors);
      } else {
        setGlobalError('Failed to create share.');
      }
    }
  };

  // Open Edit Modal
  const openEdit = (share) => {
    setCurrentShare(share);
    setFormData({ name: share.name, short_code: share.short_code, type: share.type });
    setValidationErrors({});
    setGlobalError('');
    setShowEditModal(true);
  };

  // Handle Edit Submit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setValidationErrors({});
    setGlobalError('');
    try {
      await api.put(`/shares/${currentShare.id}`, formData);
      setSuccessMessage('Share updated successfully!');
      setShowEditModal(false);
      fetchShares();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      if (err.response && err.response.data && err.response.data.errors) {
        setValidationErrors(err.response.data.errors);
      } else {
        setGlobalError('Failed to update share.');
      }
    }
  };

  // Open Transaction Modal
  const openTx = (share) => {
    setCurrentShare(share);
    setTxData({ type: 'Buy Share', value: '', quantity: '' });
    setValidationErrors({});
    setGlobalError('');
    setShowTxModal(true);
  };

  // Handle Transaction Submit
  const handleTxSubmit = async (e) => {
    e.preventDefault();
    setValidationErrors({});
    setGlobalError('');
    try {
      await api.post('/transactions', {
        type: txData.type,
        share_id: currentShare.id,
        value: parseFloat(txData.value),
        quantity: txData.type === 'Collect Dividend Yield' ? null : parseFloat(txData.quantity)
      });
      setSuccessMessage('Transaction recorded successfully!');
      setShowTxModal(false);
      fetchShares();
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

  // Open History Modal
  const openHistory = async (share) => {
    setCurrentShare(share);
    setShowHistoryModal(true);
    setLoadingHistory(true);
    try {
      const response = await api.get(`/shares/${share.id}/history`);
      setShareHistory(response.data);
    } catch (err) {
      console.error(err);
      setGlobalError('Failed to load transaction history.');
    } finally {
      setLoadingHistory(false);
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val);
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
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Shares Directory</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage your stocks, ETFs, crypto assets, and view their individual portfolios.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-md shadow-blue-500/10 flex items-center justify-center gap-2 cursor-pointer transition-all self-start sm:self-auto"
        >
          <Plus size={16} />
          Create Share
        </button>
      </div>

      {/* Search and Filter bar */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-4 shadow-sm flex items-center justify-between">
        <div className="relative w-full max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search size={16} />
          </div>
          <input
            type="text"
            value={search}
            onChange={handleSearch}
            placeholder="Search by name or code..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-600 focus:border-transparent transition-all"
          />
        </div>
        <div className="text-xs text-slate-400 dark:text-slate-500 font-medium">
          Total: {totalShares} shares
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700/50 bg-slate-50/50 dark:bg-slate-800/50">
                {/* Column Headers with sorting */}
                {[
                  { label: 'ID', sortKey: 'id' },
                  { label: 'Share Name', sortKey: 'name' },
                  { label: 'Short Code', sortKey: 'short_code' },
                  { label: 'Type', sortKey: 'type' },
                  { label: 'Owned Qty', sortKey: 'current_owned_amount' },
                  { label: 'Total Spending', sortKey: 'total_spending' },
                  { label: 'Collected Dividend', sortKey: 'collected_dividend_yield' },
                  { label: 'Sold Shares', sortKey: 'sold_shares' },
                  { label: 'Sold Value', sortKey: 'sold_values' },
                ].map((col) => (
                  <th
                    key={col.label}
                    onClick={() => handleSort(col.sortKey)}
                    className="p-4 text-xs font-semibold text-slate-400 dark:text-slate-500 cursor-pointer select-none hover:text-slate-600 dark:hover:text-slate-300 transition"
                  >
                    <div className="flex items-center gap-1">
                      {col.label}
                      <ArrowUpDown size={12} className="opacity-50" />
                    </div>
                  </th>
                ))}
                <th className="p-4 text-xs font-semibold text-slate-400 dark:text-slate-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 dark:divide-slate-700/50">
              {loading ? (
                <tr>
                  <td colSpan="10" className="p-8 text-center">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-600 dark:text-blue-500" />
                  </td>
                </tr>
              ) : shares.length === 0 ? (
                <tr>
                  <td colSpan="10" className="p-8 text-center text-sm text-slate-400 dark:text-slate-500">
                    No shares found matching your search.
                  </td>
                </tr>
              ) : (
                shares.map((share) => (
                  <tr key={share.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 text-slate-700 dark:text-slate-300 text-sm">
                    <td className="p-4 font-mono text-xs">{share.id}</td>
                    <td className="p-4 font-semibold text-slate-800 dark:text-white">{share.name}</td>
                    <td className="p-4">
                      <span className="bg-slate-100 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded font-mono text-xs font-semibold border border-slate-200/20">
                        {share.short_code}
                      </span>
                    </td>
                    <td className="p-4 text-xs font-medium">
                      <span className={`px-2 py-1 rounded-full ${
                        share.type === 'Stock' ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' :
                        share.type === 'Gold Fund' ? 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400' :
                        share.type === 'ETF' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400' :
                        share.type === 'Crypto' ? 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400' :
                        'bg-pink-50 dark:bg-pink-900/20 text-pink-600 dark:text-pink-400'
                      }`}>
                        {share.type}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-slate-800 dark:text-slate-200">{share.current_owned_amount}</td>
                    <td className="p-4 font-semibold">{formatCurrency(share.total_spending)}</td>
                    <td className="p-4 text-emerald-600 dark:text-emerald-400 font-semibold">{formatCurrency(share.collected_dividend_yield)}</td>
                    <td className="p-4 font-mono">{share.sold_shares}</td>
                    <td className="p-4">{formatCurrency(share.sold_values)}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        {/* Transaction Quick modal button */}
                        <button
                          onClick={() => openTx(share)}
                          title="Record Transaction"
                          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer"
                        >
                          <PlusCircle size={16} />
                        </button>
                        {/* History modal button */}
                        <button
                          onClick={() => openHistory(share)}
                          title="View Ledger"
                          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-500 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 transition cursor-pointer"
                        >
                          <History size={16} />
                        </button>
                        {/* Edit modal button */}
                        <button
                          onClick={() => openEdit(share)}
                          title="Edit Info"
                          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
                        >
                          <Edit2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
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

      {/* CREATE SHARE MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-2xl space-y-6 relative animate-zoom-in">
            <button onClick={() => setShowCreateModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer">
              <X size={18} />
            </button>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Create Asset Share</h3>

            {globalError && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 text-red-600 dark:text-red-400 p-3 rounded-lg text-xs flex gap-2">
                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                {globalError}
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 mb-1.5">Asset/Share Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Apple Inc"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                {validationErrors.name && <span className="text-red-500 text-xs mt-1 block">{validationErrors.name[0]}</span>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 mb-1.5">Short Code / Ticker</label>
                <input
                  type="text"
                  value={formData.short_code}
                  onChange={(e) => setFormData({ ...formData, short_code: e.target.value.toUpperCase() })}
                  placeholder="e.g. AAPL"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                {validationErrors.short_code && <span className="text-red-500 text-xs mt-1 block">{validationErrors.short_code[0]}</span>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 mb-1.5">Asset Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Stock">Stock</option>
                  <option value="Gold Fund">Gold Fund</option>
                  <option value="ETF">ETF</option>
                  <option value="Crypto">Crypto</option>
                  <option value="Mutual Fund">Mutual Fund</option>
                </select>
                {validationErrors.type && <span className="text-red-500 text-xs mt-1 block">{validationErrors.type[0]}</span>}
              </div>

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
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold cursor-pointer shadow-md shadow-blue-500/10"
                >
                  Save Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT SHARE MODAL */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-2xl space-y-6 relative animate-zoom-in">
            <button onClick={() => setShowEditModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer">
              <X size={18} />
            </button>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Edit Asset Details</h3>

            {globalError && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 text-red-600 dark:text-red-400 p-3 rounded-lg text-xs flex gap-2">
                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                {globalError}
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 mb-1.5">Asset/Share Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                {validationErrors.name && <span className="text-red-500 text-xs mt-1 block">{validationErrors.name[0]}</span>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 mb-1.5">Short Code / Ticker</label>
                <input
                  type="text"
                  value={formData.short_code}
                  onChange={(e) => setFormData({ ...formData, short_code: e.target.value.toUpperCase() })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                {validationErrors.short_code && <span className="text-red-500 text-xs mt-1 block">{validationErrors.short_code[0]}</span>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 mb-1.5">Asset Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Stock">Stock</option>
                  <option value="Gold Fund">Gold Fund</option>
                  <option value="ETF">ETF</option>
                  <option value="Crypto">Crypto</option>
                  <option value="Mutual Fund">Mutual Fund</option>
                </select>
                {validationErrors.type && <span className="text-red-500 text-xs mt-1 block">{validationErrors.type[0]}</span>}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold cursor-pointer shadow-md shadow-blue-500/10"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QUICK TRANSACTION MODAL */}
      {showTxModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-2xl space-y-6 relative animate-zoom-in">
            <button onClick={() => setShowTxModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer">
              <X size={18} />
            </button>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">
              New Transaction: <span className="text-blue-600 dark:text-blue-400">{currentShare?.name}</span>
            </h3>

            {globalError && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 text-red-600 dark:text-red-400 p-3 rounded-lg text-xs flex gap-2">
                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                {globalError}
              </div>
            )}

            <form onSubmit={handleTxSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 mb-1.5">Transaction Type</label>
                <select
                  value={txData.type}
                  onChange={(e) => setTxData({ ...txData, type: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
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
                  value={txData.value}
                  onChange={(e) => setTxData({ ...txData, value: e.target.value })}
                  placeholder="0.00"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                {validationErrors.value && <span className="text-red-500 text-xs mt-1 block">{validationErrors.value[0]}</span>}
              </div>

              {txData.type !== 'Collect Dividend Yield' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 mb-1.5">Quantity (Share count)</label>
                  <input
                    type="number"
                    step="0.0001"
                    min="0.0001"
                    value={txData.quantity}
                    onChange={(e) => setTxData({ ...txData, quantity: e.target.value })}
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
                  onClick={() => setShowTxModal(false)}
                  className="flex-1 px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold cursor-pointer shadow-md shadow-blue-500/10"
                >
                  Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SHARE TRANSACTION HISTORY LEDGER MODAL */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-2xl space-y-6 relative animate-zoom-in">
            <button onClick={() => setShowHistoryModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer">
              <X size={18} />
            </button>
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Transaction History</h3>
              <p className="text-xs text-slate-400 mt-1">Full transaction ledger for {currentShare?.name} ({currentShare?.short_code})</p>
            </div>

            <div className="max-h-[350px] overflow-y-auto border border-slate-100 dark:border-slate-700/50 rounded-xl">
              {loadingHistory ? (
                <div className="p-8 text-center">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-600" />
                </div>
              ) : shareHistory.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-400 dark:text-slate-500">
                  No transactions recorded for this asset.
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                      <th className="p-3 font-semibold text-slate-400">Date/Time</th>
                      <th className="p-3 font-semibold text-slate-400">Type</th>
                      <th className="p-3 font-semibold text-slate-400">Value</th>
                      <th className="p-3 font-semibold text-slate-400">Quantity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-750">
                    {shareHistory.map((h) => (
                      <tr key={h.id} className="text-slate-700 dark:text-slate-300">
                        <td className="p-3">{new Date(h.created_at).toLocaleString()}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            h.type === 'Buy Share' ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400' :
                            h.type === 'Sell Share' ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600' :
                            'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600'
                          }`}>
                            {h.type}
                          </span>
                        </td>
                        <td className="p-3 font-semibold">{formatCurrency(h.value)}</td>
                        <td className="p-3 font-mono">{h.quantity !== null ? h.quantity : '--'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowHistoryModal(false)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer"
              >
                Close Ledger
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
