const API_URL = "http://localhost:8080/api/auth";

// Intercambio de formularios en la interfaz de login
document.getElementById("showRegister").addEventListener("click", (e) => {
    e.preventDefault();
    document.getElementById("loginFormBox").classList.add("hidden");
    document.getElementById("registerFormBox").classList.remove("hidden");
});

document.getElementById("showLogin").addEventListener("click", (e) => {
    e.preventDefault();
    document.getElementById("registerFormBox").classList.add("hidden");
    document.getElementById("loginFormBox").classList.remove("hidden");
});

// Solicitud de Registro de Usuario
document.getElementById("registerForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const username = document.getElementById("regUsername").value;
    const email = document.getElementById("regEmail").value;
    const password = document.getElementById("regPassword").value;
    const role = document.getElementById("regRole").value;

    try {
        const res = await fetch(`${API_URL}/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, email, password, role })
        });
        const data = await res.json();
        if (res.ok) {
            alert("Cuenta registrada con éxito. Ya podés iniciar sesión.");
            document.getElementById("showLogin").click();
        } else {
            alert(data.message || "Error al procesar el registro.");
        }
    } catch (err) {
        alert("Error de conexión con el servidor backend.");
    }
});

// Solicitud de Inicio de Sesión
document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    try {
        const res = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (res.ok) {
            // Guardar datos de sesión localmente de forma segura
            localStorage.setItem("token", data.token);
            localStorage.setItem("username", data.username);
            localStorage.setItem("email", data.email);
            localStorage.setItem("role", data.role);

            // Redirección según rol de usuario obtenido del JWT
            if (data.role === "ADMIN") {
                window.location.href = "admin.html";
            } else {
                window.location.href = "dashboard.html";
            }
        } else {
            alert(data.message || "Credenciales incorrectas.");
        }
    } catch (err) {
        alert("Error de conexión con el servidor backend.");
    }
});