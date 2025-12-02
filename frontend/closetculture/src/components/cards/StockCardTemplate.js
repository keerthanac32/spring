import {
  Card,
  CardMedia,
  Grid,
  Typography,
  Box,
  Button,
  IconButton,
  Snackbar,
} from "@mui/material";
import MuiAlert from "@mui/material/Alert";
import { useState, useEffect } from "react";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import CircularProgress from "@mui/material/CircularProgress";
import OrderDetailsDialog from "../../pages/product_collection/OrderDetailsDialog";
import { fetchPostDataWithToken } from "../../client/client";

const StockCardTemplate = ({ defaultImg, image, collType, allStock }) => {
  const [selectedImage, setSelectedImage] = useState(defaultImg);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [loading, setLoading] = useState(false);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // Extract unique size and color options
  const uniqueSizes = [...new Set(allStock.map((item) => item.size))];
  const uniqueColors = [...new Set(allStock.map((item) => item.color))];

  useEffect(() => {
    const stock = allStock.find(
      (item) => item.size === selectedSize && item.color === selectedColor
    );
    if (stock) {
      setSelectedImage(image[stock.stockId] || defaultImg);
    } else {
      setSelectedImage(defaultImg);
    }
  }, [selectedSize, selectedColor, allStock]);

  // Quantity Increment/Decrement
  const handleQuantityChange = (type) => {
    if (type === "inc") setQuantity((prev) => prev + 1);
    else if (type === "dec" && quantity > 1) setQuantity((prev) => prev - 1);
  };

  // Add to Cart Handler
  const handleAddToCart = async () => {
    const selectedStock = allStock.find(
      (item) => item.size === selectedSize && item.color === selectedColor
    );

    if (!selectedStock) {
      setSnackbar({
        open: true,
        message: "Please select both size and color.",
        severity: "error",
      });
      return;
    }

    try {
      const res = await fetchPostDataWithToken(
        `/cart/add/${selectedStock.stockId}`,
        {
          quantity: quantity,
        }
      );

      setSnackbar({
        open: true,
        message: "Item added to cart!",
        severity: "success",
      });
    } catch (err) {
      setSnackbar({
        open: true,
        message: err.response?.data || "Something went wrong",
        severity: "error",
      });
    }
  };

  const handleBuyNowSubmit = async (orderDetails) => {
    const selectedStock = allStock.find(
      (item) => item.size === selectedSize && item.color === selectedColor
    );

    if (!selectedStock) {
      setSnackbar({
        open: true,
        message: "Please select both size and color.",
        severity: "error",
      });
      return;
    }

    setLoading(true);
    try {
      const res = await fetchPostDataWithToken(
        `/checkout/order/${selectedStock.stockId}`,
        {
          quantity,
          ...orderDetails,
        }
      );

      setSnackbar({
        open: true,
        message: "Order placed successfully!",
        severity: "success",
      });
    } catch (err) {
      setSnackbar({
        open: true,
        message: err.response?.data || "Order failed. Try again.",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  // Validate if selected size-color combination exists
  const isValidCombination = allStock.some(
    (item) => item.size === selectedSize && item.color === selectedColor
  );

  // Get stock object for selected options
  const selectedStock = allStock.find(
    (item) => item.size === selectedSize && item.color === selectedColor
  );

  return (
    <Grid container sx={{ height: "100vh", px: 6, mt:'-30px' }} spacing={4}>
      {/* LEFT: Card Image Section */}
      <Grid
        item
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flex: 1,
        }}
      >
        <Card
          sx={{
            width: "100%",
            maxWidth: "450px",
            borderRadius: "20px",
            boxShadow: 3,
          }}
        >
          <CardMedia
            component="img"
            height="500px"
            image={selectedImage}
            alt={allStock[0]?.collName}
            sx={{ objectFit: "fit", borderRadius: "20px" }}
          />
        </Card>
      </Grid>

      {/* RIGHT: Details Section */}
      <Grid
        item
        sx={{
          flex: 1,
          display: "flex",
          justifyContent: "flex-start",
          alignItems: "center",
          pl: 8,
        }}
      >
        <Box
          sx={{
            width: "100%",
            maxWidth: "500px",
            display: "flex",
            flexDirection: "column",
            gap: 2,
            mt: -2,
          }}
        >
          {/* Collection Type Label */}
          <Typography
            variant="caption"
            sx={{ color: "orange", fontWeight: "bold" }}
          >
            {collType?.toUpperCase()}
          </Typography>

          {/* Collection Name */}
          <Typography variant="h4" fontWeight="bold">
            {allStock[0]?.collName}
          </Typography>

          {/* Price Display */}
          <Typography variant="h5" fontWeight="bold">
            ₹{selectedStock ? selectedStock.price : allStock[0]?.price}
          </Typography>

          {/* out of stock indicator  */}
          <Typography
            variant="body2"
            color={isValidCombination ? "green" : "red"}
            fontWeight="medium"
            >
            {selectedSize && selectedColor
                ? isValidCombination
                ? "In Stock"
                : "Out of Stock"
                : "Select size and color"}
          </Typography>


          {/* Size Selector */}
          <Box>
            <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
              Select Size:
            </Typography>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              {uniqueSizes.map((size) => (
                <Button
                  key={size}
                  variant={selectedSize === size ? "contained" : "outlined"}
                  color={selectedSize === size ? "warning" : "inherit"}
                  onClick={() => setSelectedSize(size)}
                  sx={{
                    minWidth: "50px",
                    height: "40px",
                    borderRadius: "10px",
                    textTransform: "none",
                    fontWeight: "bold",
                    borderColor: selectedSize === size ? "#ff9800" : "#ccc",
                    transition: "all 0.3s",
                    "&:hover": {
                      backgroundColor:
                        selectedSize === size ? "#fb8c00" : "#f5f5f5",
                    },
                  }}
                >
                  {size}
                </Button>
              ))}
            </Box>
          </Box>

          {/* Color Selector */}
          <Box>
            <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
              Select Color:
            </Typography>
            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                {uniqueColors.map((color) => (
                    <Box
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    sx={{
                        position: "relative",
                        width: 36,
                        height: 36,
                        borderRadius: "50%",
                        backgroundColor: color,
                        border: selectedColor === color ? "3px solid #ff9800" : "2px solid #ccc",
                        boxShadow: selectedColor === color ? "0 0 8px #ff9800" : "none",
                        cursor: "pointer",
                        transition: "0.3s",
                        "&:hover": {
                        transform: "scale(1.1)",
                        },
                    }}
                    >
                    </Box>
                ))}
            </Box>
          </Box>

          <Box sx={{ borderBottom: "1px solid #eee", my: 1 }} />

          {/* Quantity Counter */}
        <Box
            sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
            }}
            >
            <IconButton
                onClick={() => handleQuantityChange("dec")}
                size="small"
                color="warning"
                sx={{
                backgroundColor: "#fff3e0",
                "&:hover": {
                    backgroundColor: "#ffe0b2",
                },
                borderRadius: "8px",
                }}
            >
                <RemoveIcon fontSize="small" />
            </IconButton>

            <Typography
                variant="subtitle1"
                fontWeight="bold"
                sx={{ minWidth: "24px", textAlign: "center" }}
            >
                {quantity}
            </Typography>

            <IconButton
                onClick={() => handleQuantityChange("inc")}
                size="small"
                color="warning"
                sx={{
                backgroundColor: "#fff3e0",
                "&:hover": {
                    backgroundColor: "#ffe0b2",
                },
                borderRadius: "8px",
                }}
            >
                <AddIcon fontSize="small" />
            </IconButton>
        </Box>

          {/* Buttons: Add to Cart & Buy Now */}
          <Box sx={{ display: "flex", gap: 2 }}>
            <Button
                variant="contained"
                color="warning"
                sx={{
                flex: 1,
                textTransform: "none",
                fontWeight: "bold",
                borderRadius: "12px",
                boxShadow: 3,
                transition: "all 0.3s ease-in-out",
                "&:hover": {
                    transform: "scale(1.05)",
                    boxShadow: 6,
                    backgroundColor: "#fb8c00", // Slightly deeper orange
                },
                }}
                onClick={handleAddToCart}
                disabled={!selectedSize || !selectedColor || !isValidCombination}
            >
                Add to cart
            </Button>

            <Button
                variant="outlined"
                color="warning"
                sx={{
                flex: 1,
                textTransform: "none",
                fontWeight: "bold",
                borderRadius: "12px",
                transition: "all 0.3s ease-in-out",
                borderWidth: "2px",
                "&:hover": {
                    transform: "scale(1.05)",
                    borderColor: "#fb8c00",
                    color: "#fb8c00",
                    backgroundColor: "rgba(255, 152, 0, 0.08)", // subtle orange bg
                },
                }}
                disabled={!selectedSize || !selectedColor || !isValidCombination}
                onClick={() => setOpenDialog(true)}
            >
                Buy Now
            </Button>
            </Box>

        </Box>
      </Grid>

      {/* loader here */}
      {loading && (
        <Box
          sx={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(255,255,255,0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 2000,
          }}
        >
          <CircularProgress size={60} color="warning" />
        </Box>
      )}

      {/* orderForm deialog box */}
      <OrderDetailsDialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        onSubmit={handleBuyNowSubmit}
      />

      {/* Snackbar Feedback */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <MuiAlert
          elevation={6}
          severity={snackbar.severity}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </MuiAlert>
      </Snackbar>
    </Grid>
  );
};

export default StockCardTemplate;
