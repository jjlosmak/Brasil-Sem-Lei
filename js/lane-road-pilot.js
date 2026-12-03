'use strict';

// Ensaios da rede de faixas. Não é carregado pelo trânsito normal.
const LaneRoadPilot = (() => {
  const truck = Object.freeze({ cruise: 3.5, brake: 1.35, throttle: .12, bend: .8 });
  const ambulance = Object.freeze({ cruise: 5, brake: 1.8, throttle: .18, bend: .9 });
  const moto = Object.freeze({ cruise: 6, brake: 1.8, throttle: .2, bend: 1.05 });

  function create(vehicle, network, laneIds, junctionControl) {
    const profile = vehicle.type === 'truck' ? truck : vehicle.type === 'ambulance' ? ambulance :
      isMoto(vehicle.type) ? moto : null;
    if (!profile) return null;
    const preview = LaneDriving.create(vehicle, network, laneIds, profile.cruise,
      true, null, null, profile);
    if (!preview || !LaneDriving.routeFits(vehicle, preview.points, profile.bend)) return null;
    return LaneDriving.create(vehicle, network, laneIds, profile.cruise,
      true, junctionControl, null, profile);
  }

  const isEmergency = vehicle => vehicle.type === 'ambulance' && vehicle.emergencyResponse === true;
  return { create, isEmergency };
})();
