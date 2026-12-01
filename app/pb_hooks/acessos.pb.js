// Regras de acesso do Radar Pedagógico: gestores têm acesso completo; coordenadores e
// professores tutores só alteram o acompanhamento das áreas que lhes cabem.

// Trava no servidor: quem não é gestor só pode mexer em valores.areas.<área permitida>.
onRecordUpdateRequest((e) => {
  const auth = e.auth;
  const perfil = auth ? String(auth.get("perfil") || "") : "";
  if (!auth || (perfil !== "coordenador" && perfil !== "tutor")) return e.next();

  let permitidas = [];
  try { permitidas = JSON.parse(auth.getString("areas") || "[]"); } catch (_) { permitidas = []; }
  if (!Array.isArray(permitidas)) permitidas = [];

  const ler = (rec) => { try { return JSON.parse(rec.getString("valores") || "{}") || {}; } catch (_) { return {}; } };
  const igual = (a, b) => {
    const norm = (v) => {
      if (Array.isArray(v)) return v.map(norm);
      if (v && typeof v === "object") { const o = {}; Object.keys(v).sort().forEach((k) => { o[k] = norm(v[k]); }); return o; }
      return v;
    };
    return JSON.stringify(norm(a)) === JSON.stringify(norm(b));
  };
  const PADROES = ["extras", "media", "minRecuperacao", "freqMin", "margemAlerta", "periodos", "nomePeriodo", "aulasPeriodo"];

  const antes = ler(e.record.original());
  const depois = ler(e.record);
  const negar = () => { throw new ForbiddenError("Você só pode alterar o acompanhamento das áreas que cabem a você."); };

  const chaves = Object.keys(Object.assign({}, antes, depois));
  for (const k of chaves) {
    if (k === "areas") continue;
    if (igual(antes[k], depois[k])) continue;
    if (antes[k] === undefined && PADROES.indexOf(k) >= 0) continue; // valores padrão preenchidos pelo sistema
    negar();
  }
  const a0 = antes.areas || {};
  const a1 = depois.areas || {};
  for (const id of Object.keys(Object.assign({}, a0, a1))) {
    if (igual(a0[id], a1[id])) continue;
    if (permitidas.indexOf(id) < 0) negar();
  }
  e.next();
}, "criterios");

// Gestor redefine a senha de outra pessoa (sem precisar saber a senha atual).
routerAdd("POST", "/api/radar/redefinir-senha", (e) => {
  const auth = e.auth;
  const perfil = auth ? String(auth.get("perfil") || "") : "";
  if (!auth || auth.collection().name !== "acessos" || perfil === "coordenador" || perfil === "tutor") {
    throw new ForbiddenError("Só a gestão pode redefinir senhas.");
  }
  const dados = e.requestInfo().body || {};
  const id = String(dados.id || "");
  const senha = String(dados.senha || "");
  if (!id || senha.length < 8) throw new BadRequestError("A senha precisa ter pelo menos 8 caracteres.");
  const alvo = e.app.findRecordById("acessos", id);
  if (String(alvo.get("perfil") || "") === "administrador" && perfil !== "administrador") {
    throw new ForbiddenError("Essa conta é reservada.");
  }
  alvo.setPassword(senha);
  e.app.save(alvo);
  return e.json(200, { ok: true });
}, $apis.requireAuth("acessos"));
