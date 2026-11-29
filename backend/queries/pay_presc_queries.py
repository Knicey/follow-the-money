from typing import Any

from psycopg import Connection


PAYMENT_BY_DRUG_QUERY = """
SELECT d.drug_id, d.brand_name
FROM paymentbydrug pd
JOIN drug d ON d.drug_id = pd.drug_id
WHERE pd.record_id = %s
ORDER BY d.brand_name;
"""

PRESCRIPTION_BY_DOCTOR_QUERY = """
SELECT rx.drug_id, d.brand_name, d.generic_name,
    rx.total_claims, rx.total_day_supply, rx.total_drug_cost, 
    rx.total_beneficiaries
FROM prescription rx
JOIN drug d ON d.drug_id = rx.drug_id
WHERE rx.npi = %s
ORDER BY rx.total_claims DESC NULLS LAST, d.brand_name;
"""

DRUG_SUMMARY_QUERY = """
WITH rx AS (
    SELECT drug_id,
           SUM(total_drug_cost) AS total_drug_cost,
           SUM(total_claims) AS total_claims,
           SUM(total_day_supply) AS total_day_supply
    FROM prescription
    GROUP BY drug_id
), pay AS (
    SELECT pd.drug_id, SUM(p.amount) AS total_payments
    FROM paymentbydrug pd
    JOIN payment p ON p.record_id = pd.record_id
    GROUP BY pd.drug_id
)
SELECT d.drug_id, d.brand_name, d.generic_name,
       COALESCE(pay.total_payments, 0) AS total_payments,
       COALESCE(rx.total_drug_cost, 0) AS total_drug_cost,
       COALESCE(rx.total_claims, 0) AS total_claims,
       COALESCE(rx.total_day_supply, 0) AS total_day_supply
FROM drug d
LEFT JOIN rx  ON rx.drug_id = d.drug_id
LEFT JOIN pay ON pay.drug_id = d.drug_id
ORDER BY d.brand_name, d.drug_id;
"""


def fetch_payment_by_drug(connection: Connection[Any], record_id: int) -> list[dict[str, Any]]:
    with connection.cursor() as cursor:
        cursor.execute(PAYMENT_BY_DRUG_QUERY, (record_id,))
        return cursor.fetchall()


def fetch_prescription_by_doctor(connection: Connection[Any], npi: int) -> list[dict[str, Any]]:
    with connection.cursor() as cursor:
        cursor.execute(PRESCRIPTION_BY_DOCTOR_QUERY, (npi,))
        return cursor.fetchall()

def fetch_drugs(
    connection: Connection[dict[str, Any]],
) -> list[dict[str, Any]]:
    with connection.cursor() as cursor:
        cursor.execute(DRUG_SUMMARY_QUERY)
        return cursor.fetchall()
