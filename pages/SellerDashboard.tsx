import React, { useState } from 'react';
import { ShoppingBag, Truck, Plus, Edit, Trash2, LayoutDashboard, LogOut, Clock, CheckCircle, XCircle, Image as ImageIcon, Upload, Banknote, MessageCircle, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useContent } from '../context/ContentContext';
import { useTransaction } from '../context/TransactionContext';
import { useSocial } from '../context/SocialContext';
import { Product, Rental, ApprovalStatus, OrderStatus, Review } from '../types';
import { useNavigate } from 'react-router-dom';

export const SellerDashboard: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'rentals' | 'transactions' | 'reviews'>('products');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col">
        <div className="p-6">
          <h2 className="text-lg font-bold text-ocean-900">Seller Panel</h2>
          <p className="text-xs text-gray-500">Welcome, {currentUser?.name}</p>
        </div>
        <nav className="flex-1 px-4 space-y-2">
          <button
            onClick={() => setActiveTab('products')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'products' ? 'bg-ocean-50 text-ocean-700' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <ShoppingBag size={18} /> My Products
          </button>
          <button
            onClick={() => setActiveTab('rentals')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'rentals' ? 'bg-ocean-50 text-ocean-700' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Truck size={18} /> My Rentals
          </button>
          <button
            onClick={() => setActiveTab('transactions')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'transactions' ? 'bg-ocean-50 text-ocean-700' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Banknote size={18} /> Transactions
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'reviews' ? 'bg-ocean-50 text-ocean-700' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <MessageCircle size={18} /> Ulasan
          </button>
        </nav>
        <div className="p-4 border-t border-gray-200">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg text-sm font-bold">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-5xl mx-auto">
          {activeTab === 'products' && <SellerProductsTab />}
          {activeTab === 'rentals' && <SellerRentalsTab />}
          {activeTab === 'transactions' && <SellerTransactionsTab />}
          {activeTab === 'reviews' && <SellerReviewsTab />}
        </div>
      </div>
    </div>
  );
};

// --- Sub Components ---

const StatusBadge = ({ status }: { status: ApprovalStatus }) => {
  if (status === 'approved') return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"><CheckCircle size={12}/> Approved</span>;
  if (status === 'rejected') return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800"><XCircle size={12}/> Rejected</span>;
  return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800"><Clock size={12}/> Pending</span>;
};

const OrderStatusBadge = ({ status }: { status: OrderStatus }) => {
  switch (status) {
      case 'completed': return <span className="px-2 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-bold">Completed</span>;
      case 'paid': return <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-bold">Paid</span>;
      case 'cancelled': return <span className="px-2 py-1 bg-red-100 text-red-700 rounded-lg text-xs font-bold">Cancelled</span>;
      default: return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-lg text-xs font-bold">Pending</span>;
  }
};

const ImageUploader = ({ value, onChange }: { value: string, onChange: (base64: string) => void }) => {
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          onChange(reader.result as string);
        };
        reader.readAsDataURL(file);
      }
    };
  
    return (
      <div className="w-full">
         <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Upload Image</label>
         <div className="flex items-center gap-4">
            <div className="relative w-24 h-24 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden bg-gray-50 group">
               {value ? (
                 <img src={value} alt="Preview" className="w-full h-full object-cover" />
               ) : (
                 <ImageIcon className="text-gray-400" />
               )}
               <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <Upload className="text-white w-6 h-6" />
               </div>
               <input 
                 type="file" 
                 accept="image/*" 
                 className="absolute inset-0 opacity-0 cursor-pointer"
                 onChange={handleFileChange}
               />
            </div>
         </div>
      </div>
    );
};

const SellerProductsTab = () => {
  const { products, addProduct, updateProduct, deleteProduct } = useContent();
  const { currentUser } = useAuth();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Product | null>(null);

  // Filter products by current seller
  const myProducts = products.filter(p => p.authorId === currentUser?.id);

  const handleSave = (item: Product) => {
    if (editingItem) {
        updateProduct(editingItem.id, { ...item, status: 'pending' });
    } else {
        const newProduct: Product = {
            ...item,
            id: Date.now().toString(),
            status: 'pending',
            authorId: currentUser?.id || '',
            authorName: currentUser?.name
        };
        addProduct(newProduct);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => { if(window.confirm("Delete?")) deleteProduct(id); };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-2xl font-bold text-gray-800">My Products</h2>
           <p className="text-sm text-gray-500">Manage your merchandise. New items require admin approval.</p>
        </div>
        <button onClick={() => { setEditingItem(null); setIsModalOpen(true); }} className="bg-ocean-600 text-white px-4 py-2 rounded-lg flex gap-2"><Plus size={18}/> Add Product</button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left">
           <thead className="bg-gray-50 border-b">
             <tr>
               <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Image</th>
               <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Name</th>
               <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Price</th>
               <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Status</th>
               <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase text-right">Actions</th>
             </tr>
           </thead>
           <tbody className="divide-y divide-gray-200">
             {myProducts.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-8 text-gray-500">No products yet. Add one!</td></tr>
             ) : myProducts.map(p => (
               <tr key={p.id}>
                 <td className="px-6 py-4"><img src={p.image} className="w-10 h-10 rounded object-cover"/></td>
                 <td className="px-6 py-4 font-medium">{p.name}</td>
                 <td className="px-6 py-4">Rp {p.price.toLocaleString()}</td>
                 <td className="px-6 py-4"><StatusBadge status={p.status || 'pending'} /></td>
                 <td className="px-6 py-4 text-right">
                    <button onClick={() => { setEditingItem(p); setIsModalOpen(true); }} className="text-ocean-600 mr-3"><Edit size={18}/></button>
                    <button onClick={() => handleDelete(p.id)} className="text-red-600"><Trash2 size={18}/></button>
                 </td>
               </tr>
             ))}
           </tbody>
        </table>
      </div>
      {isModalOpen && <ProductModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSave} initialData={editingItem} />}
    </div>
  );
};

const SellerRentalsTab = () => {
    const { rentals, addRental, updateRental, deleteRental } = useContent();
    const { currentUser } = useAuth();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<Rental | null>(null);
  
    const myRentals = rentals.filter(r => r.authorId === currentUser?.id);
  
    const handleSave = (item: Rental) => {
      if (editingItem) {
          updateRental(editingItem.id, { ...item, status: 'pending' });
      } else {
          const newRental: Rental = {
              ...item,
              id: Date.now().toString(),
              status: 'pending',
              authorId: currentUser?.id || '',
              authorName: currentUser?.name
          };
          addRental(newRental);
      }
      setIsModalOpen(false);
    };
  
    const handleDelete = (id: string) => { if(window.confirm("Delete?")) deleteRental(id); };
  
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
             <h2 className="text-2xl font-bold text-gray-800">My Rentals</h2>
             <p className="text-sm text-gray-500">Manage equipment or homestays.</p>
          </div>
          <button onClick={() => { setEditingItem(null); setIsModalOpen(true); }} className="bg-ocean-600 text-white px-4 py-2 rounded-lg flex gap-2"><Plus size={18}/> Add Rental</button>
        </div>
  
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full text-left">
             <thead className="bg-gray-50 border-b">
               <tr>
                 <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Image</th>
                 <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Name</th>
                 <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Price</th>
                 <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Status</th>
                 <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase text-right">Actions</th>
               </tr>
             </thead>
             <tbody className="divide-y divide-gray-200">
               {myRentals.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-8 text-gray-500">No rentals yet.</td></tr>
               ) : myRentals.map(r => (
                 <tr key={r.id}>
                   <td className="px-6 py-4"><img src={r.image} className="w-10 h-10 rounded object-cover"/></td>
                   <td className="px-6 py-4 font-medium">{r.name}</td>
                   <td className="px-6 py-4">Rp {r.price.toLocaleString()}</td>
                   <td className="px-6 py-4"><StatusBadge status={r.status || 'pending'} /></td>
                   <td className="px-6 py-4 text-right">
                      <button onClick={() => { setEditingItem(r); setIsModalOpen(true); }} className="text-ocean-600 mr-3"><Edit size={18}/></button>
                      <button onClick={() => handleDelete(r.id)} className="text-red-600"><Trash2 size={18}/></button>
                   </td>
                 </tr>
               ))}
             </tbody>
          </table>
        </div>
        {isModalOpen && <RentalModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSave} initialData={editingItem} />}
      </div>
    );
};

const SellerTransactionsTab = () => {
    const { orders, updateOrderStatus } = useTransaction();
    const { currentUser } = useAuth();
    
    // In a real app, orders should be filtered by sellerId on item level. 
    // Here we filter if any item in the order belongs to the seller.
    const myOrders = orders.filter(o => 
        o.items.some(item => item.sellerId === currentUser?.id || !item.sellerId /* include orphaned items for demo */)
    );

    const handleAction = (orderId: string, action: OrderStatus) => {
        updateOrderStatus(orderId, action);
    };

    return (
        <div className="space-y-6">
            <div>
               <h2 className="text-2xl font-bold text-gray-800">Incoming Orders</h2>
               <p className="text-sm text-gray-500">Process user purchases and rentals.</p>
            </div>

            <div className="space-y-4">
                {myOrders.length === 0 ? (
                    <div className="p-8 text-center text-gray-500 bg-white rounded-xl">No active orders found.</div>
                ) : myOrders.map(order => (
                    <div key={order.id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-6">
                        <div className="flex-1">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="font-bold text-slate-800 text-lg">{order.id}</h3>
                                    <p className="text-sm text-gray-500">{new Date(order.date).toLocaleDateString()} by {order.userName}</p>
                                </div>
                                <OrderStatusBadge status={order.status} />
                            </div>
                            <div className="space-y-3 mb-4">
                                {order.items.map((item, idx) => (
                                    <div key={idx} className="flex justify-between text-sm">
                                        <span className="text-gray-600">{item.quantity}x {item.name}</span>
                                        <span className="font-bold">Rp {(item.price * item.quantity).toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="pt-3 border-t border-gray-100 flex justify-between font-bold text-slate-800">
                                <span>Total</span>
                                <span>Rp {order.total.toLocaleString()}</span>
                            </div>
                             <div className="mt-2 text-xs text-gray-500 uppercase font-bold">
                                Method: {order.paymentMethod}
                            </div>
                        </div>
                        
                        {/* Actions */}
                        <div className="flex flex-col gap-2 justify-center border-l border-gray-100 pl-6 min-w-[150px]">
                             {order.status === 'pending' && (
                                <>
                                    <button onClick={() => handleAction(order.id, 'paid')} className="w-full py-2 bg-blue-100 text-blue-700 font-bold rounded-lg hover:bg-blue-200 transition-colors">Mark Paid</button>
                                    <button onClick={() => handleAction(order.id, 'cancelled')} className="w-full py-2 bg-red-50 text-red-600 font-bold rounded-lg hover:bg-red-100 transition-colors">Cancel</button>
                                </>
                             )}
                             {order.status === 'paid' && (
                                 <button onClick={() => handleAction(order.id, 'completed')} className="w-full py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors">Complete Order</button>
                             )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const SellerReviewsTab = () => {
    const { products, rentals } = useContent();
    const { getReviews, addReview } = useSocial(); // Simulating reply by adding review
    const { currentUser } = useAuth();
    
    // Find all item IDs belonging to this seller
    const myItemIds = [
        ...products.filter(p => p.authorId === currentUser?.id).map(p => ({ id: p.id, name: p.name })),
        ...rentals.filter(r => r.authorId === currentUser?.id).map(r => ({ id: r.id, name: r.name }))
    ];

    // Collect all reviews for these items
    const allReviews = myItemIds.flatMap(item => {
        const itemReviews = getReviews(item.id);
        return itemReviews.map(r => ({ ...r, itemName: item.name, itemId: item.id }));
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const handleReply = (itemId: string, userName: string) => {
        const replyText = prompt(`Reply to ${userName}:`);
        if (replyText) {
             addReview(itemId, {
                 userId: currentUser?.id || 'seller',
                 userName: `${currentUser?.name} (Seller)`,
                 rating: 5, // Seller replies usually don't rate, but strictly typed
                 text: `REPLY: ${replyText}`,
             });
             alert("Balasan terkirim!");
        }
    };

    return (
        <div className="space-y-6">
            <div>
               <h2 className="text-2xl font-bold text-gray-800">Customer Reviews</h2>
               <p className="text-sm text-gray-500">Feedback from your products and rentals.</p>
            </div>
            
            <div className="grid gap-4">
                {allReviews.length === 0 ? (
                     <div className="p-8 text-center text-gray-500 bg-white rounded-xl">No reviews yet.</div>
                ) : allReviews.map(review => (
                    <div key={review.id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm animate-fade-in">
                        <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center font-bold text-gray-600 text-xs">
                                    {review.userName.charAt(0)}
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-900 text-sm">{review.userName}</h4>
                                    <p className="text-xs text-gray-500">on <span className="font-medium text-ocean-600">{review.itemName}</span></p>
                                </div>
                            </div>
                            <div className="flex text-yellow-400">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} size={12} fill={i < review.rating ? "currentColor" : "none"} className={i < review.rating ? "" : "text-gray-200"} />
                                ))}
                            </div>
                        </div>
                        <p className="text-gray-700 text-sm mt-2 mb-3 bg-gray-50 p-3 rounded-lg">{review.text}</p>
                        {review.image && <img src={review.image} className="h-20 w-auto rounded-lg mb-3 object-cover border" />}
                        
                        <div className="flex justify-between items-center border-t border-gray-100 pt-3">
                             <span className="text-xs text-gray-400">{new Date(review.date).toLocaleDateString()}</span>
                             <button onClick={() => handleReply(review.itemId, review.userName)} className="text-xs font-bold text-ocean-600 hover:underline flex items-center gap-1">
                                 <MessageCircle size={14} /> Reply
                             </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// --- Modals (Simplified versions for Seller) ---

const ModalBase = ({ title, onClose, children }: any) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl w-full max-w-lg shadow-2xl overflow-hidden animate-fade-in flex flex-col max-h-[90vh]">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0">
          <h3 className="font-bold text-lg">{title}</h3>
          <button onClick={onClose}><XCircle size={24} className="text-gray-400 hover:text-gray-600"/></button>
        </div>
        <div className="p-6 space-y-4 overflow-y-auto grow">
          {children}
        </div>
      </div>
    </div>
);

const ProductModal = ({ isOpen, onClose, onSave, initialData }: any) => {
    const [formData, setFormData] = useState<Partial<Product>>(initialData || {
      name: '', category: 'Food', price: 0, stock: 0, image: '', description: ''
    });
  
    if (!isOpen) return null;
  
    return (
      <ModalBase title={initialData ? 'Edit Product' : 'Add Product'} onClose={onClose}>
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Product Name</label>
          <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-2 border rounded-lg" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Category</label>
            <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value as any})} className="w-full p-2 border rounded-lg bg-white">
              <option value="Food">Food</option>
              <option value="Souvenir">Souvenir</option>
              <option value="Fashion">Fashion</option>
              <option value="Craft">Craft</option>
            </select>
          </div>
          <div>
             <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Price</label>
             <input type="number" value={formData.price} onChange={e => setFormData({...formData, price: parseInt(e.target.value)})} className="w-full p-2 border rounded-lg" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Stock</label>
          <input type="number" value={formData.stock} onChange={e => setFormData({...formData, stock: parseInt(e.target.value)})} className="w-full p-2 border rounded-lg" />
        </div>
        <ImageUploader value={formData.image || ''} onChange={(base64) => setFormData({...formData, image: base64})} />
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Description</label>
          <textarea rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full p-2 border rounded-lg" />
        </div>
        <div className="pt-4 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg">Cancel</button>
          <button onClick={() => onSave(formData)} className="px-4 py-2 bg-ocean-600 text-white rounded-lg hover:bg-ocean-700">Submit for Review</button>
        </div>
      </ModalBase>
    );
};

const RentalModal = ({ isOpen, onClose, onSave, initialData }: any) => {
    const [formData, setFormData] = useState<Partial<Rental>>(initialData || {
      name: '', category: 'Equipment', price: 0, unit: 'per day', image: '', description: ''
    });
  
    if (!isOpen) return null;
  
    return (
      <ModalBase title={initialData ? 'Edit Rental' : 'Add Rental'} onClose={onClose}>
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Item Name</label>
          <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-2 border rounded-lg" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Category</label>
            <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value as any})} className="w-full p-2 border rounded-lg bg-white">
              <option value="Equipment">Equipment</option>
              <option value="Vehicle">Vehicle</option>
              <option value="Homestay">Homestay</option>
              <option value="Photograph">Photograph</option>
            </select>
          </div>
          <div>
             <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Price</label>
             <input type="number" value={formData.price} onChange={e => setFormData({...formData, price: parseInt(e.target.value)})} className="w-full p-2 border rounded-lg" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Unit</label>
          <input type="text" value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})} className="w-full p-2 border rounded-lg" />
        </div>
        <ImageUploader value={formData.image || ''} onChange={(base64) => setFormData({...formData, image: base64})} />
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Description</label>
          <textarea rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full p-2 border rounded-lg" />
        </div>
        <div className="pt-4 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg">Cancel</button>
          <button onClick={() => onSave(formData)} className="px-4 py-2 bg-ocean-600 text-white rounded-lg hover:bg-ocean-700">Submit for Review</button>
        </div>
      </ModalBase>
    );
};
