import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Login() {

    const [accessCode, setAccessCode] = useState("");
    const [fullName, setFullName] = useState("");

    const navigate = useNavigate();

    const login = async () => {

        try {

            const res = await axios.post(
                "http://localhost:5213/api/Auth/login",
                {
                    accessCode,
                    fullName
                }
            );

            localStorage.setItem("token", res.data.token);
            localStorage.setItem("user", JSON.stringify(res.data.user));

            navigate("/profile");

        } catch (e) {
            alert("Ошибка входа");
        }
    };

    return (
        <div style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100vh"
        }}>

            <div style={{
                width: 300,
                padding: 20,
                border: "1px solid gray",
                borderRadius: 10
            }}>

                <h2>Вход</h2>

                <input
                    placeholder="Имя"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    style={{ width: "100%", marginBottom: 10 }}
                />

                <input
                    placeholder="Код"
                    value={accessCode}
                    onChange={(e) => setAccessCode(e.target.value)}
                    style={{ width: "100%", marginBottom: 10 }}
                />

                <button
                    onClick={login}
                    style={{ width: "100%" }}
                >
                    Войти
                </button>

            </div>

        </div>
    );
}