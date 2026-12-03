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

import { formatCurrency, formatNumber } from '../helpers/formatter';

// limit to 50 suggestions so the dropdown stays fast
const limitOptions = createFilterOptions({ limit: 50 });

export default function DrugHomePage() {
  const [drugs, setDrugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pageSize, setPageSize] = useState(25);
  const [search, setSearch] = useState('');
  
  const drugOptions = useMemo(() => {
    return [...new Set(drugs.flatMap((drug) => [drug.brand_name, drug.generic_name]).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b));
  }, [drugs]);

  const filteredDrugs = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return drugs;

    return drugs.filter((drug) =>
      (drug.brand_name || '').toLocaleLowerCase().includes(query)
      || (drug.generic_name || '').toLocaleLowerCase().includes(query)
    );
  }, [drugs, search]);

  useEffect(() => {
    fetch(`http://${config.server_host}:${config.server_port}/drugs`)
      .then(res => res.json())
      .then(resJson => setDrugs(resJson))
      .catch(() => setError('Could not load drugs. Check that the backend is running.'))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    {
      field: 'brand_name',
      headerName: 'Drug',
      minWidth: 180,
      flex: 1,
      renderCell: (params) => (
        <Link component={NavLink} to={`/drugs/${params.row.drug_id}`} underline='hover'>
          {params.value}
        </Link>
      ),
    },
    {
      field: 'generic_name',
      headerName: 'Generic name',
      minWidth: 180,
      flex: 1.2,
    },
    {
      field: 'total_payments',
      headerName: 'Related payments',
      type: 'number',
      minWidth: 160,
      flex: 1,
      valueFormatter: ({ value }) => formatCurrency(value),
    },
    {
      field: 'total_drug_cost',
      headerName: 'Prescription drug cost',
      type: 'number',
      minWidth: 180,
      flex: 1,
      valueFormatter: ({ value }) => formatCurrency(value),
    },
    {
      field: 'total_claims',
      headerName: 'Claims',
      type: 'number',
      minWidth: 110,
      valueFormatter: ({ value }) => formatNumber(value),
    },
  ];

  return (
    <Container>
      <Typography variant='h4' sx={{ my: 2 }}>
        Drugs
      </Typography>
      <Typography color='text.secondary' sx={{ my: 2 }}>
        Industry payments linked to each drug and the cost of its Medicare prescriptions. Select a drug to see which doctors were paid and who prescribed it.
      </Typography>

      {error && <Alert severity='error' sx={{ my: 2 }} >{error}</Alert>}

      <Paper variant='outlined' sx={{ p: 3, my: 3 }}>
        <Grid container spacing={2} alignItems='center'>
          <Grid item xs={12} md={10}>
            <Autocomplete
              freeSolo
              options={drugOptions}
              filterOptions={limitOptions}
              value={search}
              inputValue={search}
              onChange={(_, value) => setSearch(value || '')}
              onInputChange={(_, value) => setSearch(value)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  size='small'
                  label='Drug name'
                  placeholder='Search by brand or generic name'
                />
              )}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <Button
              fullWidth
              variant='outlined'
              sx={{ height: 40 }}
              onClick={() => setSearch('')}
              disabled={!search}
            >
              Reset filter
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <DataGrid
        rows={filteredDrugs}
        columns={columns}
        pageSize={pageSize}
        onPageSizeChange={setPageSize}
        rowsPerPageOptions={[25, 50, 100]}
        getRowId={(row) => row.drug_id}
        loading={loading}
        autoHeight
        initialState={{ sorting: { sortModel: [{ field: 'total_payments', sort: 'desc' }] } }}
        sx={{ my: 4 }}
        variant="drug"
      />
    </Container>
  );
}
