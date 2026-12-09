import { Prisma } from "@/generated/prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseStudentId, parseStudentInput } from "@/lib/student";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function getId(context: RouteContext) {
  const { id } = await context.params;
  return parseStudentId(id);
}

export async function GET(_request: Request, context: RouteContext) {
  const id = await getId(context);
  if (id === null) {
    return NextResponse.json({ error: "Invalid student ID." }, { status: 400 });
  }

  try {
    const student = await prisma.students.findUnique({
      where: { students_id: id },
    });

    if (!student) {
      return NextResponse.json({ error: "Student not found." }, { status: 404 });
    }

    return NextResponse.json(student);
  } catch (error) {
    console.error("Failed to fetch student:", error);
    return NextResponse.json(
      { error: "Unable to fetch student." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const id = await getId(context);
  if (id === null) {
    return NextResponse.json({ error: "Invalid student ID." }, { status: 400 });
  }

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
    const student = await prisma.students.update({
      where: { students_id: id },
      data,
    });
    return NextResponse.json(student);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json({ error: "Student not found." }, { status: 404 });
    }

    console.error("Failed to update student:", error);
    return NextResponse.json(
      { error: "Unable to update student." },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const id = await getId(context);
  if (id === null) {
    return NextResponse.json({ error: "Invalid student ID." }, { status: 400 });
  }

  try {
    await prisma.students.delete({
      where: { students_id: id },
    });
    return new Response(null, { status: 204 });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json({ error: "Student not found." }, { status: 404 });
    }

    console.error("Failed to delete student:", error);
    return NextResponse.json(
      { error: "Unable to delete student." },
      { status: 500 },
    );
  }
}
