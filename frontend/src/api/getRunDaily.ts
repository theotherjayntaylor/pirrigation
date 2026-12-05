export default async function getRunDaily(): Promise<number[]> {
  const response: Response = await fetch(`/api/rundaily`);
  const data: number[] = await response.json();
  return data;
}
