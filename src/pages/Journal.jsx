import { useEffect, useState } from "react";
import axios from "axios";

export default function Journal() {
    const [students, setStudents] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [classes, setClasses] = useState([]);

    const [classId, setClassId] = useState("");
    const [subjectId, setSubjectId] = useState("");
    const [value, setValue] = useState(5);

    const token = localStorage.getItem("token");

    // защита от 401
    const authHeader = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    useEffect(() => {
        if (!token) {
            window.location.href = "/";
            return;
        }

        loadSubjects();
        loadClasses();
    }, []);

    useEffect(() => {
        if (classId && subjectId) {
            loadJournal();
        }
    }, [classId, subjectId]);

    const loadSubjects = async () => {
        try {
            const res = await axios.get(
                "http://localhost:5213/api/Subjects/all",
                authHeader
            );
            setSubjects(res.data);
            if (!subjectId && res.data.length > 0) {
                setSubjectId(res.data[0].id);
            }
        } catch (e) {
            console.log("subjects error", e.response?.status || e.message);
        }
    };

    const loadClasses = async () => {
        try {
            const res = await axios.get(
                "http://localhost:5213/api/Classes/all",
                authHeader
            );
            setClasses(res.data);
            if (!classId && res.data.length > 0) {
                setClassId(res.data[0].id);
            }
        } catch (e) {
            console.log("classes error", e.response?.status || e.message);
        }
    };

    const loadJournal = async () => {
        try {
            const res = await axios.get(
                `http://localhost:5213/api/Journal/class/${classId}/subject/${subjectId}`,
                authHeader
            );

            // ВАЖНО: защита если grades = null
            const fixed = res.data.map(s => ({
                ...s,
                grades: s.grades ?? []
            }));

            setStudents(fixed);
        } catch (e) {
            console.log("journal error", e.response?.status || e.message);
        }
    };

    const addGrade = async (userId) => {
        try {
            await axios.post(
                "http://localhost:5213/api/Grades/add",
                {
                    userId,
                    subjectId,
                    value: Number(value)
                },
                authHeader
            );

            // 🔥 моментальное обновление
            await loadJournal();

        } catch (e) {
            console.log("add grade error", e.response?.status || e.message);
            alert("Ошибка добавления оценки (проверь токен/API)");
        }
    };

    return (
        <div style={styles.page}>
            <h2 style={{ marginBottom: 20 }}>📘 ЖУРНАЛ</h2>

            {/* ФИЛЬТРЫ */}
            <div style={styles.filters}>

                <select
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                    style={styles.select}
                >
                    <option value="">Предмет</option>
                    {subjects.map(s => (
                        <option key={s.id} value={s.id}>
                            {s.name}
                        </option>
                    ))}
                </select>

                <select
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    style={styles.select}
                >
                    <option value="">Класс</option>
                    {classes.map(c => (
                        <option key={c.id} value={c.id}>
                            {c.name}
                        </option>
                    ))}
                </select>

            </div>

            {/* ТАБЛИЦА */}
            <div style={styles.list}>
                {students.length === 0 && (
                    <p>Нет данных (проверь класс/предмет)</p>
                )}

                {students.map((s) => (
                    <div key={s.id} style={styles.row}>

                        <div>
                            <div style={styles.name}>{s.fullName}</div>

                            <div style={styles.grades}>
                                {s.grades.length === 0
                                    ? <span style={{ opacity: 0.5 }}>нет оценок</span>
                                    : s.grades.map((g, i) => (
                                        <span key={i} style={styles.grade}>
                                            {g}
                                        </span>
                                    ))
                                }
                            </div>
                        </div>

                        <div style={styles.actions}>
                            <input
                                type="number"
                                min="1"
                                max="5"
                                value={value}
                                onChange={(e) => setValue(e.target.value)}
                                style={styles.input}
                            />

                            <button
                                onClick={() => addGrade(s.id)}
                                style={styles.btn}
                            >
                                ➕
                            </button>
                        </div>

                    </div>
                ))}
            </div>
        </div>
    );
}

const styles = {
    page: {
        minHeight: "100vh",
        background: "#0f172a",
        color: "white",
        padding: 20,
        fontFamily: "sans-serif"
    },
    filters: {
        display: "flex",
        gap: 10,
        marginBottom: 20
    },
    select: {
        padding: 10,
        background: "#1e293b",
        color: "white",
        border: "none",
        borderRadius: 6
    },
    list: {
        display: "flex",
        flexDirection: "column",
        gap: 10
    },
    row: {
        display: "flex",
        justifyContent: "space-between",
        background: "#1e293b",
        padding: 15,
        borderRadius: 10,
        alignItems: "center"
    },
    name: {
        fontSize: 16,
        fontWeight: "bold"
    },
    grades: {
        display: "flex",
        gap: 5,
        marginTop: 5
    },
    grade: {
        background: "#334155",
        padding: "3px 8px",
        borderRadius: 5
    },
    actions: {
        display: "flex",
        gap: 5
    },
    input: {
        width: 50,
        padding: 5,
        borderRadius: 5,
        border: "none",
        background: "#0f172a",
        color: "white"
    },
    btn: {
        background: "#22c55e",
        border: "none",
        padding: "5px 10px",
        borderRadius: 6,
        cursor: "pointer",
        color: "white"
    }
};