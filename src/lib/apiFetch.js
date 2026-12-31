// fetch, joka ohjaa kirjautumissivulle, kun istunto puuttuu tai on vanhentunut (401).
// Palautettu lupaus ei 401-tilanteessa ratkea, jottei kutsuja ehdi näyttää virhettä ennen sivun vaihtumista.
export async function apiFetch(input, init) {
  const res = await fetch(input, init);
  if (res.status === 401) {
    window.location.href = "/login";
    return new Promise(() => {});
  }
  return res;
}
