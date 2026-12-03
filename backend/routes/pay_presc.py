import logging
from typing import Annotated, Any

import psycopg
from fastapi import APIRouter, Depends, HTTPException, Path
from psycopg import Connection

from backend.database import get_connection
from backend.queries.pay_presc_queries import (
    fetch_payment_by_drug,
    fetch_prescription_by_doctor,
    fetch_drugs,
    fetch_drug,
    fetch_drug_payments,
    fetch_drug_prescribers,
    fetch_drug_paid_prescribers,
)

from backend.schema.response import (
    PaymentByDrugResponse,
    PrescriptionByDoctorResponse,
    DrugSummaryResponse,
    DrugPaymentResponse,
    DrugPrescriberResponse,
    DrugPaidPrescriberResponse,
)

logger = logging.getLogger(__name__)
router = APIRouter()

TAG = "Payments and Prescriptions"

@router.get(
    "/drugs",
    tags=[TAG],
    response_model=list[DrugSummaryResponse],
    summary="List drugs",
    description="Return each drug with its total related payments and prescription totals.",
)
def list_drugs(
    connection: Annotated[
        Connection[dict[str, Any]],
        Depends(get_connection),
    ],
) -> list[DrugSummaryResponse]:
    """Return all drugs with their payment and prescription totals."""
    try:
        return fetch_drugs(connection)
    except psycopg.Error as exc:
        logger.exception("Failed to query the PostgreSQL database.")
        raise HTTPException(
            status_code=503,
            detail="Unable to query the PostgreSQL database.",
        ) from exc

@router.get(
    "/drugs/{drug_id}",
    tags=[TAG],
    response_model=DrugSummaryResponse,
    summary="One drug's summary information.",
    description="Return summary information associated with the specified drug.",
)
def get_drug(
    drug_id: Annotated[
        int,
        Path(ge=1, description="The database identifier of the drug."),
    ],
    connection: Annotated[
        Connection[dict[str, Any]],
        Depends(get_connection),
    ],
) -> DrugSummaryResponse:
    """Return summary information associated with one drug."""
    try:
        drug = fetch_drug(connection, drug_id)
        if drug is None:
            raise HTTPException(status_code=404, detail="Drug not found.")
        return drug
    except psycopg.Error as exc:
        logger.exception("Failed to query summary info for drug %s.", drug_id)
        raise HTTPException(
            status_code=503,
            detail="Unable to query the PostgreSQL database.",
        ) from exc
 
 
@router.get(
    "/drugs/{drug_id}/payments",
    tags=[TAG],
    response_model=list[DrugPaymentResponse],
    summary="List a drug's related payments",
    description="Return payment records linked to the drug, with the paying company and the receiving doctor, ordered by payment amount.",
)
def list_drug_payments(
    drug_id: Annotated[
        int,
        Path(ge=1, description="The database identifier of the drug."),
    ],
    connection: Annotated[
        Connection[dict[str, Any]],
        Depends(get_connection),
    ],
) -> list[DrugPaymentResponse]:
    """Return all payments related to a drug."""
    try:
        return fetch_drug_payments(connection, drug_id)
    except psycopg.Error as exc:
        logger.exception("Failed to query payments for drug %s.", drug_id)
        raise HTTPException(
            status_code=503,
            detail="Unable to query the PostgreSQL database.",
        ) from exc
 
 
@router.get(
    "/drugs/{drug_id}/prescribers",
    tags=[TAG],
    response_model=list[DrugPrescriberResponse],
    summary="List a drug's prescribers",
    description="Return doctors who prescribed the drug, with their prescription totals.",
)
def list_drug_prescribers(
    drug_id: Annotated[
        int,
        Path(ge=1, description="The database identifier of the drug."),
    ],
    connection: Annotated[
        Connection[dict[str, Any]],
        Depends(get_connection),
    ],
) -> list[DrugPrescriberResponse]:
    """Return all doctors who prescribed a drug."""
    try:
        return fetch_drug_prescribers(connection, drug_id)
    except psycopg.Error as exc:
        logger.exception("Failed to query prescribers for drug %s.", drug_id)
        raise HTTPException(
            status_code=503,
            detail="Unable to query the PostgreSQL database.",
        ) from exc

@router.get(
    "/drugs/{drug_id}/paid-prescribers",
    tags=[TAG],
    response_model=list[DrugPaidPrescriberResponse],
    summary="List doctors paid for and prescribing a drug",
    description="Return doctors who received payments linked to the drug and also prescribed it, with payment and prescription totals.",
)
def list_drug_paid_prescribers(
    drug_id: Annotated[
        int,
        Path(ge=1, description="The database identifier of the drug."),
    ],
    connection: Annotated[
        Connection[dict[str, Any]],
        Depends(get_connection),
    ],
) -> list[DrugPaidPrescriberResponse]:
    """Return doctors who were paid for and prescribed a drug."""
    try:
        return fetch_drug_paid_prescribers(connection, drug_id)
    except psycopg.Error as exc:
        logger.exception("Failed to query paid prescribers for drug %s.", drug_id)
        raise HTTPException(
            status_code=503,
            detail="Unable to query the PostgreSQL database.",
        ) from exc

@router.get(
    "/payment-by-drug/{record_id}",
    tags=[TAG],
    response_model=list[PaymentByDrugResponse],
    summary="List drugs linked to a payment",
    description="Return the drugs associated with the specified payment record.",
)
def get_payment_by_drug(
        record_id: Annotated[
            int,
            Path(description="The unique identifier of the payment record."),
        ],
        connection: Annotated[
                Connection[dict[str, Any]],
                Depends(get_connection),
            ],
    ) -> list[PaymentByDrugResponse]:
    try:
        return fetch_payment_by_drug(connection, record_id)
    except Exception as exc:
        logger.error(f"Error fetching payment by drug for record_id {record_id}: {exc}")
        raise HTTPException(
            status_code=503,
            detail="Unable to query the PostgreSQL database.",
        ) from exc
    

@router.get(
    "/prescription-by-doctor/{npi}",
    tags=[TAG],
    response_model=list[PrescriptionByDoctorResponse],
    summary="List a doctor's prescriptions",
    description="Return prescription totals by drug for the specified doctor, ordered by claim volume.",
)
def get_prescription_by_doctor(
        npi: Annotated[
            int,
            Path(description="The doctor's National Provider Identifier (NPI)."),
        ],
        connection: Annotated[
                Connection[dict[str, Any]],
                Depends(get_connection),
            ],
    ) -> list[PrescriptionByDoctorResponse]:
    try:
        return fetch_prescription_by_doctor(connection, npi)
    except Exception as exc:
        logger.error(f"Error fetching prescription by doctor for npi {npi}: {exc}")
        raise HTTPException(
            status_code=503,
            detail="Unable to query the PostgreSQL database.",
        ) from exc