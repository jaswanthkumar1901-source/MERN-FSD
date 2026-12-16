export default function Message({ value }) {
  if (!value) return null;
  return (
    <div
      role={value.error ? "alert" : "status"}
      className={value.error ? "error" : "success"}
    >
      {value.message}
      {value.note && <div>{value.note}</div>}
      {value.errors?.map((e, i) => (
        <div key={i}>{e}</div>
      ))}
    </div>
  );
}
