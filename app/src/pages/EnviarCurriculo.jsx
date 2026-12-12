import { useRef, useState } from "react";
import { Link } from "react-router";
import CheckCircle from "icon:circle-check";
import { COURSES } from "../data/courses.js";
import { pb } from "../lib/pb.js";

const thisYear = new Date().getFullYear();
const YEARS = [thisYear + 1, thisYear, thisYear - 1, thisYear - 2, thisYear - 3, thisYear - 4];

const inputCls = "mt-1 min-h-12 w-full rounded-xl border-2 border-ink/25 bg-white px-4 text-base text-ink placeholder:text-muted focus:border-brand aria-[invalid=true]:border-red-700";

function Field({ id, label, hint, error, children, required }) {
  return (
    <div>
      <label htmlFor={id} className="block text-base font-bold text-ink">
        {label} {required ? <span className="font-semibold text-red-800">(obrigatório)</span> : <span className="font-medium text-muted">(opcional)</span>}
      </label>
      {hint && <p id={`${id}-hint`} className="text-sm text-muted">{hint}</p>}
      {children}
      {error && <p id={`${id}-err`} className="mt-1 text-sm font-semibold text-red-800">{error}</p>}
    </div>
  );
}

export default function EnviarCurriculo() {
  const formRef = useRef(null);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [fail, setFail] = useState("");

  const props = (id, hint) => ({
    id,
    name: id,
    "aria-invalid": errors[id] ? "true" : undefined,
    "aria-describedby": [errors[id] && `${id}-err`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined,
  });

  async function onSubmit(e) {
    e.preventDefault();
    setFail("");
    const fd = new FormData(formRef.current);
    const errs = {};
    if (!String(fd.get("name")).trim()) errs.name = "Escreva seu nome completo.";
    if (!fd.get("course")) errs.course = "Escolha o seu curso.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(fd.get("email")).trim())) errs.email = "Digite um e-mail válido, como nome@exemplo.com.";
    const resume = fd.get("resume");
    if (!resume || !resume.size) errs.resume = "Anexe o seu currículo em PDF.";
    else if (resume.size > 5 * 1024 * 1024) errs.resume = "O PDF passa de 5 MB. Envie um arquivo menor.";
    else if (resume.type !== "application/pdf") errs.resume = "O currículo precisa estar em PDF.";
    const photo = fd.get("photo");
    if (photo && photo.size && photo.size > 3 * 1024 * 1024) errs.photo = "A foto passa de 3 MB. Envie uma menor.";
    if (!fd.get("consent")) errs.consent = "Para continuar, precisamos da sua autorização.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      document.getElementById(first)?.focus();
      return;
    }

    const body = new FormData();
    ["name", "course", "year", "unit", "email", "phone", "summary", "skills", "linkedin"].forEach((k) =>
      body.append(k, String(fd.get(k) ?? "").trim())
    );
    body.append("consent", "true");
    body.append("resume", resume);
    if (photo && photo.size) body.append("photo", photo);

    setSending(true);
    try {
      await pb.collection("curriculos").create(body, { requestKey: null });
      setDone(true);
      window.scrollTo(0, 0);
    } catch (err) {
      console.error(err);
      setFail("Não conseguimos enviar agora. Confira os campos e tente de novo em instantes.");
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <section className="mx-auto max-w-2xl px-5 py-20 text-center">
        <div role="status">
          <CheckCircle width="64" height="64" className="mx-auto text-brand" />
          <h1 className="mt-4 text-4xl font-extrabold text-brand md:text-5xl">Currículo recebido!</h1>
          <p className="mt-4 text-lg text-muted">
            Obrigado! Seu currículo está guardado e passa por uma revisão rápida da coordenação antes de aparecer no Banco de Talentos.
          </p>
        </div>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/banco-de-talentos" className="inline-flex min-h-12 items-center justify-center rounded-full bg-brand px-7 font-semibold text-white hover:bg-ink">Ver o Banco de Talentos</Link>
          <Link to="/" className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-brand px-7 font-semibold text-brand hover:bg-brand-soft">Voltar ao início</Link>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="bg-brand text-white">
        <div className="mx-auto max-w-6xl px-5 py-14 md:py-20">
          <h1 className="text-5xl font-extrabold tracking-tight md:text-7xl">Deixe seu currículo</h1>
          <p className="mt-4 max-w-2xl text-lg text-white">
            Formou no IEMA? Preencha os dados e anexe seu currículo em PDF. As empresas vão poder encontrar você.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-5 py-12">
        <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-6 rounded-3xl border-2 border-ink/10 bg-white p-6 md:p-10">
          <Field id="name" label="Nome completo" required error={errors.name}>
            <input {...props("name")} type="text" autoComplete="name" maxLength={120} className={inputCls} />
          </Field>

          <div className="grid gap-6 sm:grid-cols-2">
            <Field id="course" label="Curso técnico" required error={errors.course}>
              <select {...props("course")} defaultValue="" className={inputCls}>
                <option value="" disabled>Escolha o curso</option>
                {COURSES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
              </select>
            </Field>
            <Field id="year" label="Ano de formatura">
              <select {...props("year")} defaultValue={String(thisYear)} className={inputCls}>
                {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </Field>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <Field id="email" label="E-mail" required error={errors.email}>
              <input {...props("email")} type="email" autoComplete="email" maxLength={160} className={inputCls} />
            </Field>
            <Field id="phone" label="Telefone / WhatsApp">
              <input {...props("phone")} type="tel" autoComplete="tel" maxLength={30} className={inputCls} />
            </Field>
          </div>

          <Field id="unit" label="Cidade ou unidade do IEMA" hint="Ex.: São Luís, Imperatriz, Caxias">
            <input {...props("unit", true)} type="text" maxLength={100} className={inputCls} />
          </Field>

          <Field id="summary" label="Sobre você" hint="Duas ou três frases: quem você é e que oportunidade procura.">
            <textarea {...props("summary", true)} rows={4} maxLength={500} className={`${inputCls} py-3`} />
          </Field>

          <Field id="skills" label="Habilidades" hint="Separe por vírgula. Ex.: Excel, atendimento ao cliente, programação em Python">
            <input {...props("skills", true)} type="text" maxLength={200} className={inputCls} />
          </Field>

          <Field id="linkedin" label="Link do LinkedIn" hint="Comece com https://">
            <input {...props("linkedin", true)} type="url" maxLength={200} className={inputCls} />
          </Field>

          <div className="grid gap-6 sm:grid-cols-2">
            <Field id="resume" label="Currículo em PDF" required hint="Até 5 MB." error={errors.resume}>
              <input {...props("resume", true)} type="file" accept="application/pdf" className={`${inputCls} py-2.5 file:mr-3 file:rounded-full file:border-0 file:bg-brand file:px-4 file:py-2 file:font-semibold file:text-white`} />
            </Field>
            <Field id="photo" label="Foto" hint="JPG ou PNG, até 3 MB." error={errors.photo}>
              <input {...props("photo", true)} type="file" accept="image/jpeg,image/png,image/webp" className={`${inputCls} py-2.5 file:mr-3 file:rounded-full file:border-0 file:bg-brand file:px-4 file:py-2 file:font-semibold file:text-white`} />
            </Field>
          </div>

          <div>
            <div className="flex items-start gap-3">
              <input {...props("consent")} type="checkbox" className="mt-1 size-6 shrink-0 accent-[#0b2a63]" />
              <label htmlFor="consent" className="text-base text-ink">
                Autorizo o IEMA a divulgar meu nome, curso, e-mail, telefone e currículo no Banco de Talentos, para que empresas possam entrar em contato comigo.
              </label>
            </div>
            {errors.consent && <p id="consent-err" className="mt-1 text-sm font-semibold text-red-800">{errors.consent}</p>}
          </div>

          {fail && <p role="alert" className="rounded-xl bg-red-50 p-4 font-semibold text-red-900">{fail}</p>}

          <button type="submit" disabled={sending} className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-brand px-8 text-lg font-semibold text-white transition hover:bg-ink disabled:opacity-60 sm:w-auto">
            {sending ? "Enviando…" : "Enviar meu currículo"}
          </button>
        </form>
      </section>
    </>
  );
}
