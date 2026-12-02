import { useState } from "react";
import Button from "./Button";

// The confirmation step for a destructive plan (R2): the person has to copy the plan hash by hand.
//
// `typed` lives HERE and not in Inbox: it is the state of this one field while the person is
// writing, nobody else needs it, and it must disappear when the card goes away. Keeping it in
// the parent would redraw the whole inbox on every keystroke and would survive the decision.
//
// The field is a controlled input: `value` comes from the state and `onChange` is the only way
// the state changes, so what React remembers and what the browser shows can never disagree.
//
// The comparison is exact and case sensitive (===), so a prefix, the hash plus one more letter,
// text before the hash or the hash in uppercase all leave the button disabled. That is the point:
// the person has to read the plan to be able to copy its hash.
export default function HashConfirm({ hash, onConfirm }) {
  const [typed, setTyped] = useState("");
  const matches = typed === hash;

  return (
    <div className="hash-confirm">
      <label>
        Hash del plan
        <input
          type="text"
          autoComplete="off"
          spellCheck={false}
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
        />
      </label>
      <Button variant="danger" disabled={!matches} onClick={() => onConfirm()}>
        Aprobar
      </Button>
    </div>
  );
}
