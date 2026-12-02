import { Card, Container, Link, Typography, useTheme } from '@mui/material'
import { lighten } from '@mui/material/styles';


export default function Footer() {
  const muiTheme = useTheme();

  return (
    <Container sx={{ p: 3, mb: 4 }}>
      <Card sx={{ p: 2, mb: 4, backgroundColor: lighten(muiTheme.palette.success.light, 0.6), }}>
        <Typography variant='h6' component='h2' sx={{ mb: 1 }}>
          About the data
        </Typography>
        <Typography color='text.secondary' sx={{ mb: 1 }}>
          Payments come from <Link href='https://openpaymentsdata.cms.gov/' target='_blank' underline='hover'>CMS Open Payments</Link> general payments for 2024. Prescriptions come from <Link href='https://data.cms.gov/provider-summary-by-type-of-service/medicare-part-d-prescribers/medicare-part-d-prescribers-by-provider-and-drug' target='_blank' underline='hover'>Medicare Part D Prescribers by Provider and Drug
          </Link> for 2024. Both datasets are restricted to the states Connecticut, Idaho, New Mexico, and West Virginia. Missing specialties are classified as unknown.
        </Typography>
        <Typography color='text.secondary'>
          Reported payments do not establish a causal relationship with prescribing behavior.
        </Typography>
      </Card>

      <Typography variant='body2' color='text.secondary'>
        Created by DAMN (Group 9)
      </Typography>
    </Container>
  );
}
