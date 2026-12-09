"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

type Student = {
  students_id: number;
  first_name: string | null;
  surname: string | null;
  age: number | null;
  email: string | null;
};

type StudentForm = {
  first_name: string;
  surname: string;
  age: string;
  email: string;
};

const emptyForm: StudentForm = {
  first_name: "",
  surname: "",
  age: "",
  email: "",
};

async function responseError(response: Response) {
  const data = (await response.json().catch(() => null)) as
    | { error?: string }
    | null;
  return data?.error ?? `Request failed (${response.status}).`;
}

export default function Home() {
  const [students, setStudents] = useState<Student[]>([]);
  const [form, setForm] = useState<StudentForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadStudents = useCallback(async () => {
    const response = await fetch("/api/students");
    if (!response.ok) {
      throw new Error(await responseError(response));
    }

    const data = (await response.json()) as Student[];
    setStudents(data);
  }, []);

  useEffect(() => {
    loadStudents()
      .catch((cause: unknown) => {
        setError(
          cause instanceof Error ? cause.message : "Could not load students.",
        );
      })
      .finally(() => setLoading(false));
  }, [loadStudents]);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function editStudent(student: Student) {
    setEditingId(student.students_id);
    setForm({
      first_name: student.first_name ?? "",
      surname: student.surname ?? "",
      age: student.age === null ? "" : String(student.age),
      email: student.email ?? "",
    });
    setError("");
  }

  async function saveStudent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaving(true);

    const payload = {
      first_name: form.first_name.trim() || null,
      surname: form.surname.trim() || null,
      age: form.age === "" ? null : Number(form.age),
      email: form.email.trim() || null,
    };

    try {
      const response = await fetch(
        editingId === null ? "/api/students" : `/api/students/${editingId}`,
        {
          method: editingId === null ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        throw new Error(await responseError(response));
      }

      await loadStudents();
      resetForm();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save student.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteStudent(student: Student) {
    if (!window.confirm(`Delete ${student.first_name ?? "this student's"} record?`)) {
      return;
    }

    setError("");
    try {
      const response = await fetch(`/api/students/${student.students_id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(await responseError(response));
      }

      await loadStudents();
      if (editingId === student.students_id) resetForm();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not delete student.",
      );
    }
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            S
          </span>
          <span>Campus Desk</span>
        </div>
        <span className="topbar-note">Student records, made simple</span>
      </header>

      <section className="intro">
        <div>
          <p className="eyebrow">Directory</p>
          <h1>Students</h1>
          <p className="intro-copy">A clear view of your student community.</p>
        </div>
      </section>

      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}

      <section className="dashboard">
        <div className="panel list-panel">
          <div className="panel-heading">
            <div>
              <h2>All students</h2>
              <p>Browse and manage your records</p>
            </div>
            <span className="count-pill">{students.length}</span>
          </div>

          {loading ? (
            <div className="loading">Loading student records…</div>
          ) : students.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon" aria-hidden="true">
                ♧
              </div>
              <strong>No students yet</strong>
              <span>Add your first student to get started.</span>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Age</th>
                    <th>Email</th>
                    <th>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.students_id}>
                      <td>
                        <div className="student-name">
                          {[student.first_name, student.surname]
                            .filter(Boolean)
                            .join(" ") || "Unnamed student"}
                        </div>
                        <div className="student-id">
                          ID {student.students_id}
                        </div>
                      </td>
                      <td>{student.age ?? "—"}</td>
                      <td>{student.email ?? "—"}</td>
                      <td>
                        <div className="actions">
                          <button
                            aria-label={`Edit ${student.first_name ?? "student"}`}
                            className="icon-button"
                            onClick={() => editStudent(student)}
                            type="button"
                          >
                            ✎
                          </button>
                          <button
                            aria-label={`Delete ${student.first_name ?? "student"}`}
                            className="icon-button delete"
                            onClick={() => deleteStudent(student)}
                            type="button"
                          >
                            ×
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <form className="panel form-panel" onSubmit={saveStudent}>
          <p className="eyebrow">
            {editingId === null ? "New record" : "Update record"}
          </p>
          <h2>{editingId === null ? "Add a student" : "Edit student"}</h2>
          <p className="form-description">
            Enter the student details below. Fields may be left blank.
          </p>

          <div className="field">
            <label htmlFor="student-first-name">First name</label>
            <input
              autoComplete="given-name"
              id="student-first-name"
              onChange={(event) =>
                setForm({ ...form, first_name: event.target.value })
              }
              placeholder="e.g. Alex"
              value={form.first_name}
            />
          </div>
          <div className="field">
            <label htmlFor="student-surname">Surname</label>
            <input
              autoComplete="family-name"
              id="student-surname"
              onChange={(event) =>
                setForm({ ...form, surname: event.target.value })
              }
              placeholder="e.g. Morgan"
              value={form.surname}
            />
          </div>
          <div className="field">
            <label htmlFor="student-age">Age</label>
            <input
              id="student-age"
              min="0"
              onChange={(event) => setForm({ ...form, age: event.target.value })}
              placeholder="e.g. 20"
              type="number"
              value={form.age}
            />
          </div>
          <div className="field">
            <label htmlFor="student-email">Email address</label>
            <input
              autoComplete="email"
              id="student-email"
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              placeholder="alex@example.com"
              type="email"
              value={form.email}
            />
          </div>

          <div className="form-actions">
            {editingId !== null && (
              <button
                className="button button-secondary"
                onClick={resetForm}
                type="button"
              >
                Cancel
              </button>
            )}
            <button
              className="button button-primary"
              disabled={saving}
              type="submit"
            >
              {saving
                ? "Saving…"
                : editingId === null
                  ? "Create student"
                  : "Save changes"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
