import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line 
} from 'recharts';
import { 
  Save, Settings, Users, Globe, Download, 
  Map, Edit, Trash2, Plus, LayoutDashboard, MapPin, Tent, X, ShoppingBag, Truck, Image as ImageIcon, Upload, Film,
  CheckCircle, XCircle, AlertCircle, Banknote, Filter
} from 'lucide-react';
import { useAppSettings } from '../context/AppSettingsContext';
import { useContent } from '../context/ContentContext';
import { useTransaction } from '../context/TransactionContext';
import { Destination, Activity, Rental, Product, VideoContent, ApprovalStatus, OrderStatus } from '../types';

// Mock Stats Data
const statsData = [
  { name: 'Jan', visitors: 400, downloads: 240 },
  { name: 'Feb', visitors: 300, downloads: 139 },
  { name: 'Mar', visitors: 200, downloads: 980 },
  { name: 'Apr', visitors: 278, downloads: 390 },
  { name: 'May', visitors: 189, downloads: 480 },
  { name: 'Jun', visitors: 239, downloads: 380 },
  { name: 'Jul', visitors: 349, downloads: 430 },
];

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'destinations' | 'activities' | 'rentals' | 'products' | 'videos' | 'transactions' | 'settings'>('overview');
  const { rentals, products } = useContent();

  const pendingRentals = rentals.filter(r => r.status === 'pending').length;
  const pendingProducts = products.filter(p => p.status === 'pending').length;

  return (
    <div className="flex h-full min-h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col">
        <div className="p-6">
          <h2 className="text-lg font-bold text-ocean-900">Admin Panel</h2>
          <p className="text-xs text-gray-500">Manage Content & App</p>
        </div>
        <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
          <SidebarItem active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} icon={LayoutDashboard} label="Overview" />
          <SidebarItem active={activeTab === 'transactions'} onClick={() => setActiveTab('transactions')} icon={Banknote} label="Cashier / Trans" />
          <SidebarItem active={activeTab === 'destinations'} onClick={() => setActiveTab('destinations')} icon={MapPin} label="Destinations" />
          <SidebarItem active={activeTab === 'activities'} onClick={() => setActiveTab('activities')} icon={Tent} label="Activities" />
          <SidebarItem active={activeTab === 'rentals'} onClick={() => setActiveTab('rentals')} icon={Truck} label="Penyewaan" count={pendingRentals} />
          <SidebarItem active={activeTab === 'products'} onClick={() => setActiveTab('products')} icon={ShoppingBag} label="Produk UMKM" count={pendingProducts} />
          <SidebarItem active={activeTab === 'videos'} onClick={() => setActiveTab('videos')} icon={Film} label="Video Gallery" />
          <SidebarItem active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon={Settings} label="App Settings" />
        </nav>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          {activeTab === 'overview' && <OverviewTab />}
          {activeTab === 'transactions' && <GlobalTransactionsTab />}
          {activeTab === 'destinations' && <DestinationsTab />}
          {activeTab === 'activities' && <ActivitiesTab />}
          {activeTab === 'rentals' && <RentalsTab />}
          {activeTab === 'products' && <ProductsTab />}
          {activeTab === 'videos' && <VideosTab />}
          {activeTab === 'settings' && <SettingsTab />}
        </div>
      </div>
    </div>
  );
};

const SidebarItem = ({ active, onClick, icon: Icon, label, count }: any) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
      active ? 'bg-ocean-50 text-ocean-700' : 'text-gray-600 hover:bg-gray-50'
    }`}
  >
    <div className="flex items-center gap-3">
        <Icon size={18} />
        {label}
    </div>
    {count > 0 && (
        <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            {count}
        </span>
    )}
  </button>
);

const StatsCard = ({ icon: Icon, label, value, sub, color }: any) => (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-start justify-between">
      <div>
        <p className="text-gray-500 text-sm font-medium">{label}</p>
        <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>
        <p className={`text-xs mt-2 ${sub.includes('↑') ? 'text-green-600' : 'text-gray-400'}`}>{sub}</p>
      </div>
      <div className={`p-3 rounded-lg bg-gray-50 ${color}`}>
        <Icon size={24} />
      </div>
    </div>
);

// --- Helpers ---
const StatusBadge = ({ status }: { status?: ApprovalStatus }) => {
  if (status === 'approved') return <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded font-bold">Approved</span>;
  if (status === 'rejected') return <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded font-bold">Rejected</span>;
  if (status === 'pending') return <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded font-bold flex items-center gap-1"><AlertCircle size={10}/> Pending</span>;
  return null;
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
          <div className="flex-1">
             <p className="text-sm text-gray-500 mb-1">Click image to change.</p>
             <p className="text-xs text-gray-400">Supported: JPG, PNG. Max 2MB.</p>
          </div>
       </div>
    </div>
  );
};

// --- Tabs ---

const OverviewTab = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-800">Dashboard Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatsCard icon={Globe} label="Total Visitors" value="24.5k" sub="↑ 12% vs last month" color="text-ocean-500" />
        <StatsCard icon={Download} label="App Downloads" value="3,240" sub="↑ 8% vs last month" color="text-mangrove-500" />
        <StatsCard icon={Users} label="Registered UMKM" value="86" sub="Active partners" color="text-orange-500" />
        <StatsCard icon={Map} label="Live Destinations" value="4" sub="Across South Malang" color="text-purple-500" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Traffic & Downloads</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statsData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip cursor={{fill: '#f3f4f6'}} />
                <Bar dataKey="visitors" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                <Bar dataKey="downloads" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
           <h3 className="text-lg font-bold text-slate-800 mb-6">User Growth</h3>
           <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={statsData}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} />
                 <XAxis dataKey="name" axisLine={false} tickLine={false} />
                 <YAxis axisLine={false} tickLine={false} />
                 <Tooltip />
                 <Line type="monotone" dataKey="visitors" stroke="#0ea5e9" strokeWidth={3} dot={{r: 4}} />
              </LineChart>
            </ResponsiveContainer>
           </div>
        </div>
      </div>
    </div>
  );
};

const GlobalTransactionsTab = () => {
    const { orders, updateOrderStatus } = useTransaction();
    
    // Sort orders by newest
    const sortedOrders = [...orders].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const handleAction = (orderId: string, action: OrderStatus) => {
        updateOrderStatus(orderId, action);
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div>
               <h2 className="text-2xl font-bold text-gray-800">Platform Transactions</h2>
               <p className="text-sm text-gray-500">Global overview of all sales and rentals. Monitor system-wide activity.</p>
            </div>

            <div className="space-y-4">
                {sortedOrders.length === 0 ? (
                    <div className="p-8 text-center text-gray-500 bg-white rounded-xl">No active transactions found.</div>
                ) : sortedOrders.map(order => (
                    <div key={order.id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-6">
                        <div className="flex-1">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="font-bold text-slate-800 text-lg">{order.id}</h3>
                                    <p className="text-sm text-gray-500">{new Date(order.date).toLocaleDateString()} • Customer: {order.userName}</p>
                                </div>
                                <OrderStatusBadge status={order.status} />
                            </div>
                            <div className="bg-gray-50 p-4 rounded-lg space-y-2 mb-4">
                                {order.items.map((item, idx) => (
                                    <div key={idx} className="flex justify-between text-sm">
                                        <div className="flex items-center gap-2">
                                           <span className="font-bold text-gray-700">{item.quantity}x</span>
                                           <span>{item.name}</span>
                                           <span className="text-xs bg-gray-200 px-1 rounded uppercase">{item.type}</span>
                                        </div>
                                        <span className="font-medium">Rp {(item.price * item.quantity).toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="flex justify-between items-center pt-2">
                                <div className="text-xs text-gray-500">
                                    Payment: <span className="font-bold uppercase">{order.paymentMethod}</span>
                                </div>
                                <div className="text-xl font-black text-slate-800">
                                    Rp {order.total.toLocaleString()}
                                </div>
                            </div>
                        </div>
                        
                        {/* Admin Overrides */}
                        <div className="flex flex-col gap-2 justify-center border-l border-gray-100 pl-6 min-w-[150px]">
                             <p className="text-xs text-center text-gray-400 mb-1">Admin Actions</p>
                             {order.status !== 'completed' && order.status !== 'cancelled' && (
                                <button onClick={() => handleAction(order.id, 'completed')} className="w-full py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors">Force Complete</button>
                             )}
                             {order.status !== 'cancelled' && (
                                <button onClick={() => handleAction(order.id, 'cancelled')} className="w-full py-2 bg-red-50 text-red-600 font-bold rounded-lg hover:bg-red-100 transition-colors">Cancel Order</button>
                             )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const DestinationsTab = () => {
  const { destinations, addDestination, updateDestination, deleteDestination } = useContent();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Destination | null>(null);

  const handleEdit = (item: Destination) => { setEditingItem(item); setIsModalOpen(true); };
  const handleDelete = (id: string) => { if (window.confirm('Delete this item?')) deleteDestination(id); };
  const handleAddNew = () => { setEditingItem(null); setIsModalOpen(true); };
  
  const handleSave = (item: Destination) => {
    if (editingItem) updateDestination(editingItem.id, item);
    else addDestination({ ...item, id: Date.now().toString() });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Manage Destinations</h2>
        <button onClick={handleAddNew} className="flex items-center gap-2 bg-ocean-600 text-white px-4 py-2 rounded-lg hover:bg-ocean-700 transition-colors">
          <Plus size={18} /> Add New
        </button>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Image</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Type</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {destinations.map((dest) => (
              <tr key={dest.id} className="hover:bg-gray-50">
                <td className="px-6 py-4"><img src={dest.image} alt="" className="w-10 h-10 rounded-lg object-cover" /></td>
                <td className="px-6 py-4 font-medium">{dest.name}</td>
                <td className="px-6 py-4 text-gray-500">{dest.type}</td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => handleEdit(dest)} className="text-ocean-600 hover:text-ocean-800 mr-3"><Edit size={18} /></button>
                  <button onClick={() => handleDelete(dest.id)} className="text-red-500 hover:text-red-700"><Trash2 size={18} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {isModalOpen && <DestinationModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSave} initialData={editingItem} />}
    </div>
  );
};

const ActivitiesTab = () => {
    const { activities, addActivity, updateActivity, deleteActivity } = useContent();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<Activity | null>(null);
  
    const handleSave = (item: Activity) => {
      if (editingItem) updateActivity(editingItem.id, item);
      else addActivity({ ...item, id: Date.now().toString() });
      setIsModalOpen(false);
    };
  
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-800">Manage Activities</h2>
          <button onClick={() => { setEditingItem(null); setIsModalOpen(true); }} className="flex items-center gap-2 bg-ocean-600 text-white px-4 py-2 rounded-lg hover:bg-ocean-700"><Plus size={18} /> Add New</button>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Title</th>
                <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Type</th>
                <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Price</th>
                <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {activities.map((act) => (
                <tr key={act.id}>
                  <td className="px-6 py-4 font-medium">{act.title}</td>
                  <td className="px-6 py-4 text-gray-500">{act.type}</td>
                  <td className="px-6 py-4">Rp {act.price.toLocaleString()}</td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => { setEditingItem(act); setIsModalOpen(true); }} className="text-ocean-600 mr-3"><Edit size={18}/></button>
                    <button onClick={() => { if(window.confirm('Delete?')) deleteActivity(act.id); }} className="text-red-500"><Trash2 size={18}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {isModalOpen && <ActivityModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSave} initialData={editingItem} />}
      </div>
    );
};

const RentalsTab = () => {
    const { rentals, updateRental, deleteRental } = useContent();
    // Admin mainly approves/rejects, but can also delete
    
    const handleStatus = (id: string, status: ApprovalStatus) => {
        updateRental(id, { status });
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-gray-800">Manage Rentals (Approvals)</h2>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b">
                        <tr>
                            <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Item</th>
                            <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Author</th>
                            <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {rentals.map(r => (
                            <tr key={r.id}>
                                <td className="px-6 py-4 font-medium">{r.name}</td>
                                <td className="px-6 py-4 text-gray-500">{r.authorName || 'Admin'}</td>
                                <td className="px-6 py-4"><StatusBadge status={r.status} /></td>
                                <td className="px-6 py-4 text-right">
                                    {r.status === 'pending' && (
                                        <>
                                            <button onClick={() => handleStatus(r.id, 'approved')} className="text-green-600 mr-3 font-bold text-xs hover:underline">Approve</button>
                                            <button onClick={() => handleStatus(r.id, 'rejected')} className="text-red-600 mr-3 font-bold text-xs hover:underline">Reject</button>
                                        </>
                                    )}
                                    <button onClick={() => { if(window.confirm("Delete?")) deleteRental(r.id); }} className="text-gray-400 hover:text-red-500"><Trash2 size={18}/></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const ProductsTab = () => {
    const { products, updateProduct, deleteProduct } = useContent();
    
    const handleStatus = (id: string, status: ApprovalStatus) => {
        updateProduct(id, { status });
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-gray-800">Manage Products (Approvals)</h2>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b">
                        <tr>
                            <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Product</th>
                            <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Seller</th>
                            <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {products.map(p => (
                            <tr key={p.id}>
                                <td className="px-6 py-4 font-medium">{p.name}</td>
                                <td className="px-6 py-4 text-gray-500">{p.authorName || 'Admin'}</td>
                                <td className="px-6 py-4"><StatusBadge status={p.status} /></td>
                                <td className="px-6 py-4 text-right">
                                    {p.status === 'pending' && (
                                        <>
                                            <button onClick={() => handleStatus(p.id, 'approved')} className="text-green-600 mr-3 font-bold text-xs hover:underline">Approve</button>
                                            <button onClick={() => handleStatus(p.id, 'rejected')} className="text-red-600 mr-3 font-bold text-xs hover:underline">Reject</button>
                                        </>
                                    )}
                                    <button onClick={() => { if(window.confirm("Delete?")) deleteProduct(p.id); }} className="text-gray-400 hover:text-red-500"><Trash2 size={18}/></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const VideosTab = () => {
    const { videos, addVideo, updateVideo, deleteVideo } = useContent();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<VideoContent | null>(null);

    const handleSave = (item: VideoContent) => {
        if (editingItem) updateVideo(editingItem.id, item);
        else addVideo({ ...item, id: Date.now().toString() });
        setIsModalOpen(false);
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
               <h2 className="text-2xl font-bold text-gray-800">Manage Videos</h2>
               <button onClick={() => { setEditingItem(null); setIsModalOpen(true); }} className="flex items-center gap-2 bg-ocean-600 text-white px-4 py-2 rounded-lg hover:bg-ocean-700"><Plus size={18} /> Add Video</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {videos.map(v => (
                    <div key={v.id} className="bg-white p-4 rounded-xl border border-gray-200 flex gap-4">
                        <img src={v.thumbnail} className="w-24 h-16 object-cover rounded"/>
                        <div className="flex-1">
                            <h4 className="font-bold line-clamp-1">{v.title}</h4>
                            <span className="text-xs bg-gray-100 px-2 rounded">{v.category}</span>
                            <div className="mt-2 flex gap-3 text-sm">
                                <button onClick={() => { setEditingItem(v); setIsModalOpen(true); }} className="text-ocean-600 hover:underline">Edit</button>
                                <button onClick={() => { if(window.confirm("Delete?")) deleteVideo(v.id); }} className="text-red-600 hover:underline">Delete</button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            {isModalOpen && <VideoModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSave} initialData={editingItem} />}
        </div>
    );
};

const SettingsTab = () => {
    const { config, updateConfig } = useAppSettings();
    return (
        <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-gray-800">App Settings</h2>
            <div className="bg-white p-6 rounded-xl border border-gray-200 space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp Number (Contact)</label>
                    <input type="text" value={config.whatsappNumber} onChange={e => updateConfig({ whatsappNumber: e.target.value })} className="w-full p-2 border rounded-lg" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Play Store URL</label>
                    <input type="text" value={config.androidUrl} onChange={e => updateConfig({ androidUrl: e.target.value })} className="w-full p-2 border rounded-lg" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">APK Download URL</label>
                    <input type="text" value={config.apkUrl} onChange={e => updateConfig({ apkUrl: e.target.value })} className="w-full p-2 border rounded-lg" />
                </div>
                <div className="flex items-center gap-2">
                    <input type="checkbox" checked={config.isApkEnabled} onChange={e => updateConfig({ isApkEnabled: e.target.checked })} />
                    <span className="text-sm">Enable Direct APK Download</span>
                </div>
            </div>
        </div>
    );
};

// --- Modals ---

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

const DestinationModal = ({ isOpen, onClose, onSave, initialData }: any) => {
  const [formData, setFormData] = useState<Partial<Destination>>(initialData || {
    name: '', type: 'Beach', description: '', location: '', image: '', mapUrl: '', rating: 5
  });

  if (!isOpen) return null;

  return (
    <ModalBase title={initialData ? 'Edit Destination' : 'Add Destination'} onClose={onClose}>
      <div>
        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Name</label>
        <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-2 border rounded-lg" />
      </div>
      <div>
        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Type</label>
        <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as any})} className="w-full p-2 border rounded-lg bg-white">
          <option value="Beach">Beach</option>
          <option value="Mangrove">Mangrove</option>
          <option value="River">River</option>
          <option value="Camping">Camping</option>
        </select>
      </div>
      <div>
        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Location</label>
        <input type="text" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="w-full p-2 border rounded-lg" />
      </div>
      <ImageUploader value={formData.image || ''} onChange={(base64) => setFormData({...formData, image: base64})} />
      <div>
        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Description</label>
        <textarea rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full p-2 border rounded-lg" />
      </div>
      <div>
        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Google Maps URL</label>
        <input type="text" value={formData.mapUrl} onChange={e => setFormData({...formData, mapUrl: e.target.value})} className="w-full p-2 border rounded-lg" />
      </div>
      <div className="pt-4 flex justify-end gap-2">
        <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg">Cancel</button>
        <button onClick={() => onSave(formData)} className="px-4 py-2 bg-ocean-600 text-white rounded-lg hover:bg-ocean-700">Save</button>
      </div>
    </ModalBase>
  );
};

const ActivityModal = ({ isOpen, onClose, onSave, initialData }: any) => {
    const [formData, setFormData] = useState<Partial<Activity>>(initialData || {
      title: '', type: 'Adventure', price: 0, duration: '', image: ''
    });
  
    if (!isOpen) return null;
  
    return (
      <ModalBase title={initialData ? 'Edit Activity' : 'Add Activity'} onClose={onClose}>
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Title</label>
          <input type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full p-2 border rounded-lg" />
        </div>
        <div className="grid grid-cols-2 gap-4">
            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Type</label>
                <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as any})} className="w-full p-2 border rounded-lg bg-white">
                <option value="Adventure">Adventure</option>
                <option value="Relaxation">Relaxation</option>
                <option value="Education">Education</option>
                <option value="Volunteering">Volunteering</option>
                </select>
            </div>
            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Price</label>
                <input type="number" value={formData.price} onChange={e => setFormData({...formData, price: parseInt(e.target.value)})} className="w-full p-2 border rounded-lg" />
            </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Duration</label>
          <input type="text" value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})} className="w-full p-2 border rounded-lg" placeholder="e.g. 2 Hours" />
        </div>
        <ImageUploader value={formData.image || ''} onChange={(base64) => setFormData({...formData, image: base64})} />
        <div className="pt-4 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg">Cancel</button>
          <button onClick={() => onSave(formData)} className="px-4 py-2 bg-ocean-600 text-white rounded-lg hover:bg-ocean-700">Save</button>
        </div>
      </ModalBase>
    );
};

const VideoModal = ({ isOpen, onClose, onSave, initialData }: any) => {
    const [formData, setFormData] = useState<Partial<VideoContent>>(initialData || {
      title: '', category: 'Tourism', videoUrl: '', thumbnail: '', description: ''
    });
  
    if (!isOpen) return null;
  
    return (
      <ModalBase title={initialData ? 'Edit Video' : 'Add Video'} onClose={onClose}>
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Title</label>
          <input type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full p-2 border rounded-lg" />
        </div>
        <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Category</label>
            <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value as any})} className="w-full p-2 border rounded-lg bg-white">
            <option value="Tourism">Tourism</option>
            <option value="Fishing">Fishing</option>
            <option value="Vlog">Vlog</option>
            <option value="Tips">Tips</option>
            </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Video URL (YouTube)</label>
          <input type="text" value={formData.videoUrl} onChange={e => setFormData({...formData, videoUrl: e.target.value})} className="w-full p-2 border rounded-lg" />
        </div>
        <ImageUploader value={formData.thumbnail || ''} onChange={(base64) => setFormData({...formData, thumbnail: base64})} />
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Description</label>
          <textarea rows={2} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full p-2 border rounded-lg" />
        </div>
        <div className="pt-4 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg">Cancel</button>
          <button onClick={() => onSave(formData)} className="px-4 py-2 bg-ocean-600 text-white rounded-lg hover:bg-ocean-700">Save</button>
        </div>
      </ModalBase>
    );
};