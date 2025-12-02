import { useEffect, useState } from "react";
import fetchGetData, { fetchGetDataWithArrayBuffer, fetchGetDataWithToken } from "../client/client";
import CollectionCardTemplate from "../components/cards/CollectionCardTemplate";
import { Box, Typography } from "@mui/material";
import TablePagination from '@mui/material/TablePagination';
import Snackbar from '@mui/material/Snackbar';
import MuiAlert from '@mui/material/Alert';
import { Buffer } from "buffer";
import { useLocation } from "react-router-dom";

// const arrayBufferToBase64 = (buffer) => {
//   let binary = '';
//   const bytes = new Uint8Array(buffer);   //Converts the ArrayBuffer into an array of bytes.
//   bytes.forEach((b) => binary += String.fromCharCode(b));   //Converts each byte into a character and appends it to a string — building up a binary string.
//   return window.btoa(binary);   //Encodes that binary string into a base64-encoded string using btoa() (browser-provided function).
// };

const AllCollections = () => {
  const location = useLocation();
  const query = new URLSearchParams(location.search)
  const filters = {
    size : query.get('size') || 'ALL',
    color : query.get('color') || 'ALL',
    min : parseInt(query.get('min')) || 0,
    max : parseInt(query.get('max')) || 9999
  }

  const [collections, setCollections] = useState([]);
  const [page, setPage] = useState(0);
  const [collPerPage, setCollPerPage] = useState(8);
  const [totalCollection, setTotalCollection] = useState(0);

  const [imgLink, setImgLink] = useState([])
  const [snackbar, setSnackbar] = useState({open:false, message:'', severity:'success'})

  // useEffect(() => {
  //   const fetchCollectionsWithImages = async () => {
  //     try {
  //       const res = await fetchGetData('/collection/view-all')
  //       .catch((err) => {setSnackbar({ open:true, message:err.response.data, severity:'warning' })})

  //       const collectionsData = await Promise.all(
  //         res.data.map(async (coll) => {
  //           if (coll.img) {
  //             try {
  //               const imgRes = await fetchGetDataWithArrayBuffer(`/collection/download/${coll.collId}`);
  //               const base64 = arrayBufferToBase64(imgRes.data);
  //               return {
  //                 ...coll,
  //                 img: `data:image/jpeg;base64,${base64}`,
  //               };
  //             } catch (err) {
  //               console.error(`Error loading image for collection ${coll.collId}`, err);
  //             }
  //           }
  //           return {
  //             ...coll,
  //             img: null,
  //           }
  //         })
  //       );
  //       setCollections(collectionsData);
  //     } catch (err) {
  //       console.error("Error while fetching collections", err);
  //     }
  //   };
  //   fetchCollectionsWithImages();
  // }, []);

  const getImg = async(collId) => {
    try{
      console.log("collId:",collId)
      const response = await fetchGetDataWithArrayBuffer(`/collection/download/${collId}`)
      if(response && response.data){
        const base64 = Buffer.from(response.data, 'binary').toString('base64');
        const finalImgLink = `data:image/jpeg;base64,${base64}`;

        setImgLink((prev) => ({
        ...prev,
        [collId]: finalImgLink,
        }));

      }
    }catch(err){
      console.log("Error while getting image in collection:", err.response?.data);
    }
  }

  const getCollection = async(page, collPerPage, filters) => {
    const {size, color, min, max} = filters;
    try{
      const response = await fetchGetData(`/collection/filter?size=${size}&color=${color}&min=${min}&max=${max}&page=${page}&collPerPage=${collPerPage}`)
      if(response?.data){
        setCollections(response.data.collections)
        setTotalCollection(response.data.total)
        console.log(response.data)
      }
    }catch(err){
      console.log("Error while pagination in all collection:", err.response.data);
    }
  }

  useEffect(() => {
    getCollection(page, collPerPage, filters);
  },[location.search, page, collPerPage])

  useEffect(() => {
    for(var coll of collections){
      if(!imgLink[coll.collId]){
        getImg(coll.collId)
      }
    }
  },[collections])

  useEffect(() => {
    setPage(0)
  },[location.search])

  const handleChangePage = async (event, page) => {
    setPage(page);
  }

  const handleChangeRowsPerPage = (event) => {
    setCollPerPage(parseInt(event.target.value));
    setPage(0);
  }

  return (
    <Box >
      <Typography
        variant="h4"
        gutterBottom
        sx={{
          mt: 4,
          textAlign: "center",
          fontFamily: "serif",
          fontSize: "34px",
          fontWeight: "bold",
          textTransform: "uppercase",
          letterSpacing: "0.1rem",
          mb: 1,
          color: "primary.main",
        }}
      >
        All collections
      </Typography>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 2,
          px: 2,
          borderRadius: '20px'
        }}
      >
        {collections.map((coll) => (
          <CollectionCardTemplate
            key={coll.collId}
            image={imgLink[coll.collId] || "/blank.png"} 
            collName={coll.collName}
            collType={coll.type}
            collId={coll.collId}
          />
        ))}
      </Box>

    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
      <TablePagination
        component="div"
        count={totalCollection}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={collPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={[4,8,12,16]}
        labelRowsPerPage="Collections per page"
      />
    </Box>    
      
      <Snackbar 
      open={snackbar.open}
      autoHideDuration={3000}
      onClose={() => setSnackbar({...snackbar, open:false})}
      anchorOrigin={{ vertical:'bottom', horizontal:'center'}}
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
    </Box>
  );
};

export default AllCollections;
