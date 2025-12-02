import React, { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';

const Home = lazy(() => import('../pages/Home'));
const Profile = lazy(() => import('../pages/user_menu/Profile'));
const ViewCart = lazy(() => import('../pages/cart/ViewCart'));
const OrderCart = lazy(() => import('../pages/cart/OrderViaCart'));
const CollByProd = lazy(() => import('../pages/product_collection/CollByProd'));
const StockByColl = lazy(() => import('../pages/product_collection/StockByColl'));

const MainRoutes = () => {
    return(
        <Routes>
            <Route path='/' element={<Home />} />
            <Route path='/profile' element={<Profile />} />
            <Route path='/viewcart' element={<ViewCart />} />
            <Route path='/ordercart' element={<OrderCart />} />
            <Route path='/collection' element={<CollByProd />} />
            <Route path='/stock' element={<StockByColl />} />
        </Routes>
    );
};

export default MainRoutes;