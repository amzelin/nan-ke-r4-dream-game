export function resolveDeploymentVersion(env = {}) {
  const cloudflareCommit = firstNonEmpty(env.CF_PAGES_COMMIT_SHA, env.CLOUDFLARE_COMMIT_SHA);
  const explicitCommit = firstNonEmpty(env.APP_COMMIT, env.COMMIT_SHA, env.GITHUB_SHA);
  const commit = cloudflareCommit || explicitCommit || "unknown";
  const branch = firstNonEmpty(env.CF_PAGES_BRANCH, env.GITHUB_REF_NAME, env.BRANCH_NAME) || "unknown";
  const url = firstNonEmpty(env.CF_PAGES_URL, env.APP_DEPLOYMENT_URL) || "";

  return {
    branch,
    commit,
    source: cloudflareCommit ? "cloudflare" : (explicitCommit ? "env" : "unknown"),
    url,
  };
}

function firstNonEmpty(...values) {
  for (const value of values) {
    const text = String(value || "").trim();
    if (text) {
      return text;
    }
  }
  return "";
}
