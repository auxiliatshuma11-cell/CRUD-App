export type StudentInput = {
  first_name?: string | null;
  surname?: string | null;
  age?: number | null;
  email?: string | null;
};

const studentFields = new Set(["first_name", "surname", "age", "email"]);

export function parseStudentInput(value: unknown): StudentInput | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  const entries = Object.entries(value);
  if (entries.length === 0 || entries.some(([key]) => !studentFields.has(key))) {
    return null;
  }

  const input: StudentInput = {};

  for (const [key, fieldValue] of entries) {
    if (key === "age") {
      if (
        fieldValue !== null &&
        (typeof fieldValue !== "number" ||
          !Number.isSafeInteger(fieldValue) ||
          fieldValue < 0)
      ) {
        return null;
      }
      input.age = fieldValue;
    } else {
      if (fieldValue !== null && typeof fieldValue !== "string") {
        return null;
      }
      if (key === "first_name") input.first_name = fieldValue;
      if (key === "surname") input.surname = fieldValue;
      if (key === "email") input.email = fieldValue;
    }
  }

  return input;
}

export function parseStudentId(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value)) {
    return null;
  }

  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}
