import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { fetchGetDataWithToken, fetchGetDataArrayBufferWithToken } from "../../client/client";
import { Typography, Box } from "@mui/material";
import { Buffer } from "buffer";
import TablePagination from '@mui/material/TablePagination';

import CollectionCardTemplate from "../../components/cards/CollectionCardTemplate";
import Header from "../../components/layout/Header";

const CollByProd = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const prodId = queryParams.get('prodId')
  const prodName = queryParams.get('prodName')

  const filters = {
    size : queryParams.get('size') || "ALL",
    color : queryParams.get('color') || "ALL",
    min : queryParams.get('min') || 0,
    max : queryParams.get('max') || 9999,
  }

  const [page, setPage] = useState(0);
  const [collPerPage, setCollPerPage] = useState(4);
  const [totalCollections, setTotalCollections] = useState(0);

  const [collection, setCollection] = useState([]);
  const [imgLink, setImgLink] = useState([]);

  const getImg = async (collId) => {
            const res = await fetchGetDataArrayBufferWithToken(`/collection/download/${collId}`);
            if(res?.data){
              const imgLink = Buffer.from(res.data,'binary').toString('base64');
              const finalImgLink = "data:image/jpeg;base64,"+imgLink;
              setImgLink((prev) => ({
              ...prev,
              [collId]: finalImgLink
              }))
            }
    }

    const getCollectionWithFilters = async (page, collPerPage, filters) => {
      setCollection([]);

      const {size, color, min, max} = filters;
      try {
        const res = await fetchGetDataWithToken(`/collection/filter-pagination/${prodId}?size=${size}&color=${color}&min=${min}&max=${max}&pageNo=${page}&collPerPage=${collPerPage}`);
        if(res?.data){
        setCollection(res.data.collections);
        setTotalCollections(res.data.total);
        }
      } catch (err) {
        console.log("Error while getting collection by prodId", err.message);
      }
    }

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
        navigate('/login');
        return;
    }
    getCollectionWithFilters(page, collPerPage, filters);

  }, [prodId, location.search, page, collPerPage]);

  useEffect(() => {
      for(var coll of collection ){
      if(!imgLink[coll.collId]){
        getImg(coll.collId);
      }
      }
    },[collection])

    const handleChangePage = (_, page) => {
      setPage(page);
    }

    const handleChangeCollsPerPage = (event) => {
      const newVal = parseInt(event.target.value);
      setCollPerPage(newVal);
      setPage(0);
    };

  return (
    <>
    <Header />
      <Box>
        <Typography
          variant="h4"
          sx={{
            textAlign: "center",
            fontFamily: "serif",
            fontSize: "34px",
            fontWeight: "bold",
            textTransform: "uppercase",
            letterSpacing: "0.1rem",
            color: "primary.main",
            mt:4
          }}
        >
          {prodName}
        </Typography>

        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 2,
            px: 2,
            borderRadius: "20px",
          }}
        >
          {collection.map((coll) => (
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
          count={totalCollections}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={collPerPage}
          onRowsPerPageChange={handleChangeCollsPerPage}
          rowsPerPageOptions={[4,8,12,16]}
          labelRowsPerPage="Collections per page"
        />
      </Box>    
      </Box>
    </>
  );
};

export default CollByProd;
