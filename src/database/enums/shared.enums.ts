/**
 * Enums compartidos para alinear los valores entre PostgreSQL (base principal)
 * y las colecciones complementarias en MongoDB.
 */
export enum RolUsuario {
  CLIENTE = 'CLIENTE',
  PROPIETARIO = 'PROPIETARIO',
  ADMIN = 'ADMIN',
}

export enum TipoVehiculo {
  AUTO = 'AUTO',
  MOTO = 'MOTO',
  CAMIONETA = 'CAMIONETA',
  BICICLETA = 'BICICLETA',
}

export enum EstadoReserva {
  RESERVADA = 'RESERVADA',
  CONFIRMADA = 'CONFIRMADA',
  EN_CURSO = 'EN_CURSO',
  FINALIZADA = 'FINALIZADA',
  CANCELADA = 'CANCELADA',
}
