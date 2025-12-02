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
  Tooltip
} from '@mui/material';

import Snackbar from '@mui/material/Snackbar';
import MuiAlert from '@mui/material/Alert';
import DeleteIcon from '@mui/icons-material/Delete';
import RefreshIcon from '@mui/icons-material/Refresh';

import { fetchGetDataWithToken, fetchDeleteDataWithToken } from '../../../client/client';
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';
import Header from '../../../components/layout/Header';
import Footer from '../../../components/layout/Footer';

const AccountTable = () => {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState([]);
  const [searchId, setSearchId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredAccounts, setFilteredAccounts] = useState([]);
  const [snackbar, setSnackbar] = useState({
	open: false,
	message: '',
	severity: 'success',
	});

  const [openDialog, setOpenDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const Alert = React.forwardRef(function Alert(props, ref) {
		  return <MuiAlert elevation={6} ref={ref} {...props} />;
	});

  const fetchAccountsData = async () => {
	const response = await fetchGetDataWithToken('/account/view-all')
	.catch((err) => setSnackbar({open:true, message:err.response.data, severity:"warning"}))
	setAccounts(response.data);
	setFilteredAccounts(response.data);
    };

  useEffect(() => {
	if(localStorage.getItem('token') != null){
      const token = localStorage.getItem('token');
      const decodedToken = jwtDecode(token);
      const scope = decodedToken.scope;
      if(!scope?.includes('ADMIN')){
        navigate('/')
      }
	  fetchAccountsData();
    }else{
      navigate('/');
    }	
  }, [navigate]);

  const handleSearchById = async () => {
	if (!searchId) return;
	try {
	  const response = await fetchGetDataWithToken(`/account/view-by-id/${searchId}`);
	  setFilteredAccounts([response.data]);
	} catch (error) {
	  console.error("Error fetching account:", error);
	  setFilteredAccounts([]);
	}
  };

  const handleSearch = (e) => {
	const term = e.target.value.toLowerCase();
	setSearchTerm(term);
	const filtered = accounts.filter(
	  (account) =>
		account.name.toLowerCase().includes(term) ||
		account.email.toLowerCase().includes(term) ||
		account.authority.toLowerCase().includes(term)
	);
	setFilteredAccounts(filtered);
  };

  const handleDelete = (id) => {
	setDeleteId(id);
	setOpenDialog(true);
  };

  const handleConfirmDelete = async () => {
	if (deleteId) {
	  await fetchDeleteDataWithToken(`/account/delete-by-id/${deleteId}`)
		.then(() => {
		  fetchAccountsData();
		  showSnackbar('Account deleted successfully: ', 'info');
		})
		.catch((err) => {
			showSnackbar(`Account deletiom failed: ${err.message}`, 'info');
		})
	  
	  setOpenDialog(false);
	  setDeleteId(null);
	}
  };

  const handleCancelDelete = () => {
	setOpenDialog(false);
	setDeleteId(null);
  };

  const handleRefresh = () => {
	fetchAccountsData();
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
		Manage Accounts
	  </Typography>

	  <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
		<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
		  <Tooltip title="Refresh Accounts">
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
			  {['ID', 'Account Name', 'Account Email', 'Authority', 'Actions'].map((col) => (
				<TableCell key={col} sx={{ color: '#fff', fontWeight: 'bold' }}>
				  {col}
				</TableCell>
			  ))}
			</TableRow>
		  </TableHead>
		  <TableBody>
			{filteredAccounts.map((account) => (
			  <TableRow
				key={account.accId}
				hover
				sx={{
				  transition: 'background-color 0.2s ease',
				  '&:hover': { backgroundColor: '#f9f9f9' },
				}}
			  >
				<TableCell>{account.accId}</TableCell>
				<TableCell>{account.name}</TableCell>
				<TableCell>{account.email}</TableCell>
				<TableCell>{account.authority}</TableCell>
				<TableCell>
				  <Tooltip title="Delete">
					<IconButton
					  onClick={() => handleDelete(account.accId)}
					  sx={{ color: '#e53935' }}
					>
					  <DeleteIcon />
					</IconButton>
				  </Tooltip>
				</TableCell>
			  </TableRow>
			))}
			{filteredAccounts.length === 0 && (
			  <TableRow>
				<TableCell colSpan={5} sx={{ textAlign: 'center', color: '#888' }}>
				  No accounts found.
				</TableCell>
			  </TableRow>
			)}
		  </TableBody>
		</Table>
	  </TableContainer>

	  {/* Delete Dialog */}
	  <Dialog open={openDialog} onClose={handleCancelDelete} PaperProps={{ sx: { bgcolor: '#fff' } }}>
		<DialogTitle sx={{ color: '#000' }}>Delete Account</DialogTitle>
		<DialogContent>
		  <Typography sx={{ color: '#000' }}>
			Are you sure you want to delete this account? This action cannot be undone.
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

export default AccountTable;
