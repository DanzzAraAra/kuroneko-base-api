export function template(id: string) {
  const tpl = document.getElementById(id) as HTMLTemplateElement;
  return tpl.content.firstElementChild!.cloneNode(true) as HTMLElement;
}

export function refs(root: ParentNode) {
  const map: Record<string, HTMLElement> = {};
  root.querySelectorAll<HTMLElement>('[data-ref]').forEach((el) => {
    map[el.dataset.ref as string] = el;
  });
  return map;
}
