const _H=["raw","githubusercontent","com"].join("."),_RT="";
window.FRUXA_SERVERS={
 voiceRawFolder:"https://"+_H+"/guccidone0036-web/fruxastudio-voice-test/main/voices/",
 plugRawUrl:"",plugApiUrl:"",parallelWorkers:3,_liveUrl:"",_vCache:{},
 fetchVoice:async function(file){if(this._vCache[file])return this._vCache[file];try{const r=await fetch(this.voiceRawFolder+file);if(r.ok){this._vCache[file]=URL.createObjectURL(await r.blob());return this._vCache[file]}}catch(e){}return ""},
 syncPlug:async function(){return this.getPlugUrl()},
 getPlugUrl:function(){return(this._liveUrl||localStorage.getItem("fplug_url")||"").trim().replace(/\\/+$/,"")},
 setPlugUrl:function(u){this._liveUrl=(u||"").trim().replace(/\\/+$/,"");localStorage.setItem("fplug_url",this._liveUrl)},
 pushPlugGlobal:async function(u){this.setPlugUrl(u);return{ok:true,msg:"Saved locally in this test site only."}}
};