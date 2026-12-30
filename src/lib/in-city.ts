// "Bursa" → "Bursa’da", "İzmir" → "İzmir’de", "Muş" → "Muş’ta", "Gaziantep" → "Gaziantep’te"
export function inCity(city: string): string {
  const letters = city.toLocaleLowerCase("tr");
  const lastVowel = letters.match(/[aıoueiöü](?=[^aıoueiöü]*$)/)?.[0] ?? "e";
  const consonant = /[fstkçşhp]$/.test(letters) ? "t" : "d";
  return `${city}’${consonant}${"aıou".includes(lastVowel) ? "a" : "e"}`;
}
