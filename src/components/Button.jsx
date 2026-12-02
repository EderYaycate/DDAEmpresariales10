// Reusable button: the only place in the app that knows how a button looks.
//
// `variant` chooses the look ("primary" by default, "danger" for destructive actions,
// "ghost" for the secondary ones) and becomes the class "btn btn-<variant>".
// The content arrives through `children`, so the same button can hold text or elements.
// `type="button"` is the default so a button never submits a form by accident, and it is
// written BEFORE {...rest} so whoever uses the component can still override it with
// type="submit": in JSX the last prop of the same name wins.
export default function Button({ variant = "primary", children, ...rest }) {
  return (
    <button className={`btn btn-${variant}`} type="button" {...rest}>
      {children}
    </button>
  );
}
