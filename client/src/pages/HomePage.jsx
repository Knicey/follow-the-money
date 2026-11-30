import { useEffect, useState } from 'react';
import {
  Container,
  Link,
  Typography,
  Grid,
  Card,
  CardActionArea,
  CardContent,
  Chip,
} from '@mui/material';
import { NavLink } from 'react-router-dom';

export default function HomePage() {

  return (
    <Container>
      <Typography variant='h3'sx={{ mt: 2, mb: 3 }}>
        Follow the Money
      </Typography>
      <Typography variant='h4' sx={{ mb: 3 }}>
        Browse the data
      </Typography>
      <Grid container spacing={3} sx={{ mb: 6 }}>
        <Grid item xs={12} md={4} key='doctor'>
          <Card variant='outlined' >
            <CardActionArea component={NavLink} to='/doctors' sx={{ height: '100%', alignItems: 'flex-start' }}>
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
            <CardActionArea component={NavLink} to='/companies' sx={{ height: '100%', alignItems: 'flex-start' }}>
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
            <CardActionArea component={NavLink} to='/drugs' sx={{ height: '100%', alignItems: 'flex-start' }}>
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

      <Typography variant='h4' sx={{ mb: 3 }}>
        Look for patterns
      </Typography>
      <Grid container spacing={3} sx={{ mb: 6 }}>
        <Grid item xs={12} md={6} key='explorer'>
          <Card variant='outlined' >
            <CardActionArea component={NavLink} to='/explorer' sx={{ height: '100%', alignItems: 'flex-start' }}>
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
            <CardActionArea component={NavLink} to='/influence' sx={{ height: '100%', alignItems: 'flex-start' }}>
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
  );
};
