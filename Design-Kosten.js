'use strict';

const designBudget = (() => {
  const legacyKey='fw-kostenschaetzung-v1';
  const contextKey='fw-kosten-design-v1';
  const defaultEstimate=()=>({rows:{},custom:[],bundles:[],planning:8,reserve:12});
  function read(storage,key){
    try{return JSON.parse(storage.getItem(key));}catch{return null;}
  }
  function keyFor(id){
    return id?legacyKey+':'+id:legacyKey;
  }
  function estimate(value){
    if(!value||typeof value!=='object'||Array.isArray(value))return defaultEstimate();
    return {
      ...defaultEstimate(),...value,
      rows:value.rows&&typeof value.rows==='object'&&!Array.isArray(value.rows)?value.rows:{},
      custom:Array.isArray(value.custom)?value.custom:[],
      bundles:Array.isArray(value.bundles)?value.bundles:[]
    };
  }
  function context(){
    return read(sessionStorage,contextKey)??{};
  }
  function setContext(id,snapshot,record=null){
    sessionStorage.setItem(contextKey,JSON.stringify({id,snapshot,record}));
  }
  function load(id,snapshot){
    return estimate(read(localStorage,keyFor(id))??snapshot?.costEstimate);
  }
  function save(id,value){
    localStorage.setItem(keyFor(id),JSON.stringify(estimate(value)));
  }
  return {context,setContext,load,save};
})();
