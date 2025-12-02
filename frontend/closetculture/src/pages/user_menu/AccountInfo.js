import { Typography, Box, Grid, Paper, Button } from "@mui/material";
import { useEffect } from "react";
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom'
import { useState } from 'react';
import { Buffer } from "buffer";
import { fetchGetDataWithToken, fetchGetDataArrayBufferWithToken } from '../../client/client';
import CartCardTemplate from "../../components/cards/CartCardTemplate";


const AccountInfo = () => {
    const navigate = useNavigate();
    const [accountDetails, setAccountDetails] = useState('');
    const [cartDetails, setCartDetails] = useState([]);
    const [imgLink, setImgLink] = useState({})

    const getImg = async (stockId) => {
            const res = await fetchGetDataArrayBufferWithToken(`/stock/download-img/${stockId}`);
            if(res?.data){
              const imgLink = Buffer.from(res.data,'binary').toString('base64');
              const finalImgLink = "data:image/jpeg;base64,"+imgLink;
              setImgLink((prev) => ({
              ...prev,
              [stockId]: finalImgLink
              }))
            } 
    }

   useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
        navigate('/');
        return;
    }

    const decoded = jwtDecode(token);
    const userId = decoded.accountId;

    const fetchData = async () => {
        try {
        const userResponse = await fetchGetDataWithToken(`/account/view-by-id/${userId}`);
        setAccountDetails(userResponse.data);

        const cartResponse = await fetchGetDataWithToken('/cart/view');
          setCartDetails(cartResponse.data);
        } catch (err) {
          console.error("Error while fetching data:", err.message);
        }
    };

    fetchData();
    }, [navigate]);


     useEffect(() => {
      for(var cartDetail of cartDetails ){
      if(!imgLink[cartDetail.stockId]){
        getImg(cartDetail.stockId);
      }
      }
    },[imgLink, cartDetails])

    return(
    <>
      <Box sx={{ px: 2, py: 4,pt:'96px'}}>
      <Grid container spacing={3} justifyContent="center">
          <Grid item xs={12} sm={6} md={4} lg={3}>
            <Paper
              elevation={4}
              sx={{
                padding: '25px',
                borderRadius: "15px",
                backgroundColor: "#1caee3ff",
                width: {xs:'70%', sm:'60%',md: '450px'},
                mt: '-70px'
              }}
            >
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Account Detail
              </Typography>

              <Typography variant="body1" sx={{ mb: 1 }}>
                <strong>Name:</strong> {accountDetails.name}
              </Typography>

              <Typography variant="body1" sx={{ mb: 1 }}>
                <strong>Email:</strong> {accountDetails.email}
              </Typography>
            </Paper>
          </Grid>
      </Grid>

      {cartDetails.length === 0 ? (
        <Box sx={{ mt: 6, textAlign: 'center' }}>
          <Typography
            variant="h6"
            sx={{
              color: 'gray',
              fontStyle: 'italic',
              mb: 2,
            }}
          >
            You have no items in your cart.
          </Typography>
          <Button
            variant="contained"
            color="primary"
            onClick={() => navigate('/')}
            sx={{
              textTransform: 'none',
              fontWeight: 'bold',
              px: 3,
              py: 1,
              borderRadius: '12px',
            }}
          >
            Continue Shopping
          </Button>
        </Box>
      ) : (
        <>
          <Typography
            variant="h4"
            gutterBottom
            sx={{
              mt: 4,
              mb: '-25px',
              fontFamily: "serif",
              fontSize: "22px",
              fontWeight: "bold",
              textTransform: "uppercase",
              letterSpacing: "0.1rem",
              color: "primary.main",
            }}
          >
            Cart Items in your account 🛒
          </Typography>
          <Grid container spacing={2} sx={{ mt: 4 }}>
            {cartDetails.map((cart) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={cart.stockId}>
                <CartCardTemplate 
                  image={imgLink[cart.stockId] || "/blank.png"}
                  collName={cart.collName}
                  size={cart.size}
                  color={cart.color}
                  price={cart.price}
                  quantity={cart.quantity}
                />
              </Grid>
            ))}
          </Grid>
      </>
)}

    </Box>
    </>
    );
}

export default AccountInfo;