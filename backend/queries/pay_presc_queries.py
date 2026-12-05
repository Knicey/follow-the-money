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

DRUG_SUMMARY_INNER = """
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
LEFT JOIN rx ON rx.drug_id = d.drug_id
LEFT JOIN pay ON pay.drug_id = d.drug_id
"""

DRUG_SUMMARY_QUERY = DRUG_SUMMARY_INNER + """
ORDER BY d.brand_name, d.drug_id;
"""

DRUG_DETAIL_QUERY = DRUG_SUMMARY_INNER + """
WHERE d.drug_id = %s;
"""

DRUG_PAYMENTS_QUERY = """
SELECT p.record_id,
       p.company_id, c.company_name,
       p.npi, dr.first_name, dr.last_name,
       p.amount, p.number_of_payments, p.nature_of_payments, p.form_of_payments
FROM paymentbydrug pd
JOIN payment p ON p.record_id = pd.record_id
JOIN company c ON c.company_id = p.company_id
JOIN doctor dr ON dr.npi = p.npi
WHERE pd.drug_id = %s
ORDER BY p.amount DESC NULLS LAST, p.record_id;
"""

DRUG_PRESCRIBERS_QUERY = """
SELECT rx.npi, dr.first_name, dr.last_name, dr.specialty, dr.city, dr.state,
       rx.total_claims, rx.total_day_supply, rx.total_drug_cost, rx.total_beneficiaries
FROM prescription rx
JOIN doctor dr ON dr.npi = rx.npi
WHERE rx.drug_id = %s
ORDER BY rx.total_claims DESC NULLS LAST, dr.last_name;
"""

DRUG_PAID_PRESCRIBERS_QUERY = """
WITH paid AS (
    SELECT p.npi,
           SUM(p.number_of_payments) AS n_related_payments,
           SUM(p.amount) AS total_related_payments
    FROM payment p
    JOIN paymentbydrug pd ON pd.record_id = p.record_id
    WHERE pd.drug_id = %s
    GROUP BY p.npi
), rx AS (
    SELECT npi,
           SUM(total_drug_cost) AS total_drug_cost,
           SUM(total_beneficiaries) AS total_beneficiaries
    FROM prescription
    WHERE drug_id = %s
    GROUP BY npi
)
SELECT d.npi, d.first_name, d.last_name, d.specialty, d.city, d.state,
       paid.n_related_payments, paid.total_related_payments,
       rx.total_drug_cost, rx.total_beneficiaries
FROM paid
JOIN rx ON rx.npi = paid.npi
JOIN doctor d ON d.npi  = paid.npi
ORDER BY paid.total_related_payments DESC NULLS LAST, d.last_name;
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

def fetch_drug(
    connection: Connection[dict[str, Any]],
    drug_id: int,
) -> dict[str, Any] | None:
    with connection.cursor() as cursor:
        cursor.execute(DRUG_DETAIL_QUERY, (drug_id,))
        return cursor.fetchone()

def fetch_drug_payments(
    connection: Connection[dict[str, Any]],
    drug_id: int,
) -> list[dict[str, Any]]:
    with connection.cursor() as cursor:
        cursor.execute(DRUG_PAYMENTS_QUERY, (drug_id,))
        return cursor.fetchall()

def fetch_drug_prescribers(
    connection: Connection[dict[str, Any]],
    drug_id: int,
) -> list[dict[str, Any]]:
    with connection.cursor() as cursor:
        cursor.execute(DRUG_PRESCRIBERS_QUERY, (drug_id,))
        return cursor.fetchall()

def fetch_drug_paid_prescribers(
    connection: Connection[dict[str, Any]],
    drug_id: int,
) -> list[dict[str, Any]]:
    with connection.cursor() as cursor:
        cursor.execute(DRUG_PAID_PRESCRIBERS_QUERY, (drug_id, drug_id))
        return cursor.fetchall()
