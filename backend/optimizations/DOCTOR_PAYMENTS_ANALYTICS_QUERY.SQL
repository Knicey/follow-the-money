-- NON-OPTIMIZED VERSION

WITH DoctorPayments AS (
    SELECT
        p.npi,
        SUM(p.amount) AS total_payments,
        SUM(p.number_of_payments) AS payment_count,
        COUNT(DISTINCT p.company_id) AS company_count
    FROM payment p
    GROUP BY p.npi
),
DoctorPrescriptions AS (
    SELECT
        pr.npi,
        SUM(pr.total_claims) AS total_claims,
        SUM(pr.total_drug_cost) AS total_drug_cost,
        SUM(pr.total_beneficiaries) AS total_beneficiaries,
        COUNT(DISTINCT pr.drug_id) AS drug_count
    FROM prescription pr
    GROUP BY pr.npi
)
SELECT
    d.npi,
    d.first_name,
    d.last_name,
    d.specialty,
    d.primary_type,
    d.city,
    d.state,
    COALESCE(dp.total_payments, 0) AS total_payments,
    COALESCE(dp.payment_count, 0) AS payment_count,
    COALESCE(dp.company_count, 0) AS company_count,
    COALESCE(dr.total_claims, 0) AS total_claims,
    COALESCE(dr.total_drug_cost, 0) AS total_drug_cost,
    COALESCE(dr.total_beneficiaries, 0) AS total_beneficiaries,
    COALESCE(dr.drug_count, 0) AS drug_count
FROM doctor d
LEFT JOIN DoctorPayments dp ON dp.npi = d.npi
LEFT JOIN DoctorPrescriptions dr ON dr.npi = d.npi
ORDER BY total_payments DESC;

-- OPTIMIZED VERSION
-- Execute creation using an authorized database account.

CREATE MATERIALIZED VIEW public.mv_doctor_payments_analytics AS
WITH DoctorPayments AS (
    SELECT
        p.npi,
        SUM(p.amount) AS total_payments,
        SUM(p.number_of_payments) AS payment_count,
        COUNT(DISTINCT p.company_id) AS company_count
    FROM payment p
    GROUP BY p.npi
),
DoctorPrescriptions AS (
    SELECT
        pr.npi,
        SUM(pr.total_claims) AS total_claims,
        SUM(pr.total_drug_cost) AS total_drug_cost,
        SUM(pr.total_beneficiaries) AS total_beneficiaries,
        COUNT(DISTINCT pr.drug_id) AS drug_count
    FROM prescription pr
    GROUP BY pr.npi
)
SELECT
    d.npi,
    d.first_name,
    d.last_name,
    d.specialty,
    d.primary_type,
    d.city,
    d.state,
    COALESCE(dp.total_payments, 0) AS total_payments,
    COALESCE(dp.payment_count, 0) AS payment_count,
    COALESCE(dp.company_count, 0) AS company_count,
    COALESCE(dr.total_claims, 0) AS total_claims,
    COALESCE(dr.total_drug_cost, 0) AS total_drug_cost,
    COALESCE(dr.total_beneficiaries, 0) AS total_beneficiaries,
    COALESCE(dr.drug_count, 0) AS drug_count
FROM doctor d
LEFT JOIN DoctorPayments dp ON dp.npi = d.npi
LEFT JOIN DoctorPrescriptions dr ON dr.npi = d.npi;

GRANT SELECT ON public.mv_doctor_payments_analytics TO rds_guest;

-- Optimized application query

SELECT *
FROM public.mv_doctor_payments_analytics
ORDER BY total_payments DESC;

-- Refresh after underlying data changes:
-- REFRESH MATERIALIZED VIEW public.mv_doctor_payments_analytics;
