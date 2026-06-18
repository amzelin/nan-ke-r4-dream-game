import { parse } from "acorn";

export const SYNTAX_CHECK_ENGINE = "acorn-module-parse-v1";

export function checkExtensionSyntax(source) {
  try {
    parse(String(source || ""), {
      ecmaVersion: "latest",
      sourceType: "module",
    });
    return {
      engine: SYNTAX_CHECK_ENGINE,
      ok: true,
    };
  } catch (error) {
    return {
      engine: SYNTAX_CHECK_ENGINE,
      error: sanitizeSyntaxError(error),
      ok: false,
    };
  }
}

export function formatSyntaxCheckError(result) {
  if (!result || result.ok) {
    return "";
  }

  const error = result.error || {};
  const location = Number.isFinite(error.line) && Number.isFinite(error.column)
    ? ` at line ${error.line}, column ${error.column}`
    : "";
  return `extension syntax check failed${location}: ${error.message || "syntax error"}`;
}

function sanitizeSyntaxError(error) {
  const location = error?.loc || {};
  return {
    column: finiteOrNull(location.column),
    line: finiteOrNull(location.line),
    message: String(error?.message || "Syntax error.").slice(0, 300),
    name: String(error?.name || "SyntaxError").slice(0, 80),
    pos: finiteOrNull(error?.pos),
  };
}

function finiteOrNull(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}
