import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { BottomNav } from './components/BottomNav';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { CartDrawer } from './components/CartDrawer';
import { Home } from './pages/Home';
import { Explore } from './pages/Explore';
import { VideoGallery } from './pages/VideoGallery';
import { EcoAction } from './pages/EcoAction';
import { AdminDashboard } from './pages/AdminDashboard';
import { SellerDashboard } from './pages/SellerDashboard';
import { Login } from './pages/Login';
import { DetailView } from './pages/DetailView';
import { AppSettingsProvider } from './context/AppSettingsContext';
import { LanguageProvider } from './context/LanguageContext';
import { ContentProvider } from './context/ContentContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { TransactionProvider } from './context/TransactionContext';
import { SocialProvider } from './context/SocialContext';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

// Protected Admin Wrapper
const AdminRoute: React.FC<React.PropsWithChildren> = ({ children }) => {
  const { currentUser, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/admin/login');
    } else if (currentUser?.role !== 'super_admin') {
      navigate('/'); 
    }
  }, [isAuthenticated, currentUser, navigate]);

  if (!isAuthenticated || currentUser?.role !== 'super_admin') {
    return null;
  }
  return <>{children}</>;
};

// Protected Seller Wrapper
const SellerRoute: React.FC<React.PropsWithChildren> = ({ children }) => {
    const { currentUser, isAuthenticated } = useAuth();
    const navigate = useNavigate();
  
    useEffect(() => {
      if (!isAuthenticated) {
        navigate('/login');
      } else if (currentUser?.role !== 'seller') {
        navigate('/'); 
      }
    }, [isAuthenticated, currentUser, navigate]);
  
    if (!isAuthenticated || currentUser?.role !== 'seller') {
      return null;
    }
    return <>{children}</>;
  };

const AdminLayout = () => {
  return (
    <>
      <Navbar isAdmin={true} />
      <main className="flex-grow pt-16 bg-gray-100 h-screen overflow-hidden">
        <Routes>
          <Route path="/" element={<AdminDashboard />} />
        </Routes>
      </main>
    </>
  );
};

const SellerLayout = () => {
    return (
      <>
        <Navbar isAdmin={true} /> {/* Use admin-style navbar for simpler look, or customize */}
        <main className="flex-grow pt-16 bg-gray-100 h-screen overflow-hidden">
          <Routes>
            <Route path="/" element={<SellerDashboard />} />
          </Routes>
        </main>
      </>
    );
  };

const PublicLayout = () => {
  return (
    <>
      <Navbar isAdmin={false} />
      {/* Add padding-bottom only on mobile to accommodate BottomNav */}
      <main className="flex-grow pt-16 md:pb-0">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/videos" element={<VideoGallery />} />
          <Route path="/eco-action" element={<EcoAction />} />
          
          {/* Detail Routes */}
          <Route path="/destination/:id" element={<DetailView type="destination" />} />
          <Route path="/activity/:id" element={<DetailView type="activity" />} />
          <Route path="/rental/:id" element={<DetailView type="rental" />} />
          <Route path="/product/:id" element={<DetailView type="product" />} />
        </Routes>
      </main>
      <Footer />
      <BottomNav />
      <FloatingWhatsApp />
      <CartDrawer />
    </>
  );
};

const App: React.FC = () => {
  return (
    <AppSettingsProvider>
      <LanguageProvider>
        <AuthProvider>
          <ContentProvider>
            <TransactionProvider>
              <SocialProvider>
                <HashRouter>
                  <ScrollToTop />
                  <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900">
                    <Routes>
                      {/* Admin Routes */}
                      <Route path="/admin/login" element={<Login isAdminLogin={true} />} />
                      <Route path="/admin/*" element={
                        <AdminRoute>
                          <AdminLayout />
                        </AdminRoute>
                      } />
                      
                      {/* Seller Routes */}
                      <Route path="/seller/*" element={
                        <SellerRoute>
                            <SellerLayout />
                        </SellerRoute>
                      } />

                      {/* Public Routes */}
                      <Route path="/login" element={<Login isAdminLogin={false} />} />
                      <Route path="*" element={<PublicLayout />} />
                    </Routes>
                  </div>
                </HashRouter>
              </SocialProvider>
            </TransactionProvider>
          </ContentProvider>
        </AuthProvider>
      </LanguageProvider>
    </AppSettingsProvider>
  );
};

export default App;