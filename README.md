# follow-the-money
Drug and device companies pay doctors billions of dollars a year for meals, speaking fees, consulting, and travel. All of it is public, but what is the impact on what those doctors actually prescribe? Our app joins federal payment records with Medicare prescribing data so users can explore who gets paid, by whom, and whether payments line up with prescribing patterns.

## Data Cleaning

The cleaning notebook is [data_clean/pharma_drug_submission.ipynb](data_clean/pharma_drug_submission.ipynb). Raw data is not committed (`data_clean/data/` is git-ignored), so download the files and place them in `data_clean/data/` with the exact names below before running it.

| File name | Source |
| --- | --- |
| `General_Payments_2024.csv` | CMS Open Payments, General Payment Data, program year 2024 |
| `Med_Prescribers_2024.csv` | CMS Medicare Part D Prescribers, by Provider and Drug, 2024 |

Expected layout:

```text
data_clean/
├── pharma_drug_submission.ipynb
├── requirements.txt       # Python dependencies
├── data/                  # raw inputs (git-ignored)
│   ├── General_Payments_2024.csv
│   └── Med_Prescribers_2024.csv
└── output/                # created by the notebook
    ├── cleaned_companies.csv
    ├── cleaned_doctors.csv
    ├── cleaned_prescriptions.csv
    └── cleaned_drugs.csv
```

Notes:
- File names must match the `DATASET` mapping in the notebook; rename downloads if needed.
- Files are read as CSV in chunks of 500,000 rows.
- From `data_clean/`, install the Python dependencies with `pip install -r requirements.txt`.
- Run the notebook from `data_clean/`, since paths (`./data`, `./output`) are relative.

## Data Cleaning

The cleaning notebook is [data_clean/pharma_drug_submission.ipynb](data_clean/pharma_drug_submission.ipynb). Raw data is not committed (`data_clean/data/` is git-ignored), so download the files and place them in `data_clean/data/` with the exact names below before running it.

| File name | Source |
| --- | --- |
| `General_Payments_2024.csv` | CMS Open Payments, General Payment Data, program year 2024 |
| `Med_Prescribers_2024.csv` | CMS Medicare Part D Prescribers, by Provider and Drug, 2024 |

Expected layout:

```text
data_clean/
├── pharma_drug_submission.ipynb
├── requirements.txt       # Python dependencies
├── data/                  # raw inputs (git-ignored)
│   ├── General_Payments_2024.csv
│   └── Med_Prescribers_2024.csv
└── output/                # created by the notebook
    ├── cleaned_companies.csv
    ├── cleaned_doctors.csv
    ├── cleaned_prescriptions.csv
    └── cleaned_drugs.csv
```

Notes:
- File names must match the `DATASET` mapping in the notebook; rename downloads if needed.
- Files are read as CSV in chunks of 500,000 rows.
- From `data_clean/`, install the Python dependencies with `pip install -r requirements.txt`.
- Run the notebook from `data_clean/`, since paths (`./data`, `./output`) are relative.

## Backend

The API uses FastAPI and connects to PostgreSQL using psycopg. FastAPI provides an interactive Swagger UI for trying the endpoints.

1. Create a Python virtual environment and install the dependencies from the project root:

   ```powershell
   py -m venv .venv
   .\.venv\Scripts\python.exe -m pip install -r requirements.txt
   ```

2. Copy `.env.example` to `.env` and set `RDS_HOST`, `RDS_PORT`, `RDS_DB`, `RDS_USER`, and `RDS_PASSWORD`.
3. Start the development server from the project root:

   ```powershell
   .\.venv\Scripts\python.exe -m uvicorn backend.main:app --reload
   ```

   Or, in PowerShell, use the launcher script:

   ```powershell
   .\run.ps1
   ```

Open http://127.0.0.1:8000/docs to try the endpoints in Swagger UI.

## Frontend

The client is a React app built with Vite and MUI.

1. Start the backend first (see above). The client reads the API address from `client/src/config.json`, which points to `localhost:8000` by default.
2. In a second terminal, install the dependencies from the `client` folder (only needed the first time, or after `package.json` changes):

   ```powershell
   cd client
   npm install
   ```

3. Start the development server:

   ```powershell
   npm start
   ```

The app opens at http://localhost:3000 and reloads when you save a file. Keep both terminals running while you work.