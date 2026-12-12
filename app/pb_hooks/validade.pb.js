routerAdd(
  "POST",
  "/api/renovar",
  (e) => {
    const quem = e.auth;
    if (!quem || quem.collection().name !== "acessos" || quem.getString("role") !== "dono") {
      throw new ForbiddenError("Só o proprietário pode renovar acessos.");
    }
    const b = e.requestInfo().body || {};
    const dias = Math.floor(Number(b.dias));
    if (!(dias >= 1 && dias <= 3650)) throw new BadRequestError("Informe de 1 a 3650 dias.");
    const rec = e.app.findRecordById("acessos", String(b.id || ""));
    if (rec.getString("role") !== "aluno") throw new BadRequestError("Este acesso não tem validade.");
    const agora = Date.now();
    const atual = rec.getString("expira") ? new Date(rec.getString("expira").replace(" ", "T")).getTime() : 0;
    const base = atual > agora ? atual : agora;
    const novo = new Date(base + dias * 86400000).toISOString().replace("T", " ");
    rec.set("expira", novo);
    rec.set("pediu_renovacao", "");
    if (b.plano) rec.set("plano", String(b.plano).slice(0, 40));
    e.app.save(rec);
    return e.json(200, { expira: novo });
  },
  $apis.requireAuth("acessos"),
);

routerAdd(
  "POST",
  "/api/pedir-renovacao",
  (e) => {
    const rec = e.auth;
    if (!rec || rec.collection().name !== "acessos" || rec.getString("role") !== "aluno") {
      throw new ForbiddenError("Apenas alunos podem pedir renovação.");
    }
    rec.set("pediu_renovacao", new Date().toISOString().replace("T", " "));
    e.app.save(rec);
    return e.json(200, { ok: true });
  },
  $apis.requireAuth("acessos"),
);
