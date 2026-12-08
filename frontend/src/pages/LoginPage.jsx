
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_URL;

function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [register, setRegister] = useState(false);

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        phone: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            if (!API) {
                throw new Error("API URL is missing. Check frontend/.env");
            }

            const response = await fetch(
                `${API}/auth/${register ? "register" : "login"}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(form)
                }
            );

            const text = await response.text();

            let data = {};

            try {
                data = text ? JSON.parse(text) : {};
            } catch {
                throw new Error(
                    "Invalid response from backend. Check backend terminal."
                );
            }

            if (!response.ok) {
                throw new Error(
                    `Status: ${response.status} | ${data.message || JSON.stringify(data)}`
                );
            }

            if (register) {
                setRegister(false);

                setForm({
                    name: "",
                    email: form.email,
                    password: "",
                    phone: ""
                });

                alert("Registration successful. Please log in.");
            } else {
                if (!data.token || !data.user) {
                    throw new Error("Login response is missing user or token.");
                }

                login(data);

                navigate(
                    data.user.role === "doctor"
                        ? "/doctor"
                        : "/book"
                );
            }

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">

                <h1>MediSlot</h1>
                <p>Clinic Appointment Booking System</p>

                <h2>
                    {register ? "Create Account" : "Welcome Back"}
                </h2>

                <form onSubmit={handleSubmit}>

                    {register && (
                        <>
                            <input
                                name="name"
                                type="text"
                                placeholder="Full Name"
                                value={form.name}
                                onChange={handleChange}
                                required
                            />

                            <input
                                name="phone"
                                type="tel"
                                placeholder="10 Digit Phone"
                                value={form.phone}
                                onChange={handleChange}
                                pattern="[0-9]{10}"
                                maxLength="10"
                                required
                            />
                        </>
                    )}

                    <input
                        name="email"
                        type="email"
                        placeholder="Email Address"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />

                    <input
                        name="password"
                        type="password"
                        placeholder="Password"
                        value={form.password}
                        onChange={handleChange}
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading
                            ? "Please wait..."
                            : register
                                ? "Register"
                                : "Login"}
                    </button>

                </form>

                {error && (
                    <p className="error">{error}</p>
                )}

                <p>
                    {register
                        ? "Already registered?"
                        : "New patient?"}

                    <button
                        type="button"
                        className="text-btn"
                        onClick={() => {
                            setRegister(!register);
                            setError("");
                        }}
                    >
                        {register ? "Login" : "Register"}
                    </button>
                </p>

                <small>
                    Doctor demo: doctor@medislot.com
                </small>

            </div>
        </div>
    );
}

export default LoginPage;
