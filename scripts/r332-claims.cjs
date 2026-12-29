const claims = async () => {
  const out = {
    env: {
      GITHUB_REPOSITORY: process.env.GITHUB_REPOSITORY,
      GITHUB_WORKFLOW_REF: process.env.GITHUB_WORKFLOW_REF,
      GITHUB_EVENT_NAME: process.env.GITHUB_EVENT_NAME,
      GITHUB_REF: process.env.GITHUB_REF,
      GITHUB_ACTOR: process.env.GITHUB_ACTOR,
    },
  };
  const url = process.env.ACTIONS_ID_TOKEN_REQUEST_URL;
  const reqToken = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
  if (!url || !reqToken) {
    out.oidc = "NO OIDC ENV";
    console.log(JSON.stringify(out, null, 2));
    return;
  }
  const u = new URL(url);
  u.searchParams.set("audience", "npm:registry.npmjs.org");
  const r = await fetch(u, { headers: { Authorization: `Bearer ${reqToken}` } });
  const j = await r.json();
  if (!j.value) {
    out.oidc = { status: r.status, body: j };
    console.log(JSON.stringify(out, null, 2));
    return;
  }
  const p = JSON.parse(Buffer.from(j.value.split(".")[1], "base64url").toString());
  out.oidc = {
    repository: p.repository,
    repository_owner: p.repository_owner,
    repository_visibility: p.repository_visibility,
    workflow_ref: p.workflow_ref,
    job_workflow_ref: p.job_workflow_ref,
    workflow: p.workflow,
    event_name: p.event_name,
    ref: p.ref,
    ref_type: p.ref_type,
    head_ref: p.head_ref,
    base_ref: p.base_ref,
    environment: p.environment,
    actor: p.actor,
    sub: p.sub,
  };
  console.log(JSON.stringify(out, null, 2));
};
claims().catch((e) => { console.error(e); process.exit(1); });
