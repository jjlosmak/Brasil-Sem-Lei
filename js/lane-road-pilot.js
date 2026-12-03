'use strict';

// Ensaios da rede de faixas. Não é carregado pelo trânsito normal.
const LaneRoadPilot = (() => {
  const truck = Object.freeze({ cruise: 3.5, brake: 1.35, throttle: .12, bend: .8 });
  const moto = Object.freeze({ cruise: 6, brake: 1.8, throttle: .2, bend: 1.05 });

  function create(vehicle, network, laneIds, junctionControl) {
    // O primeiro ensaio de carga usa apenas o caminhão rígido.
    const profile = vehicle.type === 'truck' ? truck : isMoto(vehicle.type) ? moto : null;
    if (!profile) return null;
    const preview = LaneDriving.create(vehicle, network, laneIds, profile.cruise,
      true, null, null, profile);
    if (!preview || !LaneDriving.routeFits(vehicle, preview.points, profile.bend)) return null;
    return LaneDriving.create(vehicle, network, laneIds, profile.cruise,
      true, junctionControl, null, profile);
  }

  return { create };
})();
