import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTableById } from '../api/tables';
import { getActiveSession, getSession, startSession, requestBill } from '../api/sessions';
import { getOrdersBySession, placeOrder } from '../api/orders';
import { getCategories, getItemsByCategory } from '../api/menu';
import { generateBill, getBillBySession } from '../api/bills';
import { initiatePayment, confirmPayment, confirmCounterPayment } from '../api/payments';
import { registerCustomer, lookupCustomer } from '../api/customers';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import toast from 'react-hot-toast';
import { ArrowLeft, Plus, CreditCard, Minus, UserPlus, Receipt, Banknote, CheckCircle } from 'lucide-react';

export default function TableDetail() {
  const { tableId } = useParams();
  const navigate = useNavigate();
  const [table, setTable] = useState(null);
  const [session, setSession] = useState(null);
  const [orders, setOrders] = useState([]);
  const [bill, setBill] = useState(null);
  const [payment, setPayment] = useState(null);

  // Add items modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [loadingMenu, setLoadingMenu] = useState(false);

  // Start session modal state
  const [showStartModal, setShowStartModal] = useState(false);
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerId, setCustomerId] = useState(null);
  const [guestCount, setGuestCount] = useState(1);
  const [customerFound, setCustomerFound] = useState(false);

  // Payment modal state
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Counter');
  const [transactionId, setTransactionId] = useState('');

  const [loading, setLoading] = useState(false);

  const loadSessionData = async (sessionData) => {
    setSession(sessionData);
    if (sessionData.orders) {
      setOrders(sessionData.orders);
    } else {
      try {
        const ordersRes = await getOrdersBySession(sessionData.id);
        setOrders(ordersRes.data);
      } catch { setOrders([]); }
    }
    if (sessionData.bill) {
      setBill(sessionData.bill);
    } else {
      try {
        const billRes = await getBillBySession(sessionData.id);
        setBill(billRes.data);
      } catch { setBill(null); }
    }
  };

  const loadData = async () => {
    try {
      const tableRes = await getTableById(tableId);
      setTable(tableRes.data);

      // Try getActiveSession first (only returns Active sessions)
      let found = false;
      try {
        const sessionRes = await getActiveSession(tableId);
        if (sessionRes.data) {
          await loadSessionData(sessionRes.data);
          found = true;
        }
      } catch { /* session not Active */ }

      // If not found but table is not Vacant, try loading by stored session ID
      if (!found && session?.id) {
        try {
          const sessionRes = await getSession(session.id);
          if (sessionRes.data) {
            await loadSessionData(sessionRes.data);
            found = true;
          }
        } catch { /* session closed */ }
      }

      // If table has activeSessionId from TableStatusDto (fallback)
      if (!found && tableRes.data.activeSessionId) {
        try {
          const sessionRes = await getSession(tableRes.data.activeSessionId);
          if (sessionRes.data) {
            await loadSessionData(sessionRes.data);
            found = true;
          }
        } catch { /* ignore */ }
      }

      if (!found) {
        setSession(null);
        setOrders([]);
        setBill(null);
      }
    } catch {
      setSession(null);
      setOrders([]);
      setBill(null);
    }
  };

  useEffect(() => { loadData(); }, [tableId]);

  // ===== Start Session =====
  const handleLookupCustomer = async () => {
    if (!customerPhone.trim()) return;
    try {
      const res = await lookupCustomer(customerPhone);
      setCustomerId(res.data.id);
      setCustomerName(res.data.name);
      setCustomerEmail(res.data.email || '');
      setCustomerFound(true);
      toast.success(`Found: ${res.data.name}`);
    } catch {
      setCustomerFound(false);
      setCustomerId(null);
      toast('Customer not found. Please register.', { icon: 'ℹ️' });
    }
  };

  const handleRegisterCustomer = async () => {
    if (!customerName.trim()) { toast.error('Name is required'); return; }
    if (!customerPhone.trim()) { toast.error('Phone number is required'); return; }
    try {
      const res = await registerCustomer({ name: customerName, phone: customerPhone, email: customerEmail || null });
      setCustomerId(res.data.id);
      setCustomerFound(true);
      toast.success('Customer registered');
    } catch { toast.error('Failed to register customer'); }
  };

  const handleStartSession = async () => {
    if (!customerId) { toast.error('Please lookup or register a customer first'); return; }
    setLoading(true);
    try {
      await startSession({ tableId: parseInt(tableId), customerId, guestCount });
      toast.success('Session started');
      setShowStartModal(false);
      resetCustomerForm();
      loadData();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to start session'); }
    setLoading(false);
  };

  const resetCustomerForm = () => {
    setCustomerPhone(''); setCustomerName(''); setCustomerEmail('');
    setCustomerId(null); setCustomerFound(false); setGuestCount(1);
  };

  // ===== Add Items =====
  const openAddModal = async () => {
    setShowAddModal(true);
    setSelectedCategory(null);
    setMenuItems([]);
    try {
      const res = await getCategories();
      setCategories(res.data);
    } catch { toast.error('Failed to load categories'); }
  };

  const handleCategorySelect = async (categoryId) => {
    setSelectedCategory(categoryId);
    setLoadingMenu(true);
    try {
      const res = await getItemsByCategory(categoryId);
      setMenuItems(res.data.filter((i) => i.isAvailable));
    } catch { toast.error('Failed to load items'); }
    setLoadingMenu(false);
  };

  const addToSelected = (item) => {
    const existing = selectedItems.find((i) => i.itemId === item.id);
    if (existing) {
      setSelectedItems(selectedItems.map((i) => i.itemId === item.id ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      setSelectedItems([...selectedItems, { itemId: item.id, itemName: item.name, quantity: 1, unitPrice: item.price }]);
    }
  };

  const removeFromSelected = (itemId) => {
    setSelectedItems((prev) => {
      const existing = prev.find((i) => i.itemId === itemId);
      if (existing && existing.quantity > 1) {
        return prev.map((i) => i.itemId === itemId ? { ...i, quantity: i.quantity - 1 } : i);
      }
      return prev.filter((i) => i.itemId !== itemId);
    });
  };

  const handlePlaceOrder = async () => {
    if (!selectedItems.length || !session) return;
    setLoading(true);
    try {
      await placeOrder({
        sessionId: session.id,
        tableId: parseInt(tableId),
        items: selectedItems.map(({ itemId, quantity }) => ({ itemId, quantity })),
        notes: '',
        placedBy: 'Manager',
      });
      toast.success('Order placed');
      setSelectedItems([]);
      setShowAddModal(false);
      loadData();
    } catch { toast.error('Failed to place order'); }
    setLoading(false);
  };

  // ===== Request Bill =====
  const handleRequestBill = async () => {
    if (!session) return;
    setLoading(true);
    try {
      await requestBill(session.id);
      toast.success('Bill requested');
      loadData();
    } catch { toast.error('Failed to request bill'); }
    setLoading(false);
  };

  // ===== Generate Bill =====
  const handleGenerateBill = async () => {
    if (!session) return;
    setLoading(true);
    try {
      const res = await generateBill(session.id);
      setBill(res.data);
      toast.success('Bill generated');
      loadData();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to generate bill'); }
    setLoading(false);
  };

  // ===== Payment =====
  const handleInitiatePayment = async () => {
    if (!session || !bill) return;
    setLoading(true);
    try {
      const res = await initiatePayment({ sessionId: session.id, billId: bill.id, paymentMethod });
      setPayment(res.data);
      toast.success('Payment initiated');
      if (paymentMethod === 'Counter' || paymentMethod === 'Cash') {
        toast('Click "I have Paid" once payment is received', { icon: '💰' });
      } else {
        toast('Waiting for customer to complete payment', { icon: '⏳' });
      }
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to initiate payment'); }
    setLoading(false);
  };

  const handleConfirmCounterCash = async () => {
    if (!payment) return;
    setLoading(true);
    try {
      await confirmCounterPayment(payment.paymentId);
      toast.success('Payment confirmed!');
      setPayment(null);
      setShowPaymentModal(false);
      loadData();
    } catch { toast.error('Failed to confirm payment'); }
    setLoading(false);
  };

  const handleConfirmOnlinePayment = async () => {
    if (!payment) return;
    setLoading(true);
    try {
      await confirmPayment(payment.paymentId, transactionId || null);
      toast.success('Payment confirmed!');
      setPayment(null);
      setTransactionId('');
      setShowPaymentModal(false);
      loadData();
    } catch { toast.error('Failed to confirm payment'); }
    setLoading(false);
  };

  const statusColors = {
    Vacant: 'bg-stone-100 text-stone-700',
    Occupied: 'bg-emerald-100 text-emerald-700',
    BillRequested: 'bg-amber-100 text-amber-700',
    AwaitingPayment: 'bg-rose-100 text-rose-700',
  };

  if (!table) return <div className="p-6 text-stone-400">Loading...</div>;

  const sessionStatus = session?.status;
  const hasBill = !!bill;
  const canAddItems = session && sessionStatus === 'Active';
  const canRequestBill = session && sessionStatus === 'Active' && orders.length > 0 && !hasBill;
  const canGenerateBill = session && (sessionStatus === 'BillRequested') && !hasBill;
  const canPayment = session && hasBill && !payment && (table.status !== 'Vacant');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/tables')} className="p-2 hover:bg-stone-100 rounded-lg transition-colors">
          <ArrowLeft size={20} className="text-stone-600" />
        </button>
        <h1 className="text-2xl font-bold text-stone-800">Table {table.tableNumber}</h1>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[table.status] || 'bg-stone-100'}`}>
          {table.status}
        </span>
      </div>

      {/* Table Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-surface-card rounded-xl p-4 shadow-sm border border-stone-100">
          <p className="text-sm text-stone-500">Status</p>
          <p className="font-semibold text-stone-800">{table.isActive ? 'Active' : 'Inactive'}</p>
        </div>
        <div className="bg-surface-card rounded-xl p-4 shadow-sm border border-stone-100">
          <p className="text-sm text-stone-500">Capacity</p>
          <p className="font-semibold text-stone-800">{table.capacity} seats</p>
        </div>
        <div className="bg-surface-card rounded-xl p-4 shadow-sm border border-stone-100">
          <p className="text-sm text-stone-500">Session</p>
          <p className="font-semibold text-stone-800">{session ? `#${session.id} (${session.status})` : 'No active session'}</p>
        </div>
      </div>

      {/* STEP 1: Start Session (when table is vacant) */}
      {table.status === 'Vacant' && !session && (
        <div className="bg-surface-card rounded-xl p-6 shadow-sm border border-stone-100 text-center">
          <p className="text-stone-500 mb-4">This table is vacant. Start a new session to begin taking orders.</p>
          <button onClick={() => setShowStartModal(true)} className="inline-flex items-center gap-2 bg-brand-500 text-white px-6 py-3 rounded-lg hover:bg-brand-600 transition-colors shadow-sm">
            <UserPlus size={18} /> Start New Session
          </button>
        </div>
      )}

      {/* Session Active: Show action bar + orders + bill */}
      {session && (
        <>
          {/* Action Bar */}
          <div className="bg-surface-card rounded-xl p-4 shadow-sm border border-stone-100">
            <p className="text-xs text-stone-400 mb-2 uppercase font-semibold tracking-wide">Actions</p>
            <div className="flex flex-wrap items-center gap-3">
              {canAddItems && (
                <button onClick={openAddModal} className="flex items-center gap-2 bg-brand-500 text-white px-4 py-2 rounded-lg hover:bg-brand-600 transition-colors text-sm shadow-sm">
                  <Plus size={16} /> Add Items
                </button>
              )}
              {canRequestBill && (
                <button onClick={handleRequestBill} disabled={loading} className="flex items-center gap-2 bg-amber-500 text-white px-4 py-2 rounded-lg hover:bg-amber-600 transition-colors disabled:opacity-50 text-sm shadow-sm">
                  <Receipt size={16} /> Request Bill
                </button>
              )}
              {canGenerateBill && (
                <button onClick={handleGenerateBill} disabled={loading} className="flex items-center gap-2 bg-sky-600 text-white px-4 py-2 rounded-lg hover:bg-sky-700 transition-colors disabled:opacity-50 text-sm shadow-sm">
                  <Receipt size={16} /> Generate Bill
                </button>
              )}
              {canPayment && (
                <button onClick={() => setShowPaymentModal(true)} disabled={loading} className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 text-sm shadow-sm">
                  <Banknote size={16} /> Process Payment
                </button>
              )}
              {!canAddItems && !canRequestBill && !canGenerateBill && !canPayment && (
                <p className="text-sm text-stone-400">No actions available for current state.</p>
              )}
            </div>
          </div>

          {/* Orders Table */}
          <div className="bg-surface-card rounded-xl shadow-sm border border-stone-100 overflow-hidden">
            <div className="px-4 py-3 border-b border-stone-100 bg-stone-50">
              <h2 className="font-semibold text-stone-800">Orders</h2>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-stone-50">
                <tr>
                  <th className="px-4 py-3 text-left text-stone-600 font-semibold">Order #</th>
                  <th className="px-4 py-3 text-left text-stone-600 font-semibold">Items</th>
                  <th className="px-4 py-3 text-left text-stone-600 font-semibold">Status</th>
                  <th className="px-4 py-3 text-left text-stone-600 font-semibold">Placed By</th>
                  <th className="px-4 py-3 text-left text-stone-600 font-semibold">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-surface-warm transition-colors">
                    <td className="px-4 py-3 font-medium text-stone-800">{order.orderNumber}</td>
                    <td className="px-4 py-3 text-stone-600">{order.items?.map((i) => `${i.menuItemName} x${i.quantity}`).join(', ') || '—'}</td>
                    <td className="px-4 py-3"><span className="px-2 py-1 rounded-full text-xs font-medium bg-stone-100 text-stone-600">{order.status}</span></td>
                    <td className="px-4 py-3 text-stone-600">{order.placedBy || '-'}</td>
                    <td className="px-4 py-3 text-stone-400">{formatDate(order.placedAt)}</td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-stone-400">No orders yet. Click "Add Items" to place an order.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Bill Summary */}
          {bill && (
            <div className="bg-surface-card rounded-xl p-6 shadow-sm border border-stone-100">
              <h2 className="font-semibold mb-3 flex items-center gap-2 text-stone-800"><Receipt size={18} className="text-brand-500" /> Bill Summary</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div><p className="text-stone-500">Bill #</p><p className="font-semibold text-stone-800">{bill.billNumber}</p></div>
                <div><p className="text-stone-500">Subtotal</p><p className="font-semibold text-stone-800">{formatCurrency(bill.subtotal)}</p></div>
                <div><p className="text-stone-500">Tax (CGST+SGST)</p><p className="font-semibold text-stone-800">{formatCurrency((bill.cgst || 0) + (bill.sgst || 0))}</p></div>
                <div><p className="text-stone-500">Grand Total</p><p className="font-bold text-lg text-brand-700">{formatCurrency(bill.grandTotal)}</p></div>
              </div>
              {bill.items && bill.items.length > 0 && (
                <div className="mt-4 border-t border-stone-100 pt-3">
                  <table className="w-full text-sm">
                    <thead className="text-stone-500">
                      <tr>
                        <th className="text-left py-1">Item</th>
                        <th className="text-right py-1">Qty</th>
                        <th className="text-right py-1">Price</th>
                        <th className="text-right py-1">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-50">
                      {bill.items.map((item) => (
                        <tr key={item.id}>
                          <td className="py-1 text-stone-700">{item.itemName}</td>
                          <td className="text-right py-1 text-stone-600">{item.quantity}</td>
                          <td className="text-right py-1 text-stone-600">{formatCurrency(item.unitPrice)}</td>
                          <td className="text-right py-1 font-medium text-stone-800">{formatCurrency(item.lineTotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ===== START SESSION MODAL ===== */}
      {showStartModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-bold mb-4 text-stone-800">Start New Session</h3>

            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-stone-600">Customer Phone</label>
                <div className="flex gap-2 mt-1">
                  <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleLookupCustomer()} placeholder="Enter phone number" className="flex-1 border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent" />
                  <button onClick={handleLookupCustomer} className="px-3 py-2 bg-sky-600 text-white text-sm rounded-lg hover:bg-sky-700 transition-colors">Lookup</button>
                </div>
              </div>

              {customerFound && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                  <p className="text-sm text-emerald-700 font-medium">✓ Customer: {customerName}</p>
                </div>
              )}

              {!customerFound && (
                <>
                  <div className="border-t border-stone-100 pt-3">
                    <p className="text-xs text-stone-400 uppercase font-semibold mb-2 tracking-wide">Register New Customer</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-stone-600">Name *</label>
                    <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Full name" className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-stone-600">Email (optional)</label>
                    <input value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} placeholder="email@example.com" className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent" />
                  </div>
                  <button onClick={handleRegisterCustomer} disabled={!customerName.trim()} className="w-full px-4 py-2 bg-sky-600 text-white text-sm rounded-lg hover:bg-sky-700 disabled:opacity-50 transition-colors">
                    Register Customer
                  </button>
                </>
              )}

              <div className="border-t border-stone-100 pt-3">
                <label className="text-sm font-medium text-stone-600">Guest Count</label>
                <input type="number" min={1} max={20} value={guestCount} onChange={(e) => setGuestCount(parseInt(e.target.value) || 1)} className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent" />
              </div>
            </div>

            <div className="flex gap-3 justify-end mt-6 pt-3 border-t border-stone-100">
              <button onClick={() => { setShowStartModal(false); resetCustomerForm(); }} className="px-4 py-2 border border-stone-200 rounded-lg hover:bg-stone-50 text-sm transition-colors">Cancel</button>
              <button onClick={handleStartSession} disabled={!customerId || loading} className="px-4 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600 disabled:opacity-50 text-sm transition-colors shadow-sm">
                {loading ? 'Starting...' : 'Start Session'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== PAYMENT MODAL ===== */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-bold mb-4 text-stone-800">Process Payment</h3>

            {bill && (
              <div className="bg-brand-50 rounded-xl p-4 mb-4 border border-brand-100">
                <p className="text-sm text-brand-700">Amount to Pay</p>
                <p className="text-2xl font-bold text-brand-800">{formatCurrency(bill.grandTotal)}</p>
              </div>
            )}

            {!payment ? (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-stone-600 mb-2 block">Payment Method</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['Counter', 'Cash', 'UPI', 'Card'].map((method) => (
                      <button key={method} onClick={() => setPaymentMethod(method)}
                        className={`px-4 py-3 rounded-lg text-sm font-medium border transition-all ${paymentMethod === method ? 'bg-brand-500 text-white border-brand-500 shadow-sm' : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'}`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 justify-end pt-3 border-t border-stone-100">
                  <button onClick={() => { setShowPaymentModal(false); setPaymentMethod('Counter'); }} className="px-4 py-2 border border-stone-200 rounded-lg hover:bg-stone-50 text-sm transition-colors">Cancel</button>
                  <button onClick={handleInitiatePayment} disabled={loading} className="px-4 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600 disabled:opacity-50 text-sm transition-colors shadow-sm">
                    {loading ? 'Processing...' : `Pay via ${paymentMethod}`}
                  </button>
                </div>
              </div>
            ) : (paymentMethod === 'Counter' || paymentMethod === 'Cash') ? (
              <div className="space-y-4">
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
                  <CheckCircle size={32} className="text-emerald-500 mx-auto mb-2" />
                  <p className="text-sm text-emerald-700 font-medium">Payment initiated via {paymentMethod}</p>
                  <p className="text-xs text-emerald-600 mt-1">Collect {formatCurrency(bill?.grandTotal)} from the customer and confirm below.</p>
                </div>

                <div className="flex gap-3 justify-end pt-3 border-t border-stone-100">
                  <button onClick={() => { setShowPaymentModal(false); setPayment(null); }} className="px-4 py-2 border border-stone-200 rounded-lg hover:bg-stone-50 text-sm transition-colors">Cancel</button>
                  <button onClick={handleConfirmCounterCash} disabled={loading} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 text-sm transition-colors shadow-sm flex items-center gap-2">
                    <CheckCircle size={16} />
                    {loading ? 'Confirming...' : 'I have Paid'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-sky-50 border border-sky-200 rounded-lg p-3">
                  <p className="text-sm text-sky-700 font-medium">Payment initiated via {payment.method}</p>
                  {payment.upiLink && <p className="text-xs text-sky-600 mt-1 break-all">UPI: {payment.upiLink}</p>}
                  {payment.instructions && <p className="text-xs text-sky-600 mt-1">{payment.instructions}</p>}
                </div>

                <div>
                  <label className="text-sm font-medium text-stone-600">Transaction ID</label>
                  <input value={transactionId} onChange={(e) => setTransactionId(e.target.value)} placeholder="Enter transaction reference" className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent" />
                </div>

                <div className="flex gap-3 justify-end pt-3 border-t border-stone-100">
                  <button onClick={() => { setShowPaymentModal(false); setPayment(null); setTransactionId(''); }} className="px-4 py-2 border border-stone-200 rounded-lg hover:bg-stone-50 text-sm transition-colors">Cancel</button>
                  <button onClick={handleConfirmOnlinePayment} disabled={loading} className="px-4 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600 disabled:opacity-50 text-sm transition-colors shadow-sm">
                    {loading ? 'Confirming...' : 'Confirm Payment'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===== ADD ITEMS MODAL ===== */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl">
            <h3 className="text-lg font-bold mb-4 text-stone-800">Add Items to Order</h3>

            <div className="flex-1 overflow-hidden flex flex-col gap-4">
              {/* Category Selection */}
              <div>
                <p className="text-sm font-medium text-stone-600 mb-2">Select Category</p>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => handleCategorySelect(cat.id)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${selectedCategory === cat.id ? 'bg-brand-500 text-white shadow-sm' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'}`}
                    >
                      {cat.name} ({cat.itemCount})
                    </button>
                  ))}
                  {categories.length === 0 && <p className="text-sm text-stone-400">Loading categories...</p>}
                </div>
              </div>

              {/* Menu Items */}
              {selectedCategory && (
                <div className="flex-1 overflow-y-auto">
                  <p className="text-sm font-medium text-stone-600 mb-2">Select Items</p>
                  {loadingMenu ? (
                    <p className="text-sm text-stone-400">Loading items...</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                      {menuItems.map((item) => {
                        const inCart = selectedItems.find((s) => s.itemId === item.id);
                        return (
                          <div key={item.id} className="flex items-center justify-between border border-stone-200 rounded-lg px-3 py-2 hover:bg-surface-warm transition-colors">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate text-stone-800">{item.name}</p>
                              <p className="text-xs text-stone-500">{formatCurrency(item.price)} {item.isVeg && <span className="text-emerald-600">● Veg</span>}</p>
                            </div>
                            <div className="flex items-center gap-1 ml-2">
                              {inCart ? (
                                <>
                                  <button onClick={() => removeFromSelected(item.id)} className="w-7 h-7 flex items-center justify-center rounded-full bg-rose-100 text-rose-600 hover:bg-rose-200 transition-colors">
                                    <Minus size={14} />
                                  </button>
                                  <span className="w-6 text-center text-sm font-semibold text-stone-800">{inCart.quantity}</span>
                                  <button onClick={() => addToSelected(item)} className="w-7 h-7 flex items-center justify-center rounded-full bg-brand-100 text-brand-600 hover:bg-brand-200 transition-colors">
                                    <Plus size={14} />
                                  </button>
                                </>
                              ) : (
                                <button onClick={() => addToSelected(item)} className="px-3 py-1 text-xs bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-colors">
                                  Add
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                      {menuItems.length === 0 && <p className="text-sm text-stone-400 col-span-2">No available items in this category</p>}
                    </div>
                  )}
                </div>
              )}

              {/* Selected Items Summary */}
              {selectedItems.length > 0 && (
                <div className="border-t border-stone-100 pt-3">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-sm text-stone-700">Order Summary ({selectedItems.reduce((sum, i) => sum + i.quantity, 0)} items)</h4>
                    <p className="font-semibold text-brand-700">{formatCurrency(selectedItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0))}</p>
                  </div>
                  <div className="space-y-1 max-h-28 overflow-y-auto">
                    {selectedItems.map((item) => (
                      <div key={item.itemId} className="flex justify-between items-center bg-brand-50 px-3 py-2 rounded-lg text-sm">
                        <span className="text-stone-700">{item.itemName} × {item.quantity}</span>
                        <span className="font-medium text-stone-800">{formatCurrency(item.unitPrice * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3 justify-end mt-4 pt-3 border-t border-stone-100">
              <button onClick={() => { setShowAddModal(false); setSelectedItems([]); setMenuItems([]); setSelectedCategory(null); }} className="px-4 py-2 border border-stone-200 rounded-lg hover:bg-stone-50 transition-colors">Cancel</button>
              <button onClick={handlePlaceOrder} disabled={!selectedItems.length || loading} className="px-4 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600 disabled:opacity-50 transition-colors shadow-sm">
                {loading ? 'Placing...' : `Place Order (${selectedItems.reduce((sum, i) => sum + i.quantity, 0)} items)`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
