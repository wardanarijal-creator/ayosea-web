import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, CreditCard, Banknote, QrCode, CheckCircle, AlertCircle } from 'lucide-react';
import { useTransaction } from '../context/TransactionContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export const CartDrawer: React.FC = () => {
  const { cart, isCartOpen, toggleCart, updateQuantity, removeFromCart, cartTotal, checkout } = useTransaction();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'payment' | 'success'>('cart');
  const [paymentMethod, setPaymentMethod] = useState<'transfer' | 'cod' | 'qris'>('qris');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isCartOpen) return null;

  const handleCheckout = async () => {
    if (!currentUser) {
        toggleCart();
        navigate('/login');
        return;
    }
    setIsProcessing(true);
    await checkout(paymentMethod);
    setIsProcessing(false);
    setCheckoutStep('success');
  };

  const resetAndClose = () => {
    setCheckoutStep('cart');
    toggleCart();
  };

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={toggleCart} />
      
      <div className="absolute inset-y-0 right-0 max-w-md w-full flex">
        <div className="h-full w-full bg-white shadow-2xl flex flex-col transform transition-transform animate-[slideInRight_0.3s_ease-out]">
          
          {/* Header */}
          <div className="px-6 py-4 bg-white border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <ShoppingBag className="text-ocean-600" /> 
              {checkoutStep === 'cart' ? 'Keranjang Belanja' : checkoutStep === 'payment' ? 'Pembayaran' : 'Berhasil'}
            </h2>
            <button onClick={toggleCart} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
            
            {/* Step 1: Cart Items */}
            {checkoutStep === 'cart' && (
              <>
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-gray-400">
                    <ShoppingBag size={64} className="mb-4 text-gray-300" />
                    <p className="text-lg font-medium">Keranjang masih kosong</p>
                    <button onClick={toggleCart} className="mt-4 text-ocean-600 font-bold hover:underline">Mulai Belanja</button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {cart.map((item) => (
                      <div key={item.itemId} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex gap-4 animate-fade-in">
                        <img src={item.image} alt={item.name} className="w-20 h-20 rounded-lg object-cover bg-gray-100" />
                        <div className="flex-1 flex flex-col justify-between">
                          <div>
                            <h3 className="font-bold text-slate-800 line-clamp-1">{item.name}</h3>
                            <p className="text-xs text-gray-500 uppercase">{item.type}</p>
                          </div>
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-ocean-700 font-bold text-sm">Rp {item.price.toLocaleString()}</span>
                            <div className="flex items-center gap-3 bg-gray-50 rounded-lg p-1">
                              <button onClick={() => updateQuantity(item.itemId, -1)} disabled={item.quantity <= 1} className="w-6 h-6 flex items-center justify-center bg-white rounded shadow-sm text-gray-600 disabled:opacity-50 hover:text-ocean-600"><Minus size={14} /></button>
                              <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                              <button onClick={() => updateQuantity(item.itemId, 1)} className="w-6 h-6 flex items-center justify-center bg-white rounded shadow-sm text-gray-600 hover:text-ocean-600"><Plus size={14} /></button>
                            </div>
                          </div>
                        </div>
                        <button onClick={() => removeFromCart(item.itemId)} className="text-gray-300 hover:text-red-500 self-start"><Trash2 size={18} /></button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* Step 2: Payment Method */}
            {checkoutStep === 'payment' && (
              <div className="space-y-6">
                 <div className="bg-ocean-50 p-4 rounded-xl border border-ocean-100 flex items-start gap-3">
                    <AlertCircle className="text-ocean-600 shrink-0 mt-0.5" size={20} />
                    <div className="text-sm text-ocean-800">
                       <p className="font-bold mb-1">Konfirmasi Pesanan</p>
                       <p>Pastikan item pesanan sudah benar sebelum memilih metode pembayaran.</p>
                    </div>
                 </div>

                 <div>
                    <h3 className="font-bold text-gray-700 mb-3">Pilih Pembayaran</h3>
                    <div className="space-y-3">
                       <button 
                         onClick={() => setPaymentMethod('qris')}
                         className={`w-full p-4 rounded-xl border flex items-center gap-4 transition-all ${paymentMethod === 'qris' ? 'border-ocean-500 bg-ocean-50 ring-1 ring-ocean-500' : 'border-gray-200 bg-white hover:border-ocean-300'}`}
                       >
                          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm text-ocean-600"><QrCode size={24} /></div>
                          <div className="text-left flex-1">
                             <p className="font-bold text-slate-800">QRIS (Instant)</p>
                             <p className="text-xs text-gray-500">Gopay, OVO, Dana, ShopeePay</p>
                          </div>
                          {paymentMethod === 'qris' && <CheckCircle className="text-ocean-600" size={20} />}
                       </button>

                       <button 
                         onClick={() => setPaymentMethod('transfer')}
                         className={`w-full p-4 rounded-xl border flex items-center gap-4 transition-all ${paymentMethod === 'transfer' ? 'border-ocean-500 bg-ocean-50 ring-1 ring-ocean-500' : 'border-gray-200 bg-white hover:border-ocean-300'}`}
                       >
                          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm text-blue-600"><Banknote size={24} /></div>
                          <div className="text-left flex-1">
                             <p className="font-bold text-slate-800">Transfer Bank</p>
                             <p className="text-xs text-gray-500">BCA, Mandiri, BRI, BNI</p>
                          </div>
                          {paymentMethod === 'transfer' && <CheckCircle className="text-ocean-600" size={20} />}
                       </button>

                       <button 
                         onClick={() => setPaymentMethod('cod')}
                         className={`w-full p-4 rounded-xl border flex items-center gap-4 transition-all ${paymentMethod === 'cod' ? 'border-ocean-500 bg-ocean-50 ring-1 ring-ocean-500' : 'border-gray-200 bg-white hover:border-ocean-300'}`}
                       >
                          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm text-green-600"><CreditCard size={24} /></div>
                          <div className="text-left flex-1">
                             <p className="font-bold text-slate-800">Bayar di Tempat (COD)</p>
                             <p className="text-xs text-gray-500">Bayar tunai saat barang diterima</p>
                          </div>
                          {paymentMethod === 'cod' && <CheckCircle className="text-ocean-600" size={20} />}
                       </button>
                    </div>
                 </div>
              </div>
            )}

            {/* Step 3: Success */}
            {checkoutStep === 'success' && (
               <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-green-600 mb-6 animate-[pop_0.5s_ease-out]">
                     <CheckCircle size={48} />
                  </div>
                  <h3 className="text-2xl font-black text-slate-800 mb-2">Pesanan Diterima!</h3>
                  <p className="text-gray-500 mb-8 max-w-xs">Terima kasih. Pesanan Anda sedang diproses oleh penjual. Cek status di riwayat pesanan.</p>
                  <button onClick={resetAndClose} className="w-full bg-ocean-600 text-white py-3 rounded-xl font-bold hover:bg-ocean-700 shadow-lg shadow-ocean-500/30">
                     Selesai
                  </button>
               </div>
            )}
          </div>

          {/* Footer Actions */}
          {checkoutStep !== 'success' && cart.length > 0 && (
             <div className="p-6 bg-white border-t border-gray-100">
                <div className="flex justify-between items-center mb-4">
                   <span className="text-gray-500">Total Pembayaran</span>
                   <span className="text-2xl font-black text-ocean-700">Rp {cartTotal.toLocaleString()}</span>
                </div>
                {checkoutStep === 'cart' ? (
                   <button 
                     onClick={() => setCheckoutStep('payment')}
                     className="w-full bg-ocean-600 text-white py-3.5 rounded-xl font-bold hover:bg-ocean-700 shadow-lg shadow-ocean-500/30 flex items-center justify-center gap-2 active:scale-95 transition-transform"
                   >
                      Checkout ({cart.length})
                   </button>
                ) : (
                   <div className="flex gap-3">
                      <button onClick={() => setCheckoutStep('cart')} className="flex-1 bg-gray-100 text-gray-700 py-3.5 rounded-xl font-bold hover:bg-gray-200">
                         Kembali
                      </button>
                      <button 
                        onClick={handleCheckout}
                        disabled={isProcessing}
                        className="flex-[2] bg-ocean-600 text-white py-3.5 rounded-xl font-bold hover:bg-ocean-700 shadow-lg shadow-ocean-500/30 flex items-center justify-center gap-2"
                      >
                         {isProcessing ? 'Memproses...' : 'Bayar Sekarang'}
                      </button>
                   </div>
                )}
             </div>
          )}
        </div>
      </div>
    </div>
  );
};
