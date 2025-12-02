import * as React from "react";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import Typography from "@mui/material/Typography";
import Menu from "@mui/material/Menu";
import MenuIcon from "@mui/icons-material/Menu";
import Container from "@mui/material/Container";
import Avatar from "@mui/material/Avatar";
import Button from "@mui/material/Button";
import Tooltip from "@mui/material/Tooltip";
import MenuItem from "@mui/material/MenuItem";
import CheckroomIcon from "@mui/icons-material/Checkroom";
import Snackbar from '@mui/material/Snackbar';
import MuiAlert from '@mui/material/Alert';

import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import fetchGetData from "../../client/client";
import FilterDropdown from "./FilterDropdown"
import { jwtDecode } from "jwt-decode";
import { useNavigate } from "react-router-dom";



const settings = [
  {
    label: "Profile",
    path: "/profile",
  },
  {
    label: "Login",
    path: "/login",
  },
  {
    label: "Register",
    path: "/register",
  },
  {
    label: "Logout",
    path: "/logout",
  },
];

function Header() {

  const navigate = useNavigate();
  const location = useLocation();
    // fetching products for menu items
  const [products, setProducts] = React.useState([]);
  const [snackbar, setSnackbar] = useState({open:false, message:'', severity:'success'})

  React.useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetchGetData("/product/view-all");
        setProducts(res.data);
      } catch (err) {
        console.error("Error while getting products: ", err.message);
        setSnackbar({ open:true, message:err.response.data, severity:'warning' })
      }
    };
    fetchProducts();
  }, []);
// ---------------------------------------------------------------------

  const [anchorElNav, setAnchorElNav] = React.useState(null);
  const [anchorElUser, setAnchorElUser] = React.useState(null);

  const handleOpenNavMenu = (event) => {
    setAnchorElNav(event.currentTarget);
  };
  const handleOpenUserMenu = (event) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseNavMenu = () => {
    setAnchorElNav(null);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  //for admin purpose
  const handleAdminButton = () => {
    const token = localStorage.getItem('token');
    if(token){
      const decodedToken = jwtDecode(token);
      return decodedToken.scope?.includes("ADMIN") ? "ADMIN" : "USER"
    }
  }

  return (
    <>
    <AppBar position="fixed" sx={{zIndex: 4}}>
      <Container maxWidth="xl" >
        <Toolbar disableGutters >
          {/* logo for desktop-------------------------------------- */}
          <CheckroomIcon sx={{ display: { xs: "none", md: "flex" }, mr: 1 }} />
          <Typography
            variant="h6"
            noWrap
            component="a"
            href="/"
            sx={{
              mr: 2,
              display: { xs: "none", md: "flex" },
              fontFamily: "monospace",
              fontWeight: 600,
              letterSpacing: ".1rem",
              color: "inherit",
              textDecoration: "none",
            }}
          >
            CLOSET CULTURE
          </Typography>

          {/*  Mobile menu icon = -------------------------------------- */}
          <Box sx={{ flexGrow: 1, display: { xs: "flex", md: "none" } }}>
            <IconButton
              size="large"
              aria-label="account of current user"
              aria-controls="menu-appbar"
              aria-haspopup="true"
              onClick={handleOpenNavMenu}
              color="inherit"
            >
              <MenuIcon />
            </IconButton>

            {/*   Mobile dropdown menu  = -------------------------------------- */}
            <Menu
              id="menu-appbar"
              anchorEl={anchorElNav}
              anchorOrigin={{
                vertical: "bottom",
                horizontal: "left",
              }}
              keepMounted
              transformOrigin={{
                vertical: "top",
                horizontal: "left",
              }}
              open={Boolean(anchorElNav)}
              onClose={handleCloseNavMenu}
              sx={{ display: { xs: "block", md: "none" } }}
            >
              {Array.isArray(products) &&
                products.map((product) => (
                  <MenuItem key={product.prodId} onClick={handleCloseNavMenu}>
                    <Typography sx={{ textAlign: "center" }}>
                      {product.prodName}
                    </Typography>
                  </MenuItem>
                ))}
            </Menu>
          </Box>

          {/*  Logo for mobile view -------------------------------------- */}
          <CheckroomIcon sx={{ display: { xs: "flex", md: "none" }, mr: 1 }} />
          <Typography
            variant="h5"
            noWrap
            component="a"
            href="/"
            sx={{
              mr: 2,
              display: { xs: "flex", md: "none" },
              flexGrow: 1,
              fontFamily: "monospace",
              fontWeight: 700,
              letterSpacing: ".1rem",
              color: "inherit",
              textDecoration: "none",
            }}
          >
            CLOSET CULTURE
          </Typography>

          {/* Desktop page navigation buttons --------------------------------------- */}
          <Box sx={{ flexGrow: 1, display: { xs: "none", md: "flex" } }}>
            {Array.isArray(products) &&
                products.map((product) => (
                <Button
                    key={product.prodId}
                    onClick={() => {navigate(`/collection?prodId=${product.prodId}&prodName=${product.prodName}`)}}
                    sx={{
                    my: 2,
                    color: "white",
                    display: "block",
                    '&:hover': {
                        backgroundColor: "black", 
                        color: "#ffffffff",
                    }
                    }}
                >
                    {product.prodName}
                </Button>
                ))}
          </Box>

          {/* for the admin and cart button */}
          {handleAdminButton() === "ADMIN" && 
          (<Button sx={{backgroundColor:'black', color:"White", mr:'2rem'}} onClick={() => navigate('/adminpage')}>Admin</Button>) 
          }

          {handleAdminButton() === "USER" && 
          <ShoppingCartOutlinedIcon sx={{mr:'2rem', fontSize:"30px"}}  onClick={() => navigate('/viewcart')}/> 
          }
          {['/', '/collection'].includes(location.pathname) && 
            <Box sx={{ flexGrow: 0, mr:3}}>
              <FilterDropdown />
            </Box>
          } 

          {/* User avatar and settings dropdown ------------------------------------ */}
          <Box sx={{ flexGrow: 0 }}>
            <Tooltip title="Open settings">
              <IconButton onClick={handleOpenUserMenu}>
                <Avatar
                  alt=""
                  src="https://eu.ui-avatars.com/api/?name=C+C&size=250"
                />
              </IconButton>
            </Tooltip>
            <Menu
              sx={{ mt: "45px" }}
              id="menu-appbar"
              anchorEl={anchorElUser}
              anchorOrigin={{
                vertical: "top",
                horizontal: "right",
              }}
              keepMounted
              transformOrigin={{
                vertical: "top",
                horizontal: "right",
              }}
              open={Boolean(anchorElUser)}
              onClose={handleCloseUserMenu}
            >
              {(localStorage.getItem("token")
                ? settings.filter(
                    (s) => s.label !== "Login" && s.label !== "Register"
                  )
                : settings.filter(
                    (s) => s.label !== "Profile" && s.label !== "Logout"
                  )
              ).map((setting) => (
                <MenuItem
                  key={setting.label}
                  onClick={handleCloseUserMenu}
                  component={Link}
                  to={setting.path}
                >
                  <Typography sx={{ textAlign: "center" }}>
                    {setting.label}
                  </Typography>
                </MenuItem>
              ))}
            </Menu>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
    <Toolbar />

    <Snackbar 
      open={snackbar.open}
      autoHideDuration={3000}
      onClose={() => setSnackbar({...snackbar, open:false})}
      anchorOrigin={{ vertical:'top', horizontal:'center'}}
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
    </>
  );
}
export default Header;
