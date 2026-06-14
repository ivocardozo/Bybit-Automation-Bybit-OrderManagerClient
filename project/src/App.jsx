import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Tag,
  Repeat,
  Wallet,
  Settings,
  Plus,
  RefreshCcw,
  CheckCircle2,
  Clock,
  AlertCircle,
  TrendingUp,
  User,
  Power,
  ChevronRight,
  Search,
  MessageSquare,
  QrCode,
  Menu,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { orderService } from './api/orderService';
import OrderCard from './components/OrderCard';

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const fetchOrders = async () => {
    setIsRefreshing(true);
    try {
      const data = await orderService.getOrders();
      // Filter only BUY orders with status CREATED as requested
      const buyOrders = data.orders.filter(o => o.order_type === 'BUY' && o.status === 'CREATED');
      setOrders(buyOrders);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
      setError('Backend connection failed.');
    } finally {
      setIsRefreshing(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 30000);
    return () => clearInterval(interval);
  }, []);

  const renderContent = () => {
    if (loading && orders.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-20">
          <RefreshCcw className="animate-spin text-yellow-500 mb-4" size={32} />
          <p className="text-slate-500 font-medium">Loading session data...</p>
        </div>
      );
    }

    switch (activeTab) {
      case 'dashboard': return <Dashboard orders={orders} onRefresh={fetchOrders} />;
      case 'orders': return <OrdersGrid orders={orders} />;
      case 'ads': return <div className="p-8 text-slate-500 text-center bg-slate-900/50 rounded-2xl border border-dotted border-slate-800">Ads Manager coming soon...</div>;
      case 'wallet': return <div className="p-8 text-slate-500 text-center bg-slate-900/50 rounded-2xl border border-dotted border-slate-800">Wallet View coming soon...</div>;
      default: return <Dashboard orders={orders} onRefresh={fetchOrders} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 font-sans overflow-hidden relative">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-slate-900 border-r border-slate-800 flex-col shrink-0">
        <SidebarContent activeTab={activeTab} setActiveTab={setActiveTab} onClose={() => {}} />
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 z-40 bg-black lg:hidden"
            />

            {/* Sliding Sidebar */}
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 border-r border-slate-800 flex flex-col lg:hidden"
            >
              <SidebarContent activeTab={activeTab} setActiveTab={setActiveTab} onClose={() => setIsSidebarOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-auto w-full">
        <header className="h-16 border-b border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between bg-slate-950/50 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <h2 className="text-lg font-semibold capitalize">{activeTab}</h2>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={fetchOrders}
              className={`p-2 hover:bg-slate-800 rounded-full transition-all ${isRefreshing ? 'animate-spin text-yellow-500' : ''}`}
            >
              <RefreshCcw size={18} />
            </button>
            <button className="bg-yellow-500 hover:bg-yellow-400 text-black px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5 sm:gap-2 transition-colors">
              <Plus size={16} className="sm:w-[18px] sm:h-[18px]" />
              <span className="hidden sm:inline">Post Ad</span>
              <span className="sm:hidden">Post</span>
            </button>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {error && (
            <div className="mb-6 bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex items-center gap-3 text-red-400">
              <AlertCircle size={20} />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

const SidebarContent = ({ activeTab, setActiveTab, onClose }) => (
  <>
    <div className="p-6 border-b border-slate-800 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="bg-yellow-500 p-2 rounded-lg">
          <LayoutDashboard size={20} className="text-black" />
        </div>
        <h1 className="font-bold text-xl tracking-tight text-white">Bybit P2P</h1>
      </div>
      <button
        onClick={onClose}
        className="lg:hidden p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
        aria-label="Close menu"
      >
        <X size={20} />
      </button>
    </div>

    <nav className="flex-1 p-4 space-y-2">
      <NavItem active={activeTab === 'dashboard'} icon={<LayoutDashboard size={18} />} label="Overview" onClick={() => { setActiveTab('dashboard'); onClose(); }} />
      <NavItem active={activeTab === 'ads'} icon={<Tag size={18} />} label="My Ads" onClick={() => { setActiveTab('ads'); onClose(); }} />
      <NavItem active={activeTab === 'orders'} icon={<Repeat size={18} />} label="Orders" onClick={() => { setActiveTab('orders'); onClose(); }} />
      <NavItem active={activeTab === 'wallet'} icon={<Wallet size={18} />} label="Funding Wallet" onClick={() => { setActiveTab('wallet'); onClose(); }} />
    </nav>

    <div className="p-4 border-t border-slate-800">
      <div className="bg-slate-800/50 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2 text-xs text-slate-400">
          <User size={12} /> API Connected
        </div>
        <p className="text-sm font-medium text-white truncate">ivo.cardozo@encora.com</p>
        <button className="mt-3 flex items-center gap-2 text-xs text-red-400 hover:text-red-300">
          <Power size={14} /> Disconnect
        </button>
      </div>
    </div>
  </>
);

const NavItem = ({ active, icon, label, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all ${active ? 'bg-yellow-500 text-black font-bold shadow-lg shadow-yellow-500/10' : 'text-slate-400 hover:bg-slate-800'
      }`}
  >
    {icon}
    {label}
  </button>
);

const Dashboard = ({ orders, onRefresh }) => {
  const totalAmount = orders.reduce((acc, curr) => acc + parseFloat(curr.amount || 0), 0).toLocaleString();
  const pendingOrders = orders.filter(o => o.status !== 'FINISHED').length;

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <StatCard label="Total Buy Vol" value={totalAmount} subValue="USDT Active" icon={<Wallet className="text-blue-400" />} />
        <StatCard label="Active Orders" value={orders.length.toString()} subValue="Currently processing" icon={<TrendingUp className="text-green-400" />} />
        <StatCard label="Pending Release" value={pendingOrders.toString()} subValue="Awaiting action" icon={<Clock className="text-yellow-400" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-base sm:text-lg">Active Orders</h3>
            <button className="text-xs text-yellow-500 hover:underline" onClick={onRefresh}>Refresh</button>
          </div>
          <div className="space-y-3 sm:space-y-4">
            {orders.length > 0 ? (
              orders.slice(0, 5).map(order => (
                <OrderCardListItem key={order.bybit_order_id} order={order} />
              ))
            ) : (
              <p className="text-slate-500 text-sm text-center py-4">No active orders</p>
            )}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-base sm:text-lg">System Status</h3>
          </div>
          <div className="space-y-3 sm:space-y-4 flex-1">
            <div className="flex items-center justify-between p-3 sm:p-4 bg-slate-950 rounded-xl border border-slate-800/50">
              <div>
                <p className="font-bold text-sm text-white">OrderManager Service</p>
                <p className="text-xs text-green-400">Online • Port 3001</p>
              </div>
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
            </div>
            <div className="p-3 sm:p-4 bg-slate-950/50 rounded-xl border border-slate-800/50">
              <p className="text-xs text-slate-500 leading-relaxed italic">
                "Only loading orders of type <strong>BUY</strong> as per configuration. Ensure BybitService is active for real-time synchronization."
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const OrdersGrid = ({ orders }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredOrders = orders.filter(order =>
    order.bybit_order_id.toString().includes(searchTerm) ||
    order.user_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.buyer_real_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 sm:gap-4 bg-slate-900 p-3 sm:p-4 rounded-xl border border-slate-800 focus-within:border-slate-700 transition-colors">
        <Search size={18} className="text-slate-500 shrink-0" />
        <input
          type="text"
          placeholder="Filter by Order ID or Counterparty..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-transparent border-none outline-none text-xs sm:text-sm w-full text-slate-200 placeholder:text-slate-600"
        />
      </div>

      {filteredOrders.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
          <AnimatePresence mode="popLayout">
            {filteredOrders.map(order => (
              <OrderCard
                key={order.bybit_order_id}
                order={order}
                onSendMessage={orderService.sendMessage}
                onSendQR={orderService.sendQR}
                onValidatePayment={orderService.validatePayment}
                onReleaseCoin={orderService.releaseCoin}
              />
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="py-16 sm:py-20 text-center bg-slate-900/50 rounded-2xl border border-dashed border-slate-800">
          <p className="text-slate-500 text-sm">No matching orders found.</p>
        </div>
      )}
    </div>
  );
};

const OrderCardListItem = ({ order }) => (
  <div className="flex items-center justify-between p-3 sm:p-4 bg-slate-950 rounded-xl border border-slate-800/50 hover:border-slate-700 transition-colors group gap-2">
    <div className="flex items-center gap-3 sm:gap-4 min-w-0">
      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center bg-green-500/10 text-green-400 shrink-0 font-bold text-sm">
        B
      </div>
      <div className="min-w-0">
        <p className="font-bold text-xs sm:text-sm text-white truncate">{order.amount} {order.currency}</p>
        <p className="text-[10px] sm:text-xs text-slate-500 truncate max-w-[120px] xs:max-w-[180px] sm:max-w-none">
          {order.buyer_real_name || order.user_name} • {order.bybit_order_id}
        </p>
      </div>
    </div>
    <div className="flex items-center gap-2 sm:gap-3 shrink-0">
      <span className="px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-wider bg-yellow-500/20 text-yellow-500 border border-yellow-500/10">
        {order.status}
      </span>
      <ChevronRight size={16} className="text-slate-600 group-hover:text-slate-400 group-hover:translate-x-0.5 transition-all" />
    </div>
  </div>
);

const StatCard = ({ label, value, subValue, icon }) => (
  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 hover:border-slate-700 transition-colors">
    <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
      <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 shrink-0">
        {icon}
      </div>
      <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest">{label}</span>
    </div>
    <div className="space-y-0.5 sm:space-y-1">
      <p className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{value}</p>
      <p className="text-[10px] sm:text-xs text-slate-500 font-medium">{subValue}</p>
    </div>
  </div>
);

export default App;
