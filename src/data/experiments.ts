export type ExperimentDiscipline =
  | 'Three.js / WebGL'
  | 'Motion Study'
  | 'Interactive Canvas'
  | 'AI Prototype'
  | 'Creative Coding';

export interface PlaygroundExperiment {
  id: string;
  index: string;
  title: string;
  discipline: ExperimentDiscipline;
  description: string;
  interactiveHint: string;
  tags: string[];
  componentKey: 'vector-field' | 'orbital-lattice' | 'kinetic-type';
}

/**
 * MODULAR PLAYGROUND REGISTRY
 * ---------------------------
 * Add new interactive experiments by registering metadata here
 * and mapping `componentKey` to a lazy-loaded study in `PlaygroundSection`.
 */
export const experiments: PlaygroundExperiment[] = [
  {
    id: 'harmonic-vector-field',
    index: 'EXP // 01',
    title: 'Harmonic Vector Field',
    discipline: 'Interactive Canvas',
    description:
      'Cursor-reactive directional field exploring calm mathematical turbulence and spatial attraction without GPU overhead.',
    interactiveHint: 'Move pointer across canvas to bend field vectors',
    tags: ['Canvas 2D', 'Trigonometry', '60fps'],
    componentKey: 'vector-field',
  },
  {
    id: 'orbital-lattice-study',
    index: 'EXP // 02',
    title: 'Spatial Geometry Study',
    discipline: 'Three.js / WebGL',
    description:
      'Lightweight procedural wireframe polyhedron responding to pointer velocity and subtle harmonic breathing.',
    interactiveHint: 'Hover or drag to inspect spatial rotation',
    tags: ['Three.js', 'Procedural Mesh', 'Lazy Loaded'],
    componentKey: 'orbital-lattice',
  },
  {
    id: 'kinetic-type-grid',
    index: 'EXP // 03',
    title: 'Kinetic Typography Matrix',
    discipline: 'Motion Study',
    description:
      'Editorial letterform weight and spatial spacing study reacting smoothly to proximity and interaction.',
    interactiveHint: 'Hover cells to trigger proximity response',
    tags: ['Editorial Type', 'Proximity Math', 'Accessible'],
    componentKey: 'kinetic-type',
  },
];
