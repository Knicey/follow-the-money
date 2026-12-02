from typing import Any

from psycopg import Connection


DOCTOR_PAYMENTS_ANALYTICS_QUERY = """
SELECT *
FROM public.mv_doctor_payments_analytics
ORDER BY total_payments DESC;
"""

COMPANY_PAYMENTS_ANALYTICS_QUERY = """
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
    ON cd.company_id = c.company_id
ORDER BY cs.total_amount DESC NULLS LAST;
"""


DOCTOR_HIGH_PAYMENTS_ANALYTICS_QUERY = """
SELECT *
FROM public.mv_doctor_high_payments_analytics
ORDER BY total_payments DESC;
"""


PRESC_BETWEEN_DOCTORS_ANALYTICS_QUERY = """
SELECT
    specialty,
    state,
    drug_id,
    brand_name,
    generic_name,
    payment_status,
    prescribing_doctors,
    total_claims,
    avg_claims_per_prescriber,
    total_drug_cost,
    cost_per_claim
FROM mv_presc_btwn_doctors_analytics
ORDER BY
    specialty,
    brand_name,
    state,
    (payment_status = 'Paid') DESC;
"""


def fetch_doctor_payments_analytics(connection: Connection[Any]) -> list[dict[str, Any]]:
    with connection.cursor() as cursor:
        cursor.execute(DOCTOR_PAYMENTS_ANALYTICS_QUERY)
        return cursor.fetchall()


def fetch_company_payments_analytics(connection: Connection[Any]) -> list[dict[str, Any]]:
    with connection.cursor() as cursor:
        cursor.execute(COMPANY_PAYMENTS_ANALYTICS_QUERY)
        return cursor.fetchall()

def fetch_doctor_high_payments_analytics(connection: Connection[Any]) -> list[dict[str, Any]]:
    with connection.cursor() as cursor:
        cursor.execute(DOCTOR_HIGH_PAYMENTS_ANALYTICS_QUERY)
        return cursor.fetchall()

def fetch_presc_between_doctors_analytics(connection: Connection[Any]) -> list[dict[str, Any]]:
    with connection.cursor() as cursor:
        cursor.execute(PRESC_BETWEEN_DOCTORS_ANALYTICS_QUERY)
        return cursor.fetchall()