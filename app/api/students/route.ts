import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseStudentInput } from "@/lib/student";

export async function GET() {
  try {
    const students = await prisma.students.findMany({
      orderBy: { students_id: "desc" },
    });
    return NextResponse.json(students);
  } catch (error) {
    console.error("Failed to fetch students:", error);
    return NextResponse.json(
      { error: "Unable to fetch students." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  const data = parseStudentInput(body);
  if (!data) {
    return NextResponse.json(
      { error: "Provide student fields with valid values." },
      { status: 400 },
    );
  }

  try {
    const student = await prisma.students.create({ data });
    return NextResponse.json(student, { status: 201 });
  } catch (error) {
    console.error("Failed to create student:", error);
    return NextResponse.json(
      { error: "Unable to create student." },
      { status: 500 },
    );
  }
}
