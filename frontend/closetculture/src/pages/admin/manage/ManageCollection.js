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
  fetchPostImageDataWithToken, fetchGetDataWithArrayBuffer
} from '../../../client/client';

const CollectionTable = () => {
  const navigate = useNavigate(); 
  const [collections, setCollections] = useState([]);
  const [searchId, setSearchId] = useState('');
  const [searchProdId, setSearchProdId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredCollections, setFilteredCollections] = useState([]);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [uploadCollectionId, setUploadCollectionId] = useState(null);
  const [previewImageOpen, setPreviewImageOpen] = useState(false);
  const [previewImageUrl, setPreviewImageUrl] = useState('');

  const [openDialog, setOpenDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [openEdit, setOpenEdit] = useState(false);
  const [editCollection, setEditCollection] = useState(null);

  const Alert = React.forwardRef(function Alert(props, ref) {
    return <MuiAlert elevation={6} ref={ref} {...props} />;
  });

  useEffect(() => {
    if(localStorage.getItem('token') != null){
      const token = localStorage.getItem('token');
      const decodedToken = jwtDecode(token);
      const scope = decodedToken.scope;
      if(!scope?.includes('ADMIN')){
        navigate('/')
      }
      fetchCollectionsData();
    }else{
      navigate('/');
    }    
  }, [navigate]);

  const fetchCollectionsData = async () => {
    try{
      const response = await fetchGetDataWithToken('/collection/view-all');
      if(response?.data){
        setCollections(response.data);
        setFilteredCollections(response.data);
      }
    }catch(err){
      console.log("Error while getting collections in manage collection:", err.response.data)
      setSnackbar({ open:true, message:err.response.data, severity:'warning'} )
    }
  };

  const handleSearchById = async () => {
    if (!searchId) return;
    try {
      const response = await fetchGetDataWithToken(`/collection/view-by-collid/${searchId}`);
      setFilteredCollections([response.data]);
    } catch (error) {
      console.error("Error fetching collection:", error);
      setFilteredCollections([]);
    }
  };

  const handleSearchByProdId = async () => {
    if (!searchProdId) return;
    try {
      const response = await fetchGetDataWithToken(`/collection/view-by-prodid/${searchProdId}`);
      setFilteredCollections(response.data);      
    } catch (error) {
      console.error("Error fetching by prodId:", error);
      setFilteredCollections([]);
    }
  };

  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    const filtered = collections.filter(
      (c) =>
        c.collName.toLowerCase().includes(term) ||
        c.type.toLowerCase().includes(term)
    );
    setFilteredCollections(filtered);
  };

  const handleDelete = (id) => {
    setDeleteId(id);
    setOpenDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (deleteId) {
      await fetchDeleteDataWithToken(`/collection/delete/${deleteId}`)
        .then(() => {
          showSnackbar('Collection deleted successfully', 'info');
          fetchCollectionsData();
        })
        .catch((err) => {
          showSnackbar(`Collection deletion failed: ${err.message}`, 'error');
        });
      setOpenDialog(false);
      setDeleteId(null);
    }
  };

  const handleSaveEdit = async () => {
    if (editCollection.collId) {
        const editPayload = {
        collName: editCollection.collName,
        type: editCollection.type,
        prodId: editCollection.prodId
        };
      await fetchPutDataWithToken(`/collection/update/${editCollection.collId}`, editPayload)
        .then(() => {
          showSnackbar('Collection updated successfully', 'success');
          fetchCollectionsData();
        })
        .catch((err) => {
          showSnackbar(`Update failed: ${err.message}`, 'error');
        });
    } else {
        const payload = {
        collName: editCollection.collName,
        type: editCollection.type
        };
      await fetchPostDataWithToken(`/collection/add/${editCollection.prodId}`, payload)
        .then(() => {
          showSnackbar('Collection added successfully', 'success');
          fetchCollectionsData();
        })
        .catch((err) => {
          showSnackbar(`Addition failed: ${err.message}`, 'error');
        });
    }

    setOpenEdit(false);
    setEditCollection(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditCollection((prev) => ({ ...prev, [name]: value }));
  };

  const handleRefresh = () => {
    fetchCollectionsData();
    setSearchProdId('')
    setSearchId('')
  };

  const handleAddCollection = () => {
    setEditCollection({ collectionName: '', collectionType: '', prodId: '' });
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
    if (!selectedImage || !uploadCollectionId) return;

    try {
      await fetchPostImageDataWithToken(`/collection/upload/${uploadCollectionId}`, selectedImage);
      showSnackbar('Image uploaded successfully!', 'success');
      setUploadDialogOpen(false);
      setSelectedImage(null);
    } catch (error) {
      console.error("Error while upload collection image: ", error);
      const errMsg = 'Image upload failed';
      showSnackbar(errMsg, 'error');
    }
  }

  const handleShowImage = async (collId) => {
    try {
      const res = await fetchGetDataWithArrayBuffer(`/collection/download/${collId}`)
      const blob = new Blob([res.data], { type: res.headers['content-type'] || 'image/jpeg' });
      const imageUrl = URL.createObjectURL(blob);
      setPreviewImageUrl(imageUrl);
      setPreviewImageOpen(true);
    } catch (err) {
      console.error("Image fetch failed:", err);
      showSnackbar("Image not fount for this collection", "info");
    }
};


  return (
    <>
    <Header />
    <Box sx={{ p: 4, bgcolor: '#f0f2f5', minHeight: '100vh' }}>
      <Typography variant="h4" gutterBottom fontWeight={600}>
        Manage Collections
      </Typography>

      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
          <Tooltip title="Refresh Collections">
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

          <TextField
            label="Search by Product ID"
            size="small"
            variant="outlined"
            type="number"
            value={searchProdId}
            onChange={(e) => setSearchProdId(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearchByProdId()}
            sx={{ width: 220 }}
          />
        </Stack>
      </Paper>

      <TableContainer component={Paper} elevation={3}>
        <Table>
          <TableHead sx={{ bgcolor: '#1976d2' }}>
            <TableRow>
              {['Collection ID', 'Collection Name', 'Collection Type', 'Product ID', 'Actions'].map((col) => (
                <TableCell key={col} sx={{ color: '#fff', fontWeight: 'bold', textAlign: col === 'Actions' ? 'center' : 'left' }}>
                  {col}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredCollections.map((collection) => (
              <TableRow key={collection.collId} hover>
                <TableCell>{collection.collId}</TableCell>
                <TableCell>{collection.collName}</TableCell>
                <TableCell>{collection.type}</TableCell>
                <TableCell>{collection.prodId}</TableCell>
                {/* icons here......... */}
                <TableCell align="center">
                  <Stack direction="row" spacing={1} justifyContent="center">
                    <Tooltip title="Edit">
                      <IconButton onClick={() => { setEditCollection({ ...collection }); setOpenEdit(true); }} sx={{ color: '#0288d1' }}>
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton onClick={() => handleDelete(collection.collId)} sx={{ color: '#e53935' }}>
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Upload Image">
                      <IconButton
                        onClick={() => {
                          setUploadDialogOpen(true);
                          setUploadCollectionId(collection.collId);
                        }}
                        sx={{ color: '#6d4c41' }}
                      >
                        <CloudUploadIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Show Image">
                      <IconButton sx={{ color: '#43a047' }} onClick={() => handleShowImage(collection.collId)}>
                        <ImageIcon />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
            {filteredCollections.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} sx={{ textAlign: 'center', color: '#888' }}>
                  No collections found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Button fullWidth variant="contained" color="primary" sx={{ mt: 3 }} onClick={handleAddCollection}>
        Add Collection
      </Button>

      {/* Delete Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>Delete Collection</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this collection?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit/Add Dialog */}
      <Dialog open={openEdit} onClose={() => setOpenEdit(false)}>
        <DialogTitle>{editCollection?.collId ? 'Edit Collection' : 'Add Collection'}</DialogTitle>
        <DialogContent>
          <TextField
            label="Collection Name"
            variant="outlined"
            fullWidth
            name="collName"
            value={editCollection?.collName || ''}
            onChange={handleChange}
            sx={{ mb: 2 }}
          />
          <TextField
            label="Collection Type"
            variant="outlined"
            fullWidth
            name="type"
            value={editCollection?.type || ''}
            onChange={handleChange}
            sx={{ mb: 2 }}
          />
          <TextField
            label="Product ID"
            variant="outlined"
            fullWidth
            name="prodId"
            value={editCollection?.prodId || ''}
            onChange={handleChange}
            sx={{ mb: 2 }}
            type="number"
            inputProps={{ min: 1 }}
            />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEdit(false)}>Cancel</Button>
          <Button onClick={handleSaveEdit} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Upload Image Dialog */}
      <Dialog open={uploadDialogOpen} onClose={() => setUploadDialogOpen(false)} maxWidth="sm" fullWidth>
      <DialogTitle>Upload Collection Image</DialogTitle>
      <DialogContent>
        <Box
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files[0];
            if (file && file.type.startsWith('image/')) {
              setSelectedImage(file);
            }
          }}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => document.getElementById('fileInput').click()}
          sx={{
            border: '2px dashed #ccc',
            borderRadius: 2,
            padding: 4,
            textAlign: 'center',
            cursor: 'pointer',
            bgcolor: '#fafafa'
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
                <img
                  src={URL.createObjectURL(selectedImage)}
                  alt="selectedImage.name"
                  style={{ maxWidth: '100%', maxHeight: 200 }}
                />
              </Box>
            </Box>
          ) : (
            <Typography variant="body1" color="textSecondary">
              Drag and drop an image here, or click to select a file
            </Typography>
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => {
          setSelectedImage(null);
          setUploadDialogOpen(false);
        }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          disabled={!selectedImage}
          onClick={handleUploadImage}
        >
          Upload
        </Button>
      </DialogActions>
      </Dialog>

      {/* show Image Dialog */}
    <Dialog open={previewImageOpen} onClose={() => {
      URL.revokeObjectURL(previewImageUrl);
      setPreviewImageOpen(false);
      setPreviewImageUrl('');
    }} maxWidth="sm" fullWidth>
      <DialogTitle>Collection Image Preview</DialogTitle>
      <DialogContent>
        {previewImageUrl ? (
          <Box sx={{ textAlign: 'center' }}>
            <img
              src={previewImageUrl}
              alt="Collection"
              style={{ maxWidth: '100%', maxHeight: 400, objectFit: 'contain' }}
            />
          </Box>
        ) : (
          <Typography>No image available</Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => {
          URL.revokeObjectURL(previewImageUrl);
          setPreviewImageOpen(false);
          setPreviewImageUrl('');
        }}>
          Close
        </Button>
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

export default CollectionTable;

