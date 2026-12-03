import React, { useState, useEffect } from 'react';
import { useCustomers } from '../../hooks/useCustomers';
import toast from 'react-hot-toast';

const Customers = () => {
  const { customers, loading, addCustomer, updateCustomer, deleteCustomer, updateCustomerRole } = useCustomers();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest');

  // Modal State for Add & Edit
  const [modalMode, setModalMode] = useState(null); // 'add' | 'edit' | null
  const [activeCustomerId, setActiveCustomerId] = useState(null);
  const [customerForm, setCustomerForm] = useState({
    email: '',
    fullName: '',
    phone: '',
    role: 'customer',
    vipTier: 'Standard',
    notes: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredCustomers = customers
    .filter(customer => {
      const term = searchTerm.toLowerCase();
      const matchesSearch = 
        (customer.email && customer.email.toLowerCase().includes(term)) ||
        (customer.fullName && customer.fullName.toLowerCase().includes(term)) ||
        (customer.phone && customer.phone.toLowerCase().includes(term)) ||
        (customer.id && customer.id.toLowerCase().includes(term));

      const matchesRole = roleFilter === 'all' || customer.role === roleFilter;

      return matchesSearch && matchesRole;
    })
    .sort((a, b) => {
      if (sortOrder === 'newest') return (b.createdAt || 0) - (a.createdAt || 0);
      if (sortOrder === 'oldest') return (a.createdAt || 0) - (b.createdAt || 0);
      if (sortOrder === 'email_asc') return (a.email || '').localeCompare(b.email || '');
      if (sortOrder === 'email_desc') return (b.email || '').localeCompare(a.email || '');
      return 0;
    });

  const handleOpenAdd = () => {
    setCustomerForm({
      email: '',
      fullName: '',
      phone: '',
      role: 'customer',
      vipTier: 'Standard',
      notes: ''
    });
    setActiveCustomerId(null);
    setModalMode('add');
  };

  const handleOpenEdit = (customer) => {
    setCustomerForm({
      email: customer.email || '',
      fullName: customer.fullName || '',
      phone: customer.phone || '',
      role: customer.role || 'customer',
      vipTier: customer.vipTier || 'Standard',
      notes: customer.notes || ''
    });
    setActiveCustomerId(customer.id);
    setModalMode('edit');
  };

  const handleCloseModal = () => {
    setModalMode(null);
    setActiveCustomerId(null);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!customerForm.email.trim()) {
      toast.error("Please provide a valid client email.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (modalMode === 'add') {
        await addCustomer(customerForm);
      } else if (modalMode === 'edit') {
        await updateCustomer(activeCustomerId, customerForm);
      }
      handleCloseModal();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to permanently remove this client dossier?")) {
      await deleteCustomer(id);
    }
  };

  const handleRoleToggle = async (id, currentRole) => {
    const newRole = currentRole === 'admin' ? 'customer' : 'admin';
    if (window.confirm(`Elevate/Modify user role to: ${newRole.toUpperCase()}?`)) {
      await updateCustomerRole(id, newRole);
    }
  };

  return (
    <div className="flex flex-col w-full py-4 space-y-6">
      <div className="flex items-center justify-between gap-2 mt-2">
        <div className="flex items-center gap-2">
          <h1 className="font-caslon text-2xl text-[#111111] font-semibold leading-none tracking-tight">Clients CRM</h1>
          <span className="px-2 py-0.5 rounded-full bg-[#DFDDD1] text-[#8B5A2B] border border-[#D5D1C3] font-blanka text-[9px] uppercase tracking-widest font-bold">VIP REGISTRY</span>
        </div>
        <button
          onClick={handleOpenAdd}
          className="bg-[#8B5A2B] hover:bg-[#6F441F] text-white px-4 py-2 rounded-lg shadow-xs flex items-center gap-2 font-blanka tracking-wider text-xs uppercase active:scale-95 transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px] text-white">person_add</span>
          <span>+ Add Client</span>
        </button>
      </div>

      {/* Search & Filter Top Bar */}
      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-[#777777] text-[20px]">search</span>
          <input 
            type="text" 
            placeholder="Search by name, email, phone, or ID..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-[#E5E5E5] rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-[#111827] focus:ring-1 focus:ring-[#111827] transition-shadow shadow-xs font-blanka text-[#111111]"
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777777] hover:text-[#111111]">
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          )}
        </div>

        {/* Sort and Filter Controls */}
        <div className="flex gap-2 shrink-0 overflow-x-auto no-scrollbar">
          <select 
            value={roleFilter} 
            onChange={(e) => setRoleFilter(e.target.value)}
            className="bg-white border border-[#E5E5E5] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#111827] text-[#111111] shadow-xs appearance-none pr-8 relative cursor-pointer min-w-[120px] font-blanka"
            style={{ backgroundImage: 'url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns=\\\'http://www.w3.org/2000/svg\\\' viewBox=\\\'0 0 24 24\\\' fill=\\\'none\\\' stroke=\\\'currentColor\\\' stroke-width=\\\'2\\\' stroke-linecap=\\\'round\\\' stroke-linejoin=\\\'round\\\'%3e%3cpolyline points=\\\'6 9 12 15 18 9\\\'/%3e%3c/svg%3e")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem center', backgroundSize: '1em' }}
          >
            <option value="all">All Roles</option>
            <option value="admin">Admins</option>
            <option value="customer">Clients</option>
          </select>
          
          <select 
            value={sortOrder} 
            onChange={(e) => setSortOrder(e.target.value)}
            className="bg-white border border-[#E5E5E5] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#111827] text-[#111111] shadow-xs appearance-none pr-8 relative cursor-pointer min-w-[140px] font-blanka"
            style={{ backgroundImage: 'url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns=\\\'http://www.w3.org/2000/svg\\\' viewBox=\\\'0 0 24 24\\\' fill=\\\'none\\\' stroke=\\\'currentColor\\\' stroke-width=\\\'2\\\' stroke-linecap=\\\'round\\\' stroke-linejoin=\\\'round\\\'%3e%3cpolyline points=\\\'6 9 12 15 18 9\\\'/%3e%3c/svg%3e")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem center', backgroundSize: '1em' }}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="email_asc">Email (A-Z)</option>
            <option value="email_desc">Email (Z-A)</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-8">
            <div className="w-8 h-8 rounded-full bg-[#8B5A2B] animate-pulse"></div>
        </div>
      ) : filteredCustomers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          {filteredCustomers.map(customer => (
            <article key={customer.id} className="bg-white border border-[#EAEAEA] hover:border-[#8B5A2B]/40 rounded-xl p-4 shadow-xs space-y-3 transition-all relative">
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-full bg-[#F5F5F5] border border-[#E0E0E0] flex items-center justify-center text-[#111111] shrink-0 text-xl font-caslon">
                  {customer.fullName ? customer.fullName[0].toUpperCase() : (customer.email ? customer.email[0].toUpperCase() : 'U')}
                </div>
                
                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap min-w-0 flex-1">
                      <span className="text-[11px] font-mono tracking-wider text-[#666666] font-semibold uppercase truncate max-w-full">{customer.uid || customer.id.slice(0, 8)}</span>
                      {customer.vipTier && customer.vipTier !== 'Standard' && (
                        <span className="px-2 py-0.5 rounded-full bg-[#DFDDD1] text-[#8B5A2B] border border-[#D5D1C3] font-blanka text-[9px] font-bold uppercase tracking-wider flex items-center gap-0.5 shrink-0">
                          <span className="material-symbols-outlined text-[11px] text-[#8B5A2B]">diamond</span>
                          {customer.vipTier}
                        </span>
                      )}
                    </div>
                    <button 
                      onClick={() => handleRoleToggle(customer.id, customer.role)}
                      className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-blanka text-[9px] font-semibold tracking-wide border cursor-pointer ${customer.role === 'admin' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}
                    >
                      {customer.role?.toUpperCase() || 'CLIENT'}
                    </button>
                  </div>
                  
                  <h2 className="font-caslon text-[#111111] font-semibold text-[17px] leading-tight mt-1 truncate">
                    {customer.fullName || customer.email}
                  </h2>
                  
                  {customer.fullName && (
                    <p className="text-xs text-[#666666] truncate font-blanka">{customer.email}</p>
                  )}

                  <div className="flex items-center gap-3 mt-1.5 text-xs text-[#666666] flex-wrap font-blanka">
                    {customer.phone && (
                      <span className="flex items-center gap-1 font-mono text-[11px]">
                        <span className="material-symbols-outlined text-[13px] text-[#111827]">call</span>
                        {customer.phone}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[13px]">event</span>
                      {new Date(customer.createdAt || Date.now()).toLocaleDateString()}
                    </span>
                  </div>

                  {customer.notes && (
                    <p className="mt-2 text-[11px] text-[#666666] bg-[#F8F8F7] p-2 rounded-lg border border-[#EAEAEA] italic font-blanka">
                      "{customer.notes}"
                    </p>
                  )}
                </div>
              </div>
              
              <div className="flex items-center justify-between pt-2.5 border-t border-[#F0F0F0] bg-[#FAFAFA] px-3 py-1.5 rounded-lg">
                <div className="flex items-center gap-1.5 text-[10px] font-blanka text-[#666666]">
                  <span className="material-symbols-outlined text-[14px] text-[#111827]">verified_user</span>
                  <span>Registered Patron Dossier</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button 
                    onClick={() => handleOpenEdit(customer)} 
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold text-[#111111] hover:bg-[#EEEEEE] border border-[#E0E0E0] flex items-center gap-1 transition-colors cursor-pointer font-blanka" 
                    title="Edit Client"
                  >
                    <span className="material-symbols-outlined text-[15px]">edit</span>
                    <span>Edit</span>
                  </button>
                  <button 
                    onClick={() => handleDelete(customer.id)} 
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#ba1a1a] hover:bg-[#ffdad6]/50 transition-colors cursor-pointer" 
                    title="Delete Client"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-8 bg-white border border-[#EAEAEA] rounded-xl shadow-xs text-center mt-6">
          <div className="w-14 h-14 rounded-full bg-[#F5F5F5] border border-[#E0E0E0] flex items-center justify-center text-[#111111] mb-3">
            <span className="material-symbols-outlined text-[28px] text-[#111827]">{searchTerm ? 'manage_search' : 'group'}</span>
          </div>
          <h3 className="font-caslon text-lg text-[#111111] font-semibold">{searchTerm ? 'No Clients Found' : 'Empty Directory'}</h3>
          <p className="font-blanka text-xs text-[#666666] max-w-xs mt-1 leading-relaxed">
            {searchTerm ? 'We could not find any records matching your query.' : 'There are currently no clients registered in the database.'}
          </p>
        </div>
      )}

      {/* Client Modal (Add & Edit) */}
      {modalMode && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white border border-[#E5E5E5] rounded-2xl max-w-lg w-full p-4 sm:p-6 shadow-2xl flex flex-col max-h-[85dvh] sm:max-h-[90dvh] my-auto overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#EEEEEE] pb-3 shrink-0">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#111827] text-[22px]">
                  {modalMode === 'add' ? 'person_add' : 'manage_accounts'}
                </span>
                <h3 className="font-caslon text-lg font-bold text-[#111111]">
                  {modalMode === 'add' ? 'Register New VIP Client' : 'Edit Client Profile'}
                </h3>
              </div>
              <button onClick={handleCloseModal} className="text-[#666666] hover:text-[#111111] p-1 cursor-pointer">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="flex-1 flex flex-col min-h-0 overflow-hidden">
              <div className="flex-1 overflow-y-auto py-3 space-y-3.5 pr-1">
                <div>
                  <label className="text-[11px] font-blanka font-semibold text-[#111111] uppercase tracking-wider block mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="client@luxuryvault.ae"
                    value={customerForm.email}
                    onChange={(e) => setCustomerForm(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full bg-[#F8F8F7] border border-[#E0E0E0] rounded-lg px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#111827] font-blanka"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-blanka font-semibold text-[#111111] uppercase tracking-wider block mb-1">
                      Full Name / Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Sheikh Mansoor"
                      value={customerForm.fullName}
                      onChange={(e) => setCustomerForm(prev => ({ ...prev, fullName: e.target.value }))}
                      className="w-full bg-[#F8F8F7] border border-[#E0E0E0] rounded-lg px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#111827] font-blanka"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-blanka font-semibold text-[#111111] uppercase tracking-wider block mb-1">
                      Mobile Phone
                    </label>
                    <input
                      type="tel"
                      placeholder="+971 50 000 0000"
                      value={customerForm.phone}
                      onChange={(e) => setCustomerForm(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full bg-[#F8F8F7] border border-[#E0E0E0] rounded-lg px-3 py-2 text-xs font-mono text-[#111111] focus:outline-none focus:border-[#111827]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-blanka font-semibold text-[#111111] uppercase tracking-wider block mb-1">
                      Account Role
                    </label>
                    <select
                      value={customerForm.role}
                      onChange={(e) => setCustomerForm(prev => ({ ...prev, role: e.target.value }))}
                      className="w-full bg-[#F8F8F7] border border-[#E0E0E0] rounded-lg px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#111827] font-blanka"
                    >
                      <option value="customer">Client (Storefront Patron)</option>
                      <option value="admin">Admin (Vault Console)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-blanka font-semibold text-[#111111] uppercase tracking-wider block mb-1">
                      VIP Connoisseur Tier
                    </label>
                    <select
                      value={customerForm.vipTier}
                      onChange={(e) => setCustomerForm(prev => ({ ...prev, vipTier: e.target.value }))}
                      className="w-full bg-[#F8F8F7] border border-[#E0E0E0] rounded-lg px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#111827] font-blanka"
                    >
                      <option value="Standard">Standard Client</option>
                      <option value="Silver">Silver Reserve Tier</option>
                      <option value="Gold">Gold Sovereign Member</option>
                      <option value="Royal VIP">VIP Private Collector</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-blanka font-semibold text-[#111111] uppercase tracking-wider block mb-1">
                    Private CRM Notes
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Preferences, brand affinities, complications, concierge requests..."
                    value={customerForm.notes}
                    onChange={(e) => setCustomerForm(prev => ({ ...prev, notes: e.target.value }))}
                    className="w-full bg-[#F8F8F7] border border-[#E0E0E0] rounded-lg px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#111827] font-blanka"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#EEEEEE] bg-white shrink-0 mt-auto">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 border border-[#E5E5E5] text-[#666666] hover:bg-[#F5F5F5] rounded-lg text-xs font-semibold uppercase tracking-wider cursor-pointer font-blanka"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-[#8B5A2B] text-white hover:bg-[#6F441F] rounded-lg text-xs font-semibold uppercase tracking-wider transition-all shadow-xs flex items-center gap-1.5 active:scale-95 disabled:opacity-50 cursor-pointer font-blanka"
                >
                  <span className="material-symbols-outlined text-[16px] text-white">check</span>
                  <span>{isSubmitting ? 'Saving...' : (modalMode === 'add' ? 'Create Client' : 'Save Changes')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;
