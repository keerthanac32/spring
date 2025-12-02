import { lazy } from 'react';
import {Routes, Route} from 'react-router-dom'

const AdminPage = lazy(() => import('../pages/admin/AdminHome'))
const ManageAccount = lazy(() => import('../pages/admin/manage/ManageAccount'))
const ManageProduct = lazy(() => import('../pages/admin/manage/ManageProduct'))
const ManageCollection = lazy(() => import('../pages/admin/manage/ManageCollection'))
const ManageStock = lazy(() => import('../pages/admin/manage/ManageStock'))

const AdminRoutes = () => {
    return(
    <Routes>
        <Route path='/adminpage' element={<AdminPage />}/>
        <Route path='/manage/account' element={<ManageAccount />}/>
        <Route path='/manage/product' element={<ManageProduct />}/>
        <Route path='/manage/collection' element={<ManageCollection />}/>
        <Route path='/manage/stock' element={<ManageStock />} />
    </Routes>
    );
}

export default AdminRoutes;