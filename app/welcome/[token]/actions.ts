"use server";

import { submitNewStarter, type NewStarter } from "@/lib/candidates";

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function newStarterAction(token: string, raw: Record<string, string>) {
  const d: NewStarter = {
    nic: str(raw.nic, 20).toUpperCase().replace(/\s/g, ""),
    address: str(raw.address, 300),
    emergencyName: str(raw.emergencyName, 120),
    emergencyRelation: str(raw.emergencyRelation, 60),
    emergencyPhone: str(raw.emergencyPhone, 40),
    bankName: str(raw.bankName, 80),
    bankBranch: str(raw.bankBranch, 80),
    accountName: str(raw.accountName, 120),
    accountNumber: str(raw.accountNumber, 30).replace(/\s/g, ""),
    tshirt: str(raw.tshirt, 5),
    health: str(raw.health, 500) || undefined,
  };
  const errors: Record<string, string> = {};
  if (!/^(\d{9}[VX]|\d{12})$/.test(d.nic)) errors.nic = "Please enter a valid NIC number (e.g. 199012345678 or 901234567V)";
  if (d.address.length < 8) errors.address = "Please enter your home address";
  if (d.emergencyName.length < 2) errors.emergencyName = "Please enter a name";
  if (d.emergencyRelation.length < 2) errors.emergencyRelation = "Please enter how they're related to you";
  if (d.emergencyPhone.replace(/\D/g, "").length < 9) errors.emergencyPhone = "Please enter a valid phone number";
  if (d.bankName.length < 2) errors.bankName = "Please enter your bank";
  if (d.bankBranch.length < 2) errors.bankBranch = "Please enter the branch";
  if (d.accountName.length < 2) errors.accountName = "Please enter the name on the account";
  if (!/^\d{6,20}$/.test(d.accountNumber)) errors.accountNumber = "Please enter the account number (digits only)";
  if (!["XS", "S", "M", "L", "XL", "XXL"].includes(d.tshirt)) errors.tshirt = "Please choose a size";
  if (Object.keys(errors).length) return { ok: false as const, errors };
  const ok = await submitNewStarter(token, d);
  return ok ? { ok: true as const } : { ok: false as const, errors: { form: "This link is no longer active." } };
}
