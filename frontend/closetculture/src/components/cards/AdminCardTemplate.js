import { Box, Typography, Card, CardContent, CardMedia, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

const AdminCardTemplate = ({ image, collName, opertaions, link }) => {
  const navigate = useNavigate();
  return (
    <Card
      onClick={() => {navigate(`${link}`)}}
      sx={{
        width: 300,
        height: 450,
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        border:'1px solid black',
        borderRadius: '20px',
        "&:hover .overlay": {
          transform: "translateX(0%)",
        },
      }}
    >
      {/* Card Image */}
      <CardMedia
        component="img"
        image={image}
        alt={collName}
        sx={{
          height: "100%",
          width: "100%",
          objectFit: "cover",
          position: "absolute",
          top: 0,
          left: 0,
          zIndex: 1,
        }}
      />

      {/* Overlay Slide-In from Left */}
      <Box
        className="overlay"
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          height: "100%",
          width: "100%",
          backgroundColor: "rgba(255, 255, 255, 0.13)",
          backdropFilter: "blur(4px)",
          transform: "translateX(-100%)",
          transition: "transform 0.3s ease-in-out",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 2,
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 1,
            width: "80%",
            alignItems: "center",
          }}
        >
          {opertaions &&
            Object.entries(opertaions).map(([key, value]) => (
              <Button
                key={key}
                variant="text"
                size="small"
                sx={{
                  color: "#000",
                  backgroundColor: "rgba(255, 214, 214, 0.3)",
                  textTransform: "none",
                  width: "100%",
                  border: "1px solid rgba(0,0,0,0.3)",
                  borderRadius: "4px",
                  zIndex: 3,
                }}
              >
                {value}
              </Button>
            ))}
        </Box>
      </Box>

      {/* Label at the Bottom */}
      <CardContent
        sx={{
          mt: "auto",
          zIndex: 2,
          backgroundColor: "rgba(255, 255, 255, 0.32)",
          textAlign: "center",
        }}
      >
        <Typography variant="subtitle1" fontWeight="bold">
          {collName}
        </Typography>
      </CardContent>
    </Card>
  );
};

export default AdminCardTemplate;
