import { heart, brain, neuron } from './heartbrain.js';
import { animalCell, plantCell, chloroplast, mitosis } from './cells.js';
import { dna, translation, mendel, fission } from './genetics.js';
import { digestive, lungs, kidney, eye, joints } from './organs.js';
import { flower, embryosac, repro, cycle, embryo } from './reproduction.js';

export const BUILDERS = {
  heart, brain, neuron, animalCell, plantCell, chloroplast, mitosis,
  dnaStructure: () => dna('structure'), dnaReplication: () => dna('replication'), translation, mendel, fission,
  digestive, lungs: () => lungs('organ'), alveoli: () => lungs('alveoli'), kidney, eye, joints,
  flower: () => flower('parts'), pollination: () => flower('pollination'), embryosac, repro, cycle, embryo,
};
import * as chem9 from './chem9.js';
Object.assign(BUILDERS, { atomModels: chem9.atomModels, atomBuilder: chem9.atomBuilder, molecules: chem9.molecules, colloids: chem9.colloids, separation: chem9.separation });
import * as phys9 from './phys9.js';
Object.assign(BUILDERS, { motionGraphs: phys9.motionGraphs, circularMotion: phys9.circularMotion, collisions: phys9.collisions, simpleMachines: phys9.simpleMachines, soundWaves: phys9.soundWaves });
import * as bio9 from './bio9.js';
Object.assign(BUILDERS, { cellCompare: bio9.cellCompare, osmosis: bio9.osmosis, plantTissue: bio9.plantTissue, muscleArm: bio9.muscleArm, kingdoms: bio9.kingdoms, earthCycles: bio9.earthCycles });
import * as chem10 from './chem10.js';
Object.assign(BUILDERS, { electrolysis: chem10.electrolysis, phScale: chem10.phScale, ionicNaCl: chem10.ionicNaCl, rusting: chem10.rusting, carbonCompounds: chem10.carbonCompounds });
import * as bio10 from './bio10.js';
Object.assign(BUILDERS, { leafStomata: bio10.leafStomata, reflexArc: bio10.reflexArc, sexDetermination: bio10.sexDetermination, foodPyramid: bio10.foodPyramid, respiration: bio10.respiration });
import * as phys10 from './phys10.js';
Object.assign(BUILDERS, { opticsBench: phys10.opticsBench, refraction: phys10.refraction, eyeDefects: phys10.eyeDefects, circuits: phys10.circuits, magneticField: phys10.magneticField });
