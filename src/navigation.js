// Only interactive elements can dispatch actions. Diagnostic data attributes on
// the body must never intercept clicks intended for navigation or ordinary links.
export function resolveClick(target){
 if(!target?.closest)return null;
 const element=target.closest('button[data-open],button[data-close],button[data-project],button[data-details],button[data-tab],button[data-chapter],a.wordmark');
 if(!element)return null;
 for(const type of ['open','close','project','details','tab','chapter'])if(element.hasAttribute(`data-${type}`))return {type,value:element.dataset[type],element};
 return {type:'home',element};
}
