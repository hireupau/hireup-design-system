// The automatic JSX runtime, rebuilt over the host's window.React.createElement.
// Bundling React 19's own jsx-runtime would create React 19 elements, which the
// React 18 on a claude.ai Design canvas rejects (error #31). createElement makes
// elements for whichever React the host page supplies.
const React = window.React;

function jsx(type, props, key) {
  const { children, ...rest } = props || {};
  if (key !== undefined) rest.key = key;
  return children === undefined ? React.createElement(type, rest) : React.createElement(type, rest, children);
}

// jsxs gets a static children array; spread it so React doesn't ask for keys.
function jsxs(type, props, key) {
  const { children, ...rest } = props || {};
  if (key !== undefined) rest.key = key;
  return Array.isArray(children) ? React.createElement(type, rest, ...children) : React.createElement(type, rest, children);
}

module.exports = { jsx, jsxs, Fragment: React.Fragment };
