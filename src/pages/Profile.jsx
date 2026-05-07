import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Profile() {
    const [user, setUser] = useState(null);
    const [tab, setTab] = useState("main");

    const [students, setStudents] = useState([]);
    const [subjects, setSubjects] = useState([]);

    const [selectedStudent, setSelectedStudent] = useState("");
    const [selectedSubject, setSelectedSubject] = useState("");
    const [value, setValue] = useState(5);

    const [grades, setGrades] = useState([]);

    const navigate = useNavigate();

    // AUTH CHECK
    useEffect(() => {
        const savedUser = localStorage.getItem("user");
        const token = localStorage.getItem("token");

        if (!savedUser || !token) {
            navigate("/");
            return;
        }

        setUser(JSON.parse(savedUser));
    }, []);

    // LOAD STUDENTS + SUBJECTS
    useEffect(() => {
        const loadData = async () => {
            try {
                const token = localStorage.getItem("token");

                const [studentsRes, subjectsRes] = await Promise.all([
                    axios.get("http://localhost:5213/api/Users/students", {
                        headers: { Authorization: `Bearer ${token}` }
                    }),
                    axios.get("http://localhost:5213/api/Subjects/all", {
                        headers: { Authorization: `Bearer ${token}` }
                    })
                ]);

                setStudents(studentsRes.data);
                setSubjects(subjectsRes.data);
            } catch (e) {
                console.log(e);
            }
        };

        loadData();
    }, []);

    // LOAD GRADES (FOR STUDENT VIEW OR CHECK)
    const loadGrades = async (userId) => {
        try {
            const token = localStorage.getItem("token");

            const res = await axios.get(
                `http://localhost:5213/api/Grades/user/${userId}`,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            setGrades(res.data);
        } catch (e) {
            console.log(e);
        }
    };

    // ADD GRADE (TEACHER)
    const addGrade = async () => {
        try {
            if (!selectedStudent || !selectedSubject) {
                alert("Выбери ученика и предмет");
                return;
            }

            const token = localStorage.getItem("token");

            await axios.post(
                "http://localhost:5213/api/Grades/add",
                {
                    userId: Number(selectedStudent),
                    subjectId: Number(selectedSubject),
                    value: Number(value)
                },
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            alert("Оценка добавлена");
        } catch (e) {
            console.log(e.response?.data || e.message);
        }
    };

    const logout = () => {
        localStorage.clear();
        navigate("/");
    };

    if (!user) return <div>Загрузка...</div>;

    const isTeacher = user.role === 1;
    const isStudent = user.role === 2;

    return (
        <div style={{ display: "flex", height: "100vh" }}>

            {/* SIDEBAR */}
            <div style={{
                width: 200,
                background: "#222",
                color: "white",
                padding: 20
            }}>
                <h3>SchoolDiary</h3>

                <button onClick={() => setTab("main")}>Главная</button><br />
                <button onClick={() => setTab("grades")}>Оценки</button><br />
                <button onClick={() => setTab("subjects")}>Предметы</button><br />
                <button onClick={() => setTab("schedule")}>Расписание</button><br />

                <hr />

                <button onClick={logout}>Выйти</button>
            </div>

            {/* CONTENT */}
            <div style={{ padding: 20, flex: 1 }}>

                {/* MAIN */}
                {tab === "main" && (
                    <>
                        <h2>Главная</h2>
                        <p>👤 {user.fullName}</p>
                        <p>🎭 role: {user.role}</p>

                        {isStudent && (
                            <button onClick={() => loadGrades(user.id)}>
                                Загрузить мои оценки
                            </button>
                        )}

                        {isStudent && grades.length > 0 && (
                            <div>
                                <h3>Мои оценки</h3>
                                {grades.map((g, i) => (
                                    <div key={i}>
                                        {g.subject} — {g.value} ({g.date})
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {/* GRADES */}
                {tab === "grades" && (
                    <>
                        <h2>Оценки</h2>

                        {isTeacher && (
                            <div>
                                <h3>Поставить оценку</h3>

                                <select onChange={(e) => setSelectedStudent(e.target.value)}>
                                    <option>Выбери ученика</option>
                                    {students.map(s => (
                                        <option key={s.id} value={s.id}>
                                            {s.fullName}
                                        </option>
                                    ))}
                                </select>

                                <br />

                                <select onChange={(e) => setSelectedSubject(e.target.value)}>
                                    <option>Выбери предмет</option>
                                    {subjects.map(s => (
                                        <option key={s.id} value={s.id}>
                                            {s.name}
                                        </option>
                                    ))}
                                </select>

                                <br />

                                <input
                                    type="number"
                                    value={value}
                                    onChange={(e) => setValue(Number(e.target.value))}
                                    min="1"
                                    max="5"
                                />

                                <br />

                                <button onClick={addGrade}>
                                    Сохранить
                                </button>
                            </div>
                        )}

                        {isStudent && (
                            <div>
                                <button onClick={() => loadGrades(user.id)}>
                                    Загрузить оценки
                                </button>
                            </div>
                        )}
                    </>
                )}

                {/* PLACEHOLDERS */}
                {tab === "subjects" && <h2>Предметы</h2>}
                {tab === "schedule" && <h2>Расписание</h2>}

            </div>
        </div>
    );
}