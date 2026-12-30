/** Lee una variable de entorno obligatoria; si falta, el servicio no arranca. */
export function variable(nombre: string): string {
  const valor = process.env[nombre];
  if (!valor) throw new Error(`Falta la variable de entorno ${nombre}`);
  return valor;
}
