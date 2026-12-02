import { useEffect, useMemo, useState } from 'react';
import {
  Container,
  Typography,
  Alert,
  Link,
  Paper,
  Grid,
  Autocomplete,
  TextField,
  Button,
  createFilterOptions,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { NavLink } from 'react-router-dom';


import config from '../config.json';
import CompanyDetailsCard from '../components/CompanyDetailsCard';

import { formatCurrency, formatNumber } from '../helpers/formatter';

// limit to 50 suggestions so the dropdown stays fast
const limitOptions = createFilterOptions({ limit: 50 });

export default function CompanyHomePage() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pageSize, setPageSize] = useState(25);
  const [companyName, setCompanyName] = useState('');
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [detailType, setDetailType] = useState('');

  const companyOptions = useMemo(() => {
    return [...new Set(companies.map((company) => company.company_name).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b));
  }, [companies]);

  const filteredCompanies = useMemo(() => {
    const query = companyName.trim().toLocaleLowerCase();
    if (!query) return companies;

    return companies.filter((company) =>
      (company.company_name || '').toLocaleLowerCase().includes(query)
    );
  }, [companies, companyName]);


    // TODO: replace this useEffect and columns with actual
  useEffect(() => {
    fetch(`http://${config.server_host}:${config.server_port}/company-payments`)
      .then(res => res.json())
      .then(resJson => setCompanies(resJson))
      .catch(() => setError('Could not load companies. Check that the backend is running.'))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    {
      field: 'company_name',
      headerName: 'Company Name',
      minWidth: 200,
      flex: 1.2,
      renderCell: (params) => (
        <Link component={NavLink} to={`/companies/${params.row.company_id}`} underline='hover'>
          {params.value}
        </Link>
      ),
    },
    {
      field: 'company_id',
      headerName: 'Company ID',
      minWidth: 100,
      flex: 0.7,
    },
    {
      field: 'doctors_paid',
      headerName: 'Doctors Paid',
      type: 'number',
      minWidth: 100,
      flex: 0.7,
      valueFormatter: ({ value }) => formatNumber(value),
    },
     {
      field: 'payment_records',
      headerName: 'Payments',
      type: 'number',
      minWidth: 100,
      flex: 0.7,
      valueFormatter: ({ value }) => formatNumber(value),
    },
    {
      field: 'total_amount',
      headerName: 'Total Amount',
      type: 'number',
      minWidth: 180,
      flex: 1,
      valueFormatter: ({ value }) => formatCurrency(value),
    },
    {
      field: 'payment_types',
      headerName: 'Payment types',
      type: 'number',
      minWidth: 130,
      valueGetter: (params) => params.row.payment_breakdown?.length ?? 0,
      renderCell: (params) => params.value === 0 ? '—' : (
        <Link component='button' variant='body2' underline='hover' onClick={() => 
        {setDetailType('payment'); setSelectedCompany(params.row);}}>
          {params.value} {params.value === 1 ? 'type' : 'types'}
        </Link>
      ),
    },
    {
      field: 'linked_drugs',
      headerName: 'Linked drugs',
      type: 'number',
      minWidth: 130,
      valueGetter: (params) => params.row.associated_drugs?.length ?? 0,
      renderCell: (params) => params.value === 0 ? '—' : (
        <Link component='button' variant='body2' underline='hover' onClick={() => 
        {setDetailType('drug'); setSelectedCompany(params.row);}}>
          {params.value} {params.value === 1 ? 'drug' : 'drugs'}
        </Link>
      ),
    },
  ];

  return (
    <Container>
      {selectedCompany && <CompanyDetailsCard company={selectedCompany} type={detailType} handleClose={() => {setDetailType(''); setSelectedCompany(null);}} />}
      <Typography variant='h4' sx={{ my: 2 }}>
        Companies
      </Typography>
      <Typography color='text.secondary' sx={{ my: 2 }}>
        See the total payments each company made. Select a company to see the details.
      </Typography>

      {error && <Alert severity='error' sx={{ my: 2 }} >{error}</Alert>}

      <Paper variant='outlined' sx={{ p: 3, my: 3 }}>
        <Grid container spacing={2} alignItems='center'>
          <Grid item xs={12} md={10}>
            <Autocomplete
              freeSolo
              options={companyOptions}
              filterOptions={limitOptions}
              value={companyName}
              inputValue={companyName}
              onChange={(_, value) => setCompanyName(value || '')}
              onInputChange={(_, value) => setCompanyName(value)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  size='small'
                  label='Company name'
                  placeholder='Search by company name'
                />
              )}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <Button
              fullWidth
              variant='outlined'
              sx={{ height: 40 }}
              onClick={() => setCompanyName('')}
              disabled={!companyName}
            >
              Reset filter
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <DataGrid
        rows={filteredCompanies}
        columns={columns}
        pageSize={pageSize}
        onPageSizeChange={setPageSize}
        rowsPerPageOptions={[25, 50, 100]}
        getRowId={(row) => row.company_id}
        loading={loading}
        autoHeight
        initialState={{ sorting: { sortModel: [{ field: 'total_amount', sort: 'desc' }] } }}
        sx={{ my: 4 }}
        variant="company"
      />
    </Container>
  );
}
