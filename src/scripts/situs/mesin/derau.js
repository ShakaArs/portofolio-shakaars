/* Derau halus antara -1 dan 1, supaya gerakan kecil tidak berulang seperti mesin */
const acak = (i) => {
  const x = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
};
export function derau(x) {
  const i = Math.floor(x),
    f = x - i,
    q = f * f * f * (f * (f * 6 - 15) + 10);
  return acak(i) + (acak(i + 1) - acak(i)) * q;
}
