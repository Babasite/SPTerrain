(function (root) {
  function finite(x) {
    return typeof x === "number" && Number.isFinite(x);
  }
  function target(p, m, flows) {
    if (
      !p ||
      !finite(p.reference) ||
      p.reference <= 0 ||
      !finite(p.inflation) ||
      !finite(p.margin) ||
      p.margin < 0 ||
      p.inflation + p.margin <= -100 ||
      !/^\d{4}-(0[1-9]|1[0-2])$/.test(p.start || "") ||
      !/^\d{4}-(0[1-9]|1[0-2])$/.test(m)
    )
      return null;
    const idx = (x) => +x.slice(0, 4) * 12 + +x.slice(5);
    const t = idx(m) - idx(p.start);
    if (t < 0) return null;
    const rate = Math.max(1, 1 + (p.inflation + p.margin) / 100);
    let value = p.reference * rate ** (t / 12);
    for (const [date, amount] of Object.entries(flows || {})) {
      if (date >= p.start && date <= m) {
        if (
          !/^\d{4}-(0[1-9]|1[0-2])$/.test(date) ||
          !finite(amount) ||
          amount < 0
        )
          return null;
        value += amount * rate ** ((idx(m) - idx(date)) / 12);
      }
    }
    return finite(value) ? value : null;
  }
  function calc(v) {
    if (
      !v ||
      !["capital", "target", "income", "fees", "withdrawn"].every(
        (k) => finite(v[k]) && v[k] >= 0,
      )
    )
      return null;
    const net = v.income - v.fees,
      gap = v.capital - v.target;
    const reserve = v.mode === "smooth" ? v.reserve : 0;
    if (!finite(reserve) || reserve < 0 || reserve > v.capital) return null;
    let salary = Math.min(Math.max(0, net + reserve), Math.max(0, gap));
    if (v.mode === "reinforce") salary = 0;
    if (v.mode === "fixed" || v.mode === "smooth") {
      if (!finite(v.wanted) || v.wanted < 0) return null;
      salary = Math.min(salary, v.wanted);
    }
    return {
      net,
      salary,
      reinvest: Math.max(0, net - salary),
      reserveUsed: Math.max(0, salary - net),
      deficit: Math.max(0, -gap),
      remaining: Math.max(0, salary - v.withdrawn),
      afterDeficit: Math.max(0, v.target - v.capital + v.withdrawn),
    };
  }
  function projection(c, r, i, y, e, b, margin = 0) {
    if (
      ![c, r, i, y, e, b, margin].every(finite) ||
      c < 0 ||
      r <= -100 ||
      i <= -100 ||
      y < 0 ||
      y > 100 ||
      !Number.isInteger(y * 12) ||
      e < 0 ||
      b < 0 ||
      b > c ||
      margin < 0 ||
      i + margin <= -100
    )
      return null;
    const monthly = (1 + r / 100) ** (1 / 12) - 1,
      inflation = (1 + i / 100) ** (1 / 12) - 1,
      preservation = (1 + (i + margin) / 100) ** (1 / 12) - 1;
    let nominal = c,
      exhausted = null;
    for (let m = 1; m <= y * 12; m++) {
      const due = e * (1 + inflation) ** (m - 1);
      const available = nominal * (1 + monthly);
      if (due > available && exhausted === null) exhausted = m;
      nominal = Math.max(0, available - due);
    }
    const rent = Math.max(0, c * (monthly - preservation)),
      gap = Math.max(0, e - Math.max(0, c * monthly));
    return {
      nominal,
      real: nominal / (1 + i / 100) ** y,
      rent,
      required: monthly > preservation ? e / (monthly - preservation) : null,
      autonomy: gap > 0 ? b / gap : null,
      exhausted,
    };
  }
  function totals(d) {
    const a = d.assets || [],
      known = (rows, k) =>
        rows.every((x) => finite(x[k]))
          ? rows.reduce((n, x) => n + x[k], 0)
          : null;
    const invested = a.filter((x) => x.type !== "Liquidités"),
      gross = a.length ? known(a, "value") : null,
      cash = a.length
        ? known(
            a.filter((x) => x.type === "Liquidités"),
            "value",
          )
        : null,
      cost = a.length ? known(invested, "cost") : null,
      value = a.length ? known(invested, "value") : null;
    return {
      gross,
      cash,
      cost,
      gain: value !== null && cost !== null ? value - cost : null,
      net: gross !== null && finite(d.debt ?? 0) ? gross - (d.debt ?? 0) : null,
    };
  }
  function bilan(d, m) {
    const now = new Date();
    m =
      m ||
      now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0");
    const p = d.v14?.policy,
      flows = d.v14?.flows || {},
      t = target(p, m, flows),
      initial = finite(p?.reference) && p.reference > 0 ? p.reference : null;
    const entries = Object.entries(flows).filter(
      ([k]) => k >= p?.start && k <= m,
    );
    const apports = entries.every(([, x]) => finite(x) && x >= 0)
      ? entries.reduce((a, [, x]) => a + x, 0)
      : null;
    const floor =
      initial !== null && apports !== null ? initial + apports : null;
    const net = totals(d).net;
    const delta = net !== null && floor !== null ? net - floor : null;
    const deficit = net !== null && t !== null ? Math.max(0, t - net) : null;
    const months = Object.entries(d.v14?.months || {}).filter(([k]) => k <= m);
    const withdrawals =
      months.length && months.every(([, v]) => finite(v.withdrawn))
        ? months.reduce((a, [, v]) => a + v.withdrawn, 0)
        : null;
    const v = d.v14?.months?.[m],
      c = v ? calc(!v.closed && t !== null ? { ...v, target: t } : v) : null;
    return {
      month: m,
      initial,
      apports,
      floor,
      net,
      delta,
      percent: delta !== null && floor > 0 ? (100 * delta) / floor : null,
      target: t,
      deficit,
      withdrawals,
      remaining:
        deficit === null
          ? null
          : deficit > 0
            ? 0
            : c
              ? Math.min(c.remaining, Math.max(0, net - t))
              : null,
      message:
        delta === null || deficit === null
          ? "Capital de référence ou valorisation à renseigner"
          : delta < 0
            ? "Capital initial entamé (apports inclus) : " +
              new Intl.NumberFormat("fr-FR", {
                style: "currency",
                currency: "EUR",
                maximumFractionDigits: 0,
              }).format(delta)
            : deficit > 0
              ? "Objectif de préservation non atteint"
              : "Capital préservé selon la valorisation actuelle",
    };
  }
  root.finance15 = { target, calc, projection, bilan, totals };
  if (typeof module !== "undefined") module.exports = root.finance15;
})(globalThis);
