const output = document.querySelector("#health-output");

try {
  const response = await fetch("/api/health", { cache: "no-store" });
  const body = await response.json();
  output.textContent = JSON.stringify(body, null, 2);
} catch (error) {
  output.textContent = error instanceof Error ? error.message : "环境检查失败。";
}
