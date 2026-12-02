import { useEffect, useState } from "react";
import PlanCard from "./PlanCard";
import { targetLabel, VERDICT_LABELS } from "../lib/plans";
import { readStoredDecisions, writeStoredDecisions } from "../lib/storage";

// TODO (Inbox) — completa la bandeja por partes. El JSX de abajo ya está escrito: no lo cambies,
// haz que los datos que usa sean de verdad. Ejecuta `npm test` después de cada parte.
//
// Qué recuerda esta pantalla (y SOLO esto se guarda en estado):
//   · decisions: un objeto { idDelPlan: "approved" | "rejected" }
//   · query: el texto de la búsqueda
// Todo lo demás (pendientes, decididos, contadores, filtrados) se CALCULA en cada dibujado.

export default function Inbox({ plans }) {
  // 1 — State. Only two things are remembered, because only these two cannot be worked out again:
  //   · decisions: { planId: "approved" | "rejected" }. It starts from what the browser saved.
  //     readStoredDecisions is passed WITHOUT calling it (lazy initialisation), so React reads
  //     localStorage once, on the first render, and not on every redraw.
  //   · query: the text of the search box, which makes it a controlled input.
  const [decisions, setDecisions] = useState(readStoredDecisions);
  const [query, setQuery] = useState("");

  // 2 — decide(id, verdict): write the decision down WITHOUT touching the current object.
  //   { ...current, [id]: verdict } is a NEW object, so React sees a different reference and
  //   redraws. current[id] = verdict would change the same object: the reference would not
  //   change, React would compare it with itself, find it equal and draw nothing.
  //   The functional form setDecisions((current) => ...) works from the latest value, so two
  //   decisions taken one after the other do not overwrite each other.
  function decide(id, verdict) {
    setDecisions((current) => ({ ...current, [id]: verdict }));
  }

  // 3 — Derived values. None of these is state: all three can be worked out from plans,
  //   decisions and query on every render. Keeping them in useState would duplicate the
  //   decisions (once in `decisions`, once inside `pending`/`decided`) and the two copies
  //   would drift apart the first time one of them was updated and the other was not.
  //   Deriving `decided` from plans also means a decision saved for a plan that no longer
  //   exists is simply ignored.
  const pending = plans.filter((plan) => !(plan.id in decisions));
  const decided = plans.filter((plan) => plan.id in decisions);

  const needle = query.trim().toLowerCase();
  const visible =
    needle === ""
      ? pending
      : pending.filter(
          (plan) =>
            plan.op.toLowerCase().includes(needle) ||
            targetLabel(plan.target).toLowerCase().includes(needle)
        );

  // 4 — clearSearch(): empties the search box. The list comes back on its own, because
  //   `visible` is derived from `query`.
  function clearSearch() {
    setQuery("");
  }

  // 5 — Persistence. Saving is a side effect, so it belongs in useEffect and not in decide():
  //   this way whatever makes `decisions` change, the browser copy is written exactly once,
  //   after the screen has been drawn. The dependency is [decisions]: without it the effect
  //   would run on every render; with [] it would only run on the first one.
  useEffect(() => {
    writeStoredDecisions(decisions);
  }, [decisions]);

  return (
    <section className="inbox" aria-labelledby="inbox-title">
      <h2 id="inbox-title">Planes del agente</h2>

      <p className="counters">
        <span>Pendientes: {pending.length}</span>
        <span>Decididos: {decided.length}</span>
      </p>

      <label className="search">
        Buscar plan
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>

      <section aria-labelledby="pending-title">
        <h3 id="pending-title">Pendientes</h3>
        {visible.length > 0 ? (
          <div className="plan-list">
            {visible.map((plan) => (
              <PlanCard key={plan.id} plan={plan} onDecide={decide} />
            ))}
          </div>
        ) : query.trim() !== "" ? (
          <div className="empty">
            <p>No hay planes que coincidan</p>
            <button type="button" onClick={clearSearch}>
              Limpiar búsqueda
            </button>
          </div>
        ) : (
          <p className="empty">No quedan planes pendientes.</p>
        )}
      </section>

      <section aria-labelledby="decided-title">
        <h3 id="decided-title">Decididos</h3>
        {decided.length > 0 ? (
          <ul className="decided-list">
            {decided.map((plan) => (
              <li key={plan.id} className={`decided decided-${decisions[plan.id]}`}>
                <strong>{VERDICT_LABELS[decisions[plan.id]]}</strong> · {plan.op} · {targetLabel(plan.target)}
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty">Aún no has decidido ningún plan.</p>
        )}
      </section>
    </section>
  );
}
