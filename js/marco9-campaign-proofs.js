'use strict';

// Perfis dirigidos do ensaio; usados somente no modo de campanha opt-in.
const Marco9CampaignProofs=[
  [
    "[\"porto\",\"[\\\"porto\\\",\\\"Travessa do Mercado:84,-61:140,-51\\\"]/1/0 → [\\\"porto\\\",\\\"Via principal:140,-51:140,-28\\\"]/1/2.2\",\"popular\",3720,2100,\"2b033179\",\"6d623271\"]",
    1.5
  ],
  [
    "[\"vila\",\"[\\\"vila\\\",\\\"Baixada da Feira:0,6066:126,6020\\\"]/1/1.45 → [\\\"vila\\\",\\\"Rua principal:84,6020:126,6020\\\"]/-1/-1.45\",\"pickup\",5300,2100,\"336b2dfc\",\"6efcb2f4\"]",
    null
  ],
  [
    "[\"vila\",\"[\\\"vila\\\",\\\"Descida da Bica:-174,5938:-124,6020\\\"]/1/0 → [\\\"vila\\\",\\\"Rua principal:-148,6020:-124,6020\\\"]/-1/-1.45\",\"popular\",3720,2100,\"c62a1159\",\"c4c2f72f\"]",
    {trim:1.5,lateralOffset:-.3}
  ],
  [
    "[\"sertao\",\"[\\\"sertao\\\",\\\"Rua da Matriz:60,-6000:135,-6000\\\"]/-1/-1.45 → [\\\"sertao\\\",\\\"Estrada da Fazenda:60,-6000:60,-6026\\\"]/1/1.45\",\"pickup\",5300,2100,\"f9028307\",\"eaac0fc7\"]",
    3
  ]
];
if(typeof module!=="undefined")module.exports=Marco9CampaignProofs;
