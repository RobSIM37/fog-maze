export class Router {
  constructor(rootEl, routes) {
    this.root = rootEl;
    this.routes = routes;
    this.current = null;
  }

  go(name, params = {}) {
    if (!this.routes[name]) throw new Error(`Route not found: ${name}`);
    if (this.current?.destroy) this.current.destroy();
    this.root.innerHTML = '';
    const view = this.routes[name](params);
    this.current = view;
    this.root.appendChild(view.el);
    if (view.init) view.init(params);
  }
}

