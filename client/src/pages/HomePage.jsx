import {
  Container,
  Typography,
  Grid,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Stack,
  Box,
  useTheme,
} from '@mui/material';
import { lighten } from '@mui/material/styles';
import { NavLink } from 'react-router-dom';

export default function HomePage() {
  const muiTheme = useTheme();

  return (
    <Box>
      <Box sx={{ backgroundColor: lighten(muiTheme.palette.primary.main, 0.8) }}>
        <Container>
          <Stack direction='row' justifyContent='space-between' spacing={2} sx={{ pt: 4, pb: 3 }}>
            <Box sx={{ flex: 1 }}>
              <Typography variant='h3'>
                Follow the Money
              </Typography>
              <Typography color='text.secondary' sx={{ mt: 2 }}>
                Drug and device companies pay doctors billions of dollars a year for meals, speaking fees, consulting, and travel. All of it is public, but what is the impact on what those doctors actually prescribe? Our app joins federal payment records with Medicare prescribing data so users can explore who gets paid, by whom, and whether payments line up with prescribing patterns.
              </Typography>
            </Box>
            <Box sx={{
              display: {
                xs: 'none', sm: 'none', md: 'block', lg: 'block', xl: 'block' }
            }}>
              <img src="/logo_home.png" alt="Logo" width="220" />
            </Box>
          </Stack>
        </Container>
      </Box>
      <Container>
        <Typography variant='h4' sx={{ mt: 3, mb: 2 }}>
          Browse the data
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4} key='doctor'>
            <Card variant='outlined' >
              <CardActionArea component={NavLink} to='/doctors'>
                <CardContent sx={{ p: 3 }}>
                  <Chip label='Doctor' size='small' variant='doctor' />
                  <Typography variant='h5' sx={{ mt: 2, mb: 1 }}>
                    Doctors
                  </Typography>
                  <Typography color='text.secondary' sx={{ mb: 2 }}>
                    Look up a doctor to see the industry payments they received and the drugs they prescribed.
                  </Typography>
                  <Typography color='primary' sx={{ fontWeight: 'bold' }}>
                    Open
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
          <Grid item xs={12} md={4} key='company'>
            <Card variant='outlined' >
              <CardActionArea component={NavLink} to='/companies'>
                <CardContent sx={{ p: 3 }}>
                  <Chip label='Company' size='small' variant='company' />
                  <Typography variant='h5' sx={{ mt: 2, mb: 1 }}>
                    Companies
                  </Typography>
                  <Typography color='text.secondary' sx={{ mb: 2 }}>
                    See which doctors each company paid, how much, and which drugs the payments were tied to.
                  </Typography>
                  <Typography color='primary' sx={{ fontWeight: 'bold' }}>
                    Open
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
          <Grid item xs={12} md={4} key='drug'>
            <Card variant='outlined' >
              <CardActionArea component={NavLink} to='/drugs'>
                <CardContent sx={{ p: 3 }}>
                  <Chip label='Drug' size='small' variant='drug' />
                  <Typography variant='h5' sx={{ mt: 2, mb: 1 }}>
                    Drugs
                  </Typography>
                  <Typography color='text.secondary' sx={{ mb: 2 }}>
                    Follow a drug from the payments linked to it to the doctors who prescribed it.
                  </Typography>
                  <Typography color='primary' sx={{ fontWeight: 'bold' }}>
                    Open
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        </Grid>

        <Typography variant='h4' sx={{ mt: 3, mb: 2 }}>
          Look for patterns
        </Typography>
        <Grid container spacing={3} sx={{ mb: 6 }}>
          <Grid item xs={12} md={6} key='explorer'>
            <Card variant='outlined' >
              <CardActionArea component={NavLink} to='/explorer'>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant='h5' sx={{ mt: 2, mb: 1 }}>
                    Explorer
                  </Typography>
                  <Typography color='text.secondary' sx={{ mb: 2 }}>
                    Filter by state and specialty to see where industry payments and prescribing are concentrated.
                  </Typography>
                  <Typography color='primary' sx={{ fontWeight: 'bold' }}>
                    Open
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
          <Grid item xs={12} md={6} key='influence'>
            <Card variant='outlined' >
              <CardActionArea component={NavLink} to='/influence'>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant='h5' sx={{ mt: 2, mb: 1 }}>
                    Influence Finder
                  </Typography>
                  <Typography color='text.secondary' sx={{ mb: 2 }}>
                    Compare prescribing between doctors who received payments and doctors who did not, drug by drug.
                  </Typography>
                  <Typography color='primary' sx={{ fontWeight: 'bold' }}>
                    Open
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        </Grid>

      </Container>
    </Box>
  );
};
