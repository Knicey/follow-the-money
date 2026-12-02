from typing import Any

from psycopg import Connection


DOCTOR_PAYMENTS_ANALYTICS_QUERY = """
SELECT *
FROM public.mv_doctor_payments_analytics
ORDER BY total_payments DESC;
"""

COMPANY_PAYMENTS_ANALYTICS_QUERY = """
SELECT *
FROM public.mv_company_payments_analytics
ORDER BY total_amount DESC NULLS LAST;
"""


DOCTOR_HIGH_PAYMENTS_ANALYTICS_QUERY = """
WITH DoctorTotals AS (
    SELECT
        d.npi,
        d.first_name,
        d.last_name,
        d.specialty,
        d.state,
        SUM(p.amount) AS total_payments
    FROM doctor d
    JOIN payment p ON p.npi = d.npi
    GROUP BY
        d.npi,
        d.first_name,
        d.last_name,
        d.specialty,
        d.state
),
SpecialtyBenchmarks AS (
    SELECT
        specialty,
        COUNT(*) AS doctors_with_payments,
        percentile_cont(0.50)
            WITHIN GROUP (ORDER BY total_payments)
            AS median_payment,
        percentile_cont(0.95)
            WITHIN GROUP (ORDER BY total_payments)
            AS p95_payment,
        AVG(total_payments) AS avg_payment
    FROM DoctorTotals
    WHERE specialty IS NOT NULL
    GROUP BY specialty
    HAVING COUNT(*) >= 10
)
SELECT
    dt.npi,
    dt.first_name,
    dt.last_name,
    dt.specialty,
    dt.state,
    dt.total_payments,
    sb.doctors_with_payments,
    ROUND(sb.median_payment::numeric, 2)
        AS specialty_median,
    ROUND(sb.avg_payment::numeric, 2)
        AS specialty_average,
    ROUND(sb.p95_payment::numeric, 2)
        AS specialty_95th_percentile,
    ROUND(
        (dt.total_payments / NULLIF(sb.median_payment, 0))::numeric,
        2
    ) AS multiple_of_median
FROM DoctorTotals dt
JOIN SpecialtyBenchmarks sb
    ON sb.specialty = dt.specialty
WHERE dt.total_payments > sb.p95_payment
ORDER BY dt.total_payments DESC;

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