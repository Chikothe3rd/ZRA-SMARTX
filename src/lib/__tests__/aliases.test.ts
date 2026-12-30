import { describe, expect, it } from 'vitest';
import { validateMandatoryFields } from '../zraValidationRules';

describe('field names', () => {
  const row = { TPIN: '1002345678', InvoiceNumber: 'INV-1', TaxableAmount: 100, VATAmount: 16, GrandTotal: 116 };

  it('accepts Date as the invoice date', () => {
    expect(validateMandatoryFields({ ...row, Date: '2026-01-05' }).missing).toEqual([]);
  });
  it('still reports a date that is really missing', () => {
    expect(validateMandatoryFields(row).missing).toEqual(['InvoiceDate']);
    expect(validateMandatoryFields({ ...row, Date: '' }).missing).toEqual(['InvoiceDate']);
  });
});
