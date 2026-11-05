import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCustomers } from '../../hooks/useCustomers';
import toast from 'react-hot-toast';

const Customers = () => {
  const { customers: fetchedCustomers, loading, addCustomer, updateCustomer, updateCustomerRole, deleteCustomer } = useCustomers();
  const [searchParams] = useSearchParams();
  const simulateEmpty = searchParams.get('empty') === 'true' || searchParams.get('simulateEmpty') === 'true';
  const customers = simulateEmpty ? [] : fetchedCustomers;
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');
  const [roleFilter, setRoleFilter] = useState('all');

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

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = customer.email?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          customer.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          customer.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          customer.uid?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || customer.role === roleFilter;
    return matchesSearch && matchesRole;
  }).sort((a, b) => {
    if (sortOrder === 'newest') {
      return (b.createdAt ? new Date(b.createdAt).getTime() : 0) - (a.createdAt ? new Date(a.createdAt).getTime() : 0);
    } else if (sortOrder === 'oldest') {
      return (a.createdAt ? new Date(a.createdAt).getTime() : 0) - (b.createdAt ? new Date(b.createdAt).getTime() : 0);
    } else if (sortOrder === 'email_asc') {
      return (a.email || '').localeCompare(b.email || '');
    } else if (sortOrder === 'email_desc') {
      return (b.email || '').localeCompare(a.email || '');
    }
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
      toast.error("Please provide a valid customer email.");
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
    if (window.confirm("Are you sure you want to remove this customer record?")) {
      await deleteCustomer(id);
    }
  };

  const handleRoleToggle = async (id, currentRole) => {
    const newRole = currentRole === 'admin' ? 'customer' : 'admin';
    if (window.confirm(`Change role to ${newRole}?`)) {
      await updateCustomerRole(id, newRole);
    }
  };

  return (
    <div className="flex flex-col w-full py-4 space-y-6">
      <div className="flex items-center justify-between gap-2 mt-2">
        <div className="flex items-center gap-2">
          <h1 className="font-serif text-2xl text-[#58111A] font-semibold leading-none tracking-tight">Customers CRM</h1>
          <span className="px-2 py-0.5 rounded-full bg-[#F4EFEB] text-[#58111A] border border-[#D4AF37]/40 font-sans text-[9px] uppercase tracking-widest font-bold">GCC REGISTRY</span>
        </div>
        <button
          onClick={handleOpenAdd}
          className="bg-[#4a0e17] text-white px-4 py-2 rounded-lg shadow-sm hover:bg-[#3d0b13] flex items-center gap-2 font-serif tracking-wide text-xs uppercase active:scale-95 transition-all"
        >
          <span className="material-symbols-outlined text-[16px] text-[#E5C158]">person_add</span>
          <span>+ Add Customer</span>
        </button>
      </div>

      {/* Search & Filter Top Bar */}
      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-[#6B5E5E] text-[20px]">search</span>
          <input 
            type="text" 
            placeholder="Search by name, email, phone, or ID..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-[#D4AF37]/30 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-[#58111A] focus:ring-1 focus:ring-[#58111A] transition-shadow shadow-sm"
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B5E5E] hover:text-[#1A1414]">
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          )}
        </div>

        {/* Sort and Filter Controls */}
        <div className="flex gap-2 shrink-0 overflow-x-auto no-scrollbar">
          <select 
            value={roleFilter} 
            onChange={(e) => setRoleFilter(e.target.value)}
            className="bg-white border border-[#D4AF37]/30 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#58111A] text-[#1A1414] shadow-sm appearance-none pr-8 relative cursor-pointer min-w-[120px]"
            style={{ backgroundImage: 'url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns=\\\'http://www.w3.org/2000/svg\\\' viewBox=\\\'0 0 24 24\\\' fill=\\\'none\\\' stroke=\\\'currentColor\\\' stroke-width=\\\'2\\\' stroke-linecap=\\\'round\\\' stroke-linejoin=\\\'round\\\'%3e%3cpolyline points=\\\'6 9 12 15 18 9\\\'/%3e%3c/svg%3e")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem center', backgroundSize: '1em' }}
          >
            <option value="all">All Roles</option>
            <option value="admin">Admins</option>
            <option value="customer">Customers</option>
          </select>
          
          <select 
            value={sortOrder} 
            onChange={(e) => setSortOrder(e.target.value)}
            className="bg-white border border-[#D4AF37]/30 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#58111A] text-[#1A1414] shadow-sm appearance-none pr-8 relative cursor-pointer min-w-[140px]"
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
            <div className="w-8 h-8 rounded-full bg-[#D4AF37] animate-pulse"></div>
        </div>
      ) : filteredCustomers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          {filteredCustomers.map(customer => (
            <article key={customer.id} className="bg-white border border-[#e8e2d8] hover:border-[#D4AF37]/50 rounded-xl p-4 shadow-sm space-y-3 transition-all relative">
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-full bg-[#FAF7F2] border border-[#D4AF37]/30 flex items-center justify-center text-[#58111A] shrink-0 text-xl font-serif">
                  {customer.fullName ? customer.fullName[0].toUpperCase() : (customer.email ? customer.email[0].toUpperCase() : 'U')}
                </div>
                
                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] font-mono tracking-wider text-[#8c7355] font-semibold uppercase">{customer.uid || customer.id.slice(0, 8)}</span>
                      {customer.vipTier && customer.vipTier !== 'Standard' && (
                        <span className="px-2 py-0.5 rounded-full bg-[#D4AF37]/15 text-[#58111A] border border-[#D4AF37]/30 font-sans text-[9px] font-bold uppercase tracking-wider flex items-center gap-0.5">
                          <span className="material-symbols-outlined text-[11px] text-[#C5A059]">diamond</span>
                          {customer.vipTier}
                        </span>
                      )}
                    </div>
                    <button 
                      onClick={() => handleRoleToggle(customer.id, customer.role)}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-sans text-[9px] font-semibold tracking-wide border ${customer.role === 'admin' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}
                    >
                      {customer.role?.toUpperCase() || 'CUSTOMER'}
                    </button>
                  </div>
                  
                  <h2 className="font-serif text-[#58111A] font-semibold text-[17px] leading-tight mt-1 truncate">
                    {customer.fullName || customer.email}
                  </h2>
                  
                  {customer.fullName && (
                    <p className="text-xs text-[#6B5E5E] truncate">{customer.email}</p>
                  )}

                  <div className="flex items-center gap-3 mt-1.5 text-xs text-[#6B5E5E] flex-wrap">
                    {customer.phone && (
                      <span className="flex items-center gap-1 font-mono text-[11px]">
                        <span className="material-symbols-outlined text-[13px] text-[#C5A059]">call</span>
                        {customer.phone}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[13px]">event</span>
                      {new Date(customer.createdAt || Date.now()).toLocaleDateString()}
                    </span>
                  </div>

                  {customer.notes && (
                    <p className="mt-2 text-[11px] text-[#6B5E5E] bg-[#FAF7F2] p-2 rounded-lg border border-[#e8e2d8] italic">
                      "{customer.notes}"
                    </p>
                  )}
                </div>
              </div>
              
              <div className="flex items-center justify-between pt-2.5 border-t border-[#F4EFEB] bg-[#FAF7F2]/60 px-3 py-1.5 rounded-lg">
                <div className="flex items-center gap-1.5 text-[10px] font-sans text-[#6B5E5E]">
                  <span className="material-symbols-outlined text-[14px] text-[#C5A059]">verified_user</span>
                  <span>Registered Patron Dossier</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button 
                    onClick={() => handleOpenEdit(customer)} 
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold text-[#58111A] hover:bg-[#F4EFEB] border border-[#D4AF37]/30 flex items-center gap-1 transition-colors" 
                    title="Edit Customer"
                  >
                    <span className="material-symbols-outlined text-[15px]">edit</span>
                    <span>Edit</span>
                  </button>
                  <button 
                    onClick={() => handleDelete(customer.id)} 
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#ba1a1a] hover:bg-[#ffdad6]/50 transition-colors" 
                    title="Delete Customer"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-8 bg-white border border-[#e8e2d8] rounded-xl shadow-sm text-center mt-6">
          <div className="w-14 h-14 rounded-full bg-[#FAF7F2] border border-[#D4AF37]/30 flex items-center justify-center text-[#58111A] mb-3">
            <span className="material-symbols-outlined text-[28px] text-[#C5A059]">{searchTerm ? 'manage_search' : 'group'}</span>
          </div>
          <h3 className="font-serif text-lg text-[#58111A] font-semibold">{searchTerm ? 'No Customers Found' : 'Empty Directory'}</h3>
          <p className="font-sans text-xs text-[#6B5E5E] max-w-xs mt-1 leading-relaxed">
            {searchTerm ? 'We could not find any records matching your query.' : 'There are currently no customers in the database.'}
          </p>
        </div>
      )}

      {/* Royal Customer Modal (Add & Edit) */}
      {modalMode && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white border border-[#D4AF37]/40 rounded-2xl max-w-lg w-full p-4 sm:p-6 shadow-2xl flex flex-col max-h-[85dvh] sm:max-h-[90dvh] my-auto overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#FAF7F2] pb-3 shrink-0">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#C5A059] text-[22px]">
                  {modalMode === 'add' ? 'person_add' : 'manage_accounts'}
                </span>
                <h3 className="font-serif text-lg font-bold text-[#58111A]">
                  {modalMode === 'add' ? 'Register New Royal Patron' : 'Edit Customer Profile'}
                </h3>
              </div>
              <button onClick={handleCloseModal} className="text-[#6B5E5E] hover:text-[#1A1414] p-1 cursor-pointer">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="flex-1 flex flex-col min-h-0 overflow-hidden">
              <div className="flex-1 overflow-y-auto py-3 space-y-3.5 pr-1">
                <div>
                  <label className="text-[11px] font-sans font-semibold text-[#58111A] uppercase tracking-wider block mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="patron@royaldomain.ae"
                    value={customerForm.email}
                    onChange={(e) => setCustomerForm(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full bg-[#FAF7F2] border border-[#e8e2d8] rounded-lg px-3 py-2 text-xs text-[#1A1414] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-sans font-semibold text-[#58111A] uppercase tracking-wider block mb-1">
                      Full Name / Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Sheikh Mansoor"
                      value={customerForm.fullName}
                      onChange={(e) => setCustomerForm(prev => ({ ...prev, fullName: e.target.value }))}
                      className="w-full bg-[#FAF7F2] border border-[#e8e2d8] rounded-lg px-3 py-2 text-xs text-[#1A1414] focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-sans font-semibold text-[#58111A] uppercase tracking-wider block mb-1">
                      Mobile Phone
                    </label>
                    <input
                      type="tel"
                      placeholder="+971 50 000 0000"
                      value={customerForm.phone}
                      onChange={(e) => setCustomerForm(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full bg-[#FAF7F2] border border-[#e8e2d8] rounded-lg px-3 py-2 text-xs font-mono text-[#1A1414] focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-sans font-semibold text-[#58111A] uppercase tracking-wider block mb-1">
                      Account Role
                    </label>
                    <select
                      value={customerForm.role}
                      onChange={(e) => setCustomerForm(prev => ({ ...prev, role: e.target.value }))}
                      className="w-full bg-[#FAF7F2] border border-[#e8e2d8] rounded-lg px-3 py-2 text-xs text-[#1A1414] focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option value="customer">Customer (Storefront Patron)</option>
                      <option value="admin">Admin (Sovereign Console)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-sans font-semibold text-[#58111A] uppercase tracking-wider block mb-1">
                      VIP Connoisseur Tier
                    </label>
                    <select
                      value={customerForm.vipTier}
                      onChange={(e) => setCustomerForm(prev => ({ ...prev, vipTier: e.target.value }))}
                      className="w-full bg-[#FAF7F2] border border-[#e8e2d8] rounded-lg px-3 py-2 text-xs text-[#1A1414] focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option value="Standard">Standard Patron</option>
                      <option value="Silver">Silver Reserve Tier</option>
                      <option value="Gold">Gold Sovereign Member</option>
                      <option value="Royal VIP">Royal VIP Invitation Only</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-sans font-semibold text-[#58111A] uppercase tracking-wider block mb-1">
                    Private CRM Notes
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Preferences, honey tasting affinities, concierge requests..."
                    value={customerForm.notes}
                    onChange={(e) => setCustomerForm(prev => ({ ...prev, notes: e.target.value }))}
                    className="w-full bg-[#FAF7F2] border border-[#e8e2d8] rounded-lg px-3 py-2 text-xs text-[#1A1414] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#FAF7F2] bg-white shrink-0 mt-auto">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 border border-[#e8e2d8] text-[#6B5E5E] hover:bg-[#FAF7F2] rounded-lg text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-[#4a0e17] text-white hover:bg-[#3d0b13] rounded-lg text-xs font-semibold uppercase tracking-wider transition-all shadow-xs flex items-center gap-1.5 active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px] text-[#E5C158]">check</span>
                  <span>{isSubmitting ? 'Saving...' : (modalMode === 'add' ? 'Create Customer' : 'Save Changes')}</span>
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
