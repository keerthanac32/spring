import { lazy } from "react"
import { Route, Routes } from "react-router-dom"

const Register = lazy(() => import('../pages/authentication/Register'))
const Login = lazy(() => import('../pages/authentication/Login'))
const Logout = lazy(() => import('../pages/authentication/Logout'))
const ForgetPassword = lazy(() => import('../pages/authentication/ForgetPassword'))

const AuthRoutes = () => {
    return (
    <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/logout" element={<Logout />} />
        <Route path="/forget-password" element={<ForgetPassword />} />
    </Routes>
    );
}

export default AuthRoutes;