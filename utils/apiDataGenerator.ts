import { randomInt } from "node:crypto";

const generatedValues = new Set<string>();

function randomDigits(length: number): string {
  return Array.from({ length }, () => String(randomInt(0, 10))).join("");
}

function isUnique(value: string): boolean {
  if (generatedValues.has(value)) {
    return false;
  }
  generatedValues.add(value);
  return true;
}

export function generatePhoneNumber(): string {
  for (;;) {
    const phone = `${randomInt(6, 10)}${randomDigits(9)}`;
    if (isUnique(phone)) {
      return phone;
    }
  }
}

export function generateVin(): string {
  for (;;) {
    const vin = `MBLCEW${randomDigits(10)}`;
    if (isUnique(vin)) {
      return vin;
    }
  }
}

export function generateRegistrationNumber(): string {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (;;) {
    const registrationNumber = [
      "UK",
      String(randomInt(1, 100)).padStart(2, "0"),
      letters[randomInt(0, letters.length)],
      letters[randomInt(0, letters.length)],
      randomDigits(4),
    ].join("");
    if (isUnique(registrationNumber)) {
      return registrationNumber;
    }
  }
}
