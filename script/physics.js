// Physics core. SI units; charges in coulombs, lengths in meters.
const Phys = (() => {
  const K = 8.99e9;
  // Field of one point charge at point p: E = k q (p - c) / |p - c|^3 (vector, N/C)
  function fieldOf(c, p, k = K) {
    const dx = p.x - c.x, dy = p.y - c.y, r = Math.hypot(dx, dy);
    if (r < 1e-9) return { x: 0, y: 0 };
    const s = k * c.q / (r * r * r);
    return { x: s * dx, y: s * dy };
  }
  // Superposition: E = E1 + E2 + ... + En (vector sum)
  function superpose(charges, p, k = K) {
    const parts = charges.map(c => fieldOf(c, p, k));
    const total = parts.reduce((a, v) => ({ x: a.x + v.x, y: a.y + v.y }), { x: 0, y: 0 });
    return { parts, total };
  }
  // Potential (scalar): phi = sum k q / r (V)
  function potential(charges, p, k = K) {
    return charges.reduce((s, c) => s + k * c.q / Math.max(Math.hypot(p.x - c.x, p.y - c.y), 1e-9), 0);
  }
  const workFromPotentials = (q, phi1, phi2) => q * (phi1 - phi2); // A = q(phi1 - phi2)
  const workUniform = (q, E, d) => q * E * d;                      // A = qEd (uniform field, d along field)
  const mag = v => Math.hypot(v.x, v.y);
  return { K, fieldOf, superpose, potential, workFromPotentials, workUniform, mag };
})();
if (typeof module !== 'undefined') module.exports = Phys;
