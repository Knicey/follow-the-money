import { Box, Button, Modal, Typography, Stack, Chip, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { NavLink } from 'react-router-dom';

import { formatCurrency } from '../helpers/formatter';

export default function CompanyDetailsCard({ company, type, handleClose }) {
  const breakdown = (company.payment_breakdown ?? [])
    .sort((a, b) => (b.amount ?? 0) - (a.amount ?? 0));
  const drugs = (company.associated_drugs ?? [])
    .sort((a, b) => a.brand_name.localeCompare(b.brand_name));

  return (
    <Modal
      open={true}
      onClose={handleClose}
      style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}
    >
      <Box
        p={3}
        style={{ background: 'white', borderRadius: '16px', border: '2px solid #000', width: 640, maxHeight: '85vh', overflowY: 'auto' }}
      >
        <div style={{ margin: 20 }}>
          <Typography variant='body2'>
            Company
          </Typography>
          <Chip
            key={company.company_id}
            label={company.company_name}
            component={NavLink}
            to={`/companies/${company.company_id}`}
            clickable
            variant='company'
            sx={{ mb: 2 }}
          />

          {type == "payment" && <Box>
            <Typography variant='body2'>
              Total paid
            </Typography>
            <Typography variant='body1' sx={{ mb: 2 }}>
              <b>{formatCurrency(company.total_amount)}</b>
            </Typography>

            <Typography variant='body2'>
              Payments by type
            </Typography>
            {breakdown.length === 0 ? (
              <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>None listed.</Typography>
            ) : (
              <Table size='small' sx={{ mb: 2 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Type</TableCell>
                    <TableCell align='right'>Amount</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {breakdown.map((item) => (
                    <TableRow key={item.category}>
                      <TableCell>{item.category}</TableCell>
                      <TableCell align='right'>{formatCurrency(item.amount)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Box>}

          {type == "drug" && <Box>
            <Typography variant='body2' sx={{ mb: 1 }}>
              Linked drugs
            </Typography>
            {drugs.length === 0 ? (
              <Typography variant='body2' color='text.secondary'>None listed.</Typography>
            ) : (
              <Stack direction='row' spacing={1} rowGap={0.5} sx={{ flexWrap: 'wrap' }}>
                {drugs.map((drug) => (
                  <Chip
                    key={drug.drug_id}
                    label={drug.brand_name}
                    component={NavLink}
                    to={`/drugs/${drug.drug_id}`}
                    clickable
                    variant='drug'
                    sx={{ mb: 1 }}
                  />
                ))}
              </Stack>
            )}
          </Box>}
        </div>
        <Button onClick={handleClose} style={{ left: '50%', transform: 'translateX(-50%)' }} >
          Close
        </Button>
      </Box>
    </Modal>
  );
}
