import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Stack,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormLabel,
} from "@mui/material";

const OrderDetailsDialog = ({ open, onClose, onSubmit }) => {
  const [orderDetails, setOrderDetails] = useState({
    paymentType: "GPay", 
    ordAddress: "",
    phNum: "",
  });

  const handleChange = (field) => (event) => {
    setOrderDetails((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const handleSubmit = () => {
    onSubmit(orderDetails);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Enter Order Details</DialogTitle>
      <DialogContent>
        <Stack spacing={3} mt={1}>
          {/* Payment Type - Radio Buttons */}
          <Stack>
            <FormLabel>Payment Method</FormLabel>
            <RadioGroup
              row
              value={orderDetails.paymentType}
              onChange={handleChange("paymentType")}
            >
              <FormControlLabel value="GPay" control={<Radio />} label="GPay" />
              <FormControlLabel value="COD" control={<Radio />} label="Cash on Delivery" />
            </RadioGroup>
          </Stack>

          {/* Address */}
          <TextField
            label="Address"
            multiline
            rows={3}
            value={orderDetails.ordAddress}
            onChange={handleChange("ordAddress")}
            fullWidth
            required
          />

          {/* Phone Number */}
          <TextField
            label="Phone Number"
            type="tel"
            value={orderDetails.phNum}
            onChange={handleChange("phNum")}
            fullWidth
            required
            inputProps={{ maxLength: 10 }}
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ pr: 3, pb: 2 }}>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleSubmit}>
          Submit
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default OrderDetailsDialog;
