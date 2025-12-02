import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { fetchGetDataWithToken } from "../../client/client";
import { Box } from "@mui/material";
import { fetchGetDataArrayBufferWithToken } from "../../client/client";
import { Buffer } from "buffer";
import StockCardTemplate from "../../components/cards/StockCardTemplate";
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";
import Snackbar from '@mui/material/Snackbar';
import MuiAlert from "@mui/material/Alert"

const StockByColl = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const query = new URLSearchParams(location.search)
    const collId = query.get('collId')
    const collType = query.get('collType')
    const collImg = location.state?.collImg

    const [stocks, setStocks] = useState([]);
    const [imgLink, setImgLink] = useState([]);
    const [snackbar, setSnackbar] = useState({open:false, message:'', severity:'success'});

    const getImg = async (stockId) => {
        try {
            const res = await fetchGetDataArrayBufferWithToken(`/stock/download-img/${stockId}`);
            if(res?.data){
                const imgLink = Buffer.from(res.data, 'binary').toString('base64');
                const finalImgLink = "data:image/jpeg;base64," + imgLink;

                setImgLink((prev) => ({
                ...prev,
                [stockId]: finalImgLink,
                }));
            }
        } catch (err) {
            console.error(`Failed to fetch image for stockId: ${stockId}`, err.message);
        }
    };


    useEffect(() => {
        const token = localStorage.getItem('token')
        if(!token){
            navigate('/login')
        }

        const getStocks = async () => {
            setStocks([]);
            try{
                const res = await fetchGetDataWithToken(`/stock/view-by/${collId}`)
                if(res?.data){
                    setStocks(res.data)
                    console.log("stock:", res.data)
                }
            }catch(err){
                console.log("Error while getting stocks by collection", err.message)
                setSnackbar({open:true, message:err.response.data, severity:'warning'})
            }
        }
        getStocks();
    },[collId])

    useEffect(() => {
      for(var stock of stocks ){
      if(!imgLink[stock.stockId]){
        getImg(stock.stockId);
      }
      }
    },[stocks])

    return(
    <>
        <Box>
            <Header />
            <StockCardTemplate     
                defaultImg={collImg}       
                image={imgLink}
                collType={collType}
                allStock={stocks}            
            />
            <Footer />
        </Box>

        <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => {setSnackbar({...snackbar, open:false})} }
        anchorOrigin={{vertical:'bottom', horizontal:'center'}}
        >
            <MuiAlert
            elevation={6}
            severity={snackbar.severity}
            onClose={() => setSnackbar({...snackbar, open:false})}
            sx={{ width: '100%' }}
            >
                {snackbar.message}
            </MuiAlert>
        </Snackbar>
    </>
    )

}

export default StockByColl;