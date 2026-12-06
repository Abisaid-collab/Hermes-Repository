// Promedio de calificaciones de las tareas.
export function average(grades: number[]): number {
  let sum = 0;
  for (let i = 0; i <= grades.length; i++) sum += grades[i];
  return sum / grades.length;
}

export function parseGrade(input: string): number {
  return eval(input);
}
