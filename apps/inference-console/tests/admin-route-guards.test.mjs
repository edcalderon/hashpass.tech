import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const routeRoot = fileURLToPath(new URL('../app/api/admin/', import.meta.url));
const guardedMethods = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']);
const mutationMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function routeFiles(directory) {
  return readdirSync(directory, { withFileTypes: true })
    .flatMap((entry) => {
      const entryPath = path.join(directory, entry.name);
      if (entry.isDirectory()) return routeFiles(entryPath);
      return entry.isFile() && entry.name === 'route.ts' ? [entryPath] : [];
    })
    .sort();
}

const routes = routeFiles(routeRoot);
assert.ok(routes.length > 0, 'expected at least one admin API route');

for (const routePath of routes) {
  const source = readFileSync(routePath, 'utf8');
  const sourceFile = ts.createSourceFile(routePath, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const handlers = sourceFile.statements.filter((statement) =>
    ts.isFunctionDeclaration(statement) && statement.name && guardedMethods.has(statement.name.text),
  );
  assert.ok(handlers.length > 0, `${path.relative(routeRoot, routePath)} must export an HTTP handler`);

  for (const handler of handlers) {
    const projectKeyRoute = path.relative(routeRoot, routePath) === 'internal-keys/route.ts';
    const guardVariable = projectKeyRoute ? 'guarded' : 'access';
    const guardFunction = projectKeyRoute ? 'requireProjectKeyRequest' : 'requireAdminRequest';
    test(`${path.relative(routeRoot, routePath)} ${handler.name.text} begins with the shared authorization guard`, () => {
      const statements = handler.body?.statements ?? [];
      const first = statements[0];
      assert.ok(first && ts.isVariableStatement(first), 'first handler statement must resolve request access');
      const declaration = first.declarationList.declarations[0];
      assert.equal(declaration?.name.getText(sourceFile), guardVariable);
      assert.ok(declaration.initializer && ts.isAwaitExpression(declaration.initializer));

      const call = declaration.initializer.expression;
      assert.ok(ts.isCallExpression(call));
      assert.equal(call.expression.getText(sourceFile), guardFunction);
      assert.equal(call.arguments[0]?.getText(sourceFile), 'request');

      const second = statements[1];
      assert.ok(second && ts.isIfStatement(second), 'the handler must return a denied guard response');
      assert.match(second.expression.getText(sourceFile), new RegExp(`['"]response['"]\\s+in\\s+${guardVariable}`));
      assert.match(second.thenStatement.getText(sourceFile), new RegExp(`return\\s+${guardVariable}\\.response`));
    });

    if (mutationMethods.has(handler.name.text)) {
      test(`${path.relative(routeRoot, routePath)} ${handler.name.text} requires bounded JSON input`, () => {
        const handlerSource = handler.getText(sourceFile);
        assert.match(handlerSource, /content-type/i, 'mutation handler must inspect the request content type');
        assert.match(handlerSource, /application\/json/i, 'mutation handler must require JSON');
        assert.match(handlerSource, /readBoundedJson\s*\(\s*request(?:\s*,\s*[\d_]+)?\s*\)/, 'mutation handler must use the streaming body cap');
        assert.doesNotMatch(handlerSource, /request\.json\s*\(/, 'mutation handler must not parse an unbounded JSON body');
      });
    }
  }
}
