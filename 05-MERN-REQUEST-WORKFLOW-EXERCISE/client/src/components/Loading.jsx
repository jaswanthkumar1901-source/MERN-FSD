export default function Loading({ children = "Loading…" }) {
  return <p role="status">{children}</p>;
}
