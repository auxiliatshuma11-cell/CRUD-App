"use client";

import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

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

type IconName = "dashboard" | "students" | "add" | "email" | "age" | "school";
type DashboardView = "dashboard" | "students" | "add";

const STUDENT_PREVIEW_LIMIT = 5;

const emptyForm: StudentForm = {
  first_name: "",
  surname: "",
  age: "",
  email: "",
};

function Icon({ name }: { name: IconName }) {
  let shape: ReactNode;

  switch (name) {
    case "dashboard":
      shape = (
        <>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </>
      );
      break;
    case "students":
      shape = (
        <>
          <circle cx="9" cy="8" r="3" />
          <path d="M3.5 20v-1.5a5.5 5.5 0 0 1 11 0V20zM16 5.3a3 3 0 0 1 0 5.8M18 14a4.5 4.5 0 0 1 2.5 4.1V20" />
        </>
      );
      break;
    case "add":
      shape = (
        <>
          <circle cx="9" cy="8" r="3" />
          <path d="M3.5 20v-1.5a5.5 5.5 0 0 1 11 0V20zM19 8v6m-3-3h6" />
        </>
      );
      break;
    case "email":
      shape = (
        <>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </>
      );
      break;
    case "age":
      shape = (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </>
      );
      break;
    case "school":
      shape = (
        <>
          <path d="m2 9 10-5 10 5-10 5z" />
          <path d="M6 11v5c3.5 3 8.5 3 12 0v-5M22 9v6" />
        </>
      );
      break;
  }

  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      {shape}
    </svg>
  );
}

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
  const [activeView, setActiveView] = useState<DashboardView>("dashboard");

  const metrics = [
    {
      label: "Total students",
      value: students.length,
      icon: "students" as const,
      detail: "Student records",
    },
    {
      label: "Emails on file",
      value: students.filter((student) => student.email?.trim()).length,
      icon: "email" as const,
      detail: "Contact details",
    },
    {
      label: "Age recorded",
      value: students.filter((student) => student.age !== null).length,
      icon: "age" as const,
      detail: "Profiles with age",
    },
  ];

  const visibleStudents =
    activeView === "students"
      ? students
      : students.slice(0, STUDENT_PREVIEW_LIMIT);

  const pageContent = {
    dashboard: {
      title: "Dashboard",
      description: "A clear view of your student records.",
    },
    students: {
      title: "Students",
      description: "Browse and manage all student records.",
    },
    add: {
      title: editingId === null ? "Add Student" : "Edit Student",
      description: "Enter the student details below.",
    },
  }[activeView];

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
    setActiveView("add");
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
      setActiveView("students");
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
    <div className="app-shell">
      <aside className="sidebar">
        <button
          aria-label="Campus Desk dashboard"
          className="brand"
          onClick={() => setActiveView("dashboard")}
          type="button"
        >
          <span className="brand-mark">
            <Icon name="school" />
          </span>
          <span>
            <strong>Campus Desk</strong>
            <small>STUDENT MANAGEMENT</small>
          </span>
        </button>

        <nav aria-label="Main navigation" className="sidebar-nav">
          <button
            aria-current={activeView === "dashboard" ? "page" : undefined}
            className={`nav-link ${activeView === "dashboard" ? "active" : ""}`}
            onClick={() => setActiveView("dashboard")}
            type="button"
          >
            <Icon name="dashboard" />
            <span>Dashboard</span>
          </button>
          <button
            aria-current={activeView === "students" ? "page" : undefined}
            className={`nav-link ${activeView === "students" ? "active" : ""}`}
            onClick={() => setActiveView("students")}
            type="button"
          >
            <Icon name="students" />
            <span>Students</span>
          </button>
          <button
            aria-current={activeView === "add" ? "page" : undefined}
            className={`nav-link ${activeView === "add" ? "active" : ""}`}
            onClick={() => {
              resetForm();
              setActiveView("add");
            }}
            type="button"
          >
            <Icon name="add" />
            <span>Add Student</span>
          </button>
        </nav>

        <p className="sidebar-footer">A simpler way to manage your students.</p>
      </aside>

      <main className="main-content" id="overview">
        <header className="page-heading">
          <div>
            <p className="eyebrow">Student management</p>
            <h1>{pageContent.title}</h1>
            <p className="intro-copy">{pageContent.description}</p>
          </div>
          {activeView === "dashboard" && (
            <button
              className="button button-primary heading-action"
              onClick={() => {
                resetForm();
                setActiveView("add");
              }}
              type="button"
            >
              <Icon name="add" />
              Add Student
            </button>
          )}
        </header>

        {error && (
          <p className="notice" role="alert">
            {error}
          </p>
        )}

        {activeView === "dashboard" && (
          <section aria-label="Student statistics" className="stats-grid">
            {metrics.map((metric) => (
              <article className="stat-card" key={metric.label}>
                <span className="stat-icon">
                  <Icon name={metric.icon} />
                </span>
                <strong className="stat-value">
                  {loading ? "—" : metric.value}
                </strong>
                <span className="stat-label">{metric.label}</span>
                <span className="stat-detail">{metric.detail}</span>
              </article>
            ))}
          </section>
        )}

        <section
          aria-label="Student records and form"
          className={`dashboard-content view-${activeView}`}
        >
            <div className="panel list-panel">
              <div className="panel-heading">
                <div>
                  <h2>
                    {activeView === "students" ? "All students" : "Recent students"}
                  </h2>
                  <p>
                    {activeView === "students"
                      ? "Browse and manage your records"
                      : `Showing up to ${STUDENT_PREVIEW_LIMIT} students`}
                  </p>
                </div>
                <span className="count-pill">
                  {loading ? "…" : students.length}
                </span>
              </div>

              {loading ? (
                <div className="loading">Loading student records…</div>
              ) : students.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">
                    <Icon name="students" />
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
                      {visibleStudents.map((student) => (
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
                  {activeView === "dashboard" &&
                    students.length > STUDENT_PREVIEW_LIMIT && (
                      <div className="table-footer">
                        <span>
                          Showing {visibleStudents.length} of {students.length}{" "}
                          students
                        </span>
                        <button
                          className="view-all-button"
                          onClick={() => setActiveView("students")}
                          type="button"
                        >
                          View all students
                        </button>
                      </div>
                    )}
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
                onChange={(event) =>
                  setForm({ ...form, email: event.target.value })
                }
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
    </div>
  );
}
