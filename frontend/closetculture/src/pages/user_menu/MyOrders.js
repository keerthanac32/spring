import { useState, useEffect } from 'react';
import { Grid, Paper, Typography, Button, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import CancelIcon from '@mui/icons-material/Cancel';
import Snackbar from '@mui/material/Snackbar';
import MuiAlert from '@mui/material/Alert';
import { fetchGetDataWithToken, fetchDeleteDataWithToken } from '../../client/client';


const MyOrders = () => {
    const [myOrders, setMyOrders] = useState([]);
    const [openConfirm, setOpenConfirm] = useState(false);
    const [selectedOrderId, setSelectedOrderId] = useState(null);
    const [snackOpen, setSnackOpen] = useState(false);

    const fetchOrders = async () => {
        try {
            const response = await fetchGetDataWithToken('/checkout/view');
            setMyOrders(response.data);
        } catch (err) {
            console.error("Failed to fetch orders:", err);
        }
    };


   useEffect(() => {
    fetchOrders();
   }, []);

    const confirmCancel = (ordId) => {
        setSelectedOrderId(ordId);
        setOpenConfirm(true);
    };

    const handleConfirmCancel = async () => {
        try {
            const res = await fetchDeleteDataWithToken(`/checkout/cancel/${selectedOrderId}`);
            console.log("Order cancelled:", res.data);
            setOpenConfirm(false);
            setSelectedOrderId(null);
            setSnackOpen(true);
            await fetchOrders();
        } catch (err) {
            console.log("Cancel Order Error:", err.message);
        }
    };

    return(
        <>
        <Typography
        variant="h4"
        gutterBottom
        sx={{
          mt: 4,
          fontFamily: "serif",
          textAlign:'center',
          fontSize: "22px",
          fontWeight: "bold",
          textTransform: "uppercase",
          letterSpacing: "0.1rem",
          color: "#094b92ff",
        }}>Your Orders 🛍️</Typography>

        <Grid>
            {myOrders.length === 0 ? (
                <Typography
                sx={{
                    mt: 5,
                    fontSize: "20px",
                    textAlign: "center",
                    fontStyle: "italic",
                    color: "gray"
                }}
                >
                You have no orders yet.
                </Typography>
            ) : (
                myOrders.map((order) => (
                <Grid key={order.ordId} sx={{ p: '20px' }}>
                    <Paper 
                    elevation={10} 
                    sx={{
                        border: '1px solid black',
                        p: '20px',
                        borderRadius: '20px',
                        transition: '0.3s ease',
                        '&:hover': {
                        bgcolor: '#f0f0f0',
                        boxShadow: 6,
                        transform: 'scale(1.02)', 
                        },
                    }}
                    >
                    <Typography>Your Order Id: {order.ordId}</Typography>
                    <Typography>Item Name: {order.collName}</Typography>
                    <Typography>Quantity: {order.quantity}</Typography>
                    <Typography>Delivery At: {order.deliveryAt}</Typography>
                    <Button
                        variant="outlined"
                        startIcon={<CancelIcon />}
                        color="error"
                        onClick={() => confirmCancel(order.ordId)}
                        sx={{
                        mt: 1,
                        textTransform: "none",
                        borderColor: '#f44336',
                        color: '#f44336',
                        fontWeight: 'bold',
                        borderRadius: '12px',
                        px: 2.5,
                        py: 0.5,
                        transition: 'all 0.2s ease-in-out',
                        '&:hover': {
                            backgroundColor: '#f44336',
                            color: 'white',
                            borderColor: '#f44336',
                        },
                        }}
                    >
                        Cancel Order
                    </Button>
                    </Paper>
                </Grid>
                ))
            )}
            </Grid>


        {/* cancel order dialog */}
        <Dialog open={openConfirm} onClose={() => setOpenConfirm(false)}>
        <DialogTitle>Cancel Order</DialogTitle>
        <DialogContent>
            <Typography>Are you sure you want to cancel this order?</Typography>
        </DialogContent>
        <DialogActions>
            <Button onClick={() => setOpenConfirm(false)}>No</Button>
            <Button onClick={handleConfirmCancel} color="error" variant="contained">Yes, Cancel</Button>
        </DialogActions>
        </Dialog>

        {/* snackbar */}
        <Snackbar
            open={snackOpen}
            autoHideDuration={3000}
            onClose={() => setSnackOpen(false)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
            <MuiAlert
                onClose={() => setSnackOpen(false)}
                severity="success"
                elevation={6}
            >
                Your order has been canceled.
            </MuiAlert>
        </Snackbar>

        </>
    );
}

export default MyOrders;