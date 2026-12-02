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