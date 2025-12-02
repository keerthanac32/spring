import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import BrandSlider from '../components/slider/BrandSlider';
import { Box } from '@mui/material';
import AllCollections from './AllCollections';

const Home = () => {
    return(
        <Box sx={{backgroundColor:"#dfeefbff"}}>
        <Header />
        <BrandSlider />
        <AllCollections />
        <Footer />
        </Box>
    )
}

export default Home;