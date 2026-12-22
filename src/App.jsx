import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { StoreProvider } from './context/StoreContext';
import Header from './components/Header';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Wishlist from './pages/Wishlist';
import Login from './pages/Login';
import Register from './pages/Register';
import PcBuilder from './pages/PcBuilder';
import Checkout from './pages/Checkout';
import About from './pages/About';
import Profile from './pages/Profile';
import InfoPage from './pages/InfoPage';
import NotFound from './pages/NotFound';
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts'));
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders'));
const AdminCustomers = lazy(() => import('./pages/admin/AdminCustomers'));
const AdminStaff = lazy(() => import('./pages/admin/AdminStaff'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));

const ProfileRoute = () => {
  const { user } = useAuth();
  return <Profile key={user?.id || 'guest'} />;
};

function App() {
  return (
    <ThemeProvider>
      <StoreProvider>
        <LanguageProvider>
        <AuthProvider>
          <ToastProvider>
            <CartProvider>
              <WishlistProvider>
                <Router>
                  <div className="app-layout">
                    <div className="scanlines"></div>
                    <Header />
                    <Navbar />
                    <main className="main-content">
                      <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/produtos" element={<Catalog />} />
                        <Route path="/produtos/:id" element={<ProductDetails />} />
                        <Route path="/carrinho" element={<Cart />} />
                        <Route path="/favoritos" element={<Wishlist />} />
                        <Route path="/monte-seu-pc" element={<PcBuilder />} />
                        <Route path="/checkout" element={<Checkout />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/registro" element={<Register />} />
                        <Route path="/sobre" element={<About />} />
                        <Route path="/perfil" element={<ProfileRoute />} />
                        
                        {/* Info & Document Pages */}
                        <Route path="/termos" element={<InfoPage docType="termos" />} />
                        <Route path="/privacidade" element={<InfoPage docType="privacidade" />} />
                        <Route path="/carreiras" element={<InfoPage docType="carreiras" />} />
                        <Route path="/imprensa" element={<InfoPage docType="imprensa" />} />
                        <Route path="/afiliados" element={<InfoPage docType="afiliados" />} />
                        <Route path="/faq" element={<InfoPage docType="faq" />} />
                        <Route path="/envio" element={<InfoPage docType="envio" />} />
                        <Route path="/devolucoes" element={<InfoPage docType="devolucoes" />} />
                        <Route path="/garantia" element={<InfoPage docType="garantia" />} />
                        
                        {/* Admin Routes */}
                        <Route
                          path="/admin"
                          element={
                            <Suspense fallback={<div style={{ padding: '2rem', textAlign: 'center' }}>Carregando painel...</div>}>
                              <AdminLayout />
                            </Suspense>
                          }
                        >
                          <Route index element={<Dashboard />} />
                          <Route path="produtos" element={<AdminProducts />} />
                          <Route path="pedidos" element={<AdminOrders />} />
                          <Route path="clientes" element={<AdminCustomers />} />
                          <Route path="equipe" element={<AdminStaff />} />
                          <Route path="personalizacao" element={<AdminSettings />} />
                        </Route>
                        
                        {/* Catch-all Route */}
                        <Route path="*" element={<NotFound />} />
                      </Routes>
                    </main>
                    <Footer />
                  </div>
                </Router>
              </WishlistProvider>
            </CartProvider>
     </ToastProvider>
    </AuthProvider>
        </LanguageProvider>
      </StoreProvider>
    </ThemeProvider>
  );
}

export default App;
