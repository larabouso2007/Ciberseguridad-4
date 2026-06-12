const API_URL = "https://localhost:8443/api";

// Estado de la Aplicación en Memoria Local
let state = {
    token: localStorage.getItem("wallet_token") || null,
    user: null // Guardará email, username y role extraídos o devueltos
};

// Al cargar el documento, comprobar sesión activa
document.addEventListener("DOMContentLoaded", () => {
    if (state.token) {
        initSession();
    } else {
        showView("auth");
    }
});

// Configuración de Headers Seguros globales
function getAuthHeaders() {
    return {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${state.token}`
    };
}

// Intercambio de pestañas Login/Registro
function switchAuthTab(tab) {
    document.getElementById("tab-login").classList.toggle("active", tab === 'login');
    document.getElementById("tab-register").classList.toggle("active", tab === 'register');
    document.getElementById("login-form").classList.toggle("hidden", tab !== 'login');
    document.getElementById("register-form").classList.toggle("hidden", tab !== 'register');
    document.getElementById("auth-message").innerText = "";
}

// 1. REGISTRO DE USUARIOS
async function handleRegister(e) {
    e.preventDefault();
    const username = document.getElementById("reg-username").value.trim();
    const email = document.getElementById("reg-email").value.trim();
    const password = document.getElementById("reg-password").value;
    const role = document.getElementById("reg-role").value;

    // Validación del cliente (Mejora de UX)
    if(password.length < 6) {
        showAuthMessage("La contraseña debe tener al menos 6 caracteres.", "red");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, email, password, role })
        });

        if (response.ok) {
            showAuthMessage("Registro exitoso. Ya podés iniciar sesión.", "green");
            switchAuthTab('login');
        } else {
            const errData = await response.json();
            showAuthMessage(`Error: ${errData.message || 'No se pudo registrar'}`, "red");
        }
    } catch (error) {
        showAuthMessage("Error de conexión con el servidor.", "red");
    }
}

// 2. LOGIN (OBTENCIÓN DE TOKEN)
async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        if (response.ok) {
            const data = await response.json(); // Se espera { token, username, role, email }
            state.token = data.token;
            state.user = { username: data.username, role: data.role, email: data.email };
            
            localStorage.setItem("wallet_token", data.token);
            initSession();
        } else {
            showAuthMessage("Credenciales inválidas o intentos excedidos (Rate Limit).", "red");
        }
    } catch (error) {
        showAuthMessage("Error de comunicación HTTPS.", "red");
    }
}

// Inicialización de la Interfaz según Rol tras Autenticación
function initSession() {
    // Si no tenemos los datos del usuario mapeados pero hay token, los extraemos del payload del JWT
    if (!state.user && state.token) {
        try {
            const base64Url = state.token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const payload = JSON.parse(window.atob(base64));
            state.user = { username: payload.sub, role: payload.role, email: payload.email };
        } catch (e) {
            logout();
            return;
        }
    }

    document.getElementById("nav-username").innerText = state.user.username;
    document.getElementById("nav-role").innerText = state.user.role;
    document.getElementById("user-nav").classList.remove("hidden");
    
    if (state.user.role === "ADMIN") {
        showView("admin");
        loadAdminData();
    } else {
        showView("user");
        loadUserData();
    }
}

// CONTROL DE VISTAS (AISLAMIENTO EN UI)
function showView(view) {
    document.getElementById("auth-section").classList.toggle("hidden", view !== "auth");
    document.getElementById("user-dashboard").classList.toggle("hidden", view !== "user");
    document.getElementById("admin-dashboard").classList.toggle("hidden", view !== "admin");
}

// 4 y 6. VER SALDO E HISTORIAL (USUARIO COMÚN)
async function loadUserData() {
    try {
        // Pedir Saldo Actual
        const resBalance = await fetch(`${API_URL}/account/balance`, { headers: getAuthHeaders() });
        if (resBalance.ok) {
            const data = await resBalance.json();
            document.getElementById("user-balance").innerText = parseFloat(data.balance).toFixed(2);
        }

        // Pedir Historial Personal
        const resHistory = await fetch(`${API_URL}/account/history`, { headers: getAuthHeaders() });
        if (resHistory.ok) {
            const history = await resHistory.json();
            const tbody = document.getElementById("personal-history-rows");
            tbody.innerHTML = "";
            
            history.forEach(tx => {
                const isEmisor = tx.emisor === state.user.email || tx.emisor === state.user.username;
                const row = document.createElement("tr");
                row.innerHTML = `
                    <td>${new Date(tx.fecha).toLocaleString()}</td>
                    <td style="color: ${isEmisor ? 'red' : 'green'}">${isEmisor ? 'ENVIADO' : 'RECIBIDO'}</td>
                    <td>${isEmisor ? tx.receptor : tx.emisor}</td>
                    <td><strong>$${parseFloat(tx.monto).toFixed(2)}</strong></td>
                `;
                tbody.appendChild(row);
            });
        }
    } catch (err) {
        console.error("Error cargando datos del usuario", err);
    }
}

// 5. TRANSFERIR CRÉDITOS (REGLAS DE NEGOCIO CRÍTICAS)
async function handleTransfer(e) {
    e.preventDefault();
    const msgEl = document.getElementById("transfer-message");
    const receptor = document.getElementById("transfer-to").value.trim();
    const monto = parseFloat(document.getElementById("transfer-amount").value);

    // Regla crítica: No transferirse a uno mismo
    if (receptor === state.user.email || receptor === state.user.username) {
        msgEl.style.color = "red";
        msgEl.innerText = "Regla de Negocio: No podés transferirte créditos a vos mismo.";
        return;
    }

    // Regla crítica: Monto mayor a cero
    if (monto <= 0 || isNaN(monto)) {
        msgEl.style.color = "red";
        msgEl.innerText = "El monto a transferir debe ser estrictamente positivo.";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/account/transfer`, {
            method: "POST",
            headers: getAuthHeaders(),
            body: JSON.stringify({ receptor, monto })
        });

        if (response.ok) {
            msgEl.style.color = "green";
            msgEl.innerText = "Transferencia ejecutada con éxito y grabada de forma inmutable.";
            document.getElementById("transfer-form").reset();
            loadUserData(); // Refrescar saldos e historial
        } else {
            const err = await response.json();
            msgEl.style.color = "red";
            msgEl.innerText = `Rechazada: ${err.message || 'Saldo insuficiente o destinatario no encontrado.'}`;
        }
    } catch (error) {
        msgEl.style.color = "red";
        msgEl.innerText = "Error de red al procesar la transacción.";
    }
}

// 7 y 9. LEER DATOS DE ADMINISTRADOR
async function loadAdminData() {
    try {
        // Cargar lista total de usuarios y saldos
        const resUsers = await fetch(`${API_URL}/admin/users`, { headers: getAuthHeaders() });
        if (resUsers.ok) {
            const users = await resUsers.json();
            const tbody = document.getElementById("admin-users-rows");
            tbody.innerHTML = "";
            users.forEach(u => {
                tbody.innerHTML += `<tr>
                    <td>${u.id}</td>
                    <td>${u.username}</td>
                    <td>${u.email}</td>
                    <td>${u.role}</td>
                    <td><strong>$${parseFloat(u.saldo).toFixed(2)}</strong></td>
                </tr>`;
            });
        }

        // Cargar historial global del sistema (Auditoría inmutable)
        const resGlobalHist = await fetch(`${API_URL}/admin/history`, { headers: getAuthHeaders() });
        if (resGlobalHist.ok) {
            const history = await resGlobalHist.json();
            const tbody = document.getElementById("admin-global-history-rows");
            tbody.innerHTML = "";
            history.forEach(tx => {
                tbody.innerHTML += `<tr>
                    <td>${tx.id}</td>
                    <td>${new Date(tx.fecha).toLocaleString()}</td>
                    <td>${tx.emisor}</td>
                    <td>${tx.receptor}</td>
                    <td>$${parseFloat(tx.monto).toFixed(2)}</td>
                </tr>`;
            });
        }
    } catch (err) {
        console.error("Error cargando el panel de administración", err);
    }
}

// 8. PANEL DE ADMIN: MANUAL TOP-UP
async function handleTopUp(e) {
    e.preventDefault();
    const msgEl = document.getElementById("topup-message");
    const email = document.getElementById("topup-email").value.trim();
    const monto = parseFloat(document.getElementById("topup-amount").value);

    try {
        const response = await fetch(`${API_URL}/admin/topup`, {
            method: "POST",
            headers: getAuthHeaders(),
            body: JSON.stringify({ email, monto })
        });

        if (response.ok) {
            msgEl.style.color = "green";
            msgEl.innerText = "Crédito agregado exitosamente.";
            document.getElementById("topup-form").reset();
            loadAdminData();
        } else {
            msgEl.style.color = "red";
            msgEl.innerText = "Error al procesar la recarga del usuario.";
        }
    } catch (err) {
        msgEl.style.color = "red";
    }
}

function showAuthMessage(msg, color) {
    const el = document.getElementById("auth-message");
    el.innerText = msg;
    el.style.color = color;
}

function logout() {
    localStorage.removeItem("wallet_token");
    state.token = null;
    state.user = null;
    document.getElementById("user-nav").classList.add("hidden");
    showView("auth");
}