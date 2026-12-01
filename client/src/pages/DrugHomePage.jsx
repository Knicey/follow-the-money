import { useEffect, useState } from 'react';
import { Container, Typography, Alert, Link, useTheme, } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { NavLink } from 'react-router-dom';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, } from 'recharts';

import config from '../config.json';

import { formatCurrency, formatNumber } from '../helpers/formatter';

export default function DrugHomePage() {
  const muiTheme = useTheme();

  const [drugs, setDrugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pageSize, setPageSize] = useState(25);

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

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload[0]) {
      const data = payload[0].payload;
      
      // Combine two columns for the name
      const pointName = `${data.brand_name}`;

      return (
        <div style={{ backgroundColor: '#fff', border: '1px solid #ccc', padding: '10px' }}>
          <b>{pointName}</b><br/>
          {payload[0].name}: {formatCurrency(payload[0].value)}<br/>
          {payload[1].name}: {formatCurrency(payload[1].value)}
        </div>
      );
    }
    return null;
  };

  return (
    <Container>
      <Typography variant='h4' sx={{ my: 2 }}>
        Drugs
      </Typography>
      <Typography color='text.secondary' sx={{ my: 2 }}>
        Industry payments linked to each drug and the cost of its Medicare prescriptions. Select a drug to see which doctors were paid and who prescribed it.
      </Typography>

      {error && <Alert severity='error' sx={{ my: 2 }} >{error}</Alert>}

      <Container sx={{ mt: 4 }} >
        <ResponsiveContainer width="100%" height={300} >
          <ScatterChart width="100%" height={400}>
            <CartesianGrid />
            <XAxis
              type="number"
              label="Prescription drug cost"
              name="Prescription drug cost"
              dataKey="total_drug_cost"
              tickFormatter={formatCurrency}
              height={80}
            />
            <YAxis
              type="number"
              label={{ 
                value: 'Related payments',
                // position: 'insideLeft',
                dx: -50,
                // dy: 20,
                angle: -90
              }}
              name="Related payments"
              dataKey="total_payments"
              tickFormatter={formatCurrency}
              width={150}
            />
            <Tooltip
              // formatter={formatCurrency}
              content={CustomTooltip}
            />
            <Scatter data={drugs} fill={muiTheme.palette.secondary.light} />
          </ScatterChart>
        </ResponsiveContainer>
      </Container>

      <DataGrid
        rows={drugs}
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
