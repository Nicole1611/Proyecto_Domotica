CREATE DATABASE PI_Domotica;
USE PI_Domotica;
-- HABITACIONES
CREATE TABLE Habitacion(
    IdHabitacion VARCHAR(5) PRIMARY KEY,
    Nombre VARCHAR(30) NOT NULL
);
-- SENSORES
CREATE TABLE Sensor(
    IdSensor VARCHAR(5) PRIMARY KEY,
    TipoSensor VARCHAR(20) NOT NULL,
    IdHabitacion VARCHAR(5) NOT NULL,
    CONSTRAINT FK_Sensor_Habitacion
    FOREIGN KEY (IdHabitacion) 
	REFERENCES Habitacion(IdHabitacion)
);
-- LUCES
CREATE TABLE Luz(
    IdLuz VARCHAR(5) PRIMARY KEY,
    Nombre VARCHAR(30) NOT NULL,
    Estado BIT NOT NULL,
    IdHabitacion VARCHAR(5) NOT NULL,
    CONSTRAINT FK_Luz_Habitacion
    FOREIGN KEY (IdHabitacion) 
	REFERENCES Habitacion(IdHabitacion)
);
-- LECTURAS DE LOS SENSORES
CREATE TABLE Lectura(
    IdLectura INT IDENTITY(1,1) PRIMARY KEY,
    IdSensor VARCHAR(5) NOT NULL,
    Valor DECIMAL(10,2) NOT NULL,
	TipoDato VARCHAR(20)NOT NULL,
	Fecha DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_Lectura_Sensor
    FOREIGN KEY (IdSensor) 
	REFERENCES Sensor(IdSensor)
);
CREATE TABLE Usuario(
    Usuario VARCHAR(50) PRIMARY KEY,
    Contrasena VARCHAR(255) NOT NULL
);
CREATE TABLE Sistema(
	Id INT NOT NULL PRIMARY KEY,
	Modo BIT NOT NULL
);
-- ===========================
-- HABITACIONES
-- ===========================

INSERT INTO Habitacion (IdHabitacion, Nombre)
VALUES
('H001', 'Cuarto 1'),
('H002', 'Cuarto 2'),
('H003', 'Sala y Cocina');

-- ===========================
-- SENSORES
-- ===========================

INSERT INTO Sensor (IdSensor, TipoSensor, IdHabitacion)
VALUES
('S001', 'PIR', 'H001'),
('S002', 'PIR', 'H002'),
('S003', 'LDR', 'H003');

-- ===========================
-- LUCES
-- ===========================

INSERT INTO Luz (IdLuz, Nombre, Estado, IdHabitacion)
VALUES
('L001', 'LED Cuarto 1', 0, 'H001'),
('L002', 'LED Cuarto 2', 0, 'H002'),
('L003', 'LED Sala', 0, 'H003'),
('L004', 'LED Cocina', 0, 'H003');


INSERT INTO Usuario
VALUES
('admin','12345'),
('carolina','12345');

select * from lectura

SELECT 
    H.IdHabitacion,
    H.Nombre AS Habitacion,
    S.IdSensor,
    S.TipoSensor,
    L.IdLuz,
    L.Nombre AS Luz,
    L.Estado
FROM Habitacion H
INNER JOIN Sensor S
    ON H.IdHabitacion = S.IdHabitacion
INNER JOIN Luz L
    ON H.IdHabitacion = L.IdHabitacion
ORDER BY H.IdHabitacion;




/*SELECT
    s.IdSensor AS Sensor,
    s.TipoSensor AS Tipo,
    l.TipoDato,
    l.Valor,
    l.Fecha,
    h.Nombre AS Habitacion
FROM Lectura l
INNER JOIN Sensor s
    ON l.IdSensor = s.IdSensor
INNER JOIN Habitacion h
    ON s.IdHabitacion = h.IdHabitacion
ORDER BY l.Fecha DESC;*/