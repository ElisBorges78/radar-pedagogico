import Download from "icon:download";
import Mail from "icon:mail";
import Link2 from "icon:link";
import { pb } from "../lib/pb.js";

function initials(name) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
}

export default function TalentCard({ item }) {
  const skills = (item.skills || "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 6);
  const resumeUrl = item.resume ? pb.files.getURL(item, item.resume) : null;
  const photoUrl = item.photo ? pb.files.getURL(item, item.photo, { thumb: "160x160" }) : null;
  const link = item.linkedin && /^https?:\/\//i.test(item.linkedin) ? item.linkedin : null;

  return (
    <article className="flex flex-col rounded-3xl border-2 border-ink/10 bg-white p-6 shadow-[6px_6px_0_0_#0b2a63] transition hover:-translate-y-0.5">
      <div className="flex items-center gap-4">
        {photoUrl ? (
          <img src={photoUrl} alt={`Foto de ${item.name}`} className="size-16 shrink-0 rounded-2xl object-cover" />
        ) : (
          <span aria-hidden="true" className="font-display grid size-16 shrink-0 place-items-center rounded-2xl bg-amber text-2xl font-extrabold text-ink">
            {initials(item.name)}
          </span>
        )}
        <div className="min-w-0">
          <h3 className="font-display break-words text-xl font-bold leading-tight text-ink">{item.name}</h3>
          <p className="text-sm font-semibold text-brand">Técnico(a) em {item.course}</p>
          <p className="text-sm text-muted">
            {[item.year && `Turma ${item.year}`, item.unit].filter(Boolean).join(" · ")}
          </p>
        </div>
      </div>

      {item.summary && <p className="mt-4 text-[15px] leading-relaxed text-ink">{item.summary}</p>}

      {skills.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {skills.map((s) => (
            <li key={s} className="rounded-full bg-brand-soft px-3 py-1 text-sm font-medium text-brand">{s}</li>
          ))}
        </ul>
      )}

      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        {resumeUrl && (
          <a href={resumeUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-4 text-sm font-semibold text-white hover:bg-ink">
            <Download width="18" height="18" /> Currículo (PDF)
          </a>
        )}
        <a href={`mailto:${item.email}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-brand px-4 text-sm font-semibold text-brand hover:bg-brand-soft">
          <Mail width="18" height="18" /> Chamar por e-mail
        </a>
        {link && (
          <a href={link} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-brand px-4 text-sm font-semibold text-brand hover:bg-brand-soft">
            <Link2 width="18" height="18" /> LinkedIn
          </a>
        )}
      </div>
    </article>
  );
}
