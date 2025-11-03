export { _DEBUG, debug, debug_obo };
const _DEBUG = true;

// simply pass input to console.log
const debug = (...args: any[]) => _DEBUG ? console.log(...args) : 0;

// pass inputs to console.log one by one
const debug_obo = (...args: any[]) => _DEBUG ? args.forEach(arg => console.log(arg)) : 0;
