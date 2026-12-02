-- Original query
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

-- Materialized view optimization
CREATE MATERIALIZED VIEW public.mv_doctor_high_payments_analytics AS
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
WHERE dt.total_payments > sb.p95_payment;

GRANT SELECT ON public.mv_doctor_high_payments_analytics TO rds_guest;

-- Optimized query
SELECT *
FROM public.mv_doctor_high_payments_analytics
ORDER BY total_payments DESC;

-- Refresh when underlying data changes:
-- REFRESH MATERIALIZED VIEW public.mv_doctor_high_payments_analytics;
