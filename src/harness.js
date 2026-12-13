// Dev-only screenshot harness: harness.html?m=modelKey&p.param=value&x=explode
import { Stage } from './three/Stage.js';
import { BUILDERS } from './three/models/index.js';
const q = new URLSearchParams(location.search);
const st = new Stage(document.getElementById('h'), { bloom: true, labelsHost: document.getElementById('h') });
st.setModel(BUILDERS[q.get('m') || 'heart']());
for (const [k, v] of q) if (k.startsWith('p.')) st.setParam(k.slice(2), v === 'true' ? true : v === 'false' ? false : isNaN(+v) ? v : +v);
if (q.get('x')) st.setExplode(+q.get('x'));
if (q.get('l')) st.setLabels(true);
window.__st = st; window.__ready = true;
