const API_URL = "http://localhost:8080/api/admin";
const token = localStorage.getItem("token");

// Validación estricta de privilegios de administrador en cliente
if (!token || localStorage.getItem("role") !== "ADMIN") {
    localStorage.clear();
    window.location.href = "index.html";
}

document.getElementById("welcomeAdmin").textContent = `Administrador: ${localStorage.getItem("username")}`;

// Carga global de todos los usuarios registrados en el sistema
async function cargarUsuariosSistemas() {
    try {
        const res = await fetch(`${API_URL}/users`, {
            headers: { "Authorization": `Bearer ${token}` }
        });
        if (res.ok) {
            const usuarios = await res.json();
            const tbody = document.getElementById("adminUsersTableBody");
            tbody.innerHTML = "";
            usuarios.forEach(u => {
                const fila = document.createElement("tr");
                fila.innerHTML = `
                    <td>${u.id}</td>
                    <td>${u.username}</td>
                    <td>${u.email}</td>
                    <td><span class="role-badge">${u.role}</span></td>
                    <td style="font-weight: bold; color: #10b981;">$${parseFloat(u.saldo).toFixed(2)}</td>
                `;
                tbody.appendChild(fila);
            });
        } else {
            window.location.href = "index.html";
        }
    } catch (err) {
        console.error("Error de conexión");
    }
}

// Carga global del historial completo de auditoría (Todas las transacciones de todos los usuarios)
async function cargarHistorialAuditoria() {
    try {
        const res = await fetch(`${API_URL}/history`, {
            headers: { "Authorization": `Bearer ${token}` }
        });
        if (res.ok) {
            const transacciones = await res.json();
            const tbody = document.getElementById("adminGlobalHistoryTableBody");
            tbody.innerHTML = "";
            transacciones.forEach(tx => {
                const fila = document.createElement("tr");
                const fechaFormateada = new Date(tx.fecha).toLocaleString();
                fila.innerHTML = `
                    <td>${tx.emisor}</td>
                    <td>${tx.receptor}</td>
                    <td style="font-weight: bold; color: #3b82f6;">$${parseFloat(tx.monto).toFixed(2)}</td>
                    <td>${fechaFormateada}</td>
                `;
                tbody.appendChild(fila);
            });
        }
    } catch (err) {
        console.error("Error de conexión");
    }
}

// Inyección/Acreditación forzada de saldo desde la cuenta raíz de administración
document.getElementById("topupForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("topupEmail").value;
    const monto = document.getElementById("topupMonto").value;

    try {
        const res = await fetch(`${API_URL}/topup`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ email, monto })
        });
        const data = await res.json();
        if (res.ok && data.status === "success") {
            alert("Fondos asignados e inyectados correctamente de manera exitosa.");
            document.getElementById("topupForm").reset();
            cargarUsuariosSistemas();
            cargarHistorialAuditoria();
        } else {
            alert(data.message || "Error al realizar la inyección de saldo.");
        }
    } catch (err) {
        alert("Error al procesar la solicitud en el servidor.");
    }
});

// Cierre de sesión de administrador
document.getElementById("logoutAdminBtn").addEventListener("click", () => {
    localStorage.clear();
    window.location.href = "index.html";
});

// Inicialización de la interfaz del administrador
cargarUsuariosSistemas();
cargarHistorialAuditoria();