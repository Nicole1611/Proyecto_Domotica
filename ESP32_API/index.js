const express = require("express");
const sql = require("mssql");
const cors = require("cors");

const app = express();

app.use(express.json());
app.use(cors());
app.use(express.static("public"));

const config = {
    user: "sa",
    password: "12345",
    server: "localhost",
    database: "PI_Domotica",
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

let pool;

async function getPool() {
    if (!pool) {
        pool = await sql.connect(config);
        console.log("✔ Conectado a SQL Server");
    }
    return pool;
}

app.get("/", (req, res) => {
    res.send("🚀 API Domótica funcionando");
});

/* ================= MODO ================= */
app.get("/modo", async (req, res) => {
    try {
        const pool = await getPool();

        const result = await pool.request().query(`
            SELECT TOP 1 Modo FROM Sistema WHERE Id = 1
        `);

        res.json({
            Modo: result.recordset[0]?.Modo ? 1 : 0
        });

    } catch (err) {
        console.log("❌ ERROR MODO:", err.message);
        res.status(500).send(err.message);
    }
});

app.post("/modo", async (req, res) => {
    try {
        const pool = await getPool();
        const { Modo } = req.body;

        await pool.request()
            .input("Modo", sql.Bit, Modo)
            .query(`
                UPDATE Sistema SET Modo = @Modo WHERE Id = 1
            `);

        res.json({ mensaje: "Modo actualizado ✔" });

    } catch (err) {
        console.log("❌ ERROR MODO POST:", err);
        res.status(500).send(err.message);
    }
});

/* ================= ESP32 ================= */
app.post("/esp32", async (req, res) => {
    try {
        const pool = await getPool();

        console.log("📡 Datos ESP32:", req.body);

        const { IdSensor, Valor, TipoDato } = req.body;

        await pool.request()
            .input("IdSensor", sql.VarChar, IdSensor)
            .input("Valor", sql.Decimal(10,2), Valor)
            .input("TipoDato", sql.VarChar, TipoDato)
            .query(`
                INSERT INTO Lectura (IdSensor, Valor, TipoDato)
                VALUES (@IdSensor, @Valor, @TipoDato)
            `);

        res.json({ mensaje: "Dato guardado ✔" });

    } catch (err) {
        console.log("❌ ERROR ESP32:", err);
        res.status(500).send(err.message);
    }
});

/* ================= LECTURA ================= */
app.get("/lectura", async (req, res) => {
    try {
        const pool = await getPool();

        const result = await pool.request().query(`
            SELECT TOP 30 * FROM Lectura ORDER BY Fecha DESC
        `);

        res.json(result.recordset);

    } catch (err) {
        console.log("❌ ERROR LECTURA:", err);
        res.status(500).send(err.message);
    }
});

/* ================= LUCES ================= */
app.get("/luces", async (req, res) => {
    try {
        const pool = await getPool();

        const result = await pool.request().query("SELECT * FROM Luz");

        res.json(result.recordset);

    } catch (err) {
        console.log("❌ ERROR LUCES:", err);
        res.status(500).send(err.message);
    }
});

app.post("/luz", async (req, res) => {
    try {
        const pool = await getPool();
        const { IdLuz, Estado } = req.body;

        await pool.request()
            .input("IdLuz", sql.VarChar, IdLuz)
            .input("Estado", sql.Bit, Estado)
            .query(`
                UPDATE Luz SET Estado = @Estado WHERE IdLuz = @IdLuz
            `);

        res.json({ mensaje: "Luz actualizada ✔" });

    } catch (err) {
        console.log("❌ ERROR LUZ:", err);
        res.status(500).send(err.message);
    }
});

app.get("/habitaciones", async (req, res) => {
    try {
        const pool = await getPool();
        const result = await pool.request().query("SELECT * FROM Habitacion");
        res.json(result.recordset);
    } catch (err) {
        console.log(err);
        res.status(500).send(err.message);
    }
});

app.get("/sensores", async (req, res) => {
    try {
        const pool = await getPool();
        const result = await pool.request().query("SELECT * FROM Sensor");
        res.json(result.recordset);
    } catch (err) {
        console.log(err);
        res.status(500).send(err.message);
    }
});


/* ================= LOGIN ================= */
app.post("/login", async (req, res) => {
    try {
        const pool = await getPool();

        const { Usuario, Contrasena } = req.body;

        const result = await pool.request()
            .input("Usuario", sql.VarChar, Usuario)
            .input("Contrasena", sql.VarChar, Contrasena)
            .query(`
                SELECT * FROM Usuario
                WHERE Usuario = @Usuario AND Contrasena = @Contrasena
            `);

        if (result.recordset.length > 0) {
            res.json({ acceso: true });
        } else {
            res.status(401).json({ acceso: false });
        }

    } catch (err) {
        console.log("❌ ERROR LOGIN:", err);
        res.status(500).send(err.message);
    }
});

/* ================= SERVER ================= */
app.listen(3000, () => {
    console.log("🚀 Servidor corriendo en http://localhost:3000");
});
