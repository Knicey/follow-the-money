-- NON-OPTIMIZED VERSION

WITH CompanySummary AS (
    SELECT
        c.company_id,
        c.company_name,
        SUM(p.amount) AS total_amount,
        COUNT(DISTINCT p.npi) AS doctors_paid,
        COUNT(p.record_id) AS payment_records,
        SUM(p.number_of_payments) AS individual_payments
    FROM company c
    LEFT JOIN payment p
        ON p.company_id = c.company_id
    GROUP BY c.company_id, c.company_name
),
PaymentCategories AS (
    SELECT
        company_id,
        nature_of_payments,
        SUM(amount) AS category_amount
    FROM payment
    GROUP BY company_id, nature_of_payments
)
SELECT
    cs.company_id,
    cs.company_name,
    cs.total_amount,
    cs.doctors_paid,
    cs.payment_records,
    cs.individual_payments,
    COALESCE(
        jsonb_agg(
            DISTINCT jsonb_build_object(
                'category', pc.nature_of_payments,
                'amount', pc.category_amount
            )
        ) FILTER (
            WHERE pc.nature_of_payments IS NOT NULL
        ),
        '[]'::jsonb
    ) AS payment_breakdown,
    COALESCE(
        (
            SELECT jsonb_agg(

                DISTINCT jsonb_build_object(
                    'drug_id', d.drug_id,
                    'brand_name', d.brand_name,
                    'generic_name', d.generic_name
                )
            )
            FROM payment p
            JOIN paymentbydrug pbd
               ON pbd.record_id = p.record_id
            JOIN drug d
               ON d.drug_id = pbd.drug_id
            WHERE p.company_id = cs.company_id
       ),
        '[]'::jsonb
    ) AS associated_drugs
FROM CompanySummary cs
LEFT JOIN PaymentCategories pc
    ON pc.company_id = cs.company_id
GROUP BY
    cs.company_id,
    cs.company_name,
    cs.total_amount,
    cs.doctors_paid,
    cs.payment_records,
    cs.individual_payments
ORDER BY cs.total_amount DESC NULLS LAST;

-- OPTIMIZED VERSION
-- This optimized version uses CTEs and removes uses of DISTINCT to improve query performance
-- It also creates uses a materialized view to further improve query performance
-- since the data is updated infrequently

DROP MATERIALIZED VIEW IF EXISTS mv_company_payments_analytics;

CREATE MATERIALIZED VIEW mv_company_payments_analytics AS
WITH CompanyDoctor AS (
    SELECT
        company_id,
        npi,
        SUM(amount) AS amount,
        COUNT(*) AS payment_records,
        SUM(number_of_payments) AS individual_payments
    FROM payment
    GROUP BY company_id, npi
),
CompanySummary AS (
    SELECT
        company_id,
        SUM(amount) AS total_amount,
        COUNT(*) AS doctors_paid,
        SUM(payment_records) AS payment_records,
        SUM(individual_payments) AS individual_payments
    FROM CompanyDoctor
    GROUP BY company_id
),
CategoryTotals AS (
    SELECT
        company_id,
        nature_of_payments,
        SUM(amount) AS category_amount
    FROM payment
    WHERE nature_of_payments IS NOT NULL
    GROUP BY company_id, nature_of_payments
),
PaymentCategories AS (
    SELECT
        company_id,
        jsonb_agg(
            jsonb_build_object(
                'category', nature_of_payments,
                'amount', category_amount
            )
        ) AS payment_breakdown
    FROM CategoryTotals
    GROUP BY company_id
),
CompanyDrugPairs AS (
    SELECT
        p.company_id,
        pbd.drug_id
    FROM payment p
    JOIN paymentbydrug pbd
        ON pbd.record_id = p.record_id
    GROUP BY p.company_id, pbd.drug_id
),
CompanyDrugs AS (
    SELECT
        cdp.company_id,
        jsonb_agg(
            jsonb_build_object(
                'drug_id', d.drug_id,
                'brand_name', d.brand_name,
                'generic_name', d.generic_name
            )
        ) AS associated_drugs
    FROM CompanyDrugPairs cdp
    JOIN drug d
        ON d.drug_id = cdp.drug_id
    GROUP BY cdp.company_id
)
SELECT
    c.company_id,
    c.company_name,
    cs.total_amount,
    COALESCE(cs.doctors_paid, 0) AS doctors_paid,
    COALESCE(cs.payment_records, 0) AS payment_records,
    cs.individual_payments,
    COALESCE(pc.payment_breakdown, '[]'::jsonb) AS payment_breakdown,
    COALESCE(cd.associated_drugs, '[]'::jsonb) AS associated_drugs
FROM company c
LEFT JOIN CompanySummary cs
    ON cs.company_id = c.company_id
LEFT JOIN PaymentCategories pc
    ON pc.company_id = c.company_id
LEFT JOIN CompanyDrugs cd
    ON cd.company_id = c.company_id;

GRANT SELECT ON public.mv_company_payments_analytics TO rds_guest;

-- Optimized application query

SELECT *
FROM public.mv_company_payments_analytics
ORDER BY total_amount DESC NULLS LAST;

-- Refresh after underlying data changes:
-- REFRESH MATERIALIZED VIEW public.mv_company_payments_analytics;
