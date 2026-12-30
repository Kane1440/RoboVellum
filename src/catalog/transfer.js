// File handles stay in this tab and never enter persistent storage.
let current;
export function openLocal(xml, files, name) {
  current = { xml, files, name };
  location.hash = "/robots/local";
}
export function localBody() {
  return current;
}
