'use strict';

// This endpoint has exactly one immutable data source. Auth is checked in
// the gateway. Do not replace this with the production dataset loader.
const demo = require('./teacher-demo-data.cjs');
const {normalizeFilters, requireTeacherScope, TeacherDataError} = require('./teacher-data.cjs');
const roster = demo.trialRoster();
const students = demo.demoRoster(roster);
function invalid() { throw new TeacherDataError('INVALID_DEMO_QUERY', 400); }

function getDemoData(query) {
  if (!query || typeof query !== 'object' || Array.isArray(query)) invalid();
  const {tool,kind,...input} = query;
  if (tool !== 'demo-data') invalid();
  if (kind === 'roster') {
    if (Object.keys(input).length) invalid();
    return {demo:true,students:students.map(student=>({...student})),teachers:[]};
  }
  if (kind !== 'analytics') invalid();
  for (const [key,value] of Object.entries(input)) {
    if (['grade','poemId'].includes(key) && Number.isInteger(value)) continue;
    if (typeof value !== 'string' || !value) invalid();
  }
  const filters = requireTeacherScope(normalizeFilters(input));
  if (!students.some(student=>student.grade===filters.grade &&
      (!filters.cls||student.cls===filters.cls) &&
      (!filters.student||student.researchId===filters.student))) invalid();
  const ds = demo.createDemoDataset(filters,{roster});
  return {...ds.analytics,demo:true,demoNotice:ds.demoNotice};
}
module.exports = {getDemoData};
