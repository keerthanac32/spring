import { Box, TextField, Button, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {fetchPutDataWithToken } from "../../client/client";


const ChangePassword = () => {

    const navigate = useNavigate();
    const [passwords, setPasswords] = useState({})
    const [errors, setErrors] = useState({})
    const [updatePasswordError, setupdatePasswordError] = useState('')

    useEffect(() => {
        const token = localStorage.getItem('token');
        if(!token){        
            navigate('/');
        }
    },[navigate])

    const handleChange = (e) => {
        const {name, value} = e.target;
        setPasswords((prev) => ({...prev, [name] : value}))
    }

    const handleSave = () => {
        let isValid = true;
        setErrors({});

      if(!passwords.oldPassword.trim()){

        setErrors(prevVal => ({
        ...prevVal,
        oldPassword: 'This Field Cannot Be Empty'
        }));
        isValid = false;
      }

      if (!passwords.newPassword.trim()) {
        setErrors(prevVal => ({
            ...prevVal,
            newPassword: 'This Field Cannot Be Empty'
        }));
        isValid = false;
        }

      if(isValid){

      fetchPutDataWithToken('/account/change-password', passwords)
        .then((res) => {
            console.log("password changed successfully", res.data)
            window.location.reload();
      })
        .catch( (err) => {
        setupdatePasswordError("Old password is wrong")
        console.log("Error While Changing Account Password:",err.response);
      })
    }
    }
        
    return(
        <>
        <Box>
          <Typography sx={{mb:'15px', fontFamily:'serif', fontWeight:'bold', fontSize:'26px'}}>Change Your Account Password</Typography>
        <TextField
            label="Old password"
            variant="outlined"
            fullWidth
            name="oldPassword" 
            value={passwords.oldPassword}
            error={!!errors.oldPassword}
            helperText={errors.oldPassword}
            onChange={handleChange}
            sx={{ mb: 2 }}
          />
          <TextField
            label="New Password"
            variant="outlined"
            fullWidth
            name="newPassword"
            value={passwords.newPassword}
            error={!!errors.newPassword}
            helperText={errors.newPassword}
            onChange={handleChange}
            sx={{ mb: 2 }}
          />
          <Button variant="contained" color="primary" fullWidth onClick={handleSave}>
            Save
          </Button>
          {updatePasswordError && <p style={{ color: 'red',fontSize: '16px', textAlign:'center'}}>{updatePasswordError}</p>}
          </Box>
        </>
    );
}

export default ChangePassword;