export default async function getRunDaily(): Promise<[]> {
  const response: Response = await fetch(`/api/rundaily`);
  const data: [] = await response.json();
  return data;
}
