export function suggestedNetwork(hostname){
  const host=hostname.toLowerCase().replace(/\.$/,'');
  const parts=/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(host)?.slice(1).map(Number);
  if(host.endsWith('.ts.net')||host.endsWith('.vpn')||(parts?.[0]===100&&parts[1]>=64&&parts[1]<=127))return 'vpn';
  if(host==='localhost'||host.endsWith('.localhost')||host.endsWith('.local')||host.endsWith('.lan')||host.endsWith('.home.arpa')||/^(?:\[f[cd][0-9a-f]{2}:|\[fe[89ab][0-9a-f]:|\[::1\]$)/.test(host)||parts&&(parts[0]===10||parts[0]===127||parts[0]===192&&parts[1]===168||parts[0]===172&&parts[1]>=16&&parts[1]<=31||parts[0]===169&&parts[1]===254))return 'home';
  return 'primary';
}
export function chooseAddress(item,selection,hostname){
  const options=item.alternates??[];
  if(selection==='auto'){
    const exact=options.find(a=>new URL(a.url).hostname===hostname);
    if(exact)return exact.url;
    selection=suggestedNetwork(hostname);
  }
  return options.find(a=>a.mode===selection)?.url||item.url;
}
