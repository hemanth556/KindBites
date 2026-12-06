const donationDateFields = ["prepared_at", "expiry_at", "pickup_start_time", "pickup_end_time"];

export function serializeDonationDates(donation) {
  const result = { ...donation };
  for (const field of donationDateFields) {
    if (result[field]) {
      result[field] = new Date(result[field]).toISOString();
    }
  }
  return result;
}

export function formatLocalDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}
