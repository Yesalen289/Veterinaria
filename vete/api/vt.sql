-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1:3306
-- Tiempo de generación: 29-10-2025 a las 02:07:14
-- Versión del servidor: 9.1.0
-- Versión de PHP: 8.3.14

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `vt`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `clientes`
--

DROP TABLE IF EXISTS `clientes`;
CREATE TABLE IF NOT EXISTS `clientes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) COLLATE utf8mb4_general_ci NOT NULL COMMENT 'Nombre completo del cliente / dueño',
  `email` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT 'Correo electrónico de contacto',
  `telefono` varchar(20) COLLATE utf8mb4_general_ci NOT NULL COMMENT 'Teléfono de contacto (RF2.1)',
  `direccion` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT 'Dirección de residencia (RF2.1)',
  `activo` tinyint(1) NOT NULL DEFAULT '1' COMMENT '1: Activo, 0: Baja Lógica',
  PRIMARY KEY (`id`),
  UNIQUE KEY `email_unique` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='Registro de clientes (dueños de mascotas)';

--
-- Volcado de datos para la tabla `clientes`
--

INSERT INTO `clientes` (`id`, `nombre`, `email`, `telefono`, `direccion`, `activo`) VALUES
(1, 'Ricardo Gómez', 'ricardo.gomez@mail.com', '3415551234', 'Dr. Ghío 622, San Lorenzo', 1),
(2, 'Ana Torres', 'ana.torres@mail.com', '3415555678', 'Av. San Martín 1500, Rosario', 1),
(3, 'Juan Pérez', 'juan.perez@mail.com', '3476600000', 'Calle Falsa 123', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `mascotas`
--

DROP TABLE IF EXISTS `mascotas`;
CREATE TABLE IF NOT EXISTS `mascotas` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `especie` varchar(50) COLLATE utf8mb4_general_ci NOT NULL,
  `raza` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `edad` int NOT NULL,
  `cliente_id` int NOT NULL COMMENT 'ID del dueño (FK a clientes.id)',
  `problema_salud` text COLLATE utf8mb4_general_ci COMMENT 'Notas sobre condiciones de salud relevantes',
  `activo` tinyint(1) NOT NULL DEFAULT '1' COMMENT '1: Activo, 0: Baja Lógica',
  PRIMARY KEY (`id`),
  KEY `fk_mascota_cliente` (`cliente_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='Registro de mascotas';

--
-- Volcado de datos para la tabla `mascotas`
--

INSERT INTO `mascotas` (`id`, `nombre`, `especie`, `raza`, `edad`, `cliente_id`, `problema_salud`, `activo`) VALUES
(1, 'Fido', 'Perro', 'Labrador', 5, 1, 'Alergia estacional en la piel.', 1),
(2, 'Michi', 'Gato', 'Siamés', 2, 2, 'Ninguno.', 1),
(3, 'Pico', 'Pájaro', 'Canario', 1, 3, 'Fractura de ala derecha (antigua).', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
CREATE TABLE IF NOT EXISTS `usuarios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `usuario` varchar(50) COLLATE utf8mb4_general_ci NOT NULL COMMENT 'Nombre de usuario para el login',
  `password` varchar(255) COLLATE utf8mb4_general_ci NOT NULL COMMENT 'Contraseña hasheada (aunque para la demo usamos texto plano)',
  `nombre_completo` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `rol` enum('admin','veterinario') COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'veterinario',
  PRIMARY KEY (`id`),
  UNIQUE KEY `usuario` (`usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=103 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='Usuarios con acceso al sistema (Login)';

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id`, `usuario`, `password`, `nombre_completo`, `rol`) VALUES
(101, 'admin', '12345', 'Ricardo Gómez (Administrador)', 'admin'),
(102, 'ricardo', 'vetdogo', 'Ricardo Dueño', 'veterinario');

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `mascotas`
--
ALTER TABLE `mascotas`
  ADD CONSTRAINT `fk_mascota_cliente` FOREIGN KEY (`cliente_id`) REFERENCES `clientes` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
