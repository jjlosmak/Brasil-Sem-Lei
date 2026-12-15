(() => {
  const out=[],check=(name,fn)=>{try{if(fn()===false)throw Error('false');out.push({name,ok:true});}catch(e){out.push({name,ok:false,error:e.stack});}};
  const assert=(v,m)=>{if(!v)throw Error(m);};
  const key=SAVE_KEY,backup=key+'_backup',damaged=key+'_damaged',get=k=>localStorage.getItem(k),put=(k,v)=>localStorage.setItem(k,v),clear=()=>[key,backup,damaged].forEach(k=>localStorage.removeItem(k));
  const old={story:5,money:500,tod:0,map:'porto'},good=JSON.stringify(old);
  clear();
  check('Legacy save with midnight restores 00h rather than noon',()=>{
    applySave(old);assert(tod===0,'midnight restored as '+tod);assert(story===5&&money===500,'legacy state changed');
  });
  check('Valid new primary preferred; previous valid primary is backed up',()=>{
    put(key,good);money=777;story=6;tod=14;saveGame(true);
    assert(readSave()?.money===777,'new primary not saved');assert(get(backup)===good,'previous valid save missing');
  });
  check('Malformed JSON recovers previous valid save without overwriting either copy',()=>{
    put(key,'{"story":');put(backup,good);const d=readSave();
    assert(d?.money===500,'backup not recovered');assert(get(key)==='{"story":'&&get(backup)===good,'reading modified persistent storage');
  });
  check('Truthy wrong-type save cannot be accepted as a playable campaign',()=>{
    for(const damaged of ['true','42','"texto"','[]','{}','{"story":5,"money":500,"owned":{}}','{"story":5,"money":500,"life":{"phone":{"msgs":{}}}}']){
      put(key,damaged);put(backup,good);assert(readSave()?.money===500,'failed to reject '+damaged);
    }
    localStorage.removeItem(backup);put(key,'true');assert(readSave()===null,'invalid save accepted with no backup');
  });
  check('Recovering and saving preserves damaged raw bytes, keeps valid backup',()=>{
    clear();put(key,'{"story":');put(backup,good);money=888;story=7;saveGame(true);
    assert(readSave()?.money===888,'recovered new state not saved');assert(get(damaged)==='{"story":','damaged bytes lost');assert(get(backup)===good,'valid backup overwritten');
  });
  check('Storage failure keeps primary and backup and reports failure to caller',()=>{
    clear();put(key,good);put(backup,JSON.stringify({...old,money:300}));const b=get(backup),fn=Storage.prototype.setItem;
    try{Storage.prototype.setItem=function(k,v){if(k===key||k===backup)throw new DOMException('simulated quota','QuotaExceededError');return fn.call(this,k,v);};money=999;
      assert(saveGame(true)===false,'saveGame did not report failure');
      assert(get(key)===good&&get(backup)===b,'previous progress changed after write failure');
    }finally{Storage.prototype.setItem=fn;}
  });
  check('Cutscene blocks saving and preserves both primary and backup',()=>{
    const a=get(key),b=get(backup),m=uiMode;try{uiMode='cutscene';assert(saveGame(true)===false,'cutscene did not report block');assert(get(key)===a&&get(backup)===b,'cutscene wrote campaign save');}finally{uiMode=m;}
  });
  check('Primary write failure retains the original valid primary and latest good backup',()=>{
    clear();put(key,good);put(backup,JSON.stringify({...old,money:300}));const fn=Storage.prototype.setItem;
    try{Storage.prototype.setItem=function(k,v){if(k===key)throw new DOMException('simulated quota','QuotaExceededError');return fn.call(this,k,v);};money=1001;
      assert(saveGame(true)===false,'primary write failure not propagated');
      assert(get(key)===good&&get(backup)===good,'latest valid progress lost');
    }finally{Storage.prototype.setItem=fn;}
  });
  check('Cinemateca preview never writes campaign or backup',()=>{
    const a=get(key),b=get(backup),oldMission=mission;try{mission={kind:'preview'};assert(saveGame(true)===false,'preview did not report block');assert(get(key)===a&&get(backup)===b,'preview wrote campaign save');}finally{mission=oldMission;}
  });
  check('Rich gameplay state roundtrips garage, phone, story and neighborhood',()=>{
    clear();mission=null;story=8;money=1450;setMap('vila');tod=9;
    LIFE.garage=[];LIFE.garageNext=1;LIFE.garageActive=0;myCarSpec=null;
    addToGarage({type:'sedan',color:0x224488,up:{armor:2}});addToGarage({type:'pickup',color:0x447755,up:{engine:1}});
    phoneMsg('Helena','Teste de recuperação',2);LIFE.padaria.buys=3;LIFE.obra.shown=2;ST.chapter=4;
    assert(saveGame(true)===true,'rich save rejected');
    const expected=readSave();assert(expected.life.garage.length===2&&expected.life.padaria.buys===3&&expected.life.phone.msgs.some(m=>m.text==='Teste de recuperação'),'state not captured');
    LIFE.garage=[];LIFE.phone.msgs=[];LIFE.padaria.buys=0;ST.chapter=0;money=0;
    applySave(expected);
    assert(money===1450&&story===8&&curMap==='vila'&&ST.chapter===4&&LIFE.garage.length===2&&LIFE.garage[1].type==='pickup'&&LIFE.padaria.buys===3&&LIFE.phone.msgs.some(m=>m.text==='Teste de recuperação'),'rich roundtrip lost progress');
  });
  clear();return out;
})()
