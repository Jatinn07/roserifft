export function rupeesToPaise(value: string): number {
  if (!/^\d+(\.\d{1,2})?$/.test(value)) throw new Error("Invalid rupee amount.");
  const [rupees, fraction = ""] = value.split(".");
  const amount = Number(rupees) * 100 + Number(fraction.padEnd(2, "0"));
  if (!Number.isSafeInteger(amount)) throw new Error("Amount exceeds the supported limit.");
  return amount;
}

export function paiseToRupees(value: number): string {
  if (!Number.isSafeInteger(value) || value < 0) throw new Error("Invalid payment amount.");
  return `${Math.floor(value / 100)}.${String(value % 100).padStart(2, "0")}`;
}
