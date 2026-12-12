routerAdd(
  "POST",
  "/api/admin-conta",
  (e) => {
    const rec = e.auth;
    if (!rec || rec.collection().name !== "acessos" || rec.getString("role") !== "dono") {
      throw new ForbiddenError("Só o proprietário pode alterar estes dados.");
    }
    const b = e.requestInfo().body || {};
    const usuario = String(b.usuario || "").trim().toLowerCase();
    const atual = String(b.atual || "");
    const nova = String(b.nova || "");
    if (!/^[a-z0-9._-]{3,30}$/.test(usuario)) {
      throw new BadRequestError("O usuário deve ter de 3 a 30 letras minúsculas, números, ponto, traço ou sublinhado.");
    }
    if (nova.length < 8 || nova.length > 72) {
      throw new BadRequestError("A senha nova deve ter de 8 a 72 caracteres.");
    }
    if (!rec.validatePassword(atual)) {
      throw new BadRequestError("A senha atual não confere.");
    }
    const email = usuario + "@admin.example.com";
    const outros = e.app.findRecordsByFilter("acessos", "email = {:e} && id != {:i}", "", 1, 0, { e: email, i: rec.id });
    if (outros.length > 0) {
      throw new BadRequestError("Este usuário já está em uso. Escolha outro.");
    }
    rec.setEmail(email);
    rec.setPassword(nova);
    e.app.save(rec);
    return e.json(200, { ok: true });
  },
  $apis.requireAuth("acessos"),
);
