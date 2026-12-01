-----------------------------------------------------------------------------------------------------------
---  NON-OPTIMIZED VERSION  ---
-----------------------------------------------------------------------------------------------------------
SELECT
    d.specialty,
    d.state,
    dr.drug_id,
    dr.brand_name,
    dr.generic_name,
    CASE
        WHEN COALESCE(SUM(p.amount), 0) > 0 THEN 'Paid'
        ELSE 'Unpaid'
    END AS payment_status,
    COUNT(DISTINCT pr.npi) AS prescribing_doctors,
    SUM(pr.total_claims) AS total_claims,
    ROUND(AVG(pr.total_claims::numeric), 2) AS avg_claims_per_prescriber,
    ROUND(SUM(pr.total_drug_cost), 2) AS total_drug_cost,
    ROUND(
        SUM(pr.total_drug_cost) / NULLIF(SUM(pr.total_claims), 0),
        2
    ) AS cost_per_claim
FROM doctor d
JOIN prescription pr
    ON pr.npi = d.npi
JOIN drug dr
    ON dr.drug_id = pr.drug_id
LEFT JOIN payment p
    ON p.npi = d.npi
GROUP BY
    d.specialty,
    d.state,
    dr.drug_id,
    dr.brand_name,
    dr.generic_name,
    d.npi
ORDER BY
    d.specialty,
    dr.brand_name,
    d.state,
    CASE
        WHEN COALESCE(SUM(p.amount), 0) > 0 THEN 'Paid'
        ELSE 'Unpaid'
    END ASC;

-----------------------------------------------------------------------------------------------------------
---                                     OPTIMIZED VERSION                                               ---
-- This optimized version uses materialized views and pre-aggregates payment and prescription data
-- to improve query performance for analytics between doctors and prescriptions.                        ---
-----------------------------------------------------------------------------------------------------------

DROP MATERIALIZED VIEW IF EXISTS mv_presc_btwn_doctors_analytics;

CREATE MATERIALIZED VIEW mv_presc_btwn_doctors_analytics AS
WITH DoctorPaymentSummary AS (
    SELECT
        npi,
        COALESCE(SUM(amount), 0) AS total_payments
    FROM payment
    GROUP BY npi
),
DoctorPaymentStatus AS (
    SELECT
        d.npi,
        d.specialty,
        d.state,
        COALESCE(dps.total_payments, 0) > 0 AS received_payment
    FROM doctor d
    LEFT JOIN DoctorPaymentSummary dps ON dps.npi = d.npi
),
PrescribingSummary AS (
    SELECT
        dps.specialty,
        dps.state,
        dps.received_payment,
        pr.drug_id,
        COUNT(DISTINCT pr.npi) AS prescribing_doctors,
        SUM(pr.total_claims) AS total_claims,
        AVG(pr.total_claims::numeric) AS avg_claims_per_prescriber,
        SUM(pr.total_drug_cost) AS total_drug_cost,
        SUM(pr.total_drug_cost)
            / NULLIF(SUM(pr.total_claims), 0)
            AS cost_per_claim
    FROM DoctorPaymentStatus dps
    JOIN prescription pr ON pr.npi = dps.npi
    GROUP BY
        dps.specialty,
        dps.state,
        dps.received_payment,
        pr.drug_id
)
SELECT
    ps.specialty,
    ps.state,
    dr.drug_id,
    dr.brand_name,
    dr.generic_name,
    CASE
        WHEN ps.received_payment THEN 'Paid'
        ELSE 'Unpaid'
    END AS payment_status,
    ps.prescribing_doctors,
    ps.total_claims,
    ROUND(ps.avg_claims_per_prescriber, 2)
        AS avg_claims_per_prescriber,
    ROUND(ps.total_drug_cost, 2) AS total_drug_cost,
    ROUND(ps.cost_per_claim, 2) AS cost_per_claim
FROM PrescribingSummary ps
JOIN drug dr ON dr.drug_id = ps.drug_id;