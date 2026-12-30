let pending;
export function sendModel(xml) {
  pending = xml;
  location.hash = "/bench";
}
export function takeModel() {
  const xml = pending;
  pending = null;
  return xml;
}
