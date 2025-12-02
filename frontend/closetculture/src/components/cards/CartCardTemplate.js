import { Card, CardContent, CardMedia, Typography, CardActionArea } from "@mui/material" 

const CartCardTemplate = ({image, collName, size, color, price, quantity}) => {
  return(
    <Card
        sx={{
            width: {xs: '90%',md:'240px'},
            height: '345px',
            m: 0.01,
            boxShadow: 3,
            transition: 'transform 0.2s',
            borderRadius: '50px',
            border: '1px solid black',
            '&:hover': {
            transform: 'scale(1.02)',
            boxShadow: 6,
            border: '0px solid black',
            }
        }}
        >
      <CardActionArea>
      <CardMedia 
        component="img"
        height="250px"
        sx={{borderRadius:"50px"}}
        image={image}
        alt={collName}
      />      
      <CardContent>
        <Typography variant="h6" sx={{fontSize:'1rem', fontFamily:'veranda', fontWeight:'bold'}}>{collName}</Typography>
        <Typography variant="body2" color="text.secondary">Size: {size} | Colour: {color}</Typography>  
        <Typography variant="h6" color="text.secondary" sx={{fontSize:'16px'}}>Price:Rs.{price} | Qty:{quantity}</Typography>
      </CardContent>
      </CardActionArea>
    </Card>
  );
}

export default CartCardTemplate;
