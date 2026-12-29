export const cases = {};
export function add(id, order, title, context, inputs, head, run, analysis) {
  const params = inputs.split(";").map((s) => {
    const [name, min, max, step, val] = s.split(",");
    return { name, min: +min, max: +max, step: +step, val: +val };
  });
  cases[id] = {
    order,
    title,
    context,
    params,
    head: head.split("|"),
    run,
    analysis,
  };
}
