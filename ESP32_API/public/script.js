const API = "http://localhost:3000";

let vozActivada = true;
let lecturaHover = false;
let size = 16;

/* ================= ERROR GLOBAL ================= */
window.addEventListener("error", (e) => {
    console.log("💥 ERROR JS:", e.message);
});

/* ================= INICIO ================= */
document.addEventListener("DOMContentLoaded", () => {

    cargarModo();
    cargarHabitaciones();
    cargarLuces();
    cargarSensores();
    cargarTabla();

    setInterval(() => {
        cargarModo();
        cargarHabitaciones();
        cargarLuces();
        cargarSensores();
        cargarTabla();
    }, 2000);

});

/* ================= MODO ================= */
async function cambiarModo(modo) {
    try {
        await fetch(API + "/modo", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ Modo: modo })
        });

        if (modo == 1) {
            hablar("Modo automático activado");
        } else {
            hablar("Modo manual activado");
        }

        cargarModo();

    } catch (err) {
        console.log("ERROR modo:", err);
    }
}

async function cargarModo() {
    try {
        const res = await fetch(API + "/modo");
        const data = await res.json();

        document.getElementById("modoActual").innerText =
            data.Modo == 1 ? "Automático" : "Manual";

    } catch (err) {
        console.log("ERROR cargarModo:", err);
    }
}

/* ================= HABITACIONES ================= */
async function cargarHabitaciones() {
    try {
        const res = await fetch(API + "/habitaciones");
        const data = await res.json();

        let html = "";

        data.forEach(h => {
            html += `<div>🚪 ${h.Nombre} (${h.IdHabitacion})</div>`;
        });

        document.getElementById("habitaciones").innerHTML = html;

    } catch (err) {
        console.log("ERROR habitaciones:", err);
    }
}

/* ================= LUCES ================= */
async function cargarLuces() {
    try {
        const res = await fetch(API + "/luces");
        const data = await res.json();

        let html = "";

        data.forEach(l => {
            html += `
            <div class="luz ${l.Estado ? "on" : "off"}">
                <h3>${l.IdLuz}</h3>
                <p>${l.Nombre}</p>

                <button onclick="toggleLuz('${l.IdLuz}', ${l.Estado ? 0 : 1})">
                    ${l.Estado ? "Apagar" : "Encender"}
                </button>
            </div>`;
        });

        document.getElementById("luces").innerHTML = html;

    } catch (err) {
        console.log("ERROR luces:", err);
    }
}

async function toggleLuz(id, estado) {
    try {
        const res = await fetch(API + "/modo");
        const data = await res.json();

         if (data.Modo == 1) {

            hablar("Sistema en automático. No puede controlar luces.");

            alert(
                "⚠ Sistema en AUTOMÁTICO. No puedes controlar luces."
            );

            return;
        }

        await fetch(API + "/luz", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                IdLuz: id,
                Estado: estado
            })
        });

        hablar(
            estado == 1
                ? "Luz encendida"
                : "Luz apagada"
        );

        cargarLuces();

    } catch (err) {
        console.log("ERROR toggleLuz:", err);
    }
}

/* ================= SENSORES ================= */
async function cargarSensores() {
    try {
        const res = await fetch(API + "/sensores");
        const data = await res.json();

        let html = "";

        data.forEach(s => {
            html += `<p>📡 ${s.IdSensor} - ${s.TipoSensor} - ${s.IdHabitacion}</p>`;
        });

        document.getElementById("sensores").innerHTML = html;

    } catch (err) {
        console.log("ERROR sensores:", err);
    }
}

/* ================= HISTORIAL ================= */
async function cargarTabla() {
    try {
        const res = await fetch(API + "/lectura");
        const data = await res.json();

        let html = "";

        data.forEach(i => {
            html += `
            <tr>
                <td>${i.IdSensor}</td>
                <td>${i.Valor}</td>
                <td>${i.TipoDato}</td>
                <td>${i.Fecha}</td>
            </tr>`;
        });

        document.getElementById("tablaDatos").innerHTML = html;

    } catch (err) {
        console.log("ERROR tabla:", err);
    }
}

/* ================= ACCESIBILIDAD ================= */
function aumentar() {
    if (size < 30) {
        size += 2;
        document.body.style.fontSize = size + "px";
    }
}

function disminuir() {
    if (size > 10) {
        size -= 2;
        document.body.style.fontSize = size + "px";
    }
}

function toggleOscuro() {
    document.body.classList.toggle("dark");
}

function toggleContraste() {
    document.body.classList.toggle("contraste");
}

/* ================= VOZ ================= */
function toggleVoz() {
    vozActivada = !vozActivada;

    if (!vozActivada) {
        speechSynthesis.cancel();
        alert("🔇 Voz DESACTIVADA");
    } else {
        alert("🔊 Voz ACTIVADA");
    }
}

function hablar(texto) {

    if (!vozActivada) return;

    speechSynthesis.cancel();

    const mensaje = new SpeechSynthesisUtterance(texto);

    mensaje.lang = "es-ES";
    mensaje.volume = 1;
    mensaje.rate = 1;
    mensaje.pitch = 1;

    speechSynthesis.speak(mensaje);
}

/* ================= LECTURA AUTOMÁTICA ================= */

function toggleLecturaHover() {

    lecturaHover = !lecturaHover;

    if (lecturaHover) {

        hablar("Lectura automática activada");

        document.querySelectorAll(
            "button, h1, h2, h3, h4, h5, h6, p, span, td, th, a, label"
        ).forEach(elemento => {

            elemento.addEventListener("mouseenter", leerElemento);
        });

    } else {

        hablar("Lectura automática desactivada");

        document.querySelectorAll(
            "button, h1, h2, h3, h4, h5, h6, p, span, td, th, a, label"
        ).forEach(elemento => {

            elemento.removeEventListener("mouseenter", leerElemento);
        });
    }
}

function leerElemento(evento) {

    if (!lecturaHover) return;

    const texto = evento.target.innerText?.trim();

    if (texto && texto.length > 0) {
        hablar(texto);
    }
}

function leerPaginaCompleta() {

    let texto = document.body.innerText;

    texto = texto.replace(/\s+/g, " ");

    hablar(texto);
}