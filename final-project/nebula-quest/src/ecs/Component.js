/**
 * Component Base Class
 * Components are pure data (no logic)
 */

export class Component {
  constructor() {
    this.enabled = true;
  }
}

/**
 * Helper to create component class
 */
export function defineComponent(name, properties) {
  return class extends Component {
    constructor(props = {}) {
      super();
      Object.assign(this, properties, props);
    }
  };
}
