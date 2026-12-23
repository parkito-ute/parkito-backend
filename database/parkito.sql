-- Parkito - T04: modelo relacional (PostgreSQL)
BEGIN;

CREATE TABLE usuario (
  id_usuario     INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre         VARCHAR(60)  NOT NULL,
  apellido       VARCHAR(60)  NOT NULL,
  correo         VARCHAR(100) NOT NULL UNIQUE,
  telefono       VARCHAR(15),
  clave_hash     VARCHAR(255) NOT NULL,
  fecha_registro TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE permiso (
  id_permiso INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre     VARCHAR(40) NOT NULL UNIQUE
);

CREATE TABLE usuario_permiso (
  id_usuario      INT NOT NULL REFERENCES usuario ON DELETE CASCADE,
  id_permiso      INT NOT NULL REFERENCES permiso,
  concedido       BOOLEAN   NOT NULL,
  fecha_respuesta TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_usuario, id_permiso)
);

CREATE TABLE tipo_vehiculo (
  id_tipo_vehiculo INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre           VARCHAR(30) NOT NULL UNIQUE
);

CREATE TABLE vehiculo (
  id_vehiculo      INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_usuario       INT NOT NULL REFERENCES usuario,
  id_tipo_vehiculo INT NOT NULL REFERENCES tipo_vehiculo,
  placa            VARCHAR(8) NOT NULL UNIQUE,
  marca            VARCHAR(30),
  color            VARCHAR(20)
);

CREATE TABLE sector (
  id_sector INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre    VARCHAR(60) NOT NULL UNIQUE
);

CREATE TABLE parqueadero (
  id_parqueadero INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_sector      INT NOT NULL REFERENCES sector,
  nombre         VARCHAR(80)  NOT NULL,
  direccion      VARCHAR(150) NOT NULL,
  latitud        DECIMAL(9,6) NOT NULL CHECK (latitud BETWEEN -90 AND 90),
  longitud       DECIMAL(9,6) NOT NULL CHECK (longitud BETWEEN -180 AND 180)
);

CREATE TABLE horario_atencion (
  id_horario     INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_parqueadero INT NOT NULL REFERENCES parqueadero ON DELETE CASCADE,
  dia_semana     SMALLINT NOT NULL CHECK (dia_semana BETWEEN 1 AND 7),
  hora_apertura  TIME NOT NULL,
  hora_cierre    TIME NOT NULL,
  UNIQUE (id_parqueadero, dia_semana),
  CHECK (hora_cierre > hora_apertura)
);

CREATE TABLE tarifa (
  id_tarifa        INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_parqueadero   INT NOT NULL REFERENCES parqueadero ON DELETE CASCADE,
  id_tipo_vehiculo INT NOT NULL REFERENCES tipo_vehiculo,
  valor_hora       DECIMAL(6,2) NOT NULL CHECK (valor_hora >= 0),
  UNIQUE (id_parqueadero, id_tipo_vehiculo)
);

CREATE TABLE espacio (
  id_espacio       INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_parqueadero   INT NOT NULL REFERENCES parqueadero,
  id_tipo_vehiculo INT NOT NULL REFERENCES tipo_vehiculo,
  codigo           VARCHAR(10) NOT NULL,
  habilitado       BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (id_parqueadero, codigo)
);

CREATE TABLE busqueda (
  id_busqueda   INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_usuario    INT NOT NULL REFERENCES usuario ON DELETE CASCADE,
  tipo          VARCHAR(15) NOT NULL CHECK (tipo IN ('CERCA', 'PERSONALIZADA')),
  metodo        VARCHAR(10) CHECK (metodo IN ('TEXTO', 'VOZ')),
  texto_destino VARCHAR(150),
  latitud       DECIMAL(9,6),
  longitud      DECIMAL(9,6),
  fecha_hora    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE reserva (
  id_reserva          INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_vehiculo         INT NOT NULL REFERENCES vehiculo,
  id_espacio          INT NOT NULL REFERENCES espacio,
  fecha_reserva       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  inicio_previsto     TIMESTAMP NOT NULL,
  fin_previsto        TIMESTAMP NOT NULL,
  valor_hora_aplicado DECIMAL(6,2) NOT NULL CHECK (valor_hora_aplicado >= 0),
  codigo_qr           VARCHAR(100) NOT NULL UNIQUE,
  estado              VARCHAR(15) NOT NULL DEFAULT 'RESERVADA'
                      CHECK (estado IN ('RESERVADA', 'EN_USO', 'FINALIZADA', 'CANCELADA')),
  hora_entrada        TIMESTAMP,
  hora_salida         TIMESTAMP,
  CHECK (fin_previsto > inicio_previsto),
  CHECK (hora_salida >= hora_entrada)
);

CREATE TABLE extension_reserva (
  id_extension    INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_reserva      INT NOT NULL REFERENCES reserva ON DELETE CASCADE,
  minutos         SMALLINT NOT NULL CHECK (minutos > 0),
  fecha_solicitud TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notificacion (
  id_notificacion INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_reserva      INT NOT NULL REFERENCES reserva ON DELETE CASCADE,
  tipo            VARCHAR(20)  NOT NULL,
  mensaje         VARCHAR(200) NOT NULL,
  fecha_envio     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE pago (
  id_pago    INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_reserva INT NOT NULL UNIQUE REFERENCES reserva,
  metodo     VARCHAR(10) NOT NULL CHECK (metodo IN ('EFECTIVO', 'TARJETA')),
  monto      DECIMAL(8,2) NOT NULL CHECK (monto >= 0),
  fecha_pago TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reserva_espacio ON reserva (id_espacio, inicio_previsto);

-- Reglas de negocio: tipo de vehículo y cruce de horarios (incluye extensiones)
CREATE FUNCTION validar_espacio(p_reserva INT, p_espacio INT, p_inicio TIMESTAMP, p_fin TIMESTAMP)
RETURNS VOID LANGUAGE plpgsql AS $$
BEGIN
  -- bloquea el espacio para evitar dos reservas simultáneas
  PERFORM 1 FROM espacio WHERE id_espacio = p_espacio FOR UPDATE;
  IF EXISTS (
    SELECT 1 FROM reserva r
    WHERE r.id_espacio = p_espacio
      AND r.id_reserva <> p_reserva
      AND r.estado IN ('RESERVADA', 'EN_USO')
      AND r.inicio_previsto < p_fin
      AND r.fin_previsto + make_interval(mins => COALESCE(
            (SELECT SUM(minutos)::INT FROM extension_reserva e
             WHERE e.id_reserva = r.id_reserva), 0)) > p_inicio
  ) THEN
    RAISE EXCEPTION 'El espacio ya está reservado en ese horario';
  END IF;
END $$;

CREATE FUNCTION trg_reserva() RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF (SELECT id_tipo_vehiculo FROM vehiculo WHERE id_vehiculo = NEW.id_vehiculo)
     <> (SELECT id_tipo_vehiculo FROM espacio WHERE id_espacio = NEW.id_espacio) THEN
    RAISE EXCEPTION 'El vehículo no corresponde al tipo de espacio';
  END IF;
  IF NEW.estado IN ('RESERVADA', 'EN_USO') THEN
    PERFORM validar_espacio(NEW.id_reserva, NEW.id_espacio, NEW.inicio_previsto,
      NEW.fin_previsto + make_interval(mins => COALESCE(
        (SELECT SUM(minutos)::INT FROM extension_reserva WHERE id_reserva = NEW.id_reserva), 0)));
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER reserva_validar BEFORE INSERT OR UPDATE ON reserva
FOR EACH ROW EXECUTE FUNCTION trg_reserva();

CREATE FUNCTION trg_extension() RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE r reserva%ROWTYPE; total INT;
BEGIN
  SELECT * INTO r FROM reserva WHERE id_reserva = NEW.id_reserva;
  SELECT COALESCE(SUM(minutos), 0) + NEW.minutos INTO total
  FROM extension_reserva WHERE id_reserva = NEW.id_reserva;
  PERFORM validar_espacio(r.id_reserva, r.id_espacio, r.inicio_previsto,
                          r.fin_previsto + make_interval(mins => total));
  RETURN NEW;
END $$;

CREATE TRIGGER extension_validar BEFORE INSERT ON extension_reserva
FOR EACH ROW EXECUTE FUNCTION trg_extension();

-- Datos iniciales
INSERT INTO permiso (nombre) VALUES ('UBICACION'), ('NOTIFICACIONES');
INSERT INTO tipo_vehiculo (nombre) VALUES ('Auto'), ('Moto'), ('Camioneta');

COMMIT;
