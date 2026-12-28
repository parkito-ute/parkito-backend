import { ValidateIf } from 'class-validator';

// El campo puede faltar, pero no ser null (a diferencia de IsOptional)
export const Opcional = () =>
  ValidateIf((_objeto, valor) => valor !== undefined);
