'use strict';
// Lifecycle of one object slot. Geometry and movement stay with the caller;
// these predicates must test the actor's real pose and swept passage.
const InteractionSlot = (() => {
  function create({atApproach, canExit, atExit}) {
    let owner=null, phase='free';
    const matches=ticket=>ticket!=null&&ticket===owner;
    const clear=()=>{owner=null;phase='free';};
    return Object.freeze({
      get phase(){return phase;},
      owns:matches,
      reserve(actor){
        if(owner||actor==null)return null;
        owner=Object.freeze({actor});phase='approach';return owner;
      },
      enter(ticket){
        if(!matches(ticket)||phase!=='approach'||!atApproach(ticket.actor))return false;
        phase='using';return true;
      },
      requestExit(ticket){
        if(!matches(ticket))return 'not-owner';
        if(phase==='approach'){clear();return 'cancelled';}
        // Retry must recheck; a corridor clear on the last frame may be occupied now.
        if(!canExit(ticket.actor)){phase='waiting-exit';return 'blocked';}
        phase='exiting';return 'exiting';
      },
      finishExit(ticket){
        if(!matches(ticket)||phase!=='exiting'||!canExit(ticket.actor)||!atExit(ticket.actor))return false;
        clear();return true;
      },
      // Only an authoritative world transition/removal may call this after
      // relocating or despawning the owner; never use it to bypass a blocked exit.
      releaseRemoved(ticket){
        if(!matches(ticket))return false;
        clear();return true;
      }
    });
  }
  return Object.freeze({create});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=InteractionSlot;
