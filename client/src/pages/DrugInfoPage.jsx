import { useEffect, useState, } from 'react';
import { Container, Link, Typography, Stack, Card, Alert, Chip } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { NavLink, useParams } from 'react-router-dom';

import config from '../config.json';

import PaymentDrugCard from '../components/PaymentDrugCard';
import { formatCurrency, formatNumber, formatSpecialty, formatNameReverse } from '../helpers/formatter';

const API = `http://${config.server_host}:${config.server_port}`;

export default function DrugInfoPage() {
  const { drug_id } = useParams();

  const [notFound, setNotFound] = useState(false);

  const [drug, setDrug] = useState(null);
  const [errorDrug, setErrorDrug] = useState(null);
 
  const [payments, setPayments] = useState([]);
  const [loadingPay, setLoadingPay] = useState(true);
  const [errorPay, setErrorPay] = useState(null);
  const [pageSizePay, setPageSizePay] = useState(10);
 
  const [prescribers, setPrescribers] = useState([]);
  const [loadingPre, setLoadingPre] = useState(true);
  const [errorPre, setErrorPre] = useState(null);
  const [pageSizePre, setPageSizePre] = useState(10);
 
  const [paidPrescribers, setPaidPrescribers] = useState([]);
  const [loadingPaidPre, setLoadingPaidPre] = useState(true);
  const [errorPaidPre, setErrorPaidPre] = useState(null);
  const [pageSizePaidPre, setPageSizePaidPre] = useState(10);

  // drugs for the payment row the user clicked
  const [selectedPayment, setSelectedPayment] = useState(null);

  useEffect(() => {
    fetch(`${API}/drugs/${drug_id}`)
      .then(res => {
        // 404 = not found, 422 = invalid
        if (res.status === 404 || res.status === 422) {
          setNotFound(true);
          return null;
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(resJson => setDrug(resJson))
      .catch(() => setErrorDrug('Could not load drug info. Check that the backend is running.'));

    fetch(`${API}/drugs/${drug_id}/payments`)
      .then(res => res.json())
      .then(resJson => setPayments(resJson))
      .catch(() => setErrorPay('Could not load drug payments. Check that the backend is running.'))
      .finally(() => setLoadingPay(false));
    
    fetch(`${API}/drugs/${drug_id}/prescribers`)
      .then(res => res.json())
      .then(resJson => setPrescribers(resJson))
      .catch(() => setErrorPre('Could not load drug prescribers. Check that the backend is running.'))
      .finally(() => setLoadingPre(false));
 
    fetch(`${API}/drugs/${drug_id}/paid-prescribers`)
      .then(res => res.json())
      .then(resJson => setPaidPrescribers(resJson))
      .catch(() => setErrorPaidPre('Could not load doctors who were both paid for and prescribed this drug. Check that the backend is running.'))
      .finally(() => setLoadingPaidPre(false));
  }, [drug_id]);
 
  const paymentColumns = [
    {
      field: 'company_name',
      headerName: 'Company',
      minWidth: 180,
      flex: 1,
      renderCell: (params) => (
        <Link component={NavLink} to={`/companies/${params.row.company_id}`} underline='hover'>
          {params.value}
        </Link>
      ),
    },
    {
      field: 'doctor',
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
      field: 'amount',
      headerName: 'Amount',
      type: 'number',
      minWidth: 100,
      flex: 0.7,
      valueFormatter: ({ value }) => formatCurrency(value),
    },
    {
      field: 'number_of_payments',
      headerName: 'Payments',
      type: 'number',
      minWidth: 70,
      valueFormatter: ({ value }) => formatNumber(value),
    },
    { field: 'nature_of_payments', headerName: 'Nature', minWidth: 180, flex: 1 },
    { field: 'form_of_payments', headerName: 'Form', minWidth: 180, flex: 1 },
  ];
 
  const prescriberColumns = [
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
      field: 'total_claims',
      headerName: 'Claims',
      type: 'number',
      minWidth: 100,
      valueFormatter: ({ value }) => formatNumber(value),
    },
    {
      field: 'total_beneficiaries',
      headerName: 'Patients',
      type: 'number',
      minWidth: 100,
      valueFormatter: ({ value }) => formatNumber(value),
    },
    {
      field: 'total_drug_cost',
      headerName: 'Drug cost',
      type: 'number',
      minWidth: 150,
      flex: 1,
      valueFormatter: ({ value }) => formatCurrency(value),
    },
  ];

  const paidPrescriberColumns = [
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
      field: 'total_related_payments',
      headerName: 'Amount',
      type: 'number',
      minWidth: 100,
      flex: 0.7,
      valueFormatter: ({ value }) => formatCurrency(value),
    },
    {
      field: 'n_related_payments',
      headerName: 'Payments',
      type: 'number',
      minWidth: 70,
      valueFormatter: ({ value }) => formatNumber(value),
    },
    {
      field: 'total_beneficiaries',
      headerName: 'Patients',
      type: 'number',
      minWidth: 100,
      valueFormatter: ({ value }) => formatNumber(value),
    },
    {
      field: 'total_drug_cost',
      headerName: 'Drug cost',
      type: 'number',
      minWidth: 150,
      flex: 1,
      valueFormatter: ({ value }) => formatCurrency(value),
    },
  ];


  return notFound ? (
    <Alert severity='warning' sx={{ mb: 2, py: 2, fontSize: '1rem' }}>
      No drug found with ID "{drug_id}". <Link component={NavLink} to='/drugs'>Browse all drugs</Link>.
    </Alert>
  ) : (
    <Container>
      {selectedPayment && <PaymentDrugCard
        payment={selectedPayment}
        handleClose={() => setSelectedPayment(null)} 
      />}

      <Chip
        label='Drug'
        size='small'
        component={NavLink}
        to='/drugs'
        clickable
        variant='drug'
        sx={{ mt: 3 }}
      />

      {errorDrug && <Alert severity='error' sx={{ my: 2 }}>{errorDrug}</Alert>}

      <Typography variant='h4' sx={{ my: 1 }}>
        {drug ? `${drug.brand_name}` : (errorDrug ? 'Error' : 'Loading...')}
      </Typography>

      {drug && (
        <Typography color='text.secondary'>
          {drug.generic_name}
        </Typography>
      )}

      {drug && (
        <Stack direction='row' spacing={2} sx={{ my: 3 }}>
          <Card variant='outlined' sx={{ p: 2, flex: 1 }}>
            <Typography variant='body2' color='text.secondary'>Related payments</Typography>
            <Typography variant='h5' sx={{ color: 'success.dark' }}>{formatCurrency(drug.total_payments)}</Typography>
          </Card>
          <Card variant='outlined' sx={{ p: 2, flex: 1 }}>
            <Typography variant='body2' color='text.secondary'>Cost of prescriptions</Typography>
            <Typography variant='h5' sx={{ color: 'secondary.dark' }}>{formatCurrency(drug.total_drug_cost)}</Typography>
          </Card>
        </Stack>
      )}

      <Typography variant='h5' sx={{ mt: 4 }}>Paid for and prescribed</Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mb: 1 }}>
        Doctors who received payments linked to this drug and also prescribed it.
      </Typography>
      {errorPaidPre && <Alert severity='error' sx={{ mb: 1 }}>{errorPaidPre}</Alert>}
      <DataGrid
        rows={paidPrescribers}
        columns={paidPrescriberColumns}
        getRowId={(row) => row.npi}
        loading={loadingPaidPre}
        pageSize={pageSizePaidPre}
        onPageSizeChange={setPageSizePaidPre}
        rowsPerPageOptions={[10, 25, 50]}
        autoHeight
        variant='drug'
      />

      <Typography variant='h5' sx={{ mt: 4 }}>Payments received</Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mb: 1 }}>
        Click a payment row to see the drugs it was linked to.
      </Typography>
      {errorPay && <Alert severity='error' sx={{ mb: 1 }}>{errorPay}</Alert>}
      <DataGrid
        rows={payments}
        columns={paymentColumns}
        getRowId={(row) => row.record_id}
        loading={loadingPay}
        pageSize={pageSizePay}
        onPageSizeChange={setPageSizePay}
        rowsPerPageOptions={[10, 25, 50]}
        onRowClick={(params) => setSelectedPayment(params.row)}
        autoHeight
        variant='company'
      />

      <Typography variant='h5' sx={{ mt: 4, mb: 1 }}>Prescribed by</Typography>
      {errorPre && <Alert severity='error' sx={{ mb: 1 }}>{errorPre}</Alert>}
      <DataGrid
        rows={prescribers}
        columns={prescriberColumns}
        getRowId={(row) => row.npi}
        loading={loadingPre}
        pageSize={pageSizePre}
        onPageSizeChange={setPageSizePre}
        rowsPerPageOptions={[10, 25, 50]}
        autoHeight
        sx={{ mb: 4 }}
        variant='doctor'
      />
    </Container>
  );
}
