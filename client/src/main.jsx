import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AppProvider } from './context/AppContext';
import { Shell, AdminLayout, Protected } from './layouts/layouts';
import Landing from './pages/Landing';
import Auth from './pages/Auth';
import { Catalogue, ProductDetail } from './pages/Products';
import Recommend from './pages/Recommend';
import Hamper from './pages/Hamper';
import { QuotationList, QuotationDetail } from './pages/Quotations';
import { Checkout, OrderList } from './pages/Orders';
import { Overview, ManageProducts, Customers, ManageQuotations, ManageOrders } from './pages/Admin';
import { Empty } from './components/ui';
import './index.css';

const guard = (el) => <Protected>{el}</Protected>;
ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter><AppProvider><Toaster />
    <Routes>
      <Route element={<Shell />}>
        <Route index element={<Landing />} />
        <Route path="login" element={<Auth mode="login" />} />
        <Route path="register" element={<Auth mode="register" />} />
        <Route path="products" element={<Catalogue />} />
        <Route path="products/:id" element={<ProductDetail />} />
        <Route path="recommend" element={guard(<Recommend />)} />
        <Route path="hamper" element={<Hamper />} />
        <Route path="quotations" element={guard(<QuotationList />)} />
        <Route path="quotations/:id" element={guard(<QuotationDetail />)} />
        <Route path="checkout/:id" element={guard(<Checkout />)} />
        <Route path="orders" element={guard(<OrderList />)} />
        <Route path="*" element={<div className="page"><Empty text="Page not found." to="/" cta="Go home" /></div>} />
      </Route>
      <Route path="admin" element={<Protected role="admin"><AdminLayout /></Protected>}>
        <Route index element={<Overview />} />
        <Route path="products" element={<ManageProducts />} />
        <Route path="customers" element={<Customers />} />
        <Route path="quotations" element={<ManageQuotations />} />
        <Route path="orders" element={<ManageOrders />} />
      </Route>
    </Routes>
  </AppProvider></BrowserRouter>
);
