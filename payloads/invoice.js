import { REF_IDS } from "../config/env.js";
import { isoNow, randInt, uuidv4 } from "../lib/utils.js";

export function buildInvoicePayload(studentId, enrolmentId) {
  const createdBy = REF_IDS.createdBy;

  const invoiceAId = uuidv4();
  const invoiceALineId = uuidv4();
  const invoiceANo = `I-${Date.now()}-${randInt(10000000, 99999999)}-001`;
  const invoiceATs = isoNow(-90_000);
  const invoiceAMod = isoNow(-10_000);

  const invoiceBId = uuidv4();
  const invoiceBLine1 = uuidv4();
  const invoiceBLine2 = uuidv4();
  const invoiceBNo = `I-${Date.now()}-${randInt(10000000, 99999999)}-002`;
  const invoiceBTs = isoNow(-10_000);

  const invoiceViewModel = [
    {
      academicSessionId: REF_IDS.sessionId,
      classId: REF_IDS.classId,
      correctionRemarks: "add sweater",
      createdBy,
      createdOn: invoiceATs,
      enrolmentId,
      invoiceId: invoiceAId,
      invoiceLines: [
        {
          createdBy,
          createdOn: invoiceATs,
          discountedUnitPrice: 703,
          headLkpId: REF_IDS.headLkpId1,
          invoiceLineId: invoiceALineId,
          itemId: REF_IDS.invoiceItemId1,
          originalUnitPrice: 703,
          outstandingAmount: 703,
          quantity: 1,
        },
      ],
      invoiceNo: invoiceANo,
      isCorrected: false,
      linkedInvoiceNumber: invoiceBNo,
      modifiedBy: createdBy,
      modifiedOn: invoiceAMod,
      schoolId: REF_IDS.schoolId,
      statusLkpId: 263,
      studentId,
    },
    {
      academicSessionId: REF_IDS.sessionId,
      classId: REF_IDS.classId,
      createdBy,
      createdOn: invoiceBTs,
      enrolmentId,
      invoiceId: invoiceBId,
      invoiceLines: [
        {
          createdBy,
          createdOn: invoiceBTs,
          discountedUnitPrice: 703,
          headLkpId: REF_IDS.headLkpId1,
          invoiceLineId: invoiceBLine1,
          itemId: REF_IDS.invoiceItemId1,
          originalUnitPrice: 703,
          outstandingAmount: 703,
          quantity: 1,
        },
        {
          createdBy,
          createdOn: invoiceBTs,
          discountedUnitPrice: 925,
          headLkpId: REF_IDS.headLkpId2,
          invoiceLineId: invoiceBLine2,
          itemId: REF_IDS.invoiceItemId2,
          originalUnitPrice: 925,
          outstandingAmount: 925,
          quantity: 1,
        },
      ],
      invoiceNo: invoiceBNo,
      isCorrected: true,
      linkedInvoiceNumber: invoiceANo,
      originalInvoiceId: invoiceAId,
      schoolId: REF_IDS.schoolId,
      statusLkpId: 200,
      studentId,
    },
  ];

  // Endpoint expects a collection in the root JSON payload.
  return JSON.stringify(invoiceViewModel);
}
