import { Card, CardContent, CardMedia, Typography, CardActionArea } from "@mui/material" 
import { useNavigate } from "react-router-dom";

const CollectionCardTemplate = ({image, collName, collType, collId}) => {

  const navigate = useNavigate();

  return(
    <Card onClick={() => navigate(`/stock?collId=${collId}&collType=${collType}`,{
      state:{
        collImg:image
      }
    })}

    sx={{width: '300px', 
        height: '100%',
        m: 1, 
        boxShadow: 3,
        transition: 'transform 0.2s',
        borderRadius: '20px',
        border:'1px solid black',
        '&:hover': {
          transform: 'scale(1.02)',
          boxShadow: 6,
          border:'0px solid black'
          
        }}}>
      <CardActionArea>
      <CardMedia 
        component="img"
        height="350px"
        image={image}
        alt={collName}
      />      
      <CardContent>
        <Typography variant="h6" sx={{fontSize:'1rem', fontFamily:'veranda', fontWeight:'bold'}}>{collName}</Typography>
        <Typography variant="body2" color="text.secondary">{collType}</Typography>
      </CardContent>
      </CardActionArea>
    </Card>
  );
}

export default CollectionCardTemplate;