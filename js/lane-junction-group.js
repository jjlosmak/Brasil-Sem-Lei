'use strict';

// Uma concessão de cada vez por veículo. Cada cruzamento mantém sua fila.
const LaneJunctionGroup = (() => {
  function create(network, junctionIds, options = {}) {
    const controls = new Map(junctionIds.map(id=>[id,LaneJunction.create(network,id,options)]));
    const entries = new Map(), passages = new Map(junctionIds.map(id=>[id,0]));
    const rearReach = options.rearReach ?? (v=>vLen(v)/2);
    function unregister(vehicle) {
      const state=entries.get(vehicle);
      if (state) for (const stage of state.route) stage.control.unregister(vehicle);
      entries.delete(vehicle);
    }
    function register(vehicle,crossings,points) {
      unregister(vehicle);
      const route=crossings.flatMap(c=>{
        const control=controls.get(c.junction);
        return control ? [{crossing:c,control}] : [];
      });
      for(const stage of route) stage.control.register(vehicle,[stage.crossing],points);
      entries.set(vehicle,{route,index:0,reason:null});
    }
    function speedLimit(vehicle,station,brake) {
      const state=entries.get(vehicle);
      if(!state) return Infinity;
      state.reason=null;
      while(state.index<state.route.length){
        const {crossing,control}=state.route[state.index];
        const limit=control.speedLimit(vehicle,station,brake);
        if(station<=crossing.exit+rearReach(vehicle)+1){
          state.reason=control.holdReason(vehicle);
          return limit;
        }
        passages.set(crossing.junction,passages.get(crossing.junction)+1);
        control.unregister(vehicle); state.index++;
      }
      return Infinity;
    }
    const report=()=>({passed:[...passages.values()], reservations:[...controls.values()].filter(c=>c.owner).length});
    return {register,unregister,speedLimit,report,footprint:options.footprint,
      holdReason:v=>entries.get(v)?.reason??null,
      get metrics(){return {exitStops:[...controls.values()].reduce((sum,c)=>sum+c.metrics.exitStops,0)}}};
  }
  return {create};
})();
