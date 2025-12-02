import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Stack,
  Tooltip,
} from '@mui/material';

import Snackbar from '@mui/material/Snackbar';
import MuiAlert from '@mui/material/Alert';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import RefreshIcon from '@mui/icons-material/Refresh';
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';
import Header from '../../../components/layout/Header';
import Footer from '../../../components/layout/Footer';

import { fetchGetDataWithToken, fetchDeleteDataWithToken, fetchPutDataWithToken, fetchPostDataWithToken } from '../../../client/client';

const ProductTable = () => {
  const [products, setProducts] = useState([]);
  const [searchId, setSearchId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [snackbar, setSnackbar] = useState({
  open: false,
  message: '',
  severity: 'success',
  });

  const navigate = useNavigate();
  const [openDialog, setOpenDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [openEdit, setOpenEdit] = useState(false);
  const [editProduct, setEditProduct] = useState(null);

  const Alert = React.forwardRef(function Alert(props, ref) {
        return <MuiAlert elevation={6} ref={ref} {...props} />;
  });

  const fetchProductsData = async () => {
    try{
    const response = await fetchGetDataWithToken('/product/view-all')
    if(response?.data){
      setProducts(response.data);
      setFilteredProducts(response.data);
    }
    }catch(err){
      console.log("Error while getting products in manage product:", err.response.data)
      setSnackbar({ open:true, message:err.response.data, severity:'warning'} )
    }
  };

  useEffect(() => {
    if(localStorage.getItem('token') != null){
      const token = localStorage.getItem('token');
      const decodedToken = jwtDecode(token);
      const scope = decodedToken.scope;
      if(!scope?.includes('ADMIN')){
        navigate('/')
      }
      fetchProductsData();
    }else{
      navigate('/');
    }    
  }, [navigate]);

  const handleSearchById = async () => {
    if (!searchId) return;
    try {
      const response = await fetchGetDataWithToken(`/product/view-by/${searchId}`);
      setFilteredProducts([response.data]);
    } catch (error) {
      console.error("Error fetching product:", error);
      setFilteredProducts([]);
    }
  };

  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    const filtered = products.filter(
      (product) =>
        product.prodName.toLowerCase().includes(term) ||
        product.priceRange.toLowerCase().includes(term)
    );
    setFilteredProducts(filtered);
  };

  const handleDelete = (id) => {
    setDeleteId(id);
    setOpenDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (deleteId) {
      await fetchDeleteDataWithToken(`/product/delete/${deleteId}`)
        .then(() => {
            showSnackbar('Product deleted successfully', 'info')
            fetchProductsData();
        })
        .catch((err) => {
            console.log("Error while deleting product:", err.message)
            showSnackbar(`Product deletion failed: ${err.messsage}`, 'info')
        });
        setOpenDialog(false);
        setDeleteId(null);
    }
  };

  const handleCancelDelete = () => {
    setOpenDialog(false);
    setDeleteId(null);
  };

  const handleSaveEdit = async () => {
    if (editProduct.prodId) {
      const productId = editProduct.prodId;
      const payload = {prodName : editProduct.prodName, priceRange : editProduct.priceRange}
      await fetchPutDataWithToken(`/product/update/${productId}`, payload)
        .then(() => {
            showSnackbar('Product updated successfully', 'success')
            fetchProductsData();
        })
        .catch((err) => {
            showSnackbar(`Product updation failed: ${err.message}`, 'error')
        })
    }else{
      const payload = {prodName: editProduct.prodName, priceRange: editProduct.priceRange}
      await fetchPostDataWithToken(`/product/add`, payload)
        .then(() => {
          showSnackbar('Product added successfully', 'success')
          fetchProductsData();
        })
        .catch((err) => {
          showSnackbar(`Product updation failed: ${err.message}`, 'info')
        })
    }
    setOpenEdit(false);
    setEditProduct(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditProduct((prev) => ({ ...prev, [name]: value }));
  };

  const handleRefresh = () => {
    fetchProductsData();
  };

  const handleAddProduct = () => {
    setEditProduct({ prodName: '', priceRange: '' });
    setOpenEdit(true);
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = (_, reason) => {
  if (reason === 'clickaway') return;
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <>
    <Header />
    <Box sx={{ p: 4, bgcolor: '#f0f2f5', color: '#000', minHeight: '100vh' }}>
      <Typography variant="h4" gutterBottom fontWeight={600}>
        Manage Products
      </Typography>

      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
          <Tooltip title="Refresh Products">
            <IconButton onClick={handleRefresh} sx={{ color: '#1976d2' }}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>

          <TextField
            label="Search"
            variant="outlined"
            value={searchTerm}
            onChange={handleSearch}
            size="small"
            sx={{ flex: 1 }}
          />

          <TextField
            label="Search by ID"
            size="small"
            variant="outlined"
            type="number"
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSearchById();
            }}
            sx={{ width: 200 }}
          />
        </Stack>
      </Paper>

      <TableContainer component={Paper} elevation={3}>
        <Table>
          <TableHead sx={{ bgcolor: '#1976d2' }}>
            <TableRow>
              {['ID', 'Product Name', 'Price Range', 'Actions'].map((col) => (
                <TableCell
                    key={col}
                    sx={{
                        color: '#fff',
                        fontWeight: 'bold',
                        textAlign: col === 'Actions' ? 'center' : 'left',
                    }}
                    >
                    {col}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredProducts.map((product) => (
              <TableRow
                key={product.prodId}
                hover
                sx={{
                  transition: 'background-color 0.2s ease',
                  '&:hover': { backgroundColor: '#f9f9f9' },
                }}
              >
                <TableCell>{product.prodId}</TableCell>
                <TableCell>{product.prodName}</TableCell>
                <TableCell>{product.priceRange}</TableCell>
                <TableCell align="center">
                    <Stack direction="row" spacing={1} justifyContent="center">
                        <Tooltip title="Edit">
                        <IconButton
                            onClick={() => {
                            setEditProduct({ ...product });
                            setOpenEdit(true);
                            }}
                            sx={{ color: '#0288d1' }}
                        >
                            <EditIcon />
                        </IconButton>
                        </Tooltip>

                        <Tooltip title="Delete">
                        <IconButton
                            onClick={() => handleDelete(product.prodId)}
                            sx={{ color: '#e53935' }}
                        >
                            <DeleteIcon />
                        </IconButton>
                        </Tooltip>
                    </Stack>
                </TableCell>
              </TableRow>
            ))}
            {filteredProducts.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} sx={{ textAlign: 'center', color: '#888' }}>
                  No products found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add Product Button */}
      <Button
        fullWidth
        variant="contained"
        color="primary"
        sx={{ mt: 3 }}
        onClick={handleAddProduct}
      >
        Add Product
      </Button>

      {/* Delete Dialog */}
      <Dialog open={openDialog} onClose={handleCancelDelete} PaperProps={{ sx: { bgcolor: '#fff' } }}>
        <DialogTitle sx={{ color: '#000' }}>Delete Product</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: '#000' }}>
            Are you sure you want to delete this product? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelDelete} color="inherit">
            Cancel
          </Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit/Add Product Dialog */}
      <Dialog open={openEdit} onClose={() => setOpenEdit(false)} PaperProps={{ sx: { bgcolor: '#fff' } }}>
        <DialogTitle sx={{ color: '#000' }}>
          {editProduct?.prodId ? 'Edit Product' : 'Add Product'}
        </DialogTitle>
        <DialogContent>
          <TextField
            label="Product Name"
            variant="outlined"
            fullWidth
            name="prodName" 
            value={editProduct?.prodName || ''}
            onChange={handleChange}
            sx={{ mb: 2 }}
          />
          <TextField
            label="Price Range"
            variant="outlined"
            fullWidth
            name="priceRange"
            value={editProduct?.priceRange || ''}
            onChange={handleChange}
            sx={{ mb: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEdit(false)} color="inherit">
            Cancel
          </Button>
          <Button onClick={handleSaveEdit} variant="contained" color="primary">
            Save
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
            {snackbar.message}
        </Alert>
        </Snackbar>
    </Box>
    <Footer />
    </>
  );
};

export default ProductTable;
