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

import { formatCurrency, formatSpecialty, formatNameReverse } from '../helpers/formatter';

// limit to 50 suggestions so the dropdown stays fast
const limitOptions = createFilterOptions({ limit: 50 });

export default function DoctorHomePage() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pageSize, setPageSize] = useState(25);
  const [search, setSearch] = useState('');

  const doctorOptions = useMemo(() => {
    return [...new Set(doctors.map((doctor) => formatNameReverse(doctor.first_name, doctor.last_name)).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b));
  }, [doctors]);

  const filteredDoctors = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return doctors;

    return doctors.filter((doctor) =>
      formatNameReverse(doctor.first_name, doctor.last_name).toLocaleLowerCase().includes(query)
      || String(doctor.npi).startsWith(query)
    );
  }, [doctors, search]);

  useEffect(() => {
    fetch(`http://${config.server_host}:${config.server_port}/doctors`)
      .then(res => res.json())
      .then(resJson => setDoctors(resJson))
      .catch(() => setError('Could not load doctors. Check that the backend is running.'))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    {
      field: 'name',
      headerName: 'Doctor',
      minWidth: 180,
      flex: 1,
      valueGetter: (params) => formatNameReverse(params.row.first_name, params.row.last_name),
      renderCell: (params) => (
        <Link component={NavLink} to={`/doctors/${params.row.npi}`} underline='hover'>
          {params.value}
        </Link>
      ),
    },
    {
      field: 'specialty',
      headerName: 'Specialty',
      minWidth: 180,
      flex: 1.2,
      valueGetter: ({ value }) => formatSpecialty(value),
    },
    { field: 'city', headerName: 'City', minWidth: 150 },
    { field: 'state', headerName: 'State', minWidth: 80 },
    {
      field: 'total_payments',
      headerName: 'Payments received',
      type: 'number',
      minWidth: 180,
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
  ];

  return (
    <Container>
      <Typography variant='h4' sx={{ my: 2 }}>
        Doctors
      </Typography>
      <Typography color='text.secondary' sx={{ my: 2 }}>
        See the payments each doctor received and the cost of the drugs they prescribed. Select a doctor to see the details.
      </Typography>

      {error && <Alert severity='error' sx={{ my: 2 }} >{error}</Alert>}

      <Paper variant='outlined' sx={{ p: 3, my: 3 }}>
        <Grid container spacing={2} alignItems='center'>
          <Grid item xs={12} md={10}>
            <Autocomplete
              freeSolo
              options={doctorOptions}
              filterOptions={limitOptions}
              value={search}
              inputValue={search}
              onChange={(_, value) => setSearch(value || '')}
              onInputChange={(_, value) => setSearch(value)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  size='small'
                  label='Doctor name or NPI'
                  placeholder='Search by doctor name or NPI'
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
        rows={filteredDoctors}
        columns={columns}
        pageSize={pageSize}
        onPageSizeChange={setPageSize}
        rowsPerPageOptions={[25, 50, 100]}
        getRowId={(row) => row.npi}
        loading={loading}
        autoHeight
        initialState={{ sorting: { sortModel: [{ field: 'total_payments', sort: 'desc' }] } }}
        sx={{ my: 4 }}
        variant="doctor"
      />
    </Container>
  );
}
