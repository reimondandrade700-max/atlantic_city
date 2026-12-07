CREATE DATABASE IF NOT EXISTS bd_atlantic_EFS CHARACTER SET utf8mb4;
USE bd_atlantic_EFS;

CREATE TABLE usuario (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario VARCHAR(50) NOT NULL,
  password VARCHAR(100) NOT NULL,
  nombre VARCHAR(100) NOT NULL
);

CREATE TABLE cliente (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  dni CHAR(8) NOT NULL,
  email VARCHAR(100) NOT NULL,
  telefono VARCHAR(15) NOT NULL,
  direccion VARCHAR(150),
  preferencia VARCHAR(30) NOT NULL,
  nivel VARCHAR(10) NOT NULL,
  visitas INT NOT NULL DEFAULT 0,
  gastado DECIMAL(10,2) NOT NULL DEFAULT 0,
  ultimaVisita DATE,
  registro DATE
);

CREATE TABLE interaccion (
  id INT AUTO_INCREMENT PRIMARY KEY,
  clienteId INT NOT NULL,
  fecha DATE NOT NULL,
  tipo VARCHAR(30) NOT NULL,
  detalle VARCHAR(255) NOT NULL,
  FOREIGN KEY (clienteId) REFERENCES cliente(id)
);

CREATE TABLE promocion (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  descripcion VARCHAR(255),
  segmento VARCHAR(20) NOT NULL,
  descuento VARCHAR(10) NOT NULL,
  vigencia DATE,
  estado VARCHAR(10) NOT NULL DEFAULT 'Activa'
);

CREATE TABLE incidencia (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cliente VARCHAR(100) NOT NULL,
  asunto VARCHAR(255) NOT NULL,
  tipo VARCHAR(20) NOT NULL,
  prioridad VARCHAR(10) NOT NULL,
  estado VARCHAR(15) NOT NULL DEFAULT 'Abierta',
  fecha DATE NOT NULL,
  fechaSolucion DATE
);

INSERT INTO usuario (usuario, password, nombre) VALUES ('admin', 'admin123', 'Admin Atlantic City');

INSERT INTO cliente (nombre, dni, email, telefono, direccion, preferencia, nivel, visitas, gastado, ultimaVisita, registro) VALUES
('Carlos Ramirez', '45678901', 'cramirez@gmail.com', '987654321', 'Av. Arequipa 1234, Lima', 'Gaming', 'Oro', 24, 8500, '2026-11-18', '2024-03-12'),
('Maria Flores', '40231876', 'mflores@hotmail.com', '912345678', 'Jr. Union 456, Cercado de Lima', 'Espectaculos', 'Plata', 12, 4200, '2026-11-10', '2024-06-20'),
('Jorge Torres', '41876543', 'jtorres@gmail.com', '944567890', 'Av. Benavides 789, Miraflores', 'Restaurantes', 'Bronce', 5, 1500, '2026-10-25', '2025-01-15'),
('Lucia Huaman', '43908765', 'lhuaman@gmail.com', '953214568', 'Av. La Marina 2350, San Miguel', 'Gaming', 'Plata', 15, 5100, '2026-11-15', '2024-09-03'),
('Pedro Sanchez', '44123987', 'psanchez@yahoo.com', '967812345', 'Av. Larco 890, Miraflores', 'Espectaculos', 'Oro', 30, 11200, '2026-11-20', '2023-11-08'),
('Ana Quispe', '45761234', 'aquispe@gmail.com', '978945612', 'Av. Brasil 1450, Magdalena', 'Restaurantes', 'Plata', 10, 3900, '2026-11-02', '2025-02-27'),
('Luis Mendoza', '42567890', 'lmendoza@hotmail.com', '998763214', 'Av. Tacna 123, Lima', 'Gaming', 'Bronce', 3, 900, '2026-09-30', '2025-05-19'),
('Rosa Ccahuana', '43456127', 'rccahuana@gmail.com', '951234678', 'Av. Sucre 567, Los Olivos', 'Espectaculos', 'Bronce', 7, 2100, '2026-11-05', '2025-04-11');

INSERT INTO interaccion (clienteId, fecha, tipo, detalle) VALUES
(1, '2026-11-18', 'En el salon', 'Consulta por torneo de blackjack del mes'),
(1, '2026-11-01', 'Llamada', 'Confirmo asistencia a cena de socios Oro'),
(2, '2026-11-10', 'Email', 'Envio de cartelera de espectaculos de diciembre'),
(3, '2026-10-25', 'En el salon', 'Pregunto por menu de restaurant buffet'),
(4, '2026-11-15', 'Llamada', 'Consulta por acumulado de puntos'),
(5, '2026-11-20', 'En el salon', 'Reserva de mesa para show de salsa'),
(6, '2026-11-02', 'Email', 'Reclamo por demora en atencion de restaurant'),
(8, '2026-11-05', 'Llamada', 'Solicito informacion de membresia');

INSERT INTO promocion (nombre, descripcion, segmento, descuento, vigencia, estado) VALUES
('Noche de Blackjack 2x1', 'Dos entradas por el precio de una en mesas de blackjack', 'Gaming', '50%', '2026-12-31', 'Activa'),
('Cena Oro con 20% off', 'Descuento en restaurant para clientes nivel Oro', 'Oro', '20%', '2026-12-15', 'Activa'),
('Entradas a shows para Plata', 'Entrada preferencial al show de fin de semana', 'Plata', '30%', '2026-12-20', 'Activa'),
('Cumpleanos Bronce', 'Bebida de cortesia y postre en su cumpleanos', 'Todos', '100%', '2027-01-31', 'Activa'),
('Buffet de mediodia', 'Promocion de buffet para clientes frecuentes', 'Restaurantes', '15%', '2026-11-30', 'Inactiva');

INSERT INTO incidencia (cliente, asunto, tipo, prioridad, estado, fecha, fechaSolucion) VALUES
('Ana Quispe', 'Demora en atencion de restaurant', 'Queja', 'Media', 'En proceso', '2026-11-02', NULL),
('Luis Mendoza', 'Maquina tragamonedas no pago premio', 'Queja', 'Alta', 'Abierta', '2026-11-12', NULL),
('Rosa Ccahuana', 'Consulta por membresia', 'Consulta', 'Baja', 'Resuelta', '2026-11-05', '2026-11-06'),
('Carlos Ramirez', 'Solicitud de reserva para evento', 'Solicitud', 'Media', 'Resuelta', '2026-11-09', '2026-11-10'),
('Maria Flores', 'Entradas duplicadas en la compra online', 'Queja', 'Alta', 'Abierta', '2026-11-19', NULL);
