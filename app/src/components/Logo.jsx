export default function Logo({ className = "" }) {
  return (
    <span className={`inline-flex rounded-xl bg-white p-1.5 ${className}`}>
      <img
        src="/static/iema-logo.png"
        alt="IEMA — Instituto de Educação, Ciência e Tecnologia do Maranhão, IP Cururupu"
        width="194"
        height="148"
        className="h-12 w-auto sm:h-14"
      />
    </span>
  );
}
