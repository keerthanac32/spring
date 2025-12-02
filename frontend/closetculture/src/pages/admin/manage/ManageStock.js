import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, IconButton, Button, Dialog, DialogActions, DialogContent, DialogTitle,
  TextField, Stack, Tooltip, Snackbar
} from '@mui/material';

import MuiAlert from '@mui/material/Alert';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import RefreshIcon from '@mui/icons-material/Refresh';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import ImageIcon from '@mui/icons-material/Image';

import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';
import Header from '../../../components/layout/Header';
import Footer from '../../../components/layout/Footer';

import {
  fetchGetDataWithToken, fetchDeleteDataWithToken,
  fetchPutDataWithToken, fetchPostDataWithToken,
  fetchPostImageDataWithToken, fetchGetDataArrayBufferWithToken
} from '../../../client/client';

const StockTable = () => {
  const navigate = useNavigate();
  const [stocks, setStocks] = useState([]);
  const [searchId, setSearchId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredStocks, setFilteredStocks] = useState([]);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [uploadStockId, setUploadStockId] = useState(null);
  const [previewImageOpen, setPreviewImageOpen] = useState(false);
  const [previewImageUrl, setPreviewImageUrl] = useState('');

  const [openDialog, setOpenDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [openEdit, setOpenEdit] = useState(false);
  const [editStock, setEditStock] = useState(null);

  const Alert = React.forwardRef(function Alert(props, ref) {
    return <MuiAlert elevation={6} ref={ref} {...props} />;
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const decodedToken = jwtDecode(token);
      if (!decodedToken.scope?.includes('ADMIN')) navigate('/');
      fetchStocksData();
    } else {
      navigate('/');
    }
  }, [navigate]);

  const fetchStocksData = async () => {
    try{
      const response = await fetchGetDataWithToken('/stock/view-all');
      if(response?.data){
        setStocks(response.data);
        setFilteredStocks(response.data);
      }
    }catch(err){
      console.log("Error while getting Stocks in manage stocks:", err.response.data)
      setSnackbar({ open:true, message:err.response.data, severity:'warning'} )
    }
  };

  const handleSearchById = async () => {
    if (!searchId) return;
    try {
      const response = await fetchGetDataWithToken(`/stock/view-by/${searchId}`);
      setFilteredStocks(response.data);
    } catch {
      setFilteredStocks([]);
    }
  };

  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    const filtered = stocks.filter(
        (s) =>
        s.size?.toLowerCase().includes(term) ||
        s.color?.toLowerCase().includes(term)
    );
    setFilteredStocks(filtered);
    };

  const handleDelete = (id) => {
    setDeleteId(id);
    setOpenDialog(true);
  };

  const handleConfirmDelete = async () => {
    try {
      await fetchDeleteDataWithToken(`/stock/delete/${deleteId}`);
      showSnackbar('Stock deleted successfully', 'info');
      fetchStocksData();
    } catch (err) {
      showSnackbar(`Deletion failed: ${err.message}`, 'error');
    }
    setOpenDialog(false);
    setDeleteId(null);
  };

  const handleSaveEdit = async () => {
    const payload = {
      size: editStock.size,
      color: editStock.color,
      price: editStock.price,
      stock: editStock.stock,
      collId: editStock.collId
    };

    try {
      if (editStock.stockId) {
        await fetchPutDataWithToken(`/stock/update/${editStock.stockId}`, payload);
        showSnackbar('Stock updated successfully', 'success');
      } else {
        await fetchPostDataWithToken(`/stock/add/${editStock.collId}`, payload);
        showSnackbar('Stock added successfully', 'success');
      }
      fetchStocksData();
    } catch (err) {
      showSnackbar(`Operation failed: ${err.message}`, 'error');
    }

    setOpenEdit(false);
    setEditStock(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditStock((prev) => ({ ...prev, [name]: value }));
  };

  const handleRefresh = () => {
    fetchStocksData();
    setSearchId('');
  };

  const handleAddStock = () => {
    setEditStock({ size: '', color: '', price: '', stock: '', collId: '' });
    setOpenEdit(true);
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = (_, reason) => {
    if (reason === 'clickaway') return;
    setSnackbar({ ...snackbar, open: false });
  };

  const handleUploadImage = async () => {
    if (!selectedImage || !uploadStockId) return;

    try {
      await fetchPostImageDataWithToken(`/stock/upload-img/${uploadStockId}`, selectedImage);
      showSnackbar('Image uploaded successfully', 'success');
      setUploadDialogOpen(false);
      setSelectedImage(null);
    } catch {
      showSnackbar('Image upload failed', 'error');
    }
  };

  const handleShowImage = async (stockId) => {
    try {
      const res = await fetchGetDataArrayBufferWithToken(`/stock/download-img/${stockId}`);
      const blob = new Blob([res.data], { type: res.headers['content-type'] || 'image/jpeg' });
      setPreviewImageUrl(URL.createObjectURL(blob));
      setPreviewImageOpen(true);
    } catch {
      showSnackbar('Image not found for this stock', 'info');
    }
  };

  return (
    <>
    <Header />
    <Box sx={{ p: 4, bgcolor: '#f0f2f5', minHeight: '100vh' }}>
      <Typography variant="h4" gutterBottom fontWeight={600}>Manage Stocks</Typography>

      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
          <Tooltip title="Refresh Stocks">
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
            label="Search by Collection ID"
            size="small"
            variant="outlined"
            type="number"
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearchById()}
            sx={{ width: 220 }}
           />
        </Stack>
      </Paper>

      <TableContainer component={Paper} elevation={3}>
        <Table>
          <TableHead sx={{ bgcolor: '#1976d2' }}>
            <TableRow>
              {['Stock ID', 'Size', 'Colour', 'Price', 'Stock','Collection ID', 'Actions'].map((col) => (
                <TableCell key={col} sx={{ color: '#fff', fontWeight: 'bold', textAlign: col === 'Actions' ? 'center' : 'left' }}>
                  {col}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredStocks.map((stock) => (
              <TableRow key={stock.stockId} hover>
                <TableCell>{stock.stockId}</TableCell>
                <TableCell>{stock.size}</TableCell>
                <TableCell>{stock.color}</TableCell>
                <TableCell>{stock.price}</TableCell>
                <TableCell>{stock.stock}</TableCell>
                <TableCell>{stock.collId}</TableCell>
                <TableCell align="center">
                  <Stack direction="row" spacing={1} justifyContent="center">
                    <Tooltip title="Edit">
                      <IconButton onClick={() => { setEditStock({ ...stock }); setOpenEdit(true); }} sx={{ color: '#0288d1' }}>
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton onClick={() => handleDelete(stock.stockId)} sx={{ color: '#e53935' }}>
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Upload Image">
                      <IconButton onClick={() => {
                        setUploadDialogOpen(true);
                        setUploadStockId(stock.stockId);
                      }} sx={{ color: '#6d4c41' }}>
                        <CloudUploadIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Show Image">
                      <IconButton sx={{ color: '#43a047' }} onClick={() => handleShowImage(stock.stockId)}>
                        <ImageIcon />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
            {filteredStocks.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} sx={{ textAlign: 'center', color: '#888' }}>
                  No stocks found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Button fullWidth variant="contained" color="primary" sx={{ mt: 3 }} onClick={handleAddStock}>Add Stock</Button>

      {/* Delete Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>Delete Stock</DialogTitle>
        <DialogContent><Typography>Are you sure you want to delete this stock?</Typography></DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained">Delete</Button>
        </DialogActions>
      </Dialog>

      {/* Add/Edit Dialog */}
      <Dialog open={openEdit} onClose={() => setOpenEdit(false)}>
        <DialogTitle>{editStock?.stockId ? 'Edit Stock' : 'Add Stock'}</DialogTitle>
        <DialogContent>
          <TextField label="Size" fullWidth name="size" value={editStock?.size || ''} onChange={handleChange} sx={{ mb: 2 }} />
          <TextField label="Color" fullWidth name="color" value={editStock?.color || ''} onChange={handleChange} sx={{ mb: 2 }} />
          <TextField label="Price" fullWidth name="price" type="number" value={editStock?.price || ''} onChange={handleChange} sx={{ mb: 2 }} />
          <TextField label="Stock" fullWidth name="stock" type="number" value={editStock?.stock || ''} onChange={handleChange} sx={{ mb: 2 }} />
          <TextField label="Collection ID" fullWidth name="collId" value={editStock?.collId || ''} onChange={handleChange} sx={{ mb: 2 }} type="number" />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEdit(false)}>Cancel</Button>
          <Button onClick={handleSaveEdit} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>

      {/* Upload Image Dialog */}
      <Dialog open={uploadDialogOpen} onClose={() => setUploadDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Upload Stock Image</DialogTitle>
        <DialogContent>
          <Box
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files[0];
              if (file?.type.startsWith('image/')) setSelectedImage(file);
            }}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => document.getElementById('fileInput').click()}
            sx={{
              border: '2px dashed #ccc', borderRadius: 2, padding: 4,
              textAlign: 'center', cursor: 'pointer', bgcolor: '#fafafa'
            }}
          >
            <input
              id="fileInput"
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) setSelectedImage(file);
              }}
            />
            {selectedImage ? (
              <Box>
                <Typography variant="subtitle1">{selectedImage.name}</Typography>
                <Box mt={2}>
                  <img src={URL.createObjectURL(selectedImage)} alt="Preview" style={{ maxWidth: '100%', maxHeight: 200 }} />
                </Box>
              </Box>
            ) : (
              <Typography variant="body1" color="textSecondary">Drag and drop or click to select an image</Typography>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setSelectedImage(null); setUploadDialogOpen(false); }}>Cancel</Button>
          <Button variant="contained" disabled={!selectedImage} onClick={handleUploadImage}>Upload</Button>
        </DialogActions>
      </Dialog>

      {/* Image Preview Dialog */}
      <Dialog open={previewImageOpen} onClose={() => {
        URL.revokeObjectURL(previewImageUrl);
        setPreviewImageOpen(false);
        setPreviewImageUrl('');
      }} maxWidth="sm" fullWidth>
        <DialogTitle>Stock Image Preview</DialogTitle>
        <DialogContent>
          {previewImageUrl ? (
            <Box sx={{ textAlign: 'center' }}>
              <img src={previewImageUrl} alt="Stock" style={{ maxWidth: '100%', maxHeight: 400, objectFit: 'contain' }} />
            </Box>
          ) : <Typography>No image available</Typography>}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            URL.revokeObjectURL(previewImageUrl);
            setPreviewImageOpen(false);
            setPreviewImageUrl('');
          }}>Close</Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
    <Footer />
    </>
  );
};

export default StockTable;
