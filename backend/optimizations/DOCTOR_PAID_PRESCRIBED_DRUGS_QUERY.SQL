-------------------------------
---  NON-OPTIMIZED VERSION  ---
-------------------------------
SELECT DISTINCT
       d.drug_id,
       d.brand_name,
       d.generic_name,
       COALESCE((
           SELECT SUM(p.number_of_payments)
           FROM payment p
           JOIN paymentbydrug pd ON pd.record_id = p.record_id
           WHERE p.npi = 1740404375 --Sample NPI 
             AND pd.drug_id = rx_base.drug_id
       ), 0) AS n_related_payments,
       COALESCE((
           SELECT SUM(p.amount)
           FROM payment p
           JOIN paymentbydrug pd ON pd.record_id = p.record_id
           WHERE p.npi = 1740404375 --Sample NPI 
             AND pd.drug_id = rx_base.drug_id
       ), 0) AS total_related_payments,
       rx_agg.total_drug_cost,
       rx_agg.total_beneficiaries
FROM (
    SELECT DISTINCT drug_id
    FROM prescription
    WHERE npi = 1740404375 --Sample NPI 
) rx_base
JOIN (
    SELECT drug_id,
           SUM(total_drug_cost) AS total_drug_cost,
           SUM(total_beneficiaries) AS total_beneficiaries
    FROM prescription
    WHERE npi = 1740404375 --Sample NPI 
    GROUP BY drug_id
) rx_agg ON rx_agg.drug_id = rx_base.drug_id
JOIN drug d ON d.drug_id = rx_base.drug_id
ORDER BY total_related_payments DESC, d.brand_name;



-----------------------------------------------------------------------------------------------------------
/*  OPTIMIZED VERSION        
This optimized version uses CTEs to pre-aggregate payment 
and prescription data for a specific doctor (NPI 1740404375)
It also creates an index on the payment table to improve query performance when filtering by NPI.
*/
-----------------------------------------------------------------------------------------------------------
--Create index on payment table for optimized query performance
CREATE INDEX idx_payment_npi_cov
ON payment (npi)
INCLUDE (record_id, number_of_payments, amount);


WITH paid AS (
    SELECT pd.drug_id,
           SUM(p.number_of_payments) AS n_related_payments,
           SUM(p.amount) AS total_related_payments
    FROM payment p
    JOIN paymentbydrug pd ON pd.record_id = p.record_id
    WHERE p.npi =1740404375 --Sample NPI
    GROUP BY pd.drug_id
), rx AS (
    SELECT drug_id,
           SUM(total_drug_cost) AS total_drug_cost,
           SUM(total_beneficiaries) AS total_beneficiaries
    FROM prescription
    WHERE npi =1740404375 --Sample NPI
    GROUP BY drug_id
)
SELECT d.drug_id, d.brand_name, d.generic_name,
       COALESCE(paid.n_related_payments, 0) AS n_related_payments,
       COALESCE(paid.total_related_payments, 0) AS total_related_payments,
       rx.total_drug_cost, rx.total_beneficiaries
FROM rx
JOIN drug d ON d.drug_id = rx.drug_id
LEFT JOIN paid ON paid.drug_id = rx.drug_id
ORDER BY total_related_payments DESC, d.brand_name;