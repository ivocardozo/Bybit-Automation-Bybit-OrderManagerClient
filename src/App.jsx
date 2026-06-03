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
  QrCode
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
    <div className="flex h-screen bg-slate-950 text-slate-200 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="bg-yellow-500 p-2 rounded-lg">
            <LayoutDashboard size={20} className="text-black" />
          </div>
          <h1 className="font-bold text-xl tracking-tight text-white">Bybit P2P</h1>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <NavItem active={activeTab === 'dashboard'} icon={<LayoutDashboard size={18} />} label="Overview" onClick={() => setActiveTab('dashboard')} />
          <NavItem active={activeTab === 'ads'} icon={<Tag size={18} />} label="My Ads" onClick={() => setActiveTab('ads')} />
          <NavItem active={activeTab === 'orders'} icon={<Repeat size={18} />} label="Orders" onClick={() => setActiveTab('orders')} />
          <NavItem active={activeTab === 'wallet'} icon={<Wallet size={18} />} label="Funding Wallet" onClick={() => setActiveTab('wallet')} />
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
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-auto">
        <header className="h-16 border-b border-slate-800 px-8 flex items-center justify-between bg-slate-950/50 backdrop-blur-md sticky top-0 z-10">
          <h2 className="text-lg font-semibold capitalize">{activeTab}</h2>
          <div className="flex items-center gap-4">
            <button
              onClick={fetchOrders}
              className={`p-2 hover:bg-slate-800 rounded-full transition-all ${isRefreshing ? 'animate-spin text-yellow-500' : ''}`}
            >
              <RefreshCcw size={18} />
            </button>
            <button className="bg-yellow-500 hover:bg-yellow-400 text-black px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors">
              <Plus size={18} /> Post Ad
            </button>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto w-full">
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
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard label="Total Buy Vol" value={totalAmount} subValue="USDT Active" icon={<Wallet className="text-blue-400" />} />
        <StatCard label="Active Orders" value={orders.length.toString()} subValue="Currently processing" icon={<TrendingUp className="text-green-400" />} />
        <StatCard label="Pending Release" value={pendingOrders.toString()} subValue="Awaiting action" icon={<Clock className="text-yellow-400" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-lg">Active Orders</h3>
            <button className="text-xs text-yellow-500 hover:underline" onClick={onRefresh}>Refresh</button>
          </div>
          <div className="space-y-4">
            {orders.length > 0 ? (
              orders.slice(0, 5).map(order => (
                <OrderCardListItem key={order.bybit_order_id} order={order} />
              ))
            ) : (
              <p className="text-slate-500 text-sm text-center py-4">No active orders</p>
            )}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-lg">System Status</h3>
          </div>
          <div className="space-y-4 flex-1">
            <div className="flex items-center justify-between p-4 bg-slate-950 rounded-xl border border-slate-800/50">
              <div>
                <p className="font-bold text-sm text-white">OrderManager Service</p>
                <p className="text-xs text-green-400">Online • Port 3001</p>
              </div>
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
            </div>
            <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-800/50">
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
      <div className="flex items-center gap-4 bg-slate-900 p-4 rounded-xl border border-slate-800 focus-within:border-slate-700 transition-colors">
        <Search size={18} className="text-slate-500" />
        <input
          type="text"
          placeholder="Filter by Order ID or Counterparty..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-transparent border-none outline-none text-sm w-full text-slate-200 placeholder:text-slate-600"
        />
      </div>

      {filteredOrders.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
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
        <div className="py-20 text-center bg-slate-900/50 rounded-2xl border border-dashed border-slate-800">
          <p className="text-slate-500">No matching orders found.</p>
        </div>
      )}
    </div>
  );
};

const OrderCardListItem = ({ order }) => (
  <div className="flex items-center justify-between p-4 bg-slate-950 rounded-xl border border-slate-800/50 hover:border-slate-700 transition-colors group">
    <div className="flex items-center gap-4">
      <div className="w-10 h-10 rounded-full flex items-center justify-center bg-green-500/10 text-green-400">
        B
      </div>
      <div>
        <p className="font-bold text-sm text-white">{order.amount} {order.currency}</p>
        <p className="text-xs text-slate-500">{order.buyer_real_name || order.user_name} • {order.bybit_order_id}</p>
      </div>
    </div>
    <div className="flex items-center gap-3">
      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-yellow-500/20 text-yellow-500 border border-yellow-500/10`}>
        {order.status}
      </span>
      <ChevronRight size={16} className="text-slate-600 group-hover:text-slate-400 group-hover:translate-x-0.5 transition-all" />
    </div>
  </div>
);

const StatCard = ({ label, value, subValue, icon }) => (
  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-colors">
    <div className="flex items-center gap-3 mb-4">
      <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
        {icon}
      </div>
      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{label}</span>
    </div>
    <div className="space-y-1">
      <p className="text-3xl font-bold text-white tracking-tight">{value}</p>
      <p className="text-xs text-slate-500 font-medium">{subValue}</p>
    </div>
  </div>
);

export default App;
