export const validClaim=value=>typeof value==='string'&&value.length>0&&value.length<=255&&value.trim()===value&&!/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(value);
export function claimsList(value,limit=100){
  return Array.isArray(value)&&value.length<=limit&&value.every(validClaim)?[...new Set(value)]:null;
}
export const grantMatch="provider=? AND ((kind='sub' AND value=?) OR (kind='group' AND value IN (SELECT value FROM json_each(?))))";
