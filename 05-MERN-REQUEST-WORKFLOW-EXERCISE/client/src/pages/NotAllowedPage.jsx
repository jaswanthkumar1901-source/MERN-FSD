import { Link } from "react-router";
export default function NotAllowedPage() {
  return (
    <>
      <h1>Not allowed</h1>
      <Link to="/requests">Back to requests</Link>
    </>
  );
}
