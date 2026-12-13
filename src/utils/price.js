const formatter = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2 });

export function formatRupees(value) {
  return rupees.format(value);
}

export function formatPrice(value) {
  return formatter.format(Number(value));
}

export function validatePrice(value) {
  return /^\d{1,10}(?:\.\d{1,2})?$/.test(value.trim()) || 'Enter a non-negative price with up to two decimal places.';
}
