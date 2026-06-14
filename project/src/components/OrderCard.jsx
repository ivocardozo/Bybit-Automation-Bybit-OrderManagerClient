import React, { useState } from 'react';
import { MessageSquare, QrCode, CheckCircle, Send, User, DollarSign, Tag, Info, Repeat, RefreshCcw } from 'lucide-react';
import { motion } from 'framer-motion';

const OrderCard = ({ order, onSendMessage, onSendQR, onValidatePayment, onReleaseCoin }) => {
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState({ msg: false, qr: false, release: false, paid: false });
    const [localStatus, setLocalStatus] = useState({
        qrSent: order.qr_sent,
        coinReleased: order.coin_released,
        paid: order.validate_payment
    });

    // Sync with props if they change (optional but good for consistency)
    React.useEffect(() => {
        setLocalStatus({
            qrSent: order.qr_sent,
            coinReleased: order.coin_released,
            paid: order.validate_payment
        });
    }, [order.qr_sent, order.coin_released, order.validate_payment]);

    const handleAction = async (action, type) => {
        setLoading(prev => ({ ...prev, [type]: true }));
        try {
            await action();
            if (type === 'msg') setMessage('');
            if (type === 'qr') setLocalStatus(prev => ({ ...prev, qrSent: true }));
            if (type === 'release') setLocalStatus(prev => ({ ...prev, coinReleased: true }));
            if (type === 'paid') setLocalStatus(prev => ({ ...prev, paid: true }));
        } catch (error) {
            console.error(`Action ${type} failed:`, error);
            alert(`Action failed: ${error.response?.data?.error || error.message}`);
        } finally {
            setLoading(prev => ({ ...prev, [type]: false }));
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 transition-all shadow-xl"
        >
            {/* Header */}
            <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-slate-800 flex justify-between items-center bg-slate-800/30 gap-2">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                    <div className="p-1.5 sm:p-2 bg-green-500/10 rounded-lg text-green-400 shrink-0">
                        <Repeat size={16} className="sm:w-[18px] sm:h-[18px]" />
                    </div>
                    <div className="min-w-0">
                        <p className="text-[9px] sm:text-[10px] text-yellow-500/80 uppercase font-black tracking-[0.2em] mb-0.5 truncate">{order.buyer_real_name || order.user_name || 'Unknown'}</p>
                        <h4 className="font-bold text-white tracking-tight text-xs sm:text-sm truncate">#{order.bybit_order_id}</h4>
                        <p className="text-[8px] sm:text-[9px] text-slate-500 uppercase font-bold tracking-widest mt-0.5">Buy Order</p>
                    </div>
                </div>
                <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-wider bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 shrink-0">
                    {order.status}
                </span>
            </div>

            {/* Content */}
            <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
                <div className="flex justify-between items-end gap-3">
                    <div className="space-y-1 min-w-0">
                        <span className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1">
                            <User size={10} /> Counterparty
                        </span>
                        <p className="font-semibold text-slate-200 text-xs sm:text-sm truncate">{order.buyer_real_name || order.user_name}</p>
                    </div>
                    <div className="text-right space-y-1 shrink-0">
                        <span className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1 justify-end">
                            <Tag size={10} /> Amount
                        </span>
                        <p className="text-xl sm:text-2xl font-black text-white tracking-tighter">
                            {order.amount} <small className="text-[10px] sm:text-xs font-bold text-slate-500">{order.currency}</small>
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    <div className="bg-slate-950 p-2.5 sm:p-3 rounded-xl border border-slate-800/50">
                        <span className="text-[9px] sm:text-[10px] font-bold text-slate-600 uppercase block mb-1">Token Qty</span>
                        <span className="text-xs sm:text-sm font-mono text-slate-300">{order.notify_token_quantity}</span>
                    </div>
                    <div className="bg-slate-950 p-2.5 sm:p-3 rounded-xl border border-slate-800/50">
                        <span className="text-[9px] sm:text-[10px] font-bold text-slate-600 uppercase block mb-1">Price</span>
                        <span className="text-xs sm:text-sm font-mono text-slate-300">{order.price}</span>
                    </div>
                </div>

                {/* Message Input */}
                <div className="relative">
                    <input
                        type="text"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Send message to buyer..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 sm:py-3 pl-3.5 sm:pl-4 pr-10 sm:pr-12 text-xs sm:text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-yellow-500/20 focus:border-yellow-500/50 transition-all"
                    />
                    <button
                        onClick={() => handleAction(() => onSendMessage(order.bybit_order_id, message), 'msg')}
                        disabled={!message || loading.msg}
                        className="absolute right-1.5 top-1.5 sm:right-2 sm:top-2 p-1.5 sm:p-2 text-yellow-500 hover:text-yellow-400 disabled:text-slate-800 transition-colors"
                    >
                        {loading.msg ? (
                            <RefreshCcw size={16} className="animate-spin sm:w-[18px] sm:h-[18px]" />
                        ) : (
                            <Send size={16} className="sm:w-[18px] sm:h-[18px]" />
                        )}
                    </button>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    <button
                        onClick={() => handleAction(() => onSendQR(order.bybit_order_id), 'qr')}
                        disabled={loading.qr || localStatus.qrSent}
                        className="flex flex-col items-center justify-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.5 sm:py-3 rounded-xl text-[10px] sm:text-xs font-bold transition-all active:scale-95 disabled:opacity-50"
                    >
                        {loading.qr ? (
                            <RefreshCcw size={14} className="animate-spin text-slate-500 sm:w-4 sm:h-4" />
                        ) : (
                            <QrCode size={16} className="sm:w-[18px] sm:h-[18px]" />
                        )}
                        Send QR
                    </button>
                    <button
                        onClick={() => handleAction(() => onValidatePayment(order.bybit_order_id, true), 'paid')}
                        disabled={loading.paid || localStatus.paid}
                        className="flex flex-col items-center justify-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.5 sm:py-3 rounded-xl text-[10px] sm:text-xs font-bold transition-all active:scale-95 disabled:opacity-50"
                    >
                        {loading.paid ? (
                            <RefreshCcw size={14} className="animate-spin text-slate-500 sm:w-4 sm:h-4" />
                        ) : (
                            <DollarSign size={16} className="sm:w-[18px] sm:h-[18px]" />
                        )}
                        Paid
                    </button>
                    <button
                        onClick={() => handleAction(() => onReleaseCoin(order.bybit_order_id), 'release')}
                        disabled={loading.release || localStatus.coinReleased || !localStatus.paid}
                        className="flex flex-col items-center justify-center gap-1 bg-yellow-500 hover:bg-yellow-400 text-slate-950 py-2.5 sm:py-3 rounded-xl text-[10px] sm:text-xs font-black transition-all active:scale-95 disabled:opacity-50 shadow-lg shadow-yellow-500/10"
                    >
                        {loading.release ? (
                            <RefreshCcw size={14} className="animate-spin text-slate-950/50 sm:w-4 sm:h-4" />
                        ) : (
                            <CheckCircle size={16} className="sm:w-[18px] sm:h-[18px]" />
                        )}
                        Release
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export default OrderCard;
