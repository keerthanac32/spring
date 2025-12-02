import { Box, TextField, Button, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchGetDataWithToken, fetchPutDataWithToken } from "../../client/client";
import { jwtDecode } from "jwt-decode";


const EditAccount = () => {

    const navigate = useNavigate();
    const [formData, setFormData] = useState({})
    const [errors, setErrors] = useState({})
    const [updateError, setUpdateError] = useState('')

    useEffect(() => {
        const token = localStorage.getItem('token');
        if(token){
            const decoded = jwtDecode(token)
            const userId = decoded.accountId; 

            const getUserDetails = async () => {
            const response = await fetchGetDataWithToken(`/account/view-by-id/${userId}`);
            setFormData(response.data);
            }
            getUserDetails();
        }else{
            navigate('/');
        }
    },[navigate])

    const handleChange = (e) => {
        const {name, value} = e.target;
        setFormData((prev) => ({...prev, [name] : value}))
    }

    const handleSave = () => {
        let isValid = true;
        setErrors({});

      if(!formData.name.trim()){

        setErrors(prevVal => ({
        ...prevVal,
        name: 'This Field Cannot Be Empty'
        }));
        isValid = false;
      }

      if (!formData.email.trim()) {
        setErrors(prevVal => ({
            ...prevVal,
            email: 'This Field Cannot Be Empty'
        }));
        isValid = false;
        }

      if(isValid){

      fetchPutDataWithToken('/account/update', formData)
        .then((res) => {
            console.log("updated successfull", res.data)
            navigate("/logout?accupd=true")
      })
        .catch( (err) => {
          {err.response.data?
        setUpdateError(`${err.response.data}`):setUpdateError(`Error while Updating`)}
        console.log("Error While updating Account:",err.response);
      })
    }
    }
        
    return(
        <>
        <Box>
          <Typography sx={{mb:'15px', fontFamily:'serif', fontWeight:'bold', fontSize:'26px'}}>Edit Your Account</Typography>
        <TextField
            label="Account Name"
            variant="outlined"
            fullWidth
            name="name" 
            value={formData.name}
            error={!!errors.name}
            helperText={errors.name}
            onChange={handleChange}
            sx={{ mb: 2 }}
          />
          <TextField
            label="Account Email"
            variant="outlined"
            fullWidth
            name="email"
            value={formData.email}
            error={!!errors.email}
            helperText={errors.email}
            onChange={handleChange}
            sx={{ mb: 2 }}
          />
          <Button variant="contained" color="primary" fullWidth onClick={handleSave}>
            Save
          </Button>
          {updateError && <p style={{ color: 'red',fontSize: '16px', textAlign:'center'}}>{updateError}</p>}
          </Box>
        </>
    );
}

export default EditAccount;