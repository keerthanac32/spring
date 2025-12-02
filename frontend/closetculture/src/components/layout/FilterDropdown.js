import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Menu,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Slider,
  Typography,
} from "@mui/material";
import FilterListIcon from '@mui/icons-material/FilterList';
import fetchGetData, { fetchGetDataWithToken } from "../../client/client";

const FilterDropdown = () => {
  // for the values in the filter dropdown 
  const location = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialSize = searchParams.get("size") || '';
  const initialColor = searchParams.get("color") || '';
  const initialMin = parseInt(searchParams.get("min") || '0');
  const initialMax = parseInt(searchParams.get("max") || '10000');

  const prodId = searchParams.get('prodId');

  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const [size, setSize] = useState(initialSize === 'ALL' ? '' : initialSize);
  const [color, setColor] = useState(initialColor === 'ALL' ? '' : initialColor);
  const [price, setPrice] = useState([initialMin, initialMax]);

  const [stocks, setStocks] = useState([]);
  const uniqueColors = [...new Set(stocks.map(stock => stock.color))]

  const isFiltered = size || color || price[0] !== 0 || price[1] !== 10000;

  const getAllStocks = async () => {
    try{
      const response = await fetchGetData('/stock/view-all');
      setStocks(response.data);
    }catch(err){
      console.log("Error in getting all Stocks in filterDropdown:", err.response?.data || err);
    }
  }

  useEffect(() => {
    getAllStocks();
  },[])

  useEffect(() => {
    setSize('')
    setColor('')
    setPrice([0, 10000])
  },[prodId])

  const handleOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSizeChange = (event) => setSize(event.target.value);
  const handleColorChange = (event) => setColor(event.target.value);
  const handlePriceChange = (event, newValue) => setPrice(newValue);

  const handleApply = () => {
    const query = new URLSearchParams(location.search);
    query.set("size", size || "ALL");
    query.set("color", color || "ALL");
    query.set("min", price[0]);
    query.set("max", price[1]);

    navigate(`${location.pathname}?${query.toString()}`);

    handleClose();
  }

  const handleReset = () => {
    const query = new URLSearchParams(location.search);
    query.delete("size");
    query.delete("color");
    query.delete("min");
    query.delete("max");

    navigate(`${location.pathname}?${query.toString()}`);

  handleClose();
  };

  return (
    <Box>

  <Button
    variant={isFiltered ? "contained" : "outlined"}
    color="inherit"
    startIcon={<FilterListIcon />}
    onClick={handleOpen}
    sx={{
      backgroundColor: isFiltered ? "white" : "transparent",
      borderColor: "white",
      color: isFiltered ? "black" : "white",
      '&:hover': {
        backgroundColor: "black",
        color: "white",
        borderColor: "black",
        boxShadow: "0 4px 10px rgba(0, 0, 0, 0.3)"
      },
      transition: "all 0.3s ease"
    }}
  >
    Filter
  </Button>

    {/* drop down */}
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        sx={{ p: 2 }}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "left",
        }}
        transformOrigin={{
            vertical: "top",
            horizontal: "left",
        }}
        PaperProps={{
            sx: {
            mt: 2.5,
            borderRadius: 2,
            boxShadow: 3,
            },
        }}
      >

        <Box sx={{ p: 2, width: 250 }}>
          {/* Size Filter */}
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel id="size-label">Size</InputLabel>
            <Select
              labelId="size-label"
              value={size}
              onChange={handleSizeChange}
              label="Size"
            >
              {["S", "M", "L", "XL", "ALL"].map((s) => (
                <MenuItem key={s} value={s}>{s}</MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Color Filter */}
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel id="color-label">Color</InputLabel>
            <Select
              labelId="color-label"
              value={color}
              onChange={handleColorChange}
              label="Color"
            >
              {[...uniqueColors, "ALL"].map((c) => (
                <MenuItem key={c} value={c}>{c}</MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Price Filter */}
          <Box>
            <Typography gutterBottom>Price Range</Typography>
            <Slider
              value={price}
              onChange={handlePriceChange}
              valueLabelDisplay="auto"
              min={0}
              max={10000}
            />
            <Typography variant="body2">
              ₹{price[0]} - ₹{price[1]}
            </Typography>
          </Box>

        {/* filter button */}
          <Button
            variant="contained"
            fullWidth
            sx={{ mt: 2 }}
            onClick={handleApply}
            >
            Apply Filter
            </Button>

        {/* filter reset button */}
            <Button
              variant="outlined"
              fullWidth
              sx={{ mt: 1 }}
              onClick={handleReset}
            >
              Reset Filter
            </Button>

        </Box>
      </Menu>
    </Box>
  );
};

export default FilterDropdown;
