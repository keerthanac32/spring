import { useEffect } from "react";
import AdminCardTemplate from "../../components/cards/AdminCardTemplate"
import { Box, Typography } from "@mui/material";
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from "react-router-dom";
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';


const adminCards = [
  {
    key: 1,
    name: "ACCOUNT",
    img: "/account.jpg",
    opertaions: {
      viewById: "view Account",
      ViewAllAccounts : "view all Acconts",
      deleteById: "delete Account",
    },
    link:'/manage/account'
  },
  {
    key: 2,
    name: "PRODUCTS",
    img: "product.jpg",
    opertaions: {
      add: "add Product",
      updateById: "update Product",
      deleteById: "delete Product",
    },
    link:'/manage/product'
  },
  {
    key: 3,
    name: "COLLECTIONS",
    img: "collections.jpg",
    opertaions: {
      add: "add Collection",
      viewAll: "view all Collection",
      updateById: "update Collection",
      uploadImg:"upload image to a Collection",
      deleteById: "delete Collection",
    },
    link:'/manage/collection'
  },
  {
    key: 4,
    name: "Stock",
    img: "stock.jpg",
    opertaions: {
      add: "add Stock",
      updateById: "update stack",
      uploadImg:"upload image to a Stock",
      viewAll: "view all Stock",
      deleteById: "delete Collection",
    },
    link:'/manage/stock'
  }
];

const AdminHome = () => {

  const navigate = useNavigate(); 

  useEffect(() => {
    if(localStorage.getItem('token') != null){
      const token = localStorage.getItem('token');
      const decodedToken = jwtDecode(token);
      const scope = decodedToken.scope;
      if(!scope?.includes('ADMIN')){
        navigate('/')
      }
    }else{
      navigate('/');
    }

  },[navigate])

  return (
    <>
    <Header />
    <Box>
      <Typography
        variant="h4"
        gutterBottom
        sx={{
          mt: 4,
          textAlign: "center",
          fontFamily: "serif",
          fontSize: "34px",
          fontWeight: "bold",
          textTransform: "uppercase",
          letterSpacing: "0.1rem",
          mb: 1,
          color: "primary.main",
        }}
      >
        Operations
      </Typography>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 2,
          px: 2,
        }}
      >
        {adminCards.map((opt) => (
          <AdminCardTemplate
            key={opt.key}
            image={opt.img || "/blank.png"}
            collName={opt.name}
            opertaions={opt.opertaions}
            link={opt.link}
          />
        ))}
      </Box>
    </Box>
    <Footer />
    </>
  );
  
};

export default AdminHome;
