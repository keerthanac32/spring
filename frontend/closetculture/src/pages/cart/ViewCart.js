import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Buffer } from "buffer";

import {
  fetchDeleteDataWithToken,
  fetchGetDataArrayBufferWithToken,
  fetchGetDataWithToken,
  fetchPostDataWithToken,
  fetchPutDataWithToken,
} from "../../client/client";

import Header from "../../components/layout/Header";
import CartCardTemplate from "../../components/cards/CartCardTemplate";

import { Box, Button, Grid, Typography, IconButton } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import ArrowCircleUpOutlinedIcon from "@mui/icons-material/ArrowCircleUpOutlined";
import ArrowCircleDownOutlinedIcon from "@mui/icons-material/ArrowCircleDownOutlined";
import Footer from "../../components/layout/Footer";

const ViewCart = () => {
  const navigate = useNavigate();
  const [cartDetails, setCartDetails] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [imgLink, setImgLink] = useState({});
  const [isChanged, setIsChanged] = useState(false);

  const getCartImg = async (stockId) => {
    try {
      const res = await fetchGetDataArrayBufferWithToken(
        `/stock/download-img/${stockId}`
      );
      const imgLink = Buffer.from(res.data, "binary").toString("base64");
      const finalImgLink = "data:image/jpeg;base64," + imgLink;
      setImgLink((prevVal) => ({
        ...prevVal,
        [stockId]: finalImgLink,
      }));
    } catch (err) {
      console.log(
        "Error while Getting Stock Image Data in StockViewAll.js:",
        err.message
      );
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
    }

    const getCartDetails = async () => {
      try {
        const res = await fetchGetDataWithToken(`/cart/view`);
        console.log("Cart Items Taken:", res.data);
        setCartDetails(res.data);
      } catch (err) {
        console.log(
          "Error while getting Cart items in AccountInfo.js",
          err.message
        );
      }
    };
    getCartDetails();
    setIsChanged(true)
  }, [isChanged]);

  useEffect(() => {
    let tot = 0;

    for (var cartDetail of cartDetails) {
      if (!imgLink[cartDetail.stockId]) {
        getCartImg(cartDetail.stockId);
      }
      tot += Number(cartDetail.price) * cartDetail.quantity ;
    }
    setTotalPrice(tot);
  }, [cartDetails]);

  const handleDeleteCartItem = async (stockId) => {
    try {
      const res = await fetchDeleteDataWithToken(`/cart/remove/${stockId}`);
      window.location.reload();
      console.log(res.data);
    } catch (err) {
      console.log("Error on removing cart", err.message);
    }
  };

  const handleClearCart = () => {
    try {
      const res = fetchDeleteDataWithToken("/cart/delete");
      window.location.reload();
      console.log(res.data);
    } catch (err) {
      console.log("Error while clearing cart:", err.message);
    }
  };

  const handleQuantity = async (stockId, qty) => {
    try{
        const res = await fetchPutDataWithToken(`/cart/add-quantity/${stockId}`, {quantity: qty,})
        setIsChanged(false)
        console.log(res.data)
    }catch(err){
        console.log("Error while increasing quantity", err.message)
    }
  }

  return (
    <Box sx={{ backgroundColor: "#f0f8ff" }}>
      <Box position="fixed" sx={{ zIndex: 1, width: "100%" }}>
        <Header />
      </Box>

      <Box sx={{ p: "30px", pt: 10, display: "flex", flexWrap: "nowrap" }}>
        {/*Left Side Cart Items */}
        <Box
          sx={{
            // border:'1px solid black',
            display: "flex",
            flexWrap: "wrap",
            flex: 3 /** if we give flex:val it checks for its parent width for taking a space part,here 3 means 75% and below the total price have flex:25%.,ipdi thaan idhuku namma space ah pirichu kudukurom */,
            gap: 2,
            maxHeight: "710px",
            overflowY: "auto",
            pl: "30px",
          }}
        >
          <Typography
            variant="h6"
            sx={{ mt: "30px", fontWeight: "bold", fontFamily: "serif" }}
          >
            CART ITEMS IN YOUR ACCOUNT 🛒:
          </Typography>

          <Grid
            container
            sx={{
              px: "10px",
              mt: "20px",
              display: "flex",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            {cartDetails.length === 0 ? (
              <Typography sx={{ mt: "15px" }}>No Items You Added;</Typography>
            ) : (
              cartDetails.map((cart) => (
                <Grid item key={cart.stockId} sx={{ position: "relative" }}>
                  <Box
                    sx={{
                      position: "relative",
                      "&:hover .delete-btn": { opacity: 1 }, // show on hover
                    }}
                  >
                    {/* Floating Delete Icon */}
                    <Box
                      className="delete-btn"
                      sx={{
                        position: "absolute",
                        top: 8,
                        right: 8,
                        backgroundColor: "white",
                        borderRadius: "50%",
                        boxShadow: 2,
                        zIndex: 3,
                        opacity: 0, // hidden by default
                        transition: "opacity 0.3s",
                        pointerEvents: "auto",
                      }}
                    >
                      <IconButton
                        onClick={() => handleDeleteCartItem(cart.stockId)}
                        size="small"
                        sx={{ color: "red" }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>

                    {/* Card Content */}
                    <Box sx={{ position: "relative", width: "fit-content" }}>
                      <CartCardTemplate
                        image={imgLink[cart.stockId]}
                        collName={cart.collName}
                        size={cart.size}
                        color={cart.color}
                        price={cart.price}
                        quantity={cart.quantity}
                      />

                      {cart.stock === 0 && (
                        <Box
                        sx={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: "240px",
                          height: "100%",
                          backdropFilter: "blur(2px)",
                          bgcolor: "rgba(255, 255, 255, 0.45)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          borderRadius: "50px",
                          border:'1px solid black',
                          zIndex: 2
                        }}
                      >
                        <Typography
                          sx={{
                            fontSize: "1.2rem",
                            fontWeight: "bold",
                            color: "red",
                            textShadow: "1px 1px white",
                          }}
                        >
                          ❌ No Stock Available
                        </Typography>
                      </Box>
                      )}
                    </Box>

                    {/* quantity controller */}
                    <Box
                      sx={{
                        position: "absolute",
                        bottom: 12,
                        right: 20,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 0.01,
                        backgroundColor: "#ffffff5f",
                        borderRadius: 3,
                        p: 0.2,
                      }}
                    >
                      <IconButton
                        onClick={() => handleQuantity(cart.stockId, cart.quantity + 1)}
                        size="small"
                        sx={{ p: "1px" }}
                      >
                        <ArrowCircleUpOutlinedIcon fontSize="medium" />
                      </IconButton>

                      <IconButton
                        onClick={() => handleQuantity(cart.stockId, cart.quantity - 1)}
                        size="small"
                        sx={{ p: "1px" }}
                        disabled={cart.quantity === 1}
                      >
                        <ArrowCircleDownOutlinedIcon fontSize="medium" />
                      </IconButton>
                    </Box>
                  </Box>
                </Grid>
              ))
            )}
          </Grid>
        </Box>

        {/*Right Side Price box Items */}
        <Box
          sx={{
            flex: 1,
            pt: "20px",
          }}
        >
          <Typography
            sx={{
              fontFamily: "-moz-initial",
              fontWeight: "bold",
              fontSize: "2rem",
              ml: "10px",
              mb: "30px",
            }}
          >
            Price Summary
          </Typography>
          <Typography
            sx={{
              fontFamily: "serif",
              fontWeight: "bold",
              ml: "20px",
            }}
          >
            {" "}
            Total Items : {cartDetails.length}
          </Typography>
          <Typography
            sx={{
              mt: "20px",
              fontFamily: "serif",
              fontWeight: "bold",
              ml: "20px",
            }}
          >
            {" "}
            Total Price : {totalPrice}{" "}
          </Typography>

          <Button
            variant="contained"
            color="primary"
            sx={{ mt: "40px", ml: "75px" }}
            onClick={() => navigate("/ordercart")}
            disabled={cartDetails.length === 0}
          >
            Place All Cart Item 🛒
          </Button>
          <Button
            variant="outlined"
            color="error"
            sx={{ mt: "20px", ml: "75px" }}
            onClick={handleClearCart}
          >
            Clear Entire Cart 🧹
          </Button>
        </Box>
      </Box>
      <Footer />
    </Box>
  );
};

export default ViewCart;
