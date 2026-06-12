const API_URL = "http://localhost:8080/api/account";
const token = localStorage.getItem("token");

// Validación estricta de sesión iniciada en cliente
if (!token || localStorage.getItem("role") === "ADMIN") {
    localStorage.clear();
    window.location.href = "index.html";
}

document.getElementById("welcomeUser").textContent = `Hola, ${localStorage.getItem("username")}`;

// Función para obtener saldo actualizado
async function cargarSaldo() {
    try {
        const res = await fetch(`${API_URL}/balance`, {
            headers: { "Authorization": `Bearer ${token}` }
        });
        if (res.ok) {
            const data = await res.json();
            document.getElementById("balanceValue").textContent = parseFloat(data.balance).toFixed(2);
        } else {
            manejarErrorSesion();
        }
    } catch (err) {
        console.error("Error al conectar al backend");
    }
}

// Función para obtener el historial de transacciones del usuario autenticado
async function cargarHistorial() {
    try {
        const res = await fetch(`${API_URL}/history`, {
            headers: { "Authorization": `Bearer ${token}` }
        });
        if (res.ok) {
            const transacciones = await res.json();
            const tbody = document.getElementById("historyTableBody");
            tbody.innerHTML = "";
            
            transacciones.forEach(tx => {
                const fila = document.createElement("tr");
                const fechaFormateada = new Date(tx.fecha).toLocaleString();
                fila.innerHTML = `
                    <td>${tx.emisor}</td>
                    <td>${tx.receptor}</td>
                    <td style="color: ${tx.emisor === localStorage.getItem("email") ? '#ef4444' : '#10b981'}; font-weight: bold;">
                        ${tx.emisor === localStorage.getItem("email") ? '-' : '+'}$${parseFloat(tx.monto).toFixed(2)}
                    </td>
                    <td>${fechaFormateada}</td>
                `;
                tbody.appendChild(fila);
            });
        }
    } catch (err) {
        console.error("Error al cargar historial");
    }
}

// Envío de transferencias
document.getElementById("transferForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const receptor = document.getElementById("receptorId").value;
    const monto = document.getElementById("transferMonto").value;

    try {
        const res = await fetch(`${API_URL}/transfer`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ receptor, monto })
        });
        const data = await res.json();
        if (res.ok && data.status === "success") {
            alert("¡Transferencia realizada con éxito!");
            document.getElementById("transferForm").reset();
            cargarSaldo();
            cargarHistorial();
        } else {
            alert(data.message || "Error al realizar transferencia.");
        }
    } catch (err) {
        alert("Ocurrió un error en la solicitud de transferencia.");
    }
});

// Cierre de sesión de la aplicación
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.clear();
    window.location.href = "index.html";
});

function manejarErrorSesion() {
    localStorage.clear();
    window.location.href = "index.html";
}

// Ejecuciones automáticas al cargar la página
cargarSaldo();
cargarHistorial();