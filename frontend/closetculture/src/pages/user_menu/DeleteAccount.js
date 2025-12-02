import { useEffect, useState } from "react";
import { fetchDeleteDataWithToken } from "../../client/client";
import { useNavigate } from "react-router-dom";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle } from "@mui/material";

const DeleteAccount = () => {

    const navigate = useNavigate();

    const[deleteError,SetDeleteError] = useState('');
    const[deleteDialog, setDeleteDialog] = useState(true)

    const handleDelete = async() => {
        try{
            const res = await fetchDeleteDataWithToken(`/account/delete`);
            console.log("Account seccessfully deleted;",res.data);
            navigate('/logout');
        }catch(err){
            console.log("Error while deleting the Account",err.message);
            SetDeleteError(err.response?.data || err.message);
        }
    }

    return(
        <Box>
            <Dialog open={deleteDialog} onClose={() => {setDeleteDialog(false); window.location.reload() }}>
                <DialogTitle>Delete Account</DialogTitle>
                <DialogContent>Are you sure to delete your account permently</DialogContent>
                <DialogActions>
                    <Button onClick={() => {setDeleteDialog(false); window.location.reload() }}>Cancel</Button>
                    <Button onClick={handleDelete} color="error" variant="contained">Delete</Button>
                </DialogActions>
            </Dialog>
            {deleteError && <h5 style={{ color: 'red',fontSize: '2rem'}}>{deleteError}</h5>}
        </Box>
    )
}

export default DeleteAccount;