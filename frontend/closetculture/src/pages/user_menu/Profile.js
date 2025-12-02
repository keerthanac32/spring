import React, { useEffect } from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom'
import { jwtDecode } from 'jwt-decode';
import { fetchGetDataWithToken } from '../../client/client';

import { Avatar, ListItemText, ListItemIcon, ListItemButton, ListItem, Toolbar, Divider, List, Box, AppBar, Drawer, Typography } from '@mui/material';

import LogoutIcon from '@mui/icons-material/Logout';
import PasswordIcon from '@mui/icons-material/Password';
import ManageAccountsOutlinedIcon from '@mui/icons-material/ManageAccountsOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import BookmarkBorderOutlinedIcon from '@mui/icons-material/BookmarkBorderOutlined';

import Header from '../../components/layout/Header';
import AccountInfo from './AccountInfo';
import EditAccount from './EditAccount';
import MyOrders from './MyOrders';
import ChangePassword from './ChangePassword';
import { Delete } from '@mui/icons-material';
import DeleteAccount from './DeleteAccount';



const Profile = () => {

    const navigate = useNavigate();
    const [menuItem, setMenuItem] = useState('');
    const [accountDetails, setAccountDetails] = useState('');

    useEffect(() => {
      const token = localStorage.getItem('token');
      if(token){
        const decoded = jwtDecode(token)
        const userId = decoded.accountId; 

        const getUserDetails = async () => {
          const response = await fetchGetDataWithToken(`/account/view-by-id/${userId}`);
          setAccountDetails(response.data.name);
        }
        getUserDetails();

      }else{
        navigate('/');
      }
    },[navigate])

    const handleMenuItemClick = (menuItem) => {
        setMenuItem(menuItem);
    }

    return (
    <>
    <Box sx={{ display: 'flex' }}>  
        <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}><Header /></AppBar>          
      
      <Drawer
        sx={{
          width: '240px',
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: '240px',
            boxSizing: 'border-box',
          },
        }}
        variant="permanent"
        anchor="left"
      >
        <Toolbar></Toolbar>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: '30px' }}>
        <Avatar
          sx={{
            width: '70px',
            height: '70px',
            bgcolor: '#000000ff',
            fontSize: '30px',
            fontWeight: 'bold',
          }}
        >
          {accountDetails?.charAt(0).toUpperCase()}
        </Avatar>
        <Typography variant="h6" sx={{ mt:'15px', color: '#000000ff' }}>
          {accountDetails}
        </Typography>
      </Box>

        <Divider />
        <List>
          {['Account Info', 'Edit Account', 'My Orders'].map((text, index) => (
            <ListItem key={text} disablePadding>
              <ListItemButton onClick={() => handleMenuItemClick(text)}>
                <ListItemIcon>
                  {
                   index === 0 ? <PersonOutlineOutlinedIcon />
                   : index === 1 ? <ManageAccountsOutlinedIcon />
                   : <BookmarkBorderOutlinedIcon />
                  }
                </ListItemIcon>
                <ListItemText primary={text} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
        <Divider />
        <List>
          {['Change Password', 'Logout', 'Delete CC Account'].map((text, index) => (
            <ListItem key={text} disablePadding>
              <ListItemButton onClick={() => handleMenuItemClick(text)}>
                <ListItemIcon>
                  {index === 0 ? <PasswordIcon /> : index === 1 ? <LogoutIcon /> : <Delete />}
                </ListItemIcon>
                <ListItemText primary={text} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Drawer>
    </Box>

    <Box sx={{
        flexGrow: 1,
        p: 3,
        mt: '100px',
        ml: '280px',
        mr:'40px',
        border:'1px solid black',
        borderRadius:'20px'
      }}> 
      {menuItem === 'Account Info' ? <AccountInfo />
      :menuItem === 'Edit Account' ? <EditAccount />
      :menuItem === 'My Orders' ? <MyOrders />
      :menuItem === 'Change Password' ? <ChangePassword />
      :menuItem === 'Delete CC Account' ? <DeleteAccount />
      :menuItem === 'Logout' ? navigate('/logout')
      : <AccountInfo />}
      
      
    </Box>
    </>
  );
}

export default Profile;