/*
WayMark dashboard bundle. Built from project source with npm run build:single.

The MIT License (MIT)

Copyright (c) 2018 Filip Skokan

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


MIT License

Copyright (c) 2026 GitHub Inc.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/

// src/login-limit.mjs
var enc = new TextEncoder(), perMinute = 10;
async function allowLoginAttempt(request, env, kind) {
  let raw = request.headers.get("CF-Connecting-IP") ?? "", address = /^[a-f0-9.:]{3,64}$/i.test(raw) ? raw : "unknown";
  if (env.LOGIN_LIMIT)
    return (await env.LOGIN_LIMIT.limit({ key: `waymark:${kind}:${address}` })).success;
  let encoded = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(`${kind}:${address}`))), bucket = Array.from(encoded, (b) => b.toString(16).padStart(2, "0")).join(""), window = Math.floor(Date.now() / 6e4);
  return ((await env.DB.batch([
    env.DB.prepare("DELETE FROM login_rate_limits WHERE window < ?").bind(window - 3),
    env.DB.prepare(`INSERT INTO login_rate_limits (bucket,window,hits) VALUES(?,?,1)
      ON CONFLICT(bucket,window) DO UPDATE SET hits=login_rate_limits.hits+1
      WHERE login_rate_limits.hits<? RETURNING hits`).bind(bucket, window, perMinute)
  ]))[1].results?.length ?? 0) > 0;
}

// node_modules/jose/dist/webapi/lib/buffer_utils.js
var encoder = new TextEncoder(), decoder = new TextDecoder(), MAX_INT32 = 2 ** 32;
function concat(...buffers) {
  let size = buffers.reduce((acc, { length }) => acc + length, 0), buf = new Uint8Array(size), i = 0;
  for (let buffer of buffers)
    buf.set(buffer, i), i += buffer.length;
  return buf;
}
function encode(string) {
  let bytes = new Uint8Array(string.length);
  for (let i = 0; i < string.length; i++) {
    let code = string.charCodeAt(i);
    if (code > 127)
      throw new TypeError("non-ASCII string encountered in encode()");
    bytes[i] = code;
  }
  return bytes;
}

// node_modules/jose/dist/webapi/lib/base64.js
function decodeBase64(encoded) {
  if (Uint8Array.fromBase64)
    return Uint8Array.fromBase64(encoded);
  let binary = atob(encoded), bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++)
    bytes[i] = binary.charCodeAt(i);
  return bytes;
}

// node_modules/jose/dist/webapi/util/base64url.js
function decode(input) {
  if (Uint8Array.fromBase64)
    return Uint8Array.fromBase64(typeof input == "string" ? input : decoder.decode(input), {
      alphabet: "base64url"
    });
  let encoded = input;
  encoded instanceof Uint8Array && (encoded = decoder.decode(encoded)), encoded = encoded.replace(/-/g, "+").replace(/_/g, "/");
  try {
    return decodeBase64(encoded);
  } catch {
    throw new TypeError("The input to be decoded is not correctly encoded.");
  }
}

// node_modules/jose/dist/webapi/lib/crypto_key.js
var unusable = (name, prop = "algorithm.name") => new TypeError(`CryptoKey does not support this operation, its ${prop} must be ${name}`), isAlgorithm = (algorithm, name) => algorithm.name === name;
function getHashLength(hash) {
  return parseInt(hash.name.slice(4), 10);
}
function checkHashLength(algorithm, expected) {
  if (getHashLength(algorithm.hash) !== expected)
    throw unusable(`SHA-${expected}`, "algorithm.hash");
}
function getNamedCurve(alg) {
  switch (alg) {
    case "ES256":
      return "P-256";
    case "ES384":
      return "P-384";
    case "ES512":
      return "P-521";
    default:
      throw new Error("unreachable");
  }
}
function checkUsage(key, usage) {
  if (usage && !key.usages.includes(usage))
    throw new TypeError(`CryptoKey does not support this operation, its usages must include ${usage}.`);
}
function checkSigCryptoKey(key, alg, usage) {
  switch (alg) {
    case "HS256":
    case "HS384":
    case "HS512": {
      if (!isAlgorithm(key.algorithm, "HMAC"))
        throw unusable("HMAC");
      checkHashLength(key.algorithm, parseInt(alg.slice(2), 10));
      break;
    }
    case "RS256":
    case "RS384":
    case "RS512": {
      if (!isAlgorithm(key.algorithm, "RSASSA-PKCS1-v1_5"))
        throw unusable("RSASSA-PKCS1-v1_5");
      checkHashLength(key.algorithm, parseInt(alg.slice(2), 10));
      break;
    }
    case "PS256":
    case "PS384":
    case "PS512": {
      if (!isAlgorithm(key.algorithm, "RSA-PSS"))
        throw unusable("RSA-PSS");
      checkHashLength(key.algorithm, parseInt(alg.slice(2), 10));
      break;
    }
    case "Ed25519":
    case "EdDSA": {
      if (!isAlgorithm(key.algorithm, "Ed25519"))
        throw unusable("Ed25519");
      break;
    }
    case "ML-DSA-44":
    case "ML-DSA-65":
    case "ML-DSA-87": {
      if (!isAlgorithm(key.algorithm, alg))
        throw unusable(alg);
      break;
    }
    case "ES256":
    case "ES384":
    case "ES512": {
      if (!isAlgorithm(key.algorithm, "ECDSA"))
        throw unusable("ECDSA");
      let expected = getNamedCurve(alg);
      if (key.algorithm.namedCurve !== expected)
        throw unusable(expected, "algorithm.namedCurve");
      break;
    }
    default:
      throw new TypeError("CryptoKey does not support this operation");
  }
  checkUsage(key, usage);
}

// node_modules/jose/dist/webapi/lib/invalid_key_input.js
function message(msg, actual, ...types) {
  if (types = types.filter(Boolean), types.length > 2) {
    let last = types.pop();
    msg += `one of type ${types.join(", ")}, or ${last}.`;
  } else types.length === 2 ? msg += `one of type ${types[0]} or ${types[1]}.` : msg += `of type ${types[0]}.`;
  return actual == null ? msg += ` Received ${actual}` : typeof actual == "function" && actual.name ? msg += ` Received function ${actual.name}` : typeof actual == "object" && actual != null && actual.constructor?.name && (msg += ` Received an instance of ${actual.constructor.name}`), msg;
}
var invalidKeyInput = (actual, ...types) => message("Key must be ", actual, ...types), withAlg = (alg, actual, ...types) => message(`Key for the ${alg} algorithm must be `, actual, ...types);

// node_modules/jose/dist/webapi/util/errors.js
var JOSEError = class extends Error {
  static code = "ERR_JOSE_GENERIC";
  code = "ERR_JOSE_GENERIC";
  constructor(message2, options) {
    super(message2, options), this.name = this.constructor.name, Error.captureStackTrace?.(this, this.constructor);
  }
}, JWTClaimValidationFailed = class extends JOSEError {
  static code = "ERR_JWT_CLAIM_VALIDATION_FAILED";
  code = "ERR_JWT_CLAIM_VALIDATION_FAILED";
  claim;
  reason;
  payload;
  constructor(message2, payload, claim = "unspecified", reason = "unspecified") {
    super(message2, { cause: { claim, reason, payload } }), this.claim = claim, this.reason = reason, this.payload = payload;
  }
}, JWTExpired = class extends JOSEError {
  static code = "ERR_JWT_EXPIRED";
  code = "ERR_JWT_EXPIRED";
  claim;
  reason;
  payload;
  constructor(message2, payload, claim = "unspecified", reason = "unspecified") {
    super(message2, { cause: { claim, reason, payload } }), this.claim = claim, this.reason = reason, this.payload = payload;
  }
}, JOSEAlgNotAllowed = class extends JOSEError {
  static code = "ERR_JOSE_ALG_NOT_ALLOWED";
  code = "ERR_JOSE_ALG_NOT_ALLOWED";
}, JOSENotSupported = class extends JOSEError {
  static code = "ERR_JOSE_NOT_SUPPORTED";
  code = "ERR_JOSE_NOT_SUPPORTED";
};
var JWSInvalid = class extends JOSEError {
  static code = "ERR_JWS_INVALID";
  code = "ERR_JWS_INVALID";
}, JWTInvalid = class extends JOSEError {
  static code = "ERR_JWT_INVALID";
  code = "ERR_JWT_INVALID";
};
var JWKSInvalid = class extends JOSEError {
  static code = "ERR_JWKS_INVALID";
  code = "ERR_JWKS_INVALID";
}, JWKSNoMatchingKey = class extends JOSEError {
  static code = "ERR_JWKS_NO_MATCHING_KEY";
  code = "ERR_JWKS_NO_MATCHING_KEY";
  constructor(message2 = "no applicable key found in the JSON Web Key Set", options) {
    super(message2, options);
  }
}, JWKSMultipleMatchingKeys = class extends JOSEError {
  [Symbol.asyncIterator];
  static code = "ERR_JWKS_MULTIPLE_MATCHING_KEYS";
  code = "ERR_JWKS_MULTIPLE_MATCHING_KEYS";
  constructor(message2 = "multiple matching keys found in the JSON Web Key Set", options) {
    super(message2, options);
  }
};
var JWSSignatureVerificationFailed = class extends JOSEError {
  static code = "ERR_JWS_SIGNATURE_VERIFICATION_FAILED";
  code = "ERR_JWS_SIGNATURE_VERIFICATION_FAILED";
  constructor(message2 = "signature verification failed", options) {
    super(message2, options);
  }
};

// node_modules/jose/dist/webapi/lib/is_key_like.js
var isCryptoKey = (key) => {
  if (key?.[Symbol.toStringTag] === "CryptoKey")
    return !0;
  try {
    return key instanceof CryptoKey;
  } catch {
    return !1;
  }
}, isKeyObject = (key) => key?.[Symbol.toStringTag] === "KeyObject", isKeyLike = (key) => isCryptoKey(key) || isKeyObject(key);

// node_modules/jose/dist/webapi/lib/helpers.js
function decodeBase64url(value, label, ErrorClass) {
  try {
    return decode(value);
  } catch {
    throw new ErrorClass(`Failed to base64url decode the ${label}`);
  }
}

// node_modules/jose/dist/webapi/lib/type_checks.js
var isObjectLike = (value) => typeof value == "object" && value !== null;
function isObject(input) {
  if (!isObjectLike(input) || Object.prototype.toString.call(input) !== "[object Object]")
    return !1;
  if (Object.getPrototypeOf(input) === null)
    return !0;
  let proto = input;
  for (; Object.getPrototypeOf(proto) !== null; )
    proto = Object.getPrototypeOf(proto);
  return Object.getPrototypeOf(input) === proto;
}
function isDisjoint(...headers) {
  let sources = headers.filter(Boolean);
  if (sources.length === 0 || sources.length === 1)
    return !0;
  let acc;
  for (let header of sources) {
    let parameters = Object.keys(header);
    if (!acc || acc.size === 0) {
      acc = new Set(parameters);
      continue;
    }
    for (let parameter of parameters) {
      if (acc.has(parameter))
        return !1;
      acc.add(parameter);
    }
  }
  return !0;
}
var isJWK = (key) => isObject(key) && typeof key.kty == "string", isPrivateJWK = (key) => key.kty !== "oct" && (key.kty === "AKP" && typeof key.priv == "string" || typeof key.d == "string"), isPublicJWK = (key) => key.kty !== "oct" && key.d === void 0 && key.priv === void 0, isSecretJWK = (key) => key.kty === "oct" && typeof key.k == "string";

// node_modules/jose/dist/webapi/lib/signing.js
function checkKeyLength(alg, key) {
  if (alg.startsWith("RS") || alg.startsWith("PS")) {
    let { modulusLength } = key.algorithm;
    if (typeof modulusLength != "number" || modulusLength < 2048)
      throw new TypeError(`${alg} requires key modulusLength to be 2048 bits or larger`);
  }
}
function subtleAlgorithm(alg, algorithm) {
  let hash = `SHA-${alg.slice(-3)}`;
  switch (alg) {
    case "HS256":
    case "HS384":
    case "HS512":
      return { hash, name: "HMAC" };
    case "PS256":
    case "PS384":
    case "PS512":
      return { hash, name: "RSA-PSS", saltLength: parseInt(alg.slice(-3), 10) >> 3 };
    case "RS256":
    case "RS384":
    case "RS512":
      return { hash, name: "RSASSA-PKCS1-v1_5" };
    case "ES256":
    case "ES384":
    case "ES512":
      return { hash, name: "ECDSA", namedCurve: algorithm.namedCurve };
    case "Ed25519":
    case "EdDSA":
      return { name: "Ed25519" };
    case "ML-DSA-44":
    case "ML-DSA-65":
    case "ML-DSA-87":
      return { name: alg };
    default:
      throw new JOSENotSupported(`alg ${alg} is not supported either by JOSE or your javascript runtime`);
  }
}
async function getSigKey(alg, key, usage) {
  if (key instanceof Uint8Array) {
    if (!alg.startsWith("HS"))
      throw new TypeError(invalidKeyInput(key, "CryptoKey", "KeyObject", "JSON Web Key"));
    return crypto.subtle.importKey("raw", key, { hash: `SHA-${alg.slice(-3)}`, name: "HMAC" }, !1, [usage]);
  }
  return checkSigCryptoKey(key, alg, usage), key;
}
async function verify(alg, key, signature, data) {
  let cryptoKey = await getSigKey(alg, key, "verify");
  checkKeyLength(alg, cryptoKey);
  let algorithm = subtleAlgorithm(alg, cryptoKey.algorithm);
  try {
    return await crypto.subtle.verify(algorithm, cryptoKey, signature, data);
  } catch {
    return !1;
  }
}

// node_modules/jose/dist/webapi/lib/jwk_to_key.js
var unsupportedAlg = 'Invalid or unsupported JWK "alg" (Algorithm) Parameter value';
function subtleMapping(jwk) {
  let algorithm, keyUsages;
  switch (jwk.kty) {
    case "AKP": {
      switch (jwk.alg) {
        case "ML-DSA-44":
        case "ML-DSA-65":
        case "ML-DSA-87":
          algorithm = { name: jwk.alg }, keyUsages = jwk.priv ? ["sign"] : ["verify"];
          break;
        default:
          throw new JOSENotSupported(unsupportedAlg);
      }
      break;
    }
    case "RSA": {
      switch (jwk.alg) {
        case "PS256":
        case "PS384":
        case "PS512":
          algorithm = { name: "RSA-PSS", hash: `SHA-${jwk.alg.slice(-3)}` }, keyUsages = jwk.d ? ["sign"] : ["verify"];
          break;
        case "RS256":
        case "RS384":
        case "RS512":
          algorithm = { name: "RSASSA-PKCS1-v1_5", hash: `SHA-${jwk.alg.slice(-3)}` }, keyUsages = jwk.d ? ["sign"] : ["verify"];
          break;
        case "RSA-OAEP":
        case "RSA-OAEP-256":
        case "RSA-OAEP-384":
        case "RSA-OAEP-512":
          algorithm = {
            name: "RSA-OAEP",
            hash: `SHA-${parseInt(jwk.alg.slice(-3), 10) || 1}`
          }, keyUsages = jwk.d ? ["decrypt", "unwrapKey"] : ["encrypt", "wrapKey"];
          break;
        default:
          throw new JOSENotSupported(unsupportedAlg);
      }
      break;
    }
    case "EC": {
      switch (jwk.alg) {
        case "ES256":
        case "ES384":
        case "ES512":
          algorithm = {
            name: "ECDSA",
            namedCurve: { ES256: "P-256", ES384: "P-384", ES512: "P-521" }[jwk.alg]
          }, keyUsages = jwk.d ? ["sign"] : ["verify"];
          break;
        case "ECDH-ES":
        case "ECDH-ES+A128KW":
        case "ECDH-ES+A192KW":
        case "ECDH-ES+A256KW":
          algorithm = { name: "ECDH", namedCurve: jwk.crv }, keyUsages = jwk.d ? ["deriveBits"] : [];
          break;
        default:
          throw new JOSENotSupported(unsupportedAlg);
      }
      break;
    }
    case "OKP": {
      switch (jwk.alg) {
        case "Ed25519":
        case "EdDSA":
          algorithm = { name: "Ed25519" }, keyUsages = jwk.d ? ["sign"] : ["verify"];
          break;
        case "ECDH-ES":
        case "ECDH-ES+A128KW":
        case "ECDH-ES+A192KW":
        case "ECDH-ES+A256KW":
          algorithm = { name: jwk.crv }, keyUsages = jwk.d ? ["deriveBits"] : [];
          break;
        default:
          throw new JOSENotSupported(unsupportedAlg);
      }
      break;
    }
    default:
      throw new JOSENotSupported('Invalid or unsupported JWK "kty" (Key Type) Parameter value');
  }
  return { algorithm, keyUsages };
}
async function jwkToKey(jwk) {
  if (!jwk.alg)
    throw new TypeError('"alg" argument is required when "jwk.alg" is not present');
  let { algorithm, keyUsages } = subtleMapping(jwk), keyData = { ...jwk };
  return keyData.kty !== "AKP" && delete keyData.alg, delete keyData.use, crypto.subtle.importKey("jwk", keyData, algorithm, jwk.ext ?? !(jwk.d || jwk.priv), jwk.key_ops ?? keyUsages);
}

// node_modules/jose/dist/webapi/lib/normalize_key.js
var unusableForAlg = "given KeyObject instance cannot be used for this algorithm", cache, handleJWK = async (key, jwk, alg, freeze = !1) => {
  cache ||= /* @__PURE__ */ new WeakMap();
  let cached = cache.get(key);
  if (cached?.[alg])
    return cached[alg];
  let cryptoKey = await jwkToKey({ ...jwk, alg });
  return freeze && Object.freeze(key), cached ? cached[alg] = cryptoKey : cache.set(key, { [alg]: cryptoKey }), cryptoKey;
}, handleKeyObject = (keyObject, alg) => {
  cache ||= /* @__PURE__ */ new WeakMap();
  let cached = cache.get(keyObject);
  if (cached?.[alg])
    return cached[alg];
  let isPublic = keyObject.type === "public", extractable = !!isPublic, cryptoKey;
  if (keyObject.asymmetricKeyType === "x25519") {
    switch (alg) {
      case "ECDH-ES":
      case "ECDH-ES+A128KW":
      case "ECDH-ES+A192KW":
      case "ECDH-ES+A256KW":
        break;
      default:
        throw new TypeError(unusableForAlg);
    }
    cryptoKey = keyObject.toCryptoKey(keyObject.asymmetricKeyType, extractable, isPublic ? [] : ["deriveBits"]);
  }
  if (keyObject.asymmetricKeyType === "ed25519") {
    if (alg !== "EdDSA" && alg !== "Ed25519")
      throw new TypeError(unusableForAlg);
    cryptoKey = keyObject.toCryptoKey(keyObject.asymmetricKeyType, extractable, [
      isPublic ? "verify" : "sign"
    ]);
  }
  switch (keyObject.asymmetricKeyType) {
    case "ml-dsa-44":
    case "ml-dsa-65":
    case "ml-dsa-87": {
      if (alg !== keyObject.asymmetricKeyType.toUpperCase())
        throw new TypeError(unusableForAlg);
      cryptoKey = keyObject.toCryptoKey(keyObject.asymmetricKeyType, extractable, [
        isPublic ? "verify" : "sign"
      ]);
    }
  }
  if (keyObject.asymmetricKeyType === "rsa") {
    let hash;
    switch (alg) {
      case "RSA-OAEP":
        hash = "SHA-1";
        break;
      case "RS256":
      case "PS256":
      case "RSA-OAEP-256":
        hash = "SHA-256";
        break;
      case "RS384":
      case "PS384":
      case "RSA-OAEP-384":
        hash = "SHA-384";
        break;
      case "RS512":
      case "PS512":
      case "RSA-OAEP-512":
        hash = "SHA-512";
        break;
      default:
        throw new TypeError(unusableForAlg);
    }
    if (alg.startsWith("RSA-OAEP"))
      return keyObject.toCryptoKey({
        name: "RSA-OAEP",
        hash
      }, extractable, isPublic ? ["encrypt"] : ["decrypt"]);
    cryptoKey = keyObject.toCryptoKey({
      name: alg.startsWith("PS") ? "RSA-PSS" : "RSASSA-PKCS1-v1_5",
      hash
    }, extractable, [isPublic ? "verify" : "sign"]);
  }
  if (keyObject.asymmetricKeyType === "ec") {
    let namedCurve = (/* @__PURE__ */ new Map([
      ["prime256v1", "P-256"],
      ["secp384r1", "P-384"],
      ["secp521r1", "P-521"]
    ])).get(keyObject.asymmetricKeyDetails?.namedCurve);
    if (!namedCurve)
      throw new TypeError(unusableForAlg);
    let expectedCurve = { ES256: "P-256", ES384: "P-384", ES512: "P-521" };
    expectedCurve[alg] && namedCurve === expectedCurve[alg] && (cryptoKey = keyObject.toCryptoKey({
      name: "ECDSA",
      namedCurve
    }, extractable, [isPublic ? "verify" : "sign"])), alg.startsWith("ECDH-ES") && (cryptoKey = keyObject.toCryptoKey({
      name: "ECDH",
      namedCurve
    }, extractable, isPublic ? [] : ["deriveBits"]));
  }
  if (!cryptoKey)
    throw new TypeError(unusableForAlg);
  return cached ? cached[alg] = cryptoKey : cache.set(keyObject, { [alg]: cryptoKey }), cryptoKey;
};
async function normalizeKey(key, alg) {
  if (key instanceof Uint8Array || isCryptoKey(key))
    return key;
  if (isKeyObject(key)) {
    if (key.type === "secret")
      return key.export();
    if ("toCryptoKey" in key && typeof key.toCryptoKey == "function")
      try {
        return handleKeyObject(key, alg);
      } catch (err) {
        if (err instanceof TypeError)
          throw err;
      }
    let jwk = key.export({ format: "jwk" });
    return handleJWK(key, jwk, alg);
  }
  if (isJWK(key))
    return key.k ? decode(key.k) : handleJWK(key, key, alg, !0);
  throw new Error("unreachable");
}

// node_modules/jose/dist/webapi/key/import.js
async function importJWK(jwk, alg, options) {
  if (!isObject(jwk))
    throw new TypeError("JWK must be an object");
  let ext;
  switch (alg ??= jwk.alg, ext ??= options?.extractable ?? jwk.ext, jwk.kty) {
    case "oct":
      if (typeof jwk.k != "string" || !jwk.k)
        throw new TypeError('missing "k" (Key Value) Parameter value');
      return decode(jwk.k);
    case "RSA":
      if ("oth" in jwk && jwk.oth !== void 0)
        throw new JOSENotSupported('RSA JWK "oth" (Other Primes Info) Parameter value is not supported');
      return jwkToKey({ ...jwk, alg, ext });
    case "AKP": {
      if (typeof jwk.alg != "string" || !jwk.alg)
        throw new TypeError('missing "alg" (Algorithm) Parameter value');
      if (alg !== void 0 && alg !== jwk.alg)
        throw new TypeError("JWK alg and alg option value mismatch");
      return jwkToKey({ ...jwk, ext });
    }
    case "EC":
    case "OKP":
      return jwkToKey({ ...jwk, alg, ext });
    default:
      throw new JOSENotSupported('Unsupported "kty" (Key Type) Parameter value');
  }
}

// node_modules/jose/dist/webapi/lib/validate_crit.js
function validateCrit(Err, recognizedDefault, recognizedOption, protectedHeader, joseHeader) {
  if (joseHeader.crit !== void 0 && protectedHeader?.crit === void 0)
    throw new Err('"crit" (Critical) Header Parameter MUST be integrity protected');
  if (!protectedHeader || protectedHeader.crit === void 0)
    return /* @__PURE__ */ new Set();
  if (!Array.isArray(protectedHeader.crit) || protectedHeader.crit.length === 0 || protectedHeader.crit.some((input) => typeof input != "string" || input.length === 0))
    throw new Err('"crit" (Critical) Header Parameter MUST be an array of non-empty strings when present');
  let recognized;
  recognizedOption !== void 0 ? recognized = new Map([...Object.entries(recognizedOption), ...recognizedDefault.entries()]) : recognized = recognizedDefault;
  for (let parameter of protectedHeader.crit) {
    if (!recognized.has(parameter))
      throw new JOSENotSupported(`Extension Header Parameter "${parameter}" is not recognized`);
    if (joseHeader[parameter] === void 0)
      throw new Err(`Extension Header Parameter "${parameter}" is missing`);
    if (recognized.get(parameter) && protectedHeader[parameter] === void 0)
      throw new Err(`Extension Header Parameter "${parameter}" MUST be integrity protected`);
  }
  return new Set(protectedHeader.crit);
}

// node_modules/jose/dist/webapi/lib/validate_algorithms.js
function validateAlgorithms(option, algorithms) {
  if (algorithms !== void 0 && (!Array.isArray(algorithms) || algorithms.some((s) => typeof s != "string")))
    throw new TypeError(`"${option}" option must be an array of strings`);
  if (algorithms)
    return new Set(algorithms);
}

// node_modules/jose/dist/webapi/lib/check_key_type.js
var tag = (key) => key?.[Symbol.toStringTag], jwkMatchesOp = (alg, key, usage) => {
  if (key.use !== void 0) {
    let expected;
    switch (usage) {
      case "sign":
      case "verify":
        expected = "sig";
        break;
      case "encrypt":
      case "decrypt":
        expected = "enc";
        break;
    }
    if (key.use !== expected)
      throw new TypeError(`Invalid key for this operation, its "use" must be "${expected}" when present`);
  }
  if (key.alg !== void 0 && key.alg !== alg)
    throw new TypeError(`Invalid key for this operation, its "alg" must be "${alg}" when present`);
  if (Array.isArray(key.key_ops)) {
    let expectedKeyOp;
    switch (!0) {
      case (usage === "sign" || usage === "verify"):
      case alg === "dir":
      case alg.includes("CBC-HS"):
        expectedKeyOp = usage;
        break;
      case alg.startsWith("PBES2"):
        expectedKeyOp = "deriveBits";
        break;
      case /^A\d{3}(?:GCM)?(?:KW)?$/.test(alg):
        !alg.includes("GCM") && alg.endsWith("KW") ? expectedKeyOp = usage === "encrypt" ? "wrapKey" : "unwrapKey" : expectedKeyOp = usage;
        break;
      case (usage === "encrypt" && alg.startsWith("RSA")):
        expectedKeyOp = "wrapKey";
        break;
      case usage === "decrypt":
        expectedKeyOp = alg.startsWith("RSA") ? "unwrapKey" : "deriveBits";
        break;
    }
    if (expectedKeyOp && key.key_ops?.includes?.(expectedKeyOp) === !1)
      throw new TypeError(`Invalid key for this operation, its "key_ops" must include "${expectedKeyOp}" when present`);
  }
  return !0;
}, symmetricTypeCheck = (alg, key, usage) => {
  if (!(key instanceof Uint8Array)) {
    if (isJWK(key)) {
      if (isSecretJWK(key) && jwkMatchesOp(alg, key, usage))
        return;
      throw new TypeError('JSON Web Key for symmetric algorithms must have JWK "kty" (Key Type) equal to "oct" and the JWK "k" (Key Value) present');
    }
    if (!isKeyLike(key))
      throw new TypeError(withAlg(alg, key, "CryptoKey", "KeyObject", "JSON Web Key", "Uint8Array"));
    if (key.type !== "secret")
      throw new TypeError(`${tag(key)} instances for symmetric algorithms must be of type "secret"`);
  }
}, asymmetricTypeCheck = (alg, key, usage) => {
  if (isJWK(key))
    switch (usage) {
      case "decrypt":
      case "sign":
        if (isPrivateJWK(key) && jwkMatchesOp(alg, key, usage))
          return;
        throw new TypeError("JSON Web Key for this operation must be a private JWK");
      case "encrypt":
      case "verify":
        if (isPublicJWK(key) && jwkMatchesOp(alg, key, usage))
          return;
        throw new TypeError("JSON Web Key for this operation must be a public JWK");
    }
  if (!isKeyLike(key))
    throw new TypeError(withAlg(alg, key, "CryptoKey", "KeyObject", "JSON Web Key"));
  if (key.type === "secret")
    throw new TypeError(`${tag(key)} instances for asymmetric algorithms must not be of type "secret"`);
  if (key.type === "public")
    switch (usage) {
      case "sign":
        throw new TypeError(`${tag(key)} instances for asymmetric algorithm signing must be of type "private"`);
      case "decrypt":
        throw new TypeError(`${tag(key)} instances for asymmetric algorithm decryption must be of type "private"`);
    }
  if (key.type === "private")
    switch (usage) {
      case "verify":
        throw new TypeError(`${tag(key)} instances for asymmetric algorithm verifying must be of type "public"`);
      case "encrypt":
        throw new TypeError(`${tag(key)} instances for asymmetric algorithm encryption must be of type "public"`);
    }
};
function checkKeyType(alg, key, usage) {
  switch (alg.substring(0, 2)) {
    case "A1":
    case "A2":
    case "di":
    case "HS":
    case "PB":
      symmetricTypeCheck(alg, key, usage);
      break;
    default:
      asymmetricTypeCheck(alg, key, usage);
  }
}

// node_modules/jose/dist/webapi/jws/flattened/verify.js
async function flattenedVerify(jws, key, options) {
  if (!isObject(jws))
    throw new JWSInvalid("Flattened JWS must be an object");
  if (jws.protected === void 0 && jws.header === void 0)
    throw new JWSInvalid('Flattened JWS must have either of the "protected" or "header" members');
  if (jws.protected !== void 0 && typeof jws.protected != "string")
    throw new JWSInvalid("JWS Protected Header incorrect type");
  if (jws.payload === void 0)
    throw new JWSInvalid("JWS Payload missing");
  if (typeof jws.signature != "string")
    throw new JWSInvalid("JWS Signature missing or incorrect type");
  if (jws.header !== void 0 && !isObject(jws.header))
    throw new JWSInvalid("JWS Unprotected Header incorrect type");
  let parsedProt = {};
  if (jws.protected)
    try {
      let protectedHeader = decode(jws.protected);
      parsedProt = JSON.parse(decoder.decode(protectedHeader));
    } catch {
      throw new JWSInvalid("JWS Protected Header is invalid");
    }
  if (!isDisjoint(parsedProt, jws.header))
    throw new JWSInvalid("JWS Protected and JWS Unprotected Header Parameter names must be disjoint");
  let joseHeader = {
    ...parsedProt,
    ...jws.header
  }, extensions = validateCrit(JWSInvalid, /* @__PURE__ */ new Map([["b64", !0]]), options?.crit, parsedProt, joseHeader), b64 = !0;
  if (extensions.has("b64") && (b64 = parsedProt.b64, typeof b64 != "boolean"))
    throw new JWSInvalid('The "b64" (base64url-encode payload) Header Parameter must be a boolean');
  let { alg } = joseHeader;
  if (typeof alg != "string" || !alg)
    throw new JWSInvalid('JWS "alg" (Algorithm) Header Parameter missing or invalid');
  let algorithms = options && validateAlgorithms("algorithms", options.algorithms);
  if (algorithms && !algorithms.has(alg))
    throw new JOSEAlgNotAllowed('"alg" (Algorithm) Header Parameter value not allowed');
  if (b64) {
    if (typeof jws.payload != "string")
      throw new JWSInvalid("JWS Payload must be a string");
  } else if (typeof jws.payload != "string" && !(jws.payload instanceof Uint8Array))
    throw new JWSInvalid("JWS Payload must be a string or an Uint8Array instance");
  let resolvedKey = !1;
  typeof key == "function" && (key = await key(parsedProt, jws), resolvedKey = !0), checkKeyType(alg, key, "verify");
  let data = concat(jws.protected !== void 0 ? encode(jws.protected) : new Uint8Array(), encode("."), typeof jws.payload == "string" ? b64 ? encode(jws.payload) : encoder.encode(jws.payload) : jws.payload), signature = decodeBase64url(jws.signature, "signature", JWSInvalid), k = await normalizeKey(key, alg);
  if (!await verify(alg, k, signature, data))
    throw new JWSSignatureVerificationFailed();
  let payload;
  b64 ? payload = decodeBase64url(jws.payload, "payload", JWSInvalid) : typeof jws.payload == "string" ? payload = encoder.encode(jws.payload) : payload = jws.payload;
  let result = { payload };
  return jws.protected !== void 0 && (result.protectedHeader = parsedProt), jws.header !== void 0 && (result.unprotectedHeader = jws.header), resolvedKey ? { ...result, key: k } : result;
}

// node_modules/jose/dist/webapi/jws/compact/verify.js
async function compactVerify(jws, key, options) {
  if (jws instanceof Uint8Array && (jws = decoder.decode(jws)), typeof jws != "string")
    throw new JWSInvalid("Compact JWS must be a string or Uint8Array");
  let { 0: protectedHeader, 1: payload, 2: signature, length } = jws.split(".");
  if (length !== 3)
    throw new JWSInvalid("Invalid Compact JWS");
  let verified = await flattenedVerify({ payload, protected: protectedHeader, signature }, key, options), result = { payload: verified.payload, protectedHeader: verified.protectedHeader };
  return typeof key == "function" ? { ...result, key: verified.key } : result;
}

// node_modules/jose/dist/webapi/lib/jwt_claims_set.js
var epoch = (date) => Math.floor(date.getTime() / 1e3), minute = 60, hour = minute * 60, day = hour * 24, week = day * 7, year = day * 365.25, REGEX = /^(\+|\-)? ?(\d+|\d+\.\d+) ?(seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|years?|yrs?|y)(?: (ago|from now))?$/i;
function secs(str) {
  let matched = REGEX.exec(str);
  if (!matched || matched[4] && matched[1])
    throw new TypeError("Invalid time period format");
  let value = parseFloat(matched[2]), unit = matched[3].toLowerCase(), numericDate;
  switch (unit) {
    case "sec":
    case "secs":
    case "second":
    case "seconds":
    case "s":
      numericDate = Math.round(value);
      break;
    case "minute":
    case "minutes":
    case "min":
    case "mins":
    case "m":
      numericDate = Math.round(value * minute);
      break;
    case "hour":
    case "hours":
    case "hr":
    case "hrs":
    case "h":
      numericDate = Math.round(value * hour);
      break;
    case "day":
    case "days":
    case "d":
      numericDate = Math.round(value * day);
      break;
    case "week":
    case "weeks":
    case "w":
      numericDate = Math.round(value * week);
      break;
    default:
      numericDate = Math.round(value * year);
      break;
  }
  return matched[1] === "-" || matched[4] === "ago" ? -numericDate : numericDate;
}
var normalizeTyp = (value) => value.includes("/") ? value.toLowerCase() : `application/${value.toLowerCase()}`, checkAudiencePresence = (audPayload, audOption) => typeof audPayload == "string" ? audOption.includes(audPayload) : Array.isArray(audPayload) ? audOption.some(Set.prototype.has.bind(new Set(audPayload))) : !1;
function validateClaimsSet(protectedHeader, encodedPayload, options = {}) {
  let payload;
  try {
    payload = JSON.parse(decoder.decode(encodedPayload));
  } catch {
  }
  if (!isObject(payload))
    throw new JWTInvalid("JWT Claims Set must be a top-level JSON object");
  let { typ } = options;
  if (typ && (typeof protectedHeader.typ != "string" || normalizeTyp(protectedHeader.typ) !== normalizeTyp(typ)))
    throw new JWTClaimValidationFailed('unexpected "typ" JWT header value', payload, "typ", "check_failed");
  let { requiredClaims = [], issuer, subject, audience, maxTokenAge } = options, presenceCheck = [...requiredClaims];
  maxTokenAge !== void 0 && presenceCheck.push("iat"), audience !== void 0 && presenceCheck.push("aud"), subject !== void 0 && presenceCheck.push("sub"), issuer !== void 0 && presenceCheck.push("iss");
  for (let claim of new Set(presenceCheck.reverse()))
    if (!(claim in payload))
      throw new JWTClaimValidationFailed(`missing required "${claim}" claim`, payload, claim, "missing");
  if (issuer && !(Array.isArray(issuer) ? issuer : [issuer]).includes(payload.iss))
    throw new JWTClaimValidationFailed('unexpected "iss" claim value', payload, "iss", "check_failed");
  if (subject && payload.sub !== subject)
    throw new JWTClaimValidationFailed('unexpected "sub" claim value', payload, "sub", "check_failed");
  if (audience && !checkAudiencePresence(payload.aud, typeof audience == "string" ? [audience] : audience))
    throw new JWTClaimValidationFailed('unexpected "aud" claim value', payload, "aud", "check_failed");
  let tolerance;
  switch (typeof options.clockTolerance) {
    case "string":
      tolerance = secs(options.clockTolerance);
      break;
    case "number":
      tolerance = options.clockTolerance;
      break;
    case "undefined":
      tolerance = 0;
      break;
    default:
      throw new TypeError("Invalid clockTolerance option type");
  }
  let { currentDate } = options, now2 = epoch(currentDate || /* @__PURE__ */ new Date());
  if ((payload.iat !== void 0 || maxTokenAge) && typeof payload.iat != "number")
    throw new JWTClaimValidationFailed('"iat" claim must be a number', payload, "iat", "invalid");
  if (payload.nbf !== void 0) {
    if (typeof payload.nbf != "number")
      throw new JWTClaimValidationFailed('"nbf" claim must be a number', payload, "nbf", "invalid");
    if (payload.nbf > now2 + tolerance)
      throw new JWTClaimValidationFailed('"nbf" claim timestamp check failed', payload, "nbf", "check_failed");
  }
  if (payload.exp !== void 0) {
    if (typeof payload.exp != "number")
      throw new JWTClaimValidationFailed('"exp" claim must be a number', payload, "exp", "invalid");
    if (payload.exp <= now2 - tolerance)
      throw new JWTExpired('"exp" claim timestamp check failed', payload, "exp", "check_failed");
  }
  if (maxTokenAge) {
    let age = now2 - payload.iat, max = typeof maxTokenAge == "number" ? maxTokenAge : secs(maxTokenAge);
    if (age - tolerance > max)
      throw new JWTExpired('"iat" claim timestamp check failed (too far in the past)', payload, "iat", "check_failed");
    if (age < 0 - tolerance)
      throw new JWTClaimValidationFailed('"iat" claim timestamp check failed (it should be in the past)', payload, "iat", "check_failed");
  }
  return payload;
}

// node_modules/jose/dist/webapi/jwt/verify.js
async function jwtVerify(jwt, key, options) {
  let verified = await compactVerify(jwt, key, options);
  if (verified.protectedHeader.crit?.includes("b64") && verified.protectedHeader.b64 === !1)
    throw new JWTInvalid("JWTs MUST NOT use unencoded payload");
  let result = { payload: validateClaimsSet(verified.protectedHeader, verified.payload, options), protectedHeader: verified.protectedHeader };
  return typeof key == "function" ? { ...result, key: verified.key } : result;
}

// node_modules/jose/dist/webapi/jwks/local.js
function getKtyFromAlg(alg) {
  switch (typeof alg == "string" && alg.slice(0, 2)) {
    case "RS":
    case "PS":
      return "RSA";
    case "ES":
      return "EC";
    case "Ed":
      return "OKP";
    case "ML":
      return "AKP";
    default:
      throw new JOSENotSupported('Unsupported "alg" value for a JSON Web Key Set');
  }
}
function isJWKSLike(jwks) {
  return jwks && typeof jwks == "object" && Array.isArray(jwks.keys) && jwks.keys.every(isJWKLike);
}
function isJWKLike(key) {
  return isObject(key);
}
var LocalJWKSet = class {
  #jwks;
  #cached = /* @__PURE__ */ new WeakMap();
  constructor(jwks) {
    if (!isJWKSLike(jwks))
      throw new JWKSInvalid("JSON Web Key Set malformed");
    this.#jwks = structuredClone(jwks);
  }
  jwks() {
    return this.#jwks;
  }
  async getKey(protectedHeader, token) {
    let { alg, kid } = { ...protectedHeader, ...token?.header }, kty = getKtyFromAlg(alg), candidates = this.#jwks.keys.filter((jwk2) => {
      let candidate = kty === jwk2.kty;
      if (candidate && typeof kid == "string" && (candidate = kid === jwk2.kid), candidate && (typeof jwk2.alg == "string" || kty === "AKP") && (candidate = alg === jwk2.alg), candidate && typeof jwk2.use == "string" && (candidate = jwk2.use === "sig"), candidate && Array.isArray(jwk2.key_ops) && (candidate = jwk2.key_ops.includes("verify")), candidate)
        switch (alg) {
          case "ES256":
            candidate = jwk2.crv === "P-256";
            break;
          case "ES384":
            candidate = jwk2.crv === "P-384";
            break;
          case "ES512":
            candidate = jwk2.crv === "P-521";
            break;
          case "Ed25519":
          case "EdDSA":
            candidate = jwk2.crv === "Ed25519";
            break;
        }
      return candidate;
    }), { 0: jwk, length } = candidates;
    if (length === 0)
      throw new JWKSNoMatchingKey();
    if (length !== 1) {
      let error = new JWKSMultipleMatchingKeys(), _cached = this.#cached;
      throw error[Symbol.asyncIterator] = async function* () {
        for (let jwk2 of candidates)
          try {
            yield await importWithAlgCache(_cached, jwk2, alg);
          } catch {
          }
      }, error;
    }
    return importWithAlgCache(this.#cached, jwk, alg);
  }
};
async function importWithAlgCache(cache2, jwk, alg) {
  let cached = cache2.get(jwk) || cache2.set(jwk, {}).get(jwk);
  if (cached[alg] === void 0) {
    let key = await importJWK({ ...jwk, ext: !0 }, alg);
    if (key instanceof Uint8Array || key.type !== "public")
      throw new JWKSInvalid("JSON Web Key Set members must be public keys");
    cached[alg] = key;
  }
  return cached[alg];
}
function createLocalJWKSet(jwks) {
  let set = new LocalJWKSet(jwks), localJWKSet = async (protectedHeader, token) => set.getKey(protectedHeader, token);
  return Object.defineProperties(localJWKSet, {
    jwks: {
      value: () => structuredClone(set.jwks()),
      enumerable: !1,
      configurable: !1,
      writable: !1
    }
  }), localJWKSet;
}

// src/oidc.mjs
var TRANSACTION_COOKIE = "__Host-waymark-oidc", END = "/auth/oidc/callback", encoder2 = new TextEncoder(), hex = (b) => Array.from(b, (v) => v.toString(16).padStart(2, "0")).join(""), random = () => hex(crypto.getRandomValues(new Uint8Array(32))), now = () => Math.floor(Date.now() / 1e3), asBytes = async (value) => new Uint8Array(await crypto.subtle.digest("SHA-256", encoder2.encode(value))), digest = async (value) => hex(await asBytes(value)), b64url = (value) => btoa(String.fromCharCode(...value)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), opaque = /^[0-9a-f]{64}$/, supportedAlgorithms = ["RS256", "RS512", "ES256", "ES384", "ES512"], stateCookie = (value, age) => `${TRANSACTION_COOKIE}=${value}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`, getState = (req) => req.headers.get("Cookie")?.match(/(?:^|;\s*)__Host-waymark-oidc=([0-9a-f]{64})(?:;|$)/)?.[1] || null, caches = /* @__PURE__ */ new Map();
function loopback(url) {
  return url.protocol === "http:" && ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
}
function configuredURL(value, localTest) {
  if (typeof value != "string" || value.length >= 4096 || /[?#\s]/u.test(value)) throw new Error("Invalid OIDC URL");
  let url = new URL(value);
  if (url.protocol !== "https:" && !(localTest && loopback(url)) || url.username || url.password) throw new Error("Invalid OIDC URL");
  return url;
}
function optionalURL(value, localTest) {
  return value === void 0 || value === "" ? null : configuredURL(value, localTest);
}
function oidcSettings(env, requestOrigin, generation = 0) {
  try {
    let { OIDC_ISSUER: issuer, OIDC_CLIENT_ID: clientId, OIDC_CLIENT_SECRET: clientSecret, OIDC_OWNER_SUB: ownerSub, OIDC_REDIRECT_ORIGINS: rawOrigins } = env;
    if (![issuer, clientId, clientSecret, ownerSub, rawOrigins].every((s) => typeof s == "string" && s.length > 0 && s.length < 4096)) return null;
    let algorithm = env.OIDC_SIGNING_ALG || "RS256", tokenAuth = env.OIDC_TOKEN_AUTH_METHOD || "client_secret_post";
    if (!["client_secret_post", "client_secret_basic"].includes(tokenAuth)) return null;
    let appName = env.OIDC_CASDOOR_APP || "";
    if (appName && !/^[a-zA-Z0-9_-]{1,64}$/.test(appName) || !supportedAlgorithms.includes(algorithm) || /[\r\n]/u.test(ownerSub) || ownerSub.trim() !== ownerSub) return null;
    let upstream = new URL(issuer), requestURL = new URL(requestOrigin), parsedOrigins = rawOrigins.split(",").map((s) => new URL(s.trim())), localTest = env.OIDC_LOCAL_TEST === "yes" && loopback(requestURL) && loopback(upstream) && parsedOrigins.every(loopback);
    if (!localTest && [upstream, requestURL, ...parsedOrigins].some((u) => u.protocol !== "https:") || upstream.origin + (upstream.pathname === "/" ? "" : upstream.pathname) !== issuer || upstream.pathname.endsWith("/") && upstream.pathname !== "/" || upstream.username || upstream.password || upstream.hash || upstream.search || appName && upstream.pathname !== "/" || requestURL.origin !== requestOrigin || parsedOrigins.some((u) => u.username || u.password || u.pathname !== "/" || u.hash || u.search) || !parsedOrigins.some((u) => u.origin === requestOrigin)) return null;
    let internal = optionalURL(env.OIDC_INTERNAL_BASE, localTest), internalBase = internal ? internal.origin + internal.pathname.replace(/\/$/, "") : issuer, token = optionalURL(env.OIDC_TOKEN_ENDPOINT, localTest), jwks = optionalURL(env.OIDC_JWKS_URI, localTest), authorize = optionalURL(env.OIDC_AUTHORIZATION_ENDPOINT, localTest);
    return authorize && authorize.origin !== upstream.origin ? null : { issuer, internalBase, token, jwks, authorize, clientId, clientSecret, ownerSub, algorithm, appName, tokenAuth, generation, origin: requestOrigin, redirectUri: requestOrigin + END };
  } catch {
    return null;
  }
}
function oidcIdentityKey(config) {
  let parts = [config.issuer, config.clientId, config.clientSecret, config.ownerSub, config.algorithm, config.appName, config.tokenAuth];
  return (config.internalBase !== config.issuer || config.token || config.jwks || config.authorize) && parts.push(config.internalBase, config.token?.href, config.jwks?.href, config.authorize?.href), JSON.stringify(parts);
}
async function fetchJSON(url, opts = {}) {
  let response = await fetch(url, { ...opts, redirect: "manual", signal: AbortSignal.timeout(6e3) });
  if (!response.ok || Number(response.headers.get("content-length")) > 131072) throw new Error("OIDC response error");
  let reader = response.body?.getReader();
  if (!reader) throw new Error("Empty OIDC response");
  let bytes = 0, result = "", decoder2 = new TextDecoder("utf-8", { fatal: !0 });
  for (; ; ) {
    let { done, value } = await reader.read();
    if (done) break;
    if (bytes += value.length, bytes > 131072)
      throw await reader.cancel(), new Error("Large OIDC response");
    result += decoder2.decode(value, { stream: !0 });
  }
  return JSON.parse(result + decoder2.decode());
}
function endpoint(origin, value) {
  let url = new URL(value);
  if (url.origin !== origin || url.username || url.password || url.search || url.hash) throw new Error("OIDC endpoint origin differs");
  return url;
}
function underBase(path, base) {
  return !base || path === base || path.startsWith(base + "/");
}
function serverEndpoint(config, value) {
  let issuer = new URL(config.issuer), internal = new URL(config.internalBase);
  if (config.internalBase === config.issuer) return endpoint(issuer.origin, value);
  let internalPath = internal.pathname === "/" ? "" : internal.pathname, publicPath = issuer.pathname === "/" ? "" : issuer.pathname, url = new URL(value);
  if (url.origin === internal.origin && (internal.origin !== issuer.origin || internalPath) && underBase(url.pathname, internalPath)) return endpoint(internal.origin, value);
  endpoint(issuer.origin, value);
  let suffix = underBase(url.pathname, publicPath) ? url.pathname.slice(publicPath.length) : url.pathname;
  return new URL(config.internalBase + suffix);
}
async function discover(config) {
  let key = JSON.stringify([config.issuer, config.internalBase, config.appName, config.algorithm, config.tokenAuth]), saved = caches.get(key);
  if (saved && saved.until > now()) return saved.data;
  let data;
  try {
    data = await fetchJSON(`${config.internalBase}/.well-known/${config.appName ? `${config.appName}/` : ""}openid-configuration`);
  } catch (error) {
    let authorize = config.authorize || (config.appName ? new URL(config.issuer + "/login/oauth/authorize") : null);
    if (authorize && config.token && config.jwks) return { authorize, token: config.token, jwks: config.jwks };
    throw error;
  }
  if (data.issuer !== config.issuer || !data.response_types_supported?.includes("code") || !data.code_challenge_methods_supported?.includes("S256") || !data.id_token_signing_alg_values_supported?.includes(config.algorithm) || !(data.token_endpoint_auth_methods_supported ?? ["client_secret_basic"]).includes(config.tokenAuth)) throw new Error("Missing OIDC capability");
  let out = { authorize: endpoint(new URL(config.issuer).origin, data.authorization_endpoint), token: serverEndpoint(config, data.token_endpoint), jwks: serverEndpoint(config, data.jwks_uri) };
  return caches.set(key, { until: now() + 300, data: out }), out;
}
function redirect(location, { transaction = null, session = null, headers = {} } = {}) {
  let h = new Headers({ ...headers, Location: location, "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" });
  return transaction !== null && h.append("Set-Cookie", transaction), session !== null && h.append("Set-Cookie", session), new Response(null, { status: 303, headers: h });
}
async function handleOIDC(request, env, { security: security2, createSession: createSession2, generation }) {
  let url = new URL(request.url), config = oidcSettings(env, url.origin, generation), close = stateCookie("", 0), deny = () => redirect("/?sso=unavailable", { transaction: close, headers: security2 });
  if (!config || request.method !== "GET") return deny();
  let stateKey = (state) => digest(config.generation ? `${config.generation}:${state}` : state);
  try {
    if (url.pathname === "/auth/oidc/start") {
      if (!await allowLoginAttempt(request, env, "oidc")) return deny();
      let provider2 = await discover(config), state2 = random(), nonce = random(), verifier = random(), stamp = now(), stateDigest = await stateKey(state2);
      await env.DB.batch([
        env.DB.prepare("DELETE FROM oidc_transactions WHERE expires_at<=?").bind(stamp),
        env.DB.prepare("INSERT INTO oidc_transactions (state_digest,verifier,nonce,origin,expires_at) VALUES (?,?,?,?,?)").bind(stateDigest, verifier, nonce, url.origin, stamp + 300)
      ]);
      let go = new URL(provider2.authorize);
      return go.search = new URLSearchParams({ client_id: config.clientId, redirect_uri: config.redirectUri, response_type: "code", scope: "openid", state: state2, nonce, code_challenge: b64url(await asBytes(verifier)), code_challenge_method: "S256" }), redirect(go.href, { transaction: stateCookie(state2, 300), headers: security2 });
    }
    let query = url.searchParams, state = query.get("state"), code = query.get("code");
    if (!opaque.test(state || "") || getState(request) !== state || query.getAll("state").length !== 1 || query.getAll("code").length !== 1 || !code || code.length > 2048 || query.has("error") || query.has("iss") && (query.getAll("iss").length !== 1 || query.get("iss") !== config.issuer)) return deny();
    let flow = await env.DB.prepare("DELETE FROM oidc_transactions WHERE state_digest=? AND origin=? AND expires_at>? RETURNING verifier,nonce").bind(await stateKey(state), url.origin, now()).first();
    if (!flow) return deny();
    let provider = await discover(config), headers = { "content-type": "application/x-www-form-urlencoded", accept: "application/json" }, form = new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: config.redirectUri, code_verifier: flow.verifier });
    if (config.tokenAuth === "client_secret_basic") {
      let enc2 = (value) => new URLSearchParams([["v", value]]).toString().slice(2);
      headers.authorization = `Basic ${btoa(`${enc2(config.clientId)}:${enc2(config.clientSecret)}`)}`;
    } else
      form.set("client_id", config.clientId), form.set("client_secret", config.clientSecret);
    let tokens = await fetchJSON(provider.token, { method: "POST", headers, body: form });
    if (typeof tokens.id_token != "string" || tokens.id_token.length > 18e3) return deny();
    let keys = createLocalJWKSet(await fetchJSON(provider.jwks)), { payload } = await jwtVerify(tokens.id_token, keys, { issuer: config.issuer, audience: config.clientId, algorithms: [config.algorithm], requiredClaims: ["sub", "iat", "exp", "nonce"], maxTokenAge: "10m", clockTolerance: "10s" });
    if (payload.nonce !== flow.nonce || payload.sub !== config.ownerSub || Array.isArray(payload.aud) && payload.aud.length > 1 && payload.azp !== config.clientId || payload.azp !== void 0 && payload.azp !== config.clientId) return deny();
    let session = await createSession2(config);
    return redirect("/", { transaction: close, session, headers: security2 });
  } catch {
    return deny();
  }
}

// src/runtime-settings.mjs
var settingKeys = Object.freeze([
  "OIDC_ISSUER",
  "OIDC_INTERNAL_BASE",
  "OIDC_CLIENT_ID",
  "OIDC_CLIENT_SECRET",
  "OIDC_OWNER_SUB",
  "OIDC_LABEL",
  "OIDC_AUTHORIZATION_ENDPOINT",
  "OIDC_TOKEN_ENDPOINT",
  "OIDC_JWKS_URI",
  "PASSWORD_LOGIN_MODE",
  "PASSWORD_LOGIN_QUERY_PARAM",
  "PASSWORD_URL_LOGIN_ENABLED",
  "PASSWORD_URL_LOGIN_QUERY_PARAM"
]), oidcKeys = settingKeys.filter((k) => k.startsWith("OIDC_")), urls = /* @__PURE__ */ new Set(["OIDC_ISSUER", "OIDC_INTERNAL_BASE", "OIDC_AUTHORIZATION_ENDPOINT", "OIDC_TOKEN_ENDPOINT", "OIDC_JWKS_URI"]), secret = "OIDC_CLIENT_SECRET", blockedText = /[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u, modes = ["visible", "emergency", "off"], queryName = /^[A-Za-z0-9_-]{1,64}$/;
async function readSettings(db) {
  let row = await db.prepare("SELECT revision,oidc_generation,overrides FROM runtime_settings WHERE id=1").first();
  return { revision: row.revision, generation: row.oidc_generation, overrides: JSON.parse(row.overrides) };
}
function effectiveEnv(env, settings) {
  let merged = { ...env };
  for (let key of settingKeys) Object.hasOwn(settings.overrides, key) && (merged[key] = settings.overrides[key]);
  return merged;
}
function describeSettings(env, settings, effective) {
  let fields = Object.fromEntries(settingKeys.map((key) => {
    let source = Object.hasOwn(settings.overrides, key) ? "page" : "env";
    return key === secret ? [key, { source, configured: !!env[key] }] : [key, { source, value: effective[key] ?? env[key] ?? "" }];
  }));
  return { revision: settings.revision, fields };
}
function changeSettings(env, overrides, changes, fail2) {
  (!changes || typeof changes != "object" || Array.isArray(changes) || Object.keys(changes).length === 0) && fail2(422, "\u8BF7\u9009\u62E9\u8981\u4FDD\u5B58\u7684\u8BBE\u7F6E\u3002");
  let next = { ...overrides };
  for (let [key, value] of Object.entries(changes)) {
    if (settingKeys.includes(key) || fail2(422, "\u5305\u542B\u4E0D\u652F\u6301\u7684\u8BBE\u7F6E\u3002"), value === null) {
      delete next[key];
      continue;
    }
    if ((typeof value != "string" || value.length >= 4096 || blockedText.test(value)) && fail2(422, `${key} \u683C\u5F0F\u65E0\u6548\u3002`), urls.has(key) && value !== "") {
      let parsed = URL.canParse(value) ? new URL(value) : null;
      (!/^https:\/\//i.test(value) || !parsed || parsed.protocol !== "https:" || /[?#\s\\]/u.test(value) || parsed.username || parsed.password) && fail2(422, `${key} \u5FC5\u987B\u662F\u5B8C\u6574\u7684 HTTPS \u5730\u5740\uFF0C\u4E0D\u80FD\u5305\u542B\u8D26\u53F7\u3001\u5BC6\u7801\u3001\u67E5\u8BE2\u53C2\u6570\u6216\u7247\u6BB5\u3002`), key === "OIDC_ISSUER" && (value !== parsed.origin + (parsed.pathname === "/" ? "" : parsed.pathname) || value.endsWith("/") || env.OIDC_CASDOOR_APP && parsed.pathname !== "/") && fail2(422, "OIDC_ISSUER \u5FC5\u987B\u4E0E\u7B7E\u53D1\u65B9\u5B8C\u5168\u4E00\u81F4\uFF0C\u672B\u5C3E\u4E0D\u52A0 /\uFF1BCasdoor \u5E94\u7528\u4F7F\u7528\u57DF\u540D\u6839\u5730\u5740\u3002");
    }
    key === "OIDC_OWNER_SUB" && value !== "" && (!/^[\x20-\x7e]{1,255}$/u.test(value) || value.trim() !== value) && fail2(422, "OIDC_OWNER_SUB \u6700\u591A 255 \u4E2A ASCII \u5B57\u7B26\uFF0C\u9996\u5C3E\u4E0D\u80FD\u6709\u7A7A\u683C\u3002"), key === "OIDC_LABEL" && value.length > 48 && fail2(422, "OIDC_LABEL \u6700\u591A 48 \u4E2A\u5B57\u7B26\u3002"), key === "PASSWORD_LOGIN_MODE" && !modes.includes(value) && fail2(422, "\u8BF7\u9009\u62E9\u6709\u6548\u7684\u5BC6\u7801\u767B\u5F55\u6A21\u5F0F\u3002"), key === "PASSWORD_URL_LOGIN_ENABLED" && !["true", "false"].includes(value) && fail2(422, "\u8BF7\u9009\u62E9\u662F\u5426\u5F00\u542F\u7F51\u5740\u76F4\u767B\u3002"), key.endsWith("_QUERY_PARAM") && !queryName.test(value) && fail2(422, `${key} \u987B\u4E3A 1 \u81F3 64 \u4E2A\u82F1\u6587\u5B57\u6BCD\u3001\u6570\u5B57\u3001\u4E0B\u5212\u7EBF\u6216\u8FDE\u5B57\u7B26\u3002`), next[key] = value;
  }
  let changed = settingKeys.filter((k) => next[k] !== overrides[k]), config = effectiveEnv(env, { overrides: next }), issuer = config.OIDC_ISSUER, authorize = config.OIDC_AUTHORIZATION_ENDPOINT;
  changed.some((k) => ["OIDC_ISSUER", "OIDC_AUTHORIZATION_ENDPOINT"].includes(k)) && issuer && authorize && URL.canParse(issuer) && URL.canParse(authorize) && new URL(issuer).origin !== new URL(authorize).origin && (next.OIDC_AUTHORIZATION_ENDPOINT || next.OIDC_ISSUER) && fail2(422, "OIDC_AUTHORIZATION_ENDPOINT \u5FC5\u987B\u4E0E OIDC_ISSUER \u540C\u6E90\u3002");
  let formParam = config.PASSWORD_LOGIN_QUERY_PARAM, urlParam = next.PASSWORD_URL_LOGIN_QUERY_PARAM;
  return changed.some((k) => k.endsWith("_QUERY_PARAM")) && urlParam && (urlParam === "sso" || urlParam === (queryName.test(formParam ?? "") ? formParam : "login")) && fail2(422, "\u7F51\u5740\u76F4\u767B\u53C2\u6570\u4E0D\u80FD\u662F sso\uFF0C\u4E5F\u4E0D\u80FD\u4E0E\u5BC6\u7801\u8868\u5355\u53C2\u6570\u76F8\u540C\u3002"), { next, changed };
}
async function saveSettings(db, settings, next, bumpOIDC) {
  return db.prepare("UPDATE runtime_settings SET overrides=?,revision=revision+1,oidc_generation=oidc_generation+? WHERE id=1 AND revision=?").bind(JSON.stringify(next), +bumpOIDC, settings.revision).run();
}

// src/worker.mjs
var oidcGeneration = /* @__PURE__ */ Symbol("oidcGeneration"), encoder3 = new TextEncoder(), SESSION = "__Host-waymark", MAX_AGE = 43200, MAX_BOOKMARKS = 1e3, MAX_CATALOG_BYTES = 45e4, storedBytes = "length(CAST(title||url||description||group_name||tags_json||visibility||card_size||private_note||alternate_json AS BLOB))", uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/, seedId = /^seed-[a-z]+$/, adminVerifier = /^[a-f\d]{32}\.[a-f\d]{64}$/, security = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  "Strict-Transport-Security": "max-age=31536000"
}, Problem = class extends Error {
  constructor(status, message2) {
    super(message2), this.status = status;
  }
}, fail = (status, message2) => {
  throw new Problem(status, message2);
};
function json(data, status = 200, headers = {}) {
  return Response.json(data, { status, headers: { ...security, "Cache-Control": "private, no-store", ...headers } });
}
var asHex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(""), randomHex = (n) => asHex(crypto.getRandomValues(new Uint8Array(n)));
async function sha(value) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", encoder3.encode(value)));
}
function equals(left, right) {
  let diff = left.length ^ right.length;
  for (let i = 0; i < left.length; i++) diff |= left[i] ^ (right[i] ?? 0);
  return diff === 0;
}
var epoch2 = () => Math.floor(Date.now() / 1e3), cookie = (secret2, age) => `${SESSION}=${secret2}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Strict`, oidcConfigDigest = async (config) => asHex(await sha(`configuration:${oidcIdentityKey(config)}:${config.origin}${config.generation ? `:page:${config.generation}` : ""}`)), queryParam = (value, fallback) => typeof value == "string" && queryName.test(value) ? value : fallback, passwordFormParam = (env) => queryParam(env.PASSWORD_LOGIN_QUERY_PARAM, "login");
function passwordURLParam(env) {
  let form = passwordFormParam(env), fallback = form === "key" ? "password" : "key", param = queryParam(env.PASSWORD_URL_LOGIN_QUERY_PARAM, fallback);
  return param === form || param === "sso" ? fallback : param;
}
function loginLabel(env) {
  let v = typeof env.OIDC_LABEL == "string" ? env.OIDC_LABEL.trim() : "";
  return v && v.length <= 48 && !/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(v) ? v : "SSO \u767B\u5F55";
}
var requestedMode = (env) => modes.includes(env.PASSWORD_LOGIN_MODE) ? env.PASSWORD_LOGIN_MODE : env.PASSWORD_LOGIN_DISABLED === "true" ? "off" : "visible";
async function loginOptions(env, url) {
  let sso = oidcSettings(env, url.origin, env[oidcGeneration]), configured = adminVerifier.test(env.ADMIN_VERIFIER ?? ""), mode = requestedMode(env), effective = "visible";
  if (configured && mode !== "visible" && sso) {
    let digest2 = await oidcConfigDigest(sso);
    await env.DB.prepare("SELECT 1 FROM oidc_verified_origins WHERE configuration_digest=?").bind(digest2).first() && (effective = mode);
  }
  let passwordSession = configured && effective !== "off", password = passwordSession && (effective === "visible" || url.searchParams.get(passwordFormParam(env)) === "password"), passwordURL = passwordSession && env.PASSWORD_URL_LOGIN_ENABLED === "true";
  return { sso, password, passwordSession, passwordURL, effectiveMode: effective, label: loginLabel(env) };
}
async function sessionDigest(request, env, options = null, optionsForRevocation = !1) {
  let match = (request.headers.get("Cookie") || "").match(/(?:^|;\s*)__Host-waymark=(s\.)?([a-f\d]{64})(?:;|$)/);
  if (!match) return null;
  let url = new URL(request.url);
  if (match[1]) {
    let config = options ? options.sso : oidcSettings(env, url.origin);
    return config ? asHex(await sha(`oidc:${oidcIdentityKey(config)}:${url.host}:${match[2]}`)) : null;
  }
  return !adminVerifier.test(env.ADMIN_VERIFIER ?? "") || !optionsForRevocation && !(options ?? await loginOptions(env, url)).passwordSession ? null : asHex(await sha(`${env.ADMIN_VERIFIER}:${url.host}:${match[2]}`));
}
async function createSession(env, url, config = null) {
  let token = randomHex(32), stamp = epoch2(), digest2 = asHex(await sha(config ? `oidc:${oidcIdentityKey(config)}:${url.host}:${token}` : `${env.ADMIN_VERIFIER}:${url.host}:${token}`)), statements = [env.DB.prepare("DELETE FROM sessions WHERE expires_at <= ?").bind(stamp)];
  if (config) {
    let current = "WHERE (SELECT oidc_generation FROM runtime_settings WHERE id=1)=?";
    statements.push(
      env.DB.prepare(`INSERT INTO sessions (digest,expires_at) SELECT ?,? ${current}`).bind(digest2, stamp + MAX_AGE, config.generation),
      env.DB.prepare(`INSERT INTO oidc_verified_origins (configuration_digest,verified_at) SELECT ?,? ${current} ON CONFLICT(configuration_digest) DO UPDATE SET verified_at=excluded.verified_at`).bind(await oidcConfigDigest(config), stamp, config.generation)
    );
  } else statements.push(env.DB.prepare("INSERT INTO sessions (digest,expires_at) VALUES (?,?)").bind(digest2, stamp + MAX_AGE));
  let [, created] = await env.DB.batch(statements);
  if (!created.meta.changes) throw new Error("SSO settings changed during sign-in");
  return cookie(config ? `s.${token}` : token, MAX_AGE);
}
async function authenticated(request, env, options = null) {
  let digest2 = await sessionDigest(request, env, options);
  return !!digest2 && !!await env.DB.prepare("SELECT 1 FROM sessions WHERE digest = ? AND expires_at > ?").bind(digest2, epoch2()).first();
}
async function readJSON(req, max = 16e3) {
  /^application\/json(?:\s*;|$)/i.test(req.headers.get("content-type") || "") || fail(415, "\u8BF7\u4F7F\u7528 JSON\u3002"), Number(req.headers.get("content-length")) > max && fail(413, "\u63D0\u4EA4\u5185\u5BB9\u592A\u5927\u3002");
  let reader = req.body?.getReader();
  reader || fail(400, "\u8BF7\u6C42\u7F3A\u5C11\u5185\u5BB9\u3002");
  let length = 0, text = "", decode2 = new TextDecoder("utf-8", { fatal: !0 });
  try {
    for (; ; ) {
      let { done, value } = await reader.read();
      if (done) break;
      (length += value.byteLength) > max && (await reader.cancel(), fail(413, "\u63D0\u4EA4\u5185\u5BB9\u592A\u5927\u3002")), text += decode2.decode(value, { stream: !0 });
    }
    let obj = JSON.parse(text + decode2.decode());
    if (!obj || typeof obj != "object" || Array.isArray(obj)) throw new Error();
    return obj;
  } catch (err) {
    if (err instanceof Problem) throw err;
    fail(400, "\u8BF7\u6C42\u683C\u5F0F\u4E0D\u6B63\u786E\u3002");
  }
}
function field(value, label, max, required = !1) {
  typeof value != "string" && fail(422, `${label}\u683C\u5F0F\u4E0D\u6B63\u786E\u3002`);
  let clean = value.trim().normalize("NFC");
  return (required && !clean || clean.length > max || /[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(clean)) && fail(422, `${label}\u65E0\u6548\uFF0C\u6700\u591A ${max} \u4E2A\u5B57\u7B26\u3002`), clean;
}
function validate(body) {
  let title = field(body.title, "\u540D\u79F0", 90, !0), description = field(body.description ?? "", "\u7B80\u4ECB", 250), group = field(body.group, "\u5206\u7EC4", 40, !0), normalizedURL = parseURL(body.url);
  ["public", "private"].includes(body.visibility) || fail(422, "\u8BF7\u9009\u62E9\u516C\u5F00\u6216\u79C1\u5BC6\u3002"), (!Array.isArray(body.tags) || body.tags.length > 10) && fail(422, "\u6BCF\u6761\u4E66\u7B7E\u6700\u591A 10 \u4E2A\u6807\u7B7E\u3002");
  let tagMap = /* @__PURE__ */ new Map();
  for (let input of body.tags) {
    let tag2 = field(input, "\u6807\u7B7E", 24, !0);
    tagMap.has(tag2.toLowerCase()) || tagMap.set(tag2.toLowerCase(), tag2);
  }
  typeof body.pinned != "boolean" && fail(422, "\u7F6E\u9876\u72B6\u6001\u65E0\u6548\u3002");
  let size = body.size ?? "normal";
  ["compact", "normal", "featured"].includes(size) || fail(422, "\u8BF7\u9009\u62E9\u6709\u6548\u7684\u5361\u7247\u5C3A\u5BF8\u3002"), body.note !== void 0 && typeof body.note != "string" && fail(422, "\u79C1\u5BC6\u5907\u6CE8\u683C\u5F0F\u65E0\u6548\u3002");
  let note = body.note?.trim().replace(/\r\n?/g, `
`) || "";
  (note.length > 1200 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(note)) && fail(422, "\u79C1\u5BC6\u5907\u6CE8\u65E0\u6548\uFF0C\u6700\u591A 1200 \u4E2A\u5B57\u7B26\u3002");
  let variants = body.alternates ?? [];
  (!Array.isArray(variants) || variants.length > 3) && fail(422, "\u6BCF\u5F20\u5361\u6700\u591A\u6709 3 \u4E2A\u5907\u7528\u7F51\u5740\u3002");
  let modes2 = /* @__PURE__ */ new Set(), alternates = variants.map((a) => ((!a || typeof a != "object" || !["home", "vpn", "other"].includes(a.mode) || modes2.has(a.mode)) && fail(422, "\u5907\u7528\u7F51\u5740\u7C7B\u578B\u4E0D\u80FD\u91CD\u590D\u3002"), modes2.add(a.mode), { mode: a.mode, label: field(a.label, "\u5907\u7528\u7F51\u5740\u540D\u79F0", 32, !0), url: parseURL(a.url) }));
  return [title, normalizedURL, description, group, JSON.stringify([...tagMap.values()]), body.visibility, +body.pinned, size, note, JSON.stringify(alternates)];
}
function parseURL(input) {
  let raw = field(input, "\u94FE\u63A5", 2e3, !0), parsed = URL.canParse(raw) ? new URL(raw) : null;
  return (!/^https?:\/\//i.test(raw) || !parsed || !["https:", "http:"].includes(parsed.protocol) || parsed.username || parsed.password || parsed.href.length > 2e3) && fail(422, "\u8BF7\u8F93\u5165\u5B8C\u6574\u7684 HTTP \u6216 HTTPS \u5730\u5740\uFF0C\u4E0D\u8981\u5728\u5730\u5740\u4E2D\u586B\u5199\u8D26\u53F7\u6216\u5BC6\u7801\u3002"), parsed.href;
}
var baseColumns = "id,title,url,description,group_name,tags_json,visibility,pinned,card_size", sort = "group_name COLLATE NOCASE,pinned DESC,display_order,title COLLATE NOCASE,id";
function represent(row, owner = !1) {
  let data = { id: row.id, title: row.title, url: row.url, description: row.description, group: row.group_name, tags: JSON.parse(row.tags_json), visibility: row.visibility, pinned: !!row.pinned, size: row.card_size };
  return owner && (data.note = row.private_note, data.alternates = JSON.parse(row.alternate_json)), data;
}
async function importPlan(input, env) {
  (!input.data || input.data.format !== "waymark-bookmarks" || input.data.version !== 1 || !Array.isArray(input.data.bookmarks) || input.data.bookmarks.length > MAX_BOOKMARKS || typeof input.preservePublic != "boolean") && fail(422, "\u4EC5\u652F\u6301\u8DEF\u6807\u7248\u672C 1 JSON\uFF0C\u4E14\u4E0D\u8D85\u8FC7 1000 \u6761\u3002");
  let { results } = await env.DB.prepare(`SELECT url,${storedBytes} AS bytes FROM bookmarks LIMIT ${MAX_BOOKMARKS}`).all(), seen = new Set(results.map((x) => x.url)), rows = [], invalid = [], duplicates = [];
  for (let [index, raw] of input.data.bookmarks.entries()) {
    if (!raw || typeof raw != "object" || Array.isArray(raw)) {
      invalid.push({ row: index + 1, error: "\u6761\u76EE\u683C\u5F0F\u4E0D\u6B63\u786E\u3002" });
      continue;
    }
    try {
      let v = validate({ ...raw, visibility: input.preservePublic ? raw.visibility : "private" });
      if (seen.has(v[1])) {
        duplicates.push(index + 1);
        continue;
      }
      seen.add(v[1]), rows.push({ index: index + 1, value: v });
    } catch (err) {
      if (!(err instanceof Problem)) throw err;
      invalid.push({ row: index + 1, error: err.message });
    }
  }
  results.length + rows.length > MAX_BOOKMARKS && fail(409, "\u5BFC\u5165\u540E\u4F1A\u8D85\u8FC7\u4E66\u7B7E\u4E0A\u9650\uFF0C\u672A\u5199\u5165\u3002"), results.reduce((n, row) => n + row.bytes, 0) + rows.reduce((n, row) => n + byteLen(row.value), 0) > MAX_CATALOG_BYTES && fail(409, "\u5BFC\u5165\u540E\u4F1A\u8D85\u8FC7\u76EE\u5F55\u5BB9\u91CF\u4E0A\u9650\uFF0C\u672A\u5199\u5165\u3002");
  let stamp = asHex(await sha(JSON.stringify({ rows, invalid, duplicates })));
  return { rows, invalid, duplicates, stamp };
}
function byteLen(values) {
  return encoder3.encode(values.filter((x) => typeof x == "string").join("")).length;
}
var loginRequired = async (request, env) => {
  await authenticated(request, env) || fail(401, "\u8BF7\u5148\u767B\u5F55\u3002");
};
async function importAction(request, env, path) {
  await loginRequired(request, env);
  let input = await readJSON(request, 15e5), plan = await importPlan(input, env), summary = { stamp: plan.stamp, accepted: plan.rows.length, invalid: plan.invalid, duplicates: plan.duplicates, items: plan.rows.slice(0, 12).map(({ index, value: v }) => ({ row: index, title: v[0], group: v[3], visibility: v[5] })) };
  if (path.endsWith("/preview")) return json(summary);
  if (input.stamp !== plan.stamp && fail(409, "\u76EE\u5F55\u6216\u5BFC\u5165\u5185\u5BB9\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u9884\u89C8\u3002"), plan.invalid.length && fail(422, "\u6587\u4EF6\u5185\u6709\u9519\u8BEF\u6761\u76EE\uFF0C\u8BF7\u4FEE\u6B63\u540E\u91CD\u65B0\u9884\u89C8\u3002"), !plan.rows.length) return json({ ...summary, added: 0 });
  let payload = JSON.stringify(plan.rows.map((r) => [crypto.randomUUID(), ...r.value])), byteDelta = plan.rows.reduce((sum, r) => sum + byteLen(r.value), 0), now2 = epoch2(), result = await env.DB.prepare(`WITH incoming AS MATERIALIZED (
    SELECT CAST(key AS INTEGER) AS idx,value AS v,json_extract(value,'$[2]') AS url FROM json_each(?)
  ), room AS MATERIALIZED (SELECT count(*) AS used,COALESCE(sum(${storedBytes}),0) AS bytes FROM bookmarks)
  INSERT INTO bookmarks (id,title,url,description,group_name,tags_json,visibility,pinned,card_size,private_note,alternate_json,display_order,created_at,updated_at)
  SELECT json_extract(v,'$[0]'),json_extract(v,'$[1]'),url,json_extract(v,'$[3]'),json_extract(v,'$[4]'),json_extract(v,'$[5]'),json_extract(v,'$[6]'),json_extract(v,'$[7]'),json_extract(v,'$[8]'),json_extract(v,'$[9]'),json_extract(v,'$[10]'),COALESCE((SELECT max(display_order) FROM bookmarks),0)+(idx+1)*10,?,?
  FROM incoming WHERE (SELECT used FROM room)+(SELECT count(*) FROM incoming)<=${MAX_BOOKMARKS} AND (SELECT bytes FROM room)+?<=${MAX_CATALOG_BYTES} AND NOT EXISTS (SELECT 1 FROM bookmarks AS b JOIN incoming AS i ON b.url=i.url)`).bind(payload, now2, now2, byteDelta).run();
  return result.meta.changes !== plan.rows.length && fail(409, "\u76EE\u5F55\u5DF2\u53D8\u5316\u6216\u8FBE\u5230\u5BB9\u91CF\u4E0A\u9650\uFF0C\u672A\u5BFC\u5165\u4EFB\u4F55\u6761\u76EE\u3002"), json({ ...summary, added: result.meta.changes });
}
function validId(id) {
  return typeof id == "string" && (uuid.test(id) || seedId.test(id));
}
async function move(request, env) {
  await loginRequired(request, env);
  let { id, beforeId, group: rawGroup } = await readJSON(request), group = field(rawGroup, "\u76EE\u6807\u5206\u7EC4", 40, !0);
  return (!validId(id) || beforeId !== null && (!validId(beforeId) || id === beforeId)) && fail(422, "\u4E66\u7B7E\u4F4D\u7F6E\u65E0\u6548\u3002"), (await env.DB.prepare(`WITH candidate AS MATERIALIZED (SELECT id,pinned FROM bookmarks WHERE id=?1),
  candidates AS MATERIALIZED (SELECT id,row_number() OVER (ORDER BY display_order,title COLLATE NOCASE,id) AS pos FROM bookmarks WHERE group_name=?2 AND id<>?1 AND pinned=(SELECT pinned FROM candidate)),
  stack AS MATERIALIZED (SELECT id,pos*2 AS seq FROM candidates UNION ALL SELECT id,COALESCE((SELECT pos*2-1 FROM candidates WHERE id=?3),(SELECT count(*)*2+1 FROM candidates)) FROM candidate WHERE ?3 IS NULL OR EXISTS(SELECT 1 FROM candidates WHERE id=?3)),
  placed AS MATERIALIZED (SELECT id,row_number() OVER (ORDER BY seq)*10 AS pos FROM stack WHERE EXISTS(SELECT 1 FROM candidate) AND (?3 IS NULL OR EXISTS(SELECT 1 FROM candidates WHERE id=?3)))
  UPDATE bookmarks SET group_name=?2,display_order=(SELECT pos FROM placed WHERE placed.id=bookmarks.id),updated_at=?4 WHERE id IN (SELECT id FROM placed)`).bind(id, group, beforeId, epoch2()).run()).meta.changes || fail(409, "\u4F4D\u7F6E\u5DF2\u53D8\u5316\u6216\u7F6E\u9876\u72B6\u6001\u4E0D\u540C\uFF0C\u8BF7\u5237\u65B0\u540E\u518D\u8BD5\u3002"), json({ id });
}
async function adminSettings(request, env, url, settings) {
  if (await loginRequired(request, env), request.method === "GET") {
    let options = await loginOptions(env, url);
    return json({ ...describeSettings(env, settings, {
      OIDC_LABEL: options.label,
      PASSWORD_LOGIN_MODE: requestedMode(env),
      PASSWORD_LOGIN_QUERY_PARAM: passwordFormParam(env),
      PASSWORD_URL_LOGIN_ENABLED: env.PASSWORD_URL_LOGIN_ENABLED === "true" ? "true" : "false",
      PASSWORD_URL_LOGIN_QUERY_PARAM: passwordURLParam(env)
    }), effectivePasswordMode: options.effectiveMode });
  }
  let { revision, changes } = await readJSON(request, 65536);
  revision !== settings.revision && fail(409, "\u8BBE\u7F6E\u5DF2\u88AB\u5176\u4ED6\u7A97\u53E3\u66F4\u65B0\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00\u8BBE\u7F6E\u540E\u518D\u8BD5\u3002");
  let { next, changed } = changeSettings(env, settings.overrides, changes, fail);
  if (!changed.length) return json({ saved: !0, reverify: !1 });
  let bumpOIDC = changed.some((k) => oidcKeys.includes(k));
  return !adminVerifier.test(env.ADMIN_VERIFIER ?? "") && changed.some((k) => oidcKeys.includes(k) && k !== "OIDC_LABEL") && fail(422, "\u4FEE\u6539\u5355\u70B9\u767B\u5F55\u524D\uFF0C\u8BF7\u5148\u5728 Worker \u4E2D\u8BBE\u7F6E ADMIN_VERIFIER\uFF0C\u4FDD\u7559\u7BA1\u7406\u5BC6\u7801\u4F5C\u4E3A\u6062\u590D\u5165\u53E3\u3002"), (await saveSettings(env.DB, settings, next, bumpOIDC)).meta.changes || fail(409, "\u8BBE\u7F6E\u5DF2\u88AB\u5176\u4ED6\u7A97\u53E3\u66F4\u65B0\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00\u8BBE\u7F6E\u540E\u518D\u8BD5\u3002"), json({ saved: !0, reverify: bumpOIDC });
}
async function api(request, env, url, settings) {
  let { method } = request, path = url.pathname;
  if (method !== "GET" && method !== "HEAD" && request.headers.get("Origin") !== url.origin && fail(403, "\u8BF7\u6C42\u6765\u6E90\u65E0\u6548\u3002"), path === "/api/admin/settings" && ["GET", "PUT"].includes(method)) return adminSettings(request, env, url, settings);
  if (path === "/api/login" && method === "POST") {
    let options = await loginOptions(env, url);
    if (!options.password && !options.passwordURL && fail(options.sso ? 403 : 503, options.sso ? "\u5F53\u524D\u6CA1\u6709\u542F\u7528\u8FD9\u4E2A\u5BC6\u7801\u767B\u5F55\u5165\u53E3\u3002" : "\u767B\u5F55\u8FD8\u672A\u914D\u7F6E\u3002"), !await allowLoginAttempt(request, env, "password")) return json({ error: "\u5C1D\u8BD5\u6B21\u6570\u8FC7\u591A\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002" }, 429, { "Retry-After": "60" });
    let { password, fromURL } = await readJSON(request);
    (fromURL === !0 ? options.passwordURL : options.password) || fail(403, "\u5F53\u524D\u6CA1\u6709\u542F\u7528\u8FD9\u4E2A\u5BC6\u7801\u767B\u5F55\u5165\u53E3\u3002"), (typeof password != "string" || password.length > 300) && fail(401, "\u5BC6\u7801\u4E0D\u6B63\u786E\u3002");
    let [salt, hex2] = env.ADMIN_VERIFIER.split("."), target = Uint8Array.from(hex2.match(/../g), (b) => Number.parseInt(b, 16));
    return equals(await sha(`${salt}:${password}`), target) || fail(401, "\u5BC6\u7801\u4E0D\u6B63\u786E\u3002"), json({ authenticated: !0 }, 200, { "Set-Cookie": await createSession(env, url) });
  }
  if (path === "/api/logout" && method === "POST") {
    let digest2 = await sessionDigest(request, env, null, !0);
    return digest2 && await env.DB.prepare("DELETE FROM sessions WHERE digest = ?").bind(digest2).run(), json({ authenticated: !1 }, 200, { "Set-Cookie": cookie("", 0) });
  }
  if (path === "/api/bookmarks" && method === "GET") {
    let options = await loginOptions(env, url), owner = await authenticated(request, env, options), columns = owner ? `${baseColumns},private_note,alternate_json` : baseColumns, staticFilter = owner ? "" : "WHERE visibility = 'public'", { results } = await env.DB.prepare(`SELECT ${columns} FROM bookmarks ${staticFilter} ORDER BY ${sort} LIMIT ${MAX_BOOKMARKS}`).all(), bookmarks = results.map((row) => represent(row, owner)), headers = !owner && (request.headers.get("Cookie") || "").includes(`${SESSION}=`) ? { "Set-Cookie": cookie("", 0) } : {};
    return json({ authenticated: owner, bookmarks, ssoAvailable: !!options.sso, ssoLabel: options.label, passwordEnabled: options.password }, 200, headers);
  }
  if (path === "/api/order" && method === "POST") return move(request, env);
  if (["/api/import/preview", "/api/import/commit"].includes(path) && method === "POST") return importAction(request, env, path);
  if (path === "/api/export" && method === "GET") {
    await loginRequired(request, env);
    let full = url.searchParams.get("scope") === "owner", { results } = await env.DB.prepare(`SELECT ${baseColumns}${full ? ",private_note,alternate_json" : ""} FROM bookmarks ${full ? "" : "WHERE visibility='public'"} ORDER BY ${sort} LIMIT ${MAX_BOOKMARKS}`).all(), bookmarks = results.map((row) => {
      let { id, ...data } = represent(row, full);
      return data;
    });
    return json({ format: "waymark-bookmarks", version: 1, scope: full ? "owner" : "public", bookmarks }, 200, { "Content-Disposition": `attachment; filename="waymark-${full ? "backup" : "public"}.json"` });
  }
  if (path === "/api/bookmarks" && method === "POST") {
    await authenticated(request, env) || fail(401, "\u8BF7\u5148\u767B\u5F55\u3002");
    let values = validate(await readJSON(request)), id = crypto.randomUUID(), now2 = epoch2();
    return (await env.DB.prepare(`INSERT INTO bookmarks (id,title,url,description,group_name,tags_json,visibility,pinned,card_size,private_note,alternate_json,created_at,updated_at,display_order) SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,COALESCE((SELECT max(display_order) FROM bookmarks),0)+10 WHERE (SELECT count(*) FROM bookmarks) < ${MAX_BOOKMARKS} AND (SELECT COALESCE(sum(${storedBytes}),0) FROM bookmarks)+?<=${MAX_CATALOG_BYTES}`).bind(id, ...values, now2, now2, byteLen(values)).run()).meta.changes || fail(409, "\u4E66\u7B7E\u6570\u91CF\u6216\u5B58\u50A8\u5BB9\u91CF\u5DF2\u8FBE\u5230\u4E0A\u9650\u3002"), json({ id }, 201);
  }
  if (path.startsWith("/api/bookmarks/") && ["PUT", "DELETE"].includes(method)) {
    await authenticated(request, env) || fail(401, "\u8BF7\u5148\u767B\u5F55\u3002");
    let id = path.slice(15);
    !uuid.test(id) && !seedId.test(id) && fail(404, "\u6CA1\u6709\u627E\u5230\u8FD9\u6761\u4E66\u7B7E\u3002");
    let result;
    if (method === "PUT") {
      let values = validate(await readJSON(request));
      result = await env.DB.prepare(`UPDATE bookmarks SET display_order=CASE WHEN group_name<>? OR pinned<>? THEN COALESCE((SELECT max(display_order) FROM bookmarks),0)+10 ELSE display_order END,title=?,url=?,description=?,group_name=?,tags_json=?,visibility=?,pinned=?,card_size=?,private_note=?,alternate_json=?,updated_at=? WHERE id=? AND (SELECT COALESCE(sum(${storedBytes}),0) FROM bookmarks WHERE id<>?)+?<=${MAX_CATALOG_BYTES}`).bind(values[3], values[6], ...values, epoch2(), id, id, byteLen(values)).run(), !result.meta.changes && await env.DB.prepare("SELECT 1 FROM bookmarks WHERE id=?").bind(id).first() && fail(409, "\u4E66\u7B7E\u5DF2\u8FBE\u5230\u5B58\u50A8\u5BB9\u91CF\u4E0A\u9650\u3002");
    } else
      result = await env.DB.prepare("DELETE FROM bookmarks WHERE id = ?").bind(id).run();
    return result.meta.changes || fail(404, "\u6CA1\u6709\u627E\u5230\u8FD9\u6761\u4E66\u7B7E\u3002"), json({ id });
  }
  fail(404, "\u6CA1\u6709\u627E\u5230\u8FD9\u4E2A\u63A5\u53E3\u3002");
}
var worker_default = {
  async fetch(request, env) {
    try {
      let url = new URL(request.url), oidcRoute = ["/auth/oidc/start", "/auth/oidc/callback"].includes(url.pathname), apiRoute = url.pathname === "/api" || url.pathname.startsWith("/api/");
      if (oidcRoute || apiRoute || url.pathname === "/" && request.method === "GET" && url.search) {
        let settings = await readSettings(env.DB);
        if (env = effectiveEnv(env, settings), env[oidcGeneration] = settings.generation, oidcRoute) return await handleOIDC(request, env, { security, generation: settings.generation, createSession: (config) => createSession(env, url, config) });
        if (apiRoute) return await api(request, env, url, settings);
      }
      let param = passwordURLParam(env), credentialLanding = request.method === "GET" && url.pathname === "/" && url.searchParams.has(param);
      if (credentialLanding) {
        url.searchParams.delete(param);
        let headers2 = new Headers(request.headers);
        headers2.delete("If-None-Match"), headers2.delete("If-Modified-Since"), request = new Request(url, { headers: headers2 });
      }
      let asset = await env.ASSETS.fetch(request), headers = new Headers(asset.headers);
      for (let [key, value] of Object.entries(security)) headers.set(key, value);
      credentialLanding && headers.set("Cache-Control", "private, no-store");
      let response = new Response(asset.body, { status: asset.status, headers });
      return credentialLanding && asset.ok ? new HTMLRewriter().on("html", { element(el) {
        el.setAttribute("data-password-url-param", param);
      } }).transform(response) : response;
    } catch (err) {
      return err instanceof Problem ? json({ error: err.message }, err.status) : json({ error: "\u670D\u52A1\u6682\u65F6\u4E0D\u53EF\u7528\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" }, 503);
    }
  }
};

// waymark-assets:waymark:embedded-assets
var waymark_embedded_assets_default = { "/app.js": [`const landing=new URL(location.href);
const passwordURLParam=document.documentElement.dataset.passwordUrlParam;
let urlPassword;
if(passwordURLParam){
  const values=landing.searchParams.getAll(passwordURLParam);
  if(values.length===1&&values[0])urlPassword=values[0];
  landing.searchParams.delete(passwordURLParam);
  delete document.documentElement.dataset.passwordUrlParam;
  history.replaceState(null,'',landing.pathname+landing.search+landing.hash);
}
const $ = s => document.querySelector(s);
const list = $('#results'), views = $('#views'), groups = $('#groups'), tags = $('#tags'), search = $('#search');
const loadingTemplate=$('#loading-skeleton');
const mediaReduced=matchMedia('(prefers-reduced-motion: reduce)');
const feedbackAnimations=new Map();
function hasMotion(){return !mediaReduced.matches&&document.documentElement.dataset.motion!=='reduce';}
function feedback(element){
  if(!hasMotion()||!element?.animate)return;
  feedbackAnimations.get(element)?.cancel();
  const bounce=element.animate([{scale:'0.965'},{scale:'1.035',offset:0.56},{scale:'1'}],{duration:245,easing:'cubic-bezier(.2,.75,.25,1)'});
  feedbackAnimations.set(element,bounce);
  const clear=()=>{if(feedbackAnimations.get(element)===bounce)feedbackAnimations.delete(element);};
  bounce.onfinish=clear;bounce.oncancel=clear;
}
function clearMotion(){for(const animation of feedbackAnimations.values())animation.cancel();feedbackAnimations.clear();document.documentElement.classList.remove('motion-theme');}
mediaReduced.addEventListener('change',()=>{if(!hasMotion())clearMotion();});
function placeSkeleton(){if(!list.querySelector('.skeletons'))list.replaceChildren(loadingTemplate.content.cloneNode(true));}
placeSkeleton();
const loginDialog = $('#login-dialog'), loginForm = $('#login-form'), editDialog = $('#edit-dialog'), editForm = $('#edit-form');
const loginToggle = $('#login-toggle'), add = $('#add-top'), remove = $('#remove');
const toolsDialog=$('#tools-dialog'), moveDialog=$('#move-dialog'), addressDialog=$('#address-dialog'), moveForm=$('#move-form');
const runtimeDialog=$('#runtime-dialog'),runtimeForm=$('#runtime-form'),runtimeFields=$('#runtime-fields');
const networkNames={home:'\u5BB6\u4E2D / \u5185\u7F51',vpn:'VPN',other:'\u5176\u4ED6'};
let network='primary', orderMode=false, dragId=null, moving=null, importFile=null, importStamp=null, activeIndex=-1;
const addressFields=$('#alt-fields');
for(const [mode,label] of Object.entries(networkNames)){
  const row=document.createElement('fieldset');row.className='tool-section';const legend=document.createElement('legend');legend.textContent=label;row.append(legend);
  for(const [type,labelText,limit] of [['label','\u540D\u79F0\uFF08\u53EF\u7559\u7A7A\uFF09',32],['url','\u7F51\u5740',2000]]){
    const field=document.createElement('label');field.textContent=labelText;
    const input=document.createElement('input');input.name=\`alt-\${mode}-\${type}\`;input.maxLength=limit;if(type==='url')input.inputMode='url';field.append(input);row.append(field);
  }
  addressFields.append(row);
}
const paths = {
  search:'M21 21l-4.35-4.35 M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM2 12h20m-10-10a15 15 0 0 1 0 20 15 15 0 0 1 0-20z',
  lock:'M6 11h12v10H6z M8 11V7a4 4 0 0 1 8 0v4m-4 4v2',
  folder:'M3 6h7l2 2h9v11H3z',
  palette:'M12 3a9 9 0 1 0 0 18h1.1a1.9 1.9 0 0 0 1.4-3.2 1.3 1.3 0 0 1 1-2.2H18a3 3 0 0 0 3-3A9 9 0 0 0 12 3Zm-4 7h.1m3-3h.1m4 1h.1m2 3h.1',
  moon:'M20.8 14.5A9 9 0 0 1 9.5 3.2 9 9 0 1 0 20.8 14.5Z',
  sun:'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  menu:'M4 5h16 M4 12h16 M4 19h16',
  arrow:'M7 17 17 7M8 7h9v9',
  edit:'m4 15 11-11 5 5L9 20H4z M13 6l5 5',
  star:'m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z'
};
function icon(name,size=16) {
  const ns='http://www.w3.org/2000/svg';
  const s=document.createElementNS(ns,'svg'), p=document.createElementNS(ns,'path');
  for (const [k,v] of Object.entries({width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.65','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'})) s.setAttribute(k,v);
  p.setAttribute('d',paths[name]); s.append(p); return s;
}
$('#search-icon').replaceChildren(icon('search',17));
const el=(tag,cls,text)=>{const n=document.createElement(tag); if(cls)n.className=cls; if(text!==undefined)n.textContent=text; return n;};
const fold=v=>v.normalize('NFKC').toLowerCase();
const collator = new Intl.Collator('zh-CN',{numeric:true});
const state={items:[],auth:false,view:'all',group:null,tag:null,error:'',loaded:false,sso:false,ssoLabel:'SSO \u767B\u5F55',passwordEnabled:false};
let editing=null, version=0;
let broadcast;
try { broadcast = new BroadcastChannel('waymark-auth'); } catch {}
async function api(path,opts={}) {
  const init={credentials:'same-origin',cache:'no-store',method:opts.method||'GET'};
  if (opts.body) {init.headers={'Content-Type':'application/json'};init.body=JSON.stringify(opts.body);}
  const r=await fetch(\`/api/\${path}\`,init);
  const data=await r.json().catch(()=>({}));
  if(!r.ok){const e=new Error(data.error||'\u64CD\u4F5C\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002');e.status=r.status;throw e;}
  return data;
}
function clearPrivate(){
  version++; state.auth=false; state.items=state.items.filter(i=>i.visibility==='public');
  state.view='all'; state.group=null; state.tag=null;
  for(const d of [editDialog,toolsDialog,runtimeDialog,moveDialog,addressDialog])if(d.open)d.close();
  editForm.reset(); editing=null; moving=null; orderMode=false; network='primary'; resetImport(true); $('#address-list').replaceChildren();render();
}
async function load(){
  const id=++version;
  try{
    const data=await api('bookmarks'+location.search);
    if(id!==version)return;
    if(state.auth&&!data.authenticated) clearPrivate();
    state.items=data.bookmarks;state.auth=data.authenticated;state.error='';state.sso=data.ssoAvailable===true;state.ssoLabel=data.ssoLabel||'SSO \u767B\u5F55';state.passwordEnabled=data.passwordEnabled===true;
  } catch { if(id!==version)return; clearPrivate(); state.error='\u4E66\u7B7E\u6682\u65F6\u65E0\u6CD5\u52A0\u8F7D\u3002'; }
  state.loaded=true; render();
}
function button(className, text, pressed, handler, iconName, count) {
  const b=el('button',className);b.type='button';b.setAttribute('aria-pressed',String(pressed));
  if(iconName){const holder=el('span');holder.append(icon(iconName,15));b.append(holder);}
  b.append(el('span','',text)); if(count!==undefined)b.append(el('b','',count));
  b.addEventListener('click',()=>{handler();const active=b.parentElement?b:[...document.querySelectorAll(\`.\${className}\`)].find(q=>q.textContent===b.textContent);active?.focus({preventScroll:true});feedback(active);});return b;
}
function card(item){
  const box=el('article','card'), head=el('div','card-head');box.dataset.size=item.size||'normal';box.dataset.id=item.id;
  const badge=el('span','badge',Array.from(item.title)[0]?.toLocaleUpperCase() || '\xB7');
  badge.setAttribute('aria-hidden','true');
  badge.dataset.color=String([...item.title].reduce((n,c)=>n+c.codePointAt(0),0)%5);
  const title=el('div','card-title'), h=el('h3');
  const url=new URL(chosenAddress(item));
  const a=el('a','',item.title);a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';a.title=item.title;
  h.append(a);title.append(h,el('div','domain',url.host));head.append(badge,title);
  if(state.auth){
    const controls=el('div','card-controls');
    if(orderMode){
      box.draggable=true;a.tabIndex=-1;a.addEventListener('click',e=>e.preventDefault());
      box.addEventListener('dragstart',e=>{if(e.target!==box)return;dragId=item.id;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',item.id);});
      box.addEventListener('dragend',()=>{dragId=null;document.querySelectorAll('.is-over').forEach(n=>n.classList.remove('is-over'));});
      dropZone(box,item.group,item.id,item.pinned);
      const b=el('button','edit-button','\u79FB\u52A8');b.type='button';b.setAttribute('aria-label',\`\u79FB\u52A8 \${item.title}\`);b.addEventListener('click',()=>openMove(item));controls.append(b);
    }else{
      if(item.alternates?.length){const v=el('button','edit-button');v.type='button';v.setAttribute('aria-label',\`\u9009\u62E9 \${item.title} \u7684\u5730\u5740\`);v.title='\u9009\u62E9\u6253\u5F00\u5730\u5740';v.append(icon('menu',15));v.addEventListener('click',()=>openAddresses(item));controls.append(v);}
      const b=el('button','edit-button');b.type='button';b.setAttribute('aria-label',\`\u7F16\u8F91 \${item.title}\`);b.title=\`\u7F16\u8F91 \${item.title}\`;b.append(icon('edit',15));b.addEventListener('click',()=>openEditor(item));controls.append(b);
    }
    head.append(controls);
  }else{const arrow=el('span','open-arrow');arrow.append(icon('arrow',16));head.append(arrow);}
  box.append(head);
  if(item.description){const d=el('p','',item.description);d.title=item.description;box.append(d);}
  if(state.auth&&item.note){const note=el('p','private-note',item.note);note.title=item.note;box.append(note);}
  const meta=el('div','card-tail');
  if(item.visibility==='private'){const m=el('span','marker locked');m.append(icon('lock',10),document.createTextNode('\u79C1\u5BC6'));meta.append(m);}
  if(item.pinned){const m=el('span','marker locked');m.append(icon('star',10),document.createTextNode('\u7F6E\u9876'));meta.append(m);}
  for(const tag of item.tags.slice(0,4)){meta.append(el('span','marker',\`#\${tag}\`));}
  if(meta.children.length)box.append(meta);
  return box;
}
const countGroups=items=>{const map=new Map();for(const item of items)map.set(item.group,(map.get(item.group)||0)+1);return map;};
function render(){
  $('#sso-entry').hidden=!state.sso;$('#sso-entry').textContent=state.ssoLabel;$('#sso-hint').hidden=!(state.sso&&state.passwordEnabled);$('#password-field').hidden=!state.passwordEnabled;$('#password-submit').hidden=!state.passwordEnabled;loginForm.elements.password.disabled=!state.passwordEnabled;loginToggle.hidden=!(state.auth||state.passwordEnabled||state.sso);
  loginToggle.textContent=state.auth?'\u9000\u51FA\u767B\u5F55':'\u767B\u5F55'; add.hidden=!state.auth;$('#tools-toggle').hidden=!state.auth;$('#order-tip').hidden=!orderMode;list.classList.toggle('ordering',orderMode);search.disabled=orderMode;
  $('#access-label').textContent=state.auth?'\u5DF2\u767B\u5F55 \xB7 \u7BA1\u7406\u6A21\u5F0F':'\u516C\u5F00\u5BFC\u822A';
  const scope = state.view==='all'?state.items:state.items.filter(e=>e.visibility===state.view);
  const groupMap=countGroups(scope); const names=[...groupMap.keys()].sort(collator.compare);
  if(state.group!==null && !groupMap.has(state.group))state.group=null;
  const choices=[['all','\u5168\u90E8\u4E66\u7B7E','grid',state.items.length],['public','\u516C\u5F00\u4E66\u7B7E','globe',state.items.filter(v=>v.visibility==='public').length]];
  if(state.auth)choices.push(['private','\u79C1\u5BC6\u4E66\u7B7E','lock',state.items.filter(v=>v.visibility==='private').length]);
  views.replaceChildren(...choices.map(([key,name,ic,num])=>button('navitem',name,state.view===key&&state.group===null,()=>{state.view=key;state.group=null;state.tag=null;render();},ic,num)));
  groups.replaceChildren(...names.map(n=>button('navitem',n,state.group===n,()=>{state.group=state.group===n?null:n;state.tag=null;render();},'folder',groupMap.get(n))));
  const byGroup=state.group===null?scope:scope.filter(i=>i.group===state.group);
  const tagMap=new Map();for(const i of byGroup) for(const t of i.tags)if(!tagMap.has(fold(t)))tagMap.set(fold(t),t);
  if(state.tag!==null&&!tagMap.has(state.tag))state.tag=null;
  tags.replaceChildren(...(tagMap.size?[button('tag','\u5168\u90E8\u6807\u7B7E',state.tag===null,()=>{state.tag=null;render();})]:[]), ...[...tagMap].sort((a,b)=>collator.compare(a[1],b[1])).map(([key,t])=>button('tag',\`# \${t}\`,state.tag===key,()=>{state.tag=state.tag===key?null:key;render();})));
  const terms=fold(search.value.trim()).split(/\\s+/u).filter(Boolean);
  const matches=byGroup.filter(i=>{
    if(state.tag!==null&&!i.tags.some(t=>fold(t)===state.tag))return false;
    const hay=fold([i.title,i.url,i.description,i.group,...i.tags].join(' '));return terms.every(t=>hay.includes(t));
  });
  matches.sort((a,b)=>terms.length?rank(b,terms)-rank(a,terms):0);
  $('#results-title').textContent=state.group||choices.find(v=>v[0]===state.view)?.[1]||'\u5168\u90E8\u4E66\u7B7E';
  $('#results-count').textContent=state.loaded&&!state.error?\`\${matches.length} \u4E2A\u94FE\u63A5\`:'';
  list.setAttribute('aria-busy',String(!state.loaded));
  if(!state.loaded){placeSkeleton();return;}
  if(state.error){const p=el('div','empty',state.error+' '), b=el('button','button','\u91CD\u8BD5');b.addEventListener('click',load);p.append(b);list.replaceChildren(p);return;}
  if(!matches.length){list.replaceChildren(el('p','empty',terms.length||state.tag?'\u6CA1\u6709\u5339\u914D\u7684\u4E66\u7B7E\u3002\u8BD5\u8BD5\u6362\u4E2A\u5173\u952E\u8BCD\u6216\u6807\u7B7E\u3002':state.view==='private'?'\u8FD8\u6CA1\u6709\u79C1\u5BC6\u4E66\u7B7E\u3002\u53EF\u4EE5\u4ECE\u300C\u6DFB\u52A0\u4E66\u7B7E\u300D\u5F00\u59CB\u3002':'\u8FD9\u4E2A\u5206\u7EC4\u8FD8\u6CA1\u6709\u4E66\u7B7E\u3002'));return;}
  if(terms.length){const grid=el('div','grid');grid.append(...matches.map(card));list.replaceChildren(grid);paintActive();return;}
  const byName=new Map();for(const i of matches){if(!byName.has(i.group))byName.set(i.group,[]);byName.get(i.group).push(i);}
  list.replaceChildren(...[...byName].sort((a,b)=>collator.compare(a[0],b[0])).map(([name,items])=>{
    const section=el('section','group-block'), title=el('h3','group-head');title.append(icon('folder',15),el('span','',name));
    if(orderMode)dropZone(title,name,null);
    const grid=el('div','grid');grid.append(...items.map(card));section.append(title,grid);return section;
  }));
}
function rank(item,terms){
  const name=fold(item.title), labels=item.tags.map(fold), group=fold(item.group), host=fold(new URL(item.url).hostname);
  return Number(name===terms.join(' '))*100+terms.reduce((n,t)=>n+(name.startsWith(t)?18:labels.includes(t)?14:name.includes(t)?9:host.includes(t)?5:group.includes(t)?3:1),0);
}
const searchCards=()=>[...list.querySelectorAll('.card')];
function paintActive(scroll=false){
  const cards=searchCards();if(activeIndex>=cards.length)activeIndex=cards.length-1;
  cards.forEach((x,i)=>{x.classList.toggle('keyboard-active',i===activeIndex);if(i===activeIndex&&scroll)x.scrollIntoView({block:'nearest'});});
}
search.addEventListener('input',()=>{activeIndex=search.value.trim()?0:-1;render();});
search.addEventListener('keydown',e=>{
  if(e.isComposing || e.ctrlKey || e.metaKey || e.altKey)return;
  if(e.key==='Escape'){e.preventDefault();search.value='';activeIndex=-1;render();return;}
  if(!search.value.trim())return;
  const cards=searchCards();if(!cards.length)return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();activeIndex=(activeIndex+(e.key==='ArrowDown'?1:-1)+cards.length)%cards.length;paintActive(true);
  }else if(e.key==='Enter'){
    e.preventDefault();cards[Math.max(activeIndex,0)].querySelector('a')?.click();
  }
});
window.addEventListener('keydown', e=>{if(e.key==='/'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.target.closest?.('input,textarea,select,button,[contenteditable]')&&!document.querySelector('dialog[open]')&&!orderMode){e.preventDefault();search.focus();}});
const theme=$('#theme'), appearanceDialog=$('#theme-dialog'), packOptions=$('#pack-options'), modeOptions=$('#mode-options');
const modeNames={auto:'\u8DDF\u968F\u7CFB\u7EDF',light:'\u6D45\u8272',dark:'\u6DF1\u8272'};
const registry=window.WaymarkThemes, motionSwitch=$('#reduce-motion');
let themeMotionTimer;
function applyAppearance(key,value){
  const root=document.documentElement;
  if(root.dataset[key]===value)return;
  if(hasMotion()){
    root.classList.add('motion-theme');
    // Establish the previous colors before changing tokens so CSS can interpolate them.
    getComputedStyle(document.body).backgroundColor;
    clearTimeout(themeMotionTimer);themeMotionTimer=setTimeout(()=>root.classList.remove('motion-theme'),420);
  }
  root.dataset[key]=value;paintAppearance(true);
}
function markReduced(){motionSwitch.checked=document.documentElement.dataset.motion==='reduce';}
motionSwitch.addEventListener('change',()=>{
  const root=document.documentElement;
  if(motionSwitch.checked){root.dataset.motion='reduce';clearMotion();}else delete root.dataset.motion;
  try{localStorage.setItem('waymark-reduced-motion',motionSwitch.checked?'yes':'no');}catch{}
});
function paintAppearance(save=false){
  const root=document.documentElement;
  const entry=registry.apply(root.dataset.themePack,root.dataset.theme,save);
  const artwork=$('.hero-art');if(artwork.getAttribute('src')!==entry.hero)artwork.src=entry.hero;
  theme.title=\`\u5916\u89C2\u8BBE\u7F6E \xB7 \${entry.name} \xB7 \${modeNames[root.dataset.theme]}\`;
  for(const radio of packOptions.querySelectorAll('input'))radio.checked=radio.value===entry.id;
  for(const radio of modeOptions.querySelectorAll('input'))radio.checked=radio.value===root.dataset.theme;
}
for(const entry of registry.catalog){
  const label=el('label','pack-choice'), input=el('input');input.type='radio';input.name='theme-pack';input.value=entry.id;
  const tile=el('span','pack-tile');tile.dataset.themePack=entry.id;tile.dataset.theme='light';
  const swatch=el('span','pack-swatch');swatch.setAttribute('aria-hidden','true');swatch.append(el('i'),el('i'),el('i'));
  const text=el('span','pack-label');text.append(el('strong','',entry.name),el('small','',entry.description));
  tile.append(swatch,text);label.append(input,tile);packOptions.append(label);
}
theme.replaceChildren(icon('palette',18));paintAppearance();
theme.addEventListener('click',()=>{paintAppearance();markReduced();appearanceDialog.showModal();});
packOptions.addEventListener('change',e=>{if(e.target.name==='theme-pack')applyAppearance('themePack',e.target.value);});
modeOptions.addEventListener('change',e=>{if(e.target.name==='color-mode')applyAppearance('theme',e.target.value);});
document.addEventListener('click',e=>{const b=e.target.closest('button:not(.tag):not(.navitem),#sso-entry');if(b&&!b.disabled)feedback(b);});
let toastTimer;
function say(text){const t=$('#toast');t.textContent=text;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{t.hidden=true;t.textContent='';},3000);}
function error(form,text=''){const p=form.querySelector('.error');p.textContent=text;p.hidden=!text;}
for(const d of [loginDialog,editDialog,toolsDialog,runtimeDialog,moveDialog,addressDialog,appearanceDialog]) d.querySelector('.close').addEventListener('click',()=>d.close());
loginDialog.addEventListener('close',()=>loginForm.reset());
editDialog.addEventListener('close',()=>{editForm.reset();editForm.querySelector('details').open=false;editing=null;});
addressDialog.addEventListener('close',()=>$('#address-list').replaceChildren());
toolsDialog.addEventListener('close',()=>resetImport(true));
moveDialog.addEventListener('close',()=>{moving=null;moveForm.reset();});
loginToggle.addEventListener('click',async()=>{
  if(!state.auth){error(loginForm);loginDialog.showModal();(state.sso?$('#sso-entry'):loginForm.elements.password).focus();return;}
  loginToggle.disabled=true;
  try{await api('logout',{method:'POST'});clearPrivate();broadcast?.postMessage('changed');await load();say(state.sso?'\u5DF2\u9000\u51FA\u8DEF\u6807\u3002\u5355\u70B9\u767B\u5F55\u670D\u52A1\u7684\u4F1A\u8BDD\u672A\u9000\u51FA\u3002':'\u5DF2\u9000\u51FA\u767B\u5F55\u3002');}catch(e){say(e.message);}finally{loginToggle.disabled=false;}
});
loginForm.addEventListener('submit',async e=>{
  e.preventDefault();if(!state.passwordEnabled)return;const submit=loginForm.querySelector('[type=submit]');submit.disabled=true;error(loginForm);
  try{await api('login'+location.search,{method:'POST',body:{password:loginForm.elements.password.value}});loginDialog.close();await load();broadcast?.postMessage('changed');say('\u5DF2\u767B\u5F55\u3002');}
  catch(e){error(loginForm,e.message);loginForm.elements.password.select();}finally{submit.disabled=false;}
});
function visibilityHint(){const isPublic=editForm.elements.visibility.value==='public';$('#visibility-hint').textContent=isPublic?'\u6240\u6709\u8BBF\u5BA2\u90FD\u80FD\u770B\u5230\u8FD9\u6761\u4E66\u7B7E\u3002':'\u53EA\u6709\u767B\u5F55\u540E\u624D\u80FD\u770B\u5230\u8FD9\u6761\u4E66\u7B7E\u3002';}
function openEditor(item){
  if(!state.auth)return;
  editing=item??null;error(editForm);editForm.reset();
  $('#edit-title').textContent=editing?'\u7F16\u8F91\u4E66\u7B7E':'\u6DFB\u52A0\u4E66\u7B7E';
  remove.hidden=!editing;
  $('#group-options').replaceChildren(...[...countGroups(state.items).keys()].sort(collator.compare).map(v=>{const o=el('option');o.value=v;return o;}));
  for(const [k,v] of Object.entries({title:item?.title??'',url:item?.url??'',description:item?.description??'',group:item?.group??state.group??'',tags:item?.tags.join(', ')??'',visibility:item?.visibility??'private'}))editForm.elements[k].value=v;
  editForm.elements.pinned.checked=!!item?.pinned;editForm.elements.size.value=item?.size||'normal';editForm.elements.note.value=item?.note||'';
  for(const alt of item?.alternates||[]){editForm.elements[\`alt-\${alt.mode}-label\`].value=alt.label;editForm.elements[\`alt-\${alt.mode}-url\`].value=alt.url;}
  editForm.querySelector('details').open=!!(item?.note||item?.alternates?.length);
  visibilityHint();editDialog.showModal();
}
add.addEventListener('click',()=>openEditor());editForm.elements.visibility.addEventListener('change',visibilityHint);
async function handleEditError(e){if(e.status===401){clearPrivate();await load();say('\u767B\u5F55\u5DF2\u8FC7\u671F\u3002\u8BF7\u91CD\u65B0\u767B\u5F55\u3002');}else error(editForm,e.message);}
editForm.addEventListener('submit',async e=>{
  e.preventDefault();error(editForm);
  const fields=editForm.elements;const body={...Object.fromEntries(['title','url','description','group','visibility'].map(k=>[k,fields[k].value])),tags:fields.tags.value.split(/[,\uFF0C]/u).map(t=>t.trim()).filter(Boolean),pinned:fields.pinned.checked};
  body.size=fields.size.value;body.note=fields.note.value;
  body.alternates=Object.entries(networkNames).flatMap(([mode,label])=>{const url=fields[\`alt-\${mode}-url\`].value.trim();const name=fields[\`alt-\${mode}-label\`].value.trim();return url?[{mode,label:name||label,url}]:[];});
  if(body.visibility==='public'&&editing?.visibility!=='public'&&!confirm('\u8FD9\u6761\u4E66\u7B7E\u7684\u540D\u79F0\u3001\u7F51\u5740\u3001\u7B80\u4ECB\u3001\u5206\u7EC4\u548C\u6807\u7B7E\u5C06\u5BF9\u6240\u6709\u8BBF\u5BA2\u53EF\u89C1\u3002\u7EE7\u7EED\u516C\u5F00\uFF1F'))return;
  const id=editing?.id, submit=editForm.querySelector('[type=submit]');submit.disabled=true;remove.disabled=true;
  try{
    await api(id?\`bookmarks/\${id}\`:'bookmarks',{method:id?'PUT':'POST',body});
    editDialog.close(); state.view=body.visibility==='private'?'private':'all'; state.group=body.group.trim().normalize('NFC');state.tag=null;search.value='';
    await load();say(id?'\u5DF2\u4FDD\u5B58\u4FEE\u6539\u3002':'\u5DF2\u6DFB\u52A0\u4E66\u7B7E\u3002');
  }catch(e){await handleEditError(e);}finally{submit.disabled=false;remove.disabled=false;}
});
remove.addEventListener('click',async()=>{
  if(!editing||!confirm('\u5220\u9664\u8FD9\u6761\u4E66\u7B7E\uFF1F\u6B64\u64CD\u4F5C\u65E0\u6CD5\u64A4\u9500\u3002'))return;
  const submit=editForm.querySelector('[type=submit]');remove.disabled=true;submit.disabled=true;error(editForm);
  try{await api(\`bookmarks/\${editing.id}\`,{method:'DELETE'});editDialog.close();await load();say('\u5DF2\u5220\u9664\u4E66\u7B7E\u3002');}
  catch(e){await handleEditError(e);}finally{remove.disabled=false;submit.disabled=false;}
});
function chosenAddress(item){return state.auth&&network!=='primary'?item.alternates?.find(a=>a.mode===network)?.url||item.url:item.url;}
function openAddresses(item){
  if(!state.auth)return;
  $('#address-title').textContent=item.title;
  $('#address-list').replaceChildren(...[{label:'\u4E3B\u5730\u5740',url:item.url},...(item.alternates||[])].map(({label,url})=>{
    const a=el('a','button',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.append(el('small','',new URL(url).host));return a;
  }));
  addressDialog.showModal();
}
function dropZone(node,group,beforeId,pinned){
  const valid=()=>dragId&&dragId!==beforeId&&(!beforeId||state.items.find(i=>i.id===dragId)?.pinned===pinned);
  node.addEventListener('dragover',e=>{if(valid()){e.preventDefault();node.classList.add('is-over');e.dataTransfer.dropEffect='move';}});
  node.addEventListener('dragleave',e=>{if(!node.contains(e.relatedTarget))node.classList.remove('is-over');});
  node.addEventListener('drop',async e=>{if(!valid())return;e.preventDefault();e.stopPropagation();node.classList.remove('is-over');const id=dragId;dragId=null;try{await submitMove(id,group,beforeId);say('\u987A\u5E8F\u5DF2\u4FDD\u5B58\u3002');}catch(err){say(err.message);}});
}
async function submitMove(id,group,beforeId){await api('order',{method:'POST',body:{id,group,beforeId}});await load();}
function movePeers(item){return state.items.filter(i=>i.group===item.group&&i.pinned===item.pinned);}
function openMove(item){
  if(!state.auth)return;
  moving=item;error(moveForm);$('#move-name').textContent=item.title;
  const peers=movePeers(item), index=peers.findIndex(i=>i.id===item.id);
  $('#move-up').disabled=index<=0;$('#move-down').disabled=index===peers.length-1;
  $('#group-options').replaceChildren(...[...countGroups(state.items).keys()].sort(collator.compare).map(v=>{const o=el('option');o.value=v;return o;}));
  moveForm.elements.group.value=item.group;moveDialog.showModal();
}
async function shiftMove(direction){
  if(!moving)return;
  const item=moving, peers=movePeers(item), index=peers.findIndex(i=>i.id===item.id);
  const target=direction===-1?peers[index-1]?.id:peers[index+2]?.id;
  try{await submitMove(item.id,item.group,target||null);moveDialog.close();say('\u987A\u5E8F\u5DF2\u4FDD\u5B58\u3002');}catch(e){error(moveForm,e.message);}
}
$('#move-up').addEventListener('click',()=>shiftMove(-1));$('#move-down').addEventListener('click',()=>shiftMove(1));
moveForm.addEventListener('submit',async e=>{
  e.preventDefault();if(!moving)return;
  try{await submitMove(moving.id,moveForm.elements.group.value,null);moveDialog.close();say('\u4E66\u7B7E\u5DF2\u79FB\u52A8\u3002');}catch(err){error(moveForm,err.message);}
});
function stopOrder(){orderMode=false;dragId=null;render();}
$('#order-done').addEventListener('click',stopOrder);
const runtimeLabels={
  OIDC_ISSUER:'\u516C\u5F00\u7B7E\u53D1\u65B9',OIDC_INTERNAL_BASE:'Worker \u8BBF\u95EE\u7684\u57FA\u5740',OIDC_CLIENT_ID:'\u5BA2\u6237\u7AEF ID',OIDC_CLIENT_SECRET:'\u5BA2\u6237\u7AEF\u5BC6\u94A5',OIDC_OWNER_SUB:'\u7BA1\u7406\u5458\u7528\u6237 ID\uFF08sub\uFF09',OIDC_LABEL:'SSO \u6309\u94AE\u6587\u5B57',
  OIDC_AUTHORIZATION_ENDPOINT:'\u5907\u7528\u6388\u6743\u7AEF\u70B9',OIDC_TOKEN_ENDPOINT:'\u5907\u7528 Token \u7AEF\u70B9',OIDC_JWKS_URI:'\u5907\u7528 JWKS \u7AEF\u70B9',
  PASSWORD_LOGIN_MODE:'\u5BC6\u7801\u8868\u5355\u6A21\u5F0F',PASSWORD_LOGIN_QUERY_PARAM:'\u7D27\u6025\u8868\u5355\u53C2\u6570\u540D',PASSWORD_URL_LOGIN_ENABLED:'\u5E26\u5BC6\u7801\u7684\u7F51\u5740\u76F4\u767B',PASSWORD_URL_LOGIN_QUERY_PARAM:'\u7F51\u5740\u76F4\u767B\u53C2\u6570\u540D'
};
const modeLabels={visible:'\u59CB\u7EC8\u663E\u793A',emergency:'\u4EC5\u7D27\u6025\u5165\u53E3\u663E\u793A',off:'\u5173\u95ED'};
const runtimeChoices={PASSWORD_LOGIN_MODE:modeLabels,PASSWORD_URL_LOGIN_ENABLED:{false:'\u5173\u95ED',true:'\u5F00\u542F'}};
let runtimeRevision,runtimeLoad=0;
const runtimeSave=runtimeForm.querySelector('[type=submit]');
const runtimeStatus=$('#runtime-status');
function selectFrom(choices,value){
  const select=el('select');
  for(const [key,label] of Object.entries(choices)){const option=el('option','',label);option.value=key;select.append(option);}
  select.value=value;return select;
}
function renderRuntime({revision,fields,effectivePasswordMode}){
  runtimeRevision=revision;
  runtimeStatus.textContent=\`\u5F53\u524D\u5BC6\u7801\u8868\u5355\uFF1A\${modeLabels[effectivePasswordMode]}\u3002\`;
  for(const [title,prefix,help] of [
    ['\u5355\u70B9\u767B\u5F55','OIDC_', '\u5730\u5740\u987B\u4F7F\u7528 HTTPS\u3002\u5907\u7528\u7AEF\u70B9\u4EC5\u5728\u53D1\u73B0\u8BF7\u6C42\u5931\u8D25\u65F6\u4F7F\u7528\uFF1B\u53EA\u586B\u4F60\u4FE1\u4EFB\u7684\u670D\u52A1\u5730\u5740\u3002\u5BC6\u94A5\u4FDD\u5B58\u540E\u4E0D\u4F1A\u56DE\u663E\u3002\u4FEE\u6539 SSO \u65F6\u8BF7\u4FDD\u7559 Worker \u7684\u7BA1\u7406\u5BC6\u7801\u6821\u9A8C\u503C\u3002'],
    ['\u5BC6\u7801\u767B\u5F55','PASSWORD_', '\u7F51\u5740\u76F4\u767B\u9ED8\u8BA4\u5173\u95ED\u3002\u6253\u5F00\u540E\uFF0C\u5BC6\u7801\u4ECD\u53EF\u80FD\u7559\u5728\u9996\u6B21\u8BF7\u6C42\u7684\u670D\u52A1\u5668\u6216\u4EE3\u7406\u8BB0\u5F55\u4E2D\u3002\u7BA1\u7406\u5BC6\u7801\u6821\u9A8C\u503C\u53EA\u80FD\u5728 Worker \u4E2D\u66F4\u6539\u3002']
  ]){
    const group=el('fieldset','runtime-group');group.append(el('legend','',title),el('p','hint',help));
    for(const [key,label] of Object.entries(runtimeLabels).filter(([key])=>key.startsWith(prefix))){
      const current=fields[key],secret=key==='OIDC_CLIENT_SECRET',row=el('div','runtime-row');
      row.dataset.key=key;
      const value=el('span','runtime-value',secret?(current.configured?'\u5DF2\u8BBE\u7F6E':'\u672A\u8BBE\u7F6E'):(runtimeChoices[key]?.[current.value]??(current.value||'\u672A\u8BBE\u7F6E')));
      const summary=el('div','runtime-label');summary.append(el('strong','',label),el('small','',current.source==='page'?'\u9875\u9762\u8BBE\u7F6E':'\u73AF\u5883\u9ED8\u8BA4'),value);
      const action=selectFrom({keep:'\u4E0D\u66F4\u6539',set:secret?'\u66FF\u6362\u5BC6\u94A5':'\u8BBE\u4E3A\u9875\u9762\u503C',...(secret?{clear:'\u6E05\u7A7A\u5BC6\u94A5\u5E76\u505C\u7528 SSO'}:{}),...(current.source==='page'?{env:'\u6539\u7528\u73AF\u5883\u9ED8\u8BA4'}:{})},'keep');
      action.dataset.action='';action.setAttribute('aria-label',\`\${label}\u64CD\u4F5C\`);
      const input=runtimeChoices[key]?selectFrom(runtimeChoices[key],current.value):el('input');
      input.dataset.value='';input.setAttribute('aria-label',\`\${label}\u65B0\u503C\`);
      if(!runtimeChoices[key]){
        input.type=secret?'password':/ISSUER|BASE|ENDPOINT|URI/.test(key)?'url':'text';
        input.maxLength=4095;input.spellcheck=false;input.autocomplete=secret?'new-password':'off';
        if(!secret)input.value=current.value;
      }
      input.hidden=true;input.disabled=true;
      action.addEventListener('change',()=>{
        const show=action.value==='set';input.hidden=!show;input.disabled=!show;input.required=show&&secret;
        if(secret&&!show)input.value='';
        runtimeSave.disabled=![...runtimeFields.querySelectorAll('[data-action]')].some(item=>item.value!=='keep');
      });
      row.append(summary,action,input);group.append(row);
    }
    runtimeFields.append(group);
  }
}
$('#runtime-settings-open').addEventListener('click',async()=>{
  toolsDialog.close();error(runtimeForm);runtimeFields.inert=false;runtimeFields.replaceChildren();runtimeStatus.textContent='\u6B63\u5728\u8BFB\u53D6\u8BBE\u7F6E\u2026';runtimeSave.disabled=true;
  const id=++runtimeLoad;runtimeDialog.showModal();
  try{const data=await api('admin/settings');if(runtimeDialog.open&&id===runtimeLoad)renderRuntime(data);}
  catch(e){if(runtimeDialog.open&&id===runtimeLoad){runtimeStatus.textContent='';error(runtimeForm,e.message);}}
});
runtimeDialog.addEventListener('close',()=>{if(!runtimeDialog.open){runtimeLoad++;runtimeFields.replaceChildren();}});
runtimeForm.addEventListener('submit',async e=>{
  e.preventDefault();if(runtimeSave.disabled)return;
  const changes={};
  for(const row of runtimeFields.querySelectorAll('[data-key]')){
    const action=row.querySelector('[data-action]').value;
    if(action!=='keep')changes[row.dataset.key]=action==='env'?null:action==='clear'?'':row.querySelector('[data-value]').value;
  }
  runtimeSave.disabled=true;runtimeFields.inert=true;error(runtimeForm);const id=runtimeLoad;
  try{
    const result=await api('admin/settings',{method:'PUT',body:{revision:runtimeRevision,changes}});
    if(runtimeDialog.open&&id===runtimeLoad)runtimeDialog.close();
    await load();broadcast?.postMessage('changed');
    say(result.reverify?'\u5DF2\u4FDD\u5B58\u3002\u8BF7\u91CD\u65B0\u5B8C\u6210\u4E00\u6B21 SSO \u767B\u5F55\u9A8C\u8BC1\u3002':'\u5DF2\u4FDD\u5B58\u767B\u5F55\u8BBE\u7F6E\u3002');
  }catch(e){if(runtimeDialog.open&&id===runtimeLoad){error(runtimeForm,e.message);runtimeFields.inert=false;runtimeSave.disabled=false;}}
});

$('#start-order').addEventListener('click',()=>{toolsDialog.close();orderMode=true;state.view='all';state.group=null;state.tag=null;search.value='';activeIndex=-1;render();});
$('#tools-toggle').addEventListener('click',()=>{error(toolsDialog);$('#address-choice').value=network;toolsDialog.showModal();});
$('#address-choice').addEventListener('change',e=>{network=e.target.value;render();});
const importInput=$('#import-file'), preserve=$('#import-public'), previewBox=$('#import-summary'), confirmImport=$('#import-commit');
function resetImport(clearFile=false){importFile=null;importStamp=null;previewBox.hidden=true;previewBox.replaceChildren();confirmImport.hidden=true;if(clearFile){importInput.value='';preserve.checked=false;}}
importInput.addEventListener('change',()=>resetImport());preserve.addEventListener('change',()=>resetImport());
async function download(full){
  error(toolsDialog);
  if(full&&!confirm('\u5B8C\u6574\u5907\u4EFD\u5305\u542B\u79C1\u5BC6\u7F51\u5740\u3001\u5907\u6CE8\u548C\u5907\u7528\u7F51\u5740\u3002\u8BF7\u53EA\u4FDD\u5B58\u5728\u81EA\u5DF1\u53EF\u8BBF\u95EE\u7684\u4F4D\u7F6E\uFF0C\u7EE7\u7EED\uFF1F'))return;
  try{
    const data=await api(\`export\${full?'?scope=owner':''}\`);const blob=new Blob([JSON.stringify(data)+'\\n'],{type:'application/json'});
    const url=URL.createObjectURL(blob), a=el('a');a.href=url;a.download=\`waymark-\${full?'backup':'public'}.json\`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
  }catch(e){error(toolsDialog,e.message);}
}
$('#export-public').addEventListener('click',()=>download(false));$('#export-owner').addEventListener('click',()=>download(true));
$('#import-preview').addEventListener('click',async e=>{
  resetImport();error(toolsDialog);if(!importInput.files.length){error(toolsDialog,'\u8BF7\u5148\u9009\u62E9 JSON \u6587\u4EF6\u3002');return;}
  const file=importInput.files[0];if(file.size>1400000){error(toolsDialog,'\u6587\u4EF6\u8FC7\u5927\uFF08\u6700\u591A 1.4 MB\uFF09\u3002');return;}
  const preservePublic=preserve.checked;e.target.disabled=true;
  try{
    const data=JSON.parse(await file.text());
    const {stamp,accepted,duplicates,invalid,items}=await api('import/preview',{method:'POST',body:{data,preservePublic}});
    if(!toolsDialog.open||importInput.files[0]!==file||preserve.checked!==preservePublic)return;
    importFile={data,preservePublic};importStamp=stamp;previewBox.hidden=false;
    previewBox.append(el('p','import-row',\`\u53EF\u5BFC\u5165 \${accepted} \u6761 \xB7 \u8DF3\u8FC7\u91CD\u590D \${duplicates.length} \u6761 \xB7 \u683C\u5F0F\u9519\u8BEF \${invalid.length} \u6761\`));
    for(const x of items){const row=el('div','import-row');row.append(el('strong','',x.title),el('span','',\` \xB7 \${x.group} \xB7 \${x.visibility==='private'?'\u79C1\u5BC6':'\u516C\u5F00'}\`));previewBox.append(row);}
    for(const bad of invalid.slice(0,8))previewBox.append(el('p','import-row',\`\u7B2C \${bad.row} \u6761\uFF1A\${bad.error}\`));
    if(!invalid.length&&accepted)confirmImport.hidden=false;
    if(invalid.length)previewBox.append(el('p','hint','\u8BF7\u5148\u4FEE\u6B63\u9519\u8BEF\u6761\u76EE\uFF0C\u786E\u8BA4\u6309\u94AE\u624D\u4F1A\u51FA\u73B0\u3002'));
  }catch(err){error(toolsDialog,err instanceof SyntaxError?'JSON \u6587\u4EF6\u683C\u5F0F\u4E0D\u6B63\u786E\u3002':err.message);}finally{e.target.disabled=false;}
});
confirmImport.addEventListener('click',async()=>{
  if(!importFile||!importStamp)return;
  if(importFile.preservePublic&&!confirm('\u4FDD\u7559\u6587\u4EF6\u4E2D\u7684\u516C\u5F00\u6807\u8BB0\u3002\u516C\u5F00\u4E66\u7B7E\u4F1A\u5BF9\u6240\u6709\u8BBF\u5BA2\u53EF\u89C1\uFF0C\u7EE7\u7EED\uFF1F'))return;
  confirmImport.disabled=true;error(toolsDialog);
  try{const {added}=await api('import/commit',{method:'POST',body:{...importFile,stamp:importStamp}});resetImport(true);await load();say(\`\u5DF2\u5BFC\u5165 \${added} \u6761\u4E66\u7B7E\u3002\`);}
  catch(e){resetImport();error(toolsDialog,e.message);}finally{confirmImport.disabled=false;}
});
if(broadcast)broadcast.onmessage=()=>{clearPrivate();load();};
window.addEventListener('pagehide',()=>{if(state.auth)clearPrivate();});
window.addEventListener('pageshow',e=>{if(e.persisted)load();});
async function start(){
  if(landing.searchParams.get('sso')==='unavailable'){landing.searchParams.delete('sso');history.replaceState(null,'',landing.pathname+landing.search+landing.hash);say('\u5355\u70B9\u767B\u5F55\u672A\u5B8C\u6210\u3002\u8BF7\u786E\u8BA4\u4F7F\u7528\u8DEF\u6807\u7BA1\u7406\u5458\u7684\u8D26\u53F7\uFF0C\u518D\u91CD\u8BD5\u3002');}
  if(urlPassword!==undefined){
    try{
      const login=api('login',{method:'POST',body:{password:urlPassword,fromURL:true}});
      urlPassword=undefined;
      await login;
      broadcast?.postMessage('changed');say('\u5DF2\u767B\u5F55\u3002');
    }catch(e){say(e.message);}
  }
  await load();
}
start();
`, "text/javascript; charset=utf-8", '"7d4cb5b6dde6a7061d2b1a799000b336ab5f35bca183ade99c90b062fa9fc183"'], "/github-mark.svg": ['<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656"/></svg>', "image/svg+xml; charset=utf-8", '"7421820090b50ac79d7c2bf7c951a433d7098a8a9c474809207bdd45f62d9d46"'], "/icon.svg": [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="12" fill="#294f3d"/><path fill="#ddec9e" d="m20 6 3.65 10.35L34 20l-10.35 3.65L20 34l-3.65-10.35L6 20l10.35-3.65z"/><circle cx="20" cy="20" r="2" fill="#294f3d"/></svg>
`, "image/svg+xml; charset=utf-8", '"e787a4f2e449d19594abf90c671bb724bf3db137a66fc0317d8066065579bc67"'], "/index.html": [`<!doctype html>
<html lang="zh-CN" data-theme-pack="forest" data-theme="auto">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="\u8DEF\u6807\uFF0C\u4E00\u5904\u7B80\u6D01\u7684\u4E66\u7B7E\u5BFC\u822A\u3002\u6309\u5206\u7EC4\u3001\u6807\u7B7E\u6216\u641C\u7D22\u627E\u5230\u5E38\u7528\u7F51\u7AD9\u3002">
<title>\u8DEF\u6807 \xB7 \u4E66\u7B7E\u5BFC\u822A</title>
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/themes/forest.css">
<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/themes/dawn.css">
<link rel="stylesheet" href="/motion.css">
<script src="/themes/registry.js"><\/script>
<script type="module" src="/app.js"><\/script>
</head>
<body>
<header class="topbar"><div class="topinner">
  <a class="brand" href="/" aria-label="\u8DEF\u6807\u9996\u9875"><img width="34" height="34" src="/icon.svg" alt=""><span>\u8DEF\u6807<small>WAYMARK</small></span></a>
  <div class="topactions">
    <button id="theme" class="iconbutton" type="button" aria-label="\u5916\u89C2\u8BBE\u7F6E" title="\u5916\u89C2\u8BBE\u7F6E" aria-haspopup="dialog"></button>
    <button id="login-toggle" class="button quiet" type="button">\u767B\u5F55</button>
    <button id="tools-toggle" class="button quiet" type="button" hidden>\u7BA1\u7406</button>
    <button id="add-top" class="button primary" type="button" hidden>\uFF0B \u6DFB\u52A0\u4E66\u7B7E</button>
  </div>
</div></header>
<div class="shell">
  <aside class="sidebar" aria-label="\u5206\u7EC4\u548C\u53EF\u89C1\u8303\u56F4">
    <div class="section-label">\u6D4F\u89C8</div>
    <nav id="views" aria-label="\u53EF\u89C1\u8303\u56F4"></nav>
    <div class="separator"></div>
    <div class="section-label">\u5206\u7EC4</div>
    <nav id="groups" aria-label="\u4E66\u7B7E\u5206\u7EC4"></nav>
    <div class="sidebar-foot"><span class="status-dot"></span><span id="access-label">\u516C\u5F00\u5BFC\u822A</span></div>
  </aside>
  <main id="main">
    <section class="hero" aria-labelledby="title">
      <img aria-hidden="true" class="hero-art" src="/orbit.svg" alt="" width="372" height="225">
      <div class="hero-content"><div class="eyebrow"><span></span> WAYMARK \uFF0F BOOKMARKS</div>
      <h1 id="title">\u5E38\u7528\u7F51\u7AD9\uFF0C\u968F\u624B\u53EF\u8FBE\u3002</h1>
      <p>\u628A\u559C\u6B22\u7684\u94FE\u63A5\u653E\u5728\u4E00\u8D77\u3002\u9700\u8981\u65F6\uFF0C\u641C\u4E00\u4E0B\u5C31\u80FD\u627E\u5230\u3002</p>
      <label class="search" for="search"><span id="search-icon" aria-hidden="true"></span><input id="search" type="search" placeholder="\u641C\u7D22\u7AD9\u540D\u3001\u7F51\u5740\u3001\u5206\u7EC4\u6216\u6807\u7B7E" autocomplete="off" enterkeyhint="search" aria-describedby="search-keys"><span id="search-keys" class="sr-only">\u8F93\u5165\u540E\u53EF\u7528\u65B9\u5411\u952E\u9009\u62E9\uFF0C\u56DE\u8F66\u6253\u5F00\uFF0CEsc \u6E05\u7A7A\u3002</span><kbd aria-hidden="true">/</kbd></label></div>
    </section>
    <section class="catalog" aria-labelledby="results-title">
      <div class="catalog-head"><div><div class="section-label">\u76EE\u5F55</div><h2 id="results-title">\u5168\u90E8\u4E66\u7B7E</h2></div><span id="results-count" aria-live="polite"></span></div>
      <div id="order-tip" class="order-tip" hidden>\u6392\u5E8F\u6A21\u5F0F\uFF1A\u62D6\u5230\u540C\u7C7B\u5361\u7247\u524D\uFF0C\u6216\u62D6\u5230\u5206\u7EC4\u6807\u9898\u672B\u5C3E\u3002\u4E5F\u53EF\u70B9\u300C\u79FB\u52A8\u300D\u3002<button type="button" id="order-done" class="button quiet">\u7ED3\u675F\u6392\u5E8F</button></div>
      <div id="tags" class="tags" aria-label="\u6309\u6807\u7B7E\u7B5B\u9009"></div>
      <div id="results" class="results" aria-busy="true"></div>
      <template id="loading-skeleton">
        <p class="sr-only" role="status">\u6B63\u5728\u52A0\u8F7D\u4E66\u7B7E\u2026</p>
        <div class="skeletons" aria-hidden="true"><div class="skeleton-line section-placeholder"></div><div class="grid">
          <div class="skeleton-card"><div class="skeleton-tile"></div><div class="skeleton-copy"><i></i><i></i></div><i></i></div>
          <div class="skeleton-card"><div class="skeleton-tile"></div><div class="skeleton-copy"><i></i><i></i></div><i></i></div>
          <div class="skeleton-card"><div class="skeleton-tile"></div><div class="skeleton-copy"><i></i><i></i></div><i></i></div>
        </div></div>
      </template>
    </section>
    <footer class="footer"><span>\u8DEF\u6807 \xB7 WAYMARK</span><a class="footer-profile" href="https://github.com/donma033x" target="_blank" rel="noopener noreferrer" aria-label="GitHub \u4E3B\u9875" title="GitHub \u4E3B\u9875"><img src="/github-mark.svg" width="17" height="17" alt=""></a></footer>
  </main>
</div>
<div id="toast" role="status" aria-live="polite" hidden></div>
<dialog id="login-dialog" aria-labelledby="login-title">
  <form id="login-form" class="form">
    <header class="dialog-head"><div><div class="section-label">\u79C1\u5BC6\u7A7A\u95F4</div><h2 id="login-title">\u767B\u5F55\u8DEF\u6807</h2></div><button class="iconbutton close" type="button" aria-label="\u5173\u95ED">\xD7</button></header>
    <p class="hint">\u767B\u5F55\u540E\u53EF\u4EE5\u67E5\u770B\u79C1\u5BC6\u4E66\u7B7E\uFF0C\u4E5F\u53EF\u4EE5\u7BA1\u7406\u76EE\u5F55\u3002</p><a id="sso-entry" class="button primary wide" href="/auth/oidc/start" hidden>SSO \u767B\u5F55</a><p id="sso-hint" class="hint" hidden>\u4E5F\u53EF\u4EE5\u7528\u8DEF\u6807\u5BC6\u7801\u767B\u5F55\u3002</p>
    <label id="password-field">\u7BA1\u7406\u5BC6\u7801<input name="password" type="password" required maxlength="300" autocomplete="current-password"></label>
    <p class="error" role="alert" hidden></p>
    <button id="password-submit" class="button primary wide" type="submit">\u767B\u5F55</button>
  </form>
</dialog>
<dialog id="edit-dialog" aria-labelledby="edit-title">
  <form id="edit-form" class="form">
    <header class="dialog-head"><div><div class="section-label">\u4E66\u7B7E\u7BA1\u7406</div><h2 id="edit-title">\u6DFB\u52A0\u4E66\u7B7E</h2></div><button class="iconbutton close" type="button" aria-label="\u5173\u95ED">\xD7</button></header>
    <label>\u540D\u79F0<input name="title" required maxlength="90" placeholder="\u4F8B\u5982\uFF1A\u56E2\u961F\u624B\u518C" autofocus></label>
    <label>\u7F51\u5740<input name="url" required maxlength="2000" inputmode="url" placeholder="https://" autocomplete="off"></label>
    <label>\u7B80\u4ECB <small>\u9009\u586B</small><input name="description" maxlength="250" placeholder="\u5199\u4E00\u53E5\u8BDD\u63D0\u9192\u81EA\u5DF1\u8FD9\u662F\u4EC0\u4E48"></label>
    <div class="field-row"><label>\u5206\u7EC4<input name="group" required maxlength="40" list="group-options" placeholder="\u9009\u5DF2\u6709\u5206\u7EC4\u6216\u8F93\u5165\u65B0\u5206\u7EC4"><datalist id="group-options"></datalist></label><label>\u53EF\u89C1\u8303\u56F4<select name="visibility"><option value="private">\u79C1\u5BC6 \xB7 \u4EC5\u767B\u5F55\u53EF\u89C1</option><option value="public">\u516C\u5F00 \xB7 \u4EFB\u4F55\u4EBA\u53EF\u89C1</option></select></label></div>
    <p class="hint visibility-hint" id="visibility-hint">\u9ED8\u8BA4\u4FDD\u5B58\u4E3A\u79C1\u5BC6\u3002</p>
    <label>\u6807\u7B7E <small>\u9009\u586B\uFF0C\u7528\u9017\u53F7\u5206\u9694</small><input name="tags" maxlength="260" placeholder="\u4F8B\u5982\uFF1A\u5DE5\u4F5C, \u6587\u6863"></label>
    <div class="field-row"><label>\u5361\u7247\u5C3A\u5BF8<select name="size"><option value="compact">\u7D27\u51D1</option><option value="normal">\u6807\u51C6</option><option value="featured">\u5BBD\u5361</option></select></label><label class="check pinned-field"><input type="checkbox" class="motion-switch" role="switch" name="pinned">\u7F6E\u9876</label></div>
    <details class="advanced"><summary>\u79C1\u5BC6\u5907\u6CE8\u4E0E\u5907\u7528\u7F51\u5740</summary>
      <label>\u4EC5\u767B\u5F55\u540E\u663E\u793A\u7684\u5907\u6CE8<textarea name="note" maxlength="1200" rows="3" placeholder="\u4F8B\u5982\uFF1A\u8FD9\u4E2A\u670D\u52A1\u53EA\u5728\u5BB6\u91CC\u7528\u3002\u4E0D\u586B\u5199\u5BC6\u7801\u3002"></textarea></label>
      <p class="hint">\u6240\u6709\u5907\u7528\u7F51\u5740\u4EC5\u767B\u5F55\u540E\u53EF\u89C1\u3002\u4E0D\u63A2\u6D4B\u5C40\u57DF\u7F51\uFF0C\u4E0D\u4EE3\u7406\u8BF7\u6C42\u3002</p>
      <div id="alt-fields"></div>
    </details>
    <p class="error" role="alert" hidden></p>
    <div class="dialog-actions"><button id="remove" class="button danger" type="button" hidden>\u5220\u9664</button><button class="button primary" type="submit">\u4FDD\u5B58\u4E66\u7B7E</button></div>
  </form>
</dialog>
<dialog id="tools-dialog" aria-labelledby="tools-title">
  <div class="form"><header class="dialog-head"><div><div class="section-label">\u4E66\u7B7E\u7BA1\u7406</div><h2 id="tools-title">\u7BA1\u7406\u76EE\u5F55</h2></div><button class="iconbutton close" type="button" aria-label="\u5173\u95ED">\xD7</button></header>
    <button id="runtime-settings-open" class="button quiet" type="button">\u767B\u5F55\u4E0E SSO \u8BBE\u7F6E</button>
    <button id="start-order" class="button quiet" type="button">\u5F00\u59CB\u6392\u5E8F</button>
    <div id="address-setting" class="tool-section"><h3>\u672C\u6B21\u8BBF\u95EE\u7684\u6253\u5F00\u65B9\u5F0F</h3><label>\u9ED8\u8BA4\u5730\u5740\u7C7B\u578B<select id="address-choice"><option value="primary">\u4E3B\u5730\u5740</option><option value="home">\u5BB6\u4E2D / \u5185\u7F51</option><option value="vpn">VPN</option><option value="other">\u5176\u4ED6</option></select></label><p class="hint">\u4EC5\u5F71\u54CD\u8FD9\u4E00\u6B21\u6253\u5F00\u7684\u9875\u9762\u3002\u4E66\u7B7E\u6CA1\u6709\u5339\u914D\u7684\u5907\u7528\u7F51\u5740\u65F6\u4ECD\u6253\u5F00\u4E3B\u5730\u5740\u3002</p></div>
    <div class="tool-section"><h3>\u5206\u4EAB\u548C\u5907\u4EFD</h3><p class="hint">\u516C\u5F00\u5206\u4EAB\u53EA\u542B\u516C\u5F00\u4E66\u7B7E\uFF0C\u4E0D\u542B\u79C1\u5BC6\u5907\u6CE8\u548C\u5907\u7528\u7F51\u5740\u3002</p><div class="tool-actions"><button id="export-public" class="button quiet" type="button">\u5BFC\u51FA\u516C\u5F00\u4E66\u7B7E</button><button id="export-owner" class="button quiet" type="button">\u4E0B\u8F7D\u5B8C\u6574\u5907\u4EFD</button></div></div>
    <div class="tool-section"><h3>\u5BFC\u5165\u8DEF\u6807 JSON</h3><label>\u9009\u62E9\u5907\u4EFD\u6587\u4EF6<input type="file" id="import-file" accept=".json,application/json"></label><label class="check"><input type="checkbox" class="motion-switch" role="switch" id="import-public">\u4FDD\u7559\u6587\u4EF6\u4E2D\u7684\u516C\u5F00\u6807\u8BB0</label><p class="hint">\u9ED8\u8BA4\u5BFC\u5165\u4E3A\u79C1\u5BC6\u3002\u91CD\u590D\u7F51\u5740\u4F1A\u8DF3\u8FC7\uFF0C\u4E0D\u8986\u76D6\u73B0\u6709\u4E66\u7B7E\u3002\u5148\u9884\u89C8\uFF0C\u518D\u5199\u5165\u3002</p><button type="button" class="button quiet" id="import-preview">\u9884\u89C8\u5BFC\u5165</button><div id="import-summary" hidden></div><button type="button" class="button primary" id="import-commit" hidden>\u786E\u8BA4\u5BFC\u5165</button></div>
    <p class="error" role="alert" hidden></p>
  </div>
</dialog>
<dialog id="runtime-dialog" aria-labelledby="runtime-title">
  <form class="form" id="runtime-form" autocomplete="off">
    <header class="dialog-head"><div><div class="section-label">\u7AD9\u70B9\u7BA1\u7406</div><h2 id="runtime-title">\u767B\u5F55\u4E0E SSO \u8BBE\u7F6E</h2></div><button class="iconbutton close" type="button" aria-label="\u5173\u95ED">\xD7</button></header>
    <p class="hint">\u9875\u9762\u8BBE\u7F6E\u4F18\u5148\u4E8E Worker \u73AF\u5883\u53D8\u91CF\u3002\u6BCF\u9879\u90FD\u53EF\u4EE5\u5355\u72EC\u6539\u56DE\u4F7F\u7528\u73AF\u5883\u9ED8\u8BA4\u3002\u6539\u52A8 SSO \u8BBE\u7F6E\u540E\uFF0C\u8BF7\u91CD\u65B0\u5B8C\u6210\u4E00\u6B21 SSO \u767B\u5F55\uFF0C\u518D\u542F\u7528\u4EC5\u5728\u7D27\u6025\u65F6\u663E\u793A\u6216\u5173\u95ED\u5BC6\u7801\u5165\u53E3\u3002</p>
    <p class="hint" id="runtime-status" role="status"></p>
    <div id="runtime-fields"></div>
    <p class="error" role="alert" hidden></p>
    <div class="dialog-actions"><button class="button primary" type="submit" disabled>\u4FDD\u5B58\u767B\u5F55\u8BBE\u7F6E</button></div>
  </form>
</dialog>
<dialog id="move-dialog" aria-labelledby="move-title"><form class="form" id="move-form">
  <header class="dialog-head"><div><div class="section-label">\u76EE\u5F55\u6392\u5E8F</div><h2 id="move-title">\u79FB\u52A8\u4E66\u7B7E</h2></div><button class="iconbutton close" type="button" aria-label="\u5173\u95ED">\xD7</button></header>
  <p id="move-name" class="hint"></p>
  <div class="tool-actions"><button id="move-up" type="button" class="button quiet">\u4E0A\u79FB</button><button id="move-down" type="button" class="button quiet">\u4E0B\u79FB</button></div>
  <label>\u79FB\u5230\u5206\u7EC4<input name="group" required maxlength="40" list="group-options" placeholder="\u9009\u62E9\u6216\u8F93\u5165\u65B0\u5206\u7EC4"></label>
  <p class="hint">\u79FB\u52A8\u5230\u76EE\u6807\u5206\u7EC4\u672B\u5C3E\u3002\u4E0D\u4F1A\u6539\u53D8\u516C\u5F00\u6216\u79C1\u5BC6\u72B6\u6001\uFF0C\u4E5F\u4E0D\u4F1A\u53D6\u6D88\u7F6E\u9876\u3002</p>
  <p class="error" role="alert" hidden></p><button type="submit" class="button primary">\u79FB\u52A8\u5230\u5206\u7EC4</button>
</form></dialog>
<dialog id="address-dialog" aria-labelledby="address-title"><div class="form"><header class="dialog-head"><div><div class="section-label">\u94FE\u63A5\u6253\u5F00\u65B9\u5F0F</div><h2 id="address-title">\u9009\u62E9\u5730\u5740</h2></div><button class="iconbutton close" type="button" aria-label="\u5173\u95ED">\xD7</button></header><div id="address-list" class="address-list"></div></div></dialog>
<dialog id="theme-dialog" aria-labelledby="theme-title"><div class="form">
  <header class="dialog-head"><div><div class="section-label">\u663E\u793A\u4E0E\u9605\u8BFB</div><h2 id="theme-title">\u5916\u89C2\u8BBE\u7F6E</h2></div><button class="iconbutton close" type="button" aria-label="\u5173\u95ED">\xD7</button></header>
  <fieldset class="appearance-field"><legend>\u4E3B\u9898</legend><div id="pack-options" class="pack-options"></div></fieldset>
  <fieldset class="appearance-field"><legend>\u660E\u6697\u6A21\u5F0F</legend><div id="mode-options" class="mode-options">
    <label><input name="color-mode" type="radio" value="auto"><span>\u8DDF\u968F\u7CFB\u7EDF</span></label>
    <label><input name="color-mode" type="radio" value="light"><span>\u6D45\u8272</span></label>
    <label><input name="color-mode" type="radio" value="dark"><span>\u6DF1\u8272</span></label>
  </div></fieldset>
  <label class="check motion-preference"><input type="checkbox" class="motion-switch" role="switch" id="reduce-motion">\u51CF\u5C11\u52A8\u753B</label>
  <p class="hint">\u5916\u89C2\u504F\u597D\u53EA\u4FDD\u5B58\u5728\u5F53\u524D\u6D4F\u89C8\u5668\u3002\u7CFB\u7EDF\u8BBE\u7F6E\u4E3A\u51CF\u5C11\u52A8\u6001\u6548\u679C\u65F6\uFF0C\u4E5F\u4F1A\u81EA\u52A8\u51CF\u5C11\u52A8\u753B\u3002</p>
</div></dialog>
<noscript><p class="empty">\u6B64\u9875\u9762\u9700\u8981 JavaScript \u624D\u80FD\u663E\u793A\u4E66\u7B7E\u3002</p></noscript>
</body></html>
`, "text/html; charset=utf-8", '"ac5f7fcfdad8e0fe811961789e7dd30472e15ade1d29893ee44cf9216bbfebf6"'], "/motion.css": [`/* Independently authored Waymark feedback. A preference in the page and the OS each suppress motion. */
:root{--motion-fast:135ms;--motion-theme-speed:285ms;--motion-snap:cubic-bezier(.2,.75,.28,1);--motion-theme-ease:cubic-bezier(.24,.7,.27,1)}
.button,.iconbutton,.edit-button,.navitem,.tag{transition:scale var(--motion-fast) var(--motion-snap),background-color var(--motion-fast),border-color var(--motion-fast)}
.button:active,.iconbutton:active,.edit-button:active,.navitem:active,.tag:active{scale:.965}
html[data-theme-pack] .card{transition:transform 200ms var(--motion-snap),box-shadow 200ms var(--motion-snap),border-color 170ms var(--motion-snap)}
html[data-theme-pack] .results:not(.ordering) .card:active{transform:translateY(0) scale(.985)}
.card .open-arrow{transition:transform 185ms var(--motion-snap)}
@media(hover:hover) and (pointer:fine){
 html[data-theme-pack] .results:not(.ordering) .card:hover{transform:translateY(-4px)}
 .results:not(.ordering) .card:hover .open-arrow{transform:translate(2px,-2px)}
 html[data-theme-pack] .results:not(.ordering) .card:active{transform:translateY(0) scale(.985)}
}
.results.ordering .card{transform:none!important}
.search{transition:box-shadow 230ms var(--motion-snap),border-color 200ms var(--motion-snap)}
.search:focus-within{border-color:var(--focus);box-shadow:0 0 0 5px color-mix(in srgb,var(--focus) 18%,transparent),var(--shadow)}
#search-icon{display:grid;transition:transform 220ms var(--motion-snap),color 160ms var(--motion-snap)}
.search:focus-within #search-icon{transform:scale(1.12);color:var(--accent-text)}
.motion-switch{appearance:none;display:inline-grid!important;align-items:center;width:36px!important;height:22px!important;min-width:36px;margin:0;flex:none;padding:0;position:relative;border:1px solid var(--line);border-radius:999px;background:var(--chip);box-shadow:inset 0 0 0 1px #0000000a;cursor:pointer;transition:background-color 165ms var(--motion-snap),border-color 165ms var(--motion-snap)}
.motion-switch::before{content:'';width:14px;height:14px;border-radius:50%;position:absolute;inset-inline-start:3px;background:var(--sub);transform:translateX(0);transition:transform 235ms cubic-bezier(.25,1.25,.35,1),background-color 150ms}
.motion-switch:checked{background:var(--accent);border-color:var(--accent)}
.motion-switch:checked::before{transform:translateX(14px);background:var(--on-accent)}
.form .motion-preference{min-height:32px;padding-inline:2px}
.motion-theme :is(body,.topbar,.hero,.button,.iconbutton,.navitem,.tag,.search,.card,dialog,.pack-tile,.mode-options,.marker){transition:background-color var(--motion-theme-speed) var(--motion-theme-ease),color var(--motion-theme-speed) var(--motion-theme-ease),border-color var(--motion-theme-speed) var(--motion-theme-ease),box-shadow var(--motion-theme-speed) var(--motion-theme-ease)}
.motion-theme .hero-art{animation:waymark-art-in 330ms var(--motion-snap) both}
@keyframes waymark-art-in{from{opacity:0;transform:translateY(4px)}to{transform:translateY(0)}}
.skeletons{opacity:1;animation:waymark-placeholder-in 160ms ease-out 120ms both;pointer-events:none}
@keyframes waymark-placeholder-in{from{opacity:0}to{opacity:1}}
.skeleton-line,.skeleton-card :is(i,.skeleton-tile){display:block;border-radius:6px;background:color-mix(in srgb,var(--faint) 15%,var(--paper));height:9px}
.skeleton-line.section-placeholder{width:75px;margin:14px 0 9px}
.skeleton-card{display:grid;grid-template-columns:34px minmax(0,1fr);align-items:center;gap:9px;border:1px solid var(--line);padding:13px;border-radius:var(--radius-card);background:var(--paper);min-height:112px;overflow:hidden;position:relative}
.skeleton-card::after{position:absolute;inset:0;content:'';background:linear-gradient(105deg,transparent 16%,color-mix(in srgb,var(--paper) 44%,transparent) 47%,transparent 80%);transform:translateX(-100%);animation:waymark-skeleton-sweep 1.6s ease-in-out .22s 3}
.skeleton-card:nth-child(2)::after{animation-delay:.35s}.skeleton-card:nth-child(3)::after{animation-delay:.49s}
.skeleton-card .skeleton-tile{width:34px;height:34px;border-radius:9px}.skeleton-copy{display:grid;gap:6px}.skeleton-copy i:first-child{width:70%;height:11px}.skeleton-copy i:nth-child(2){width:49%;height:7px}.skeleton-card>i{grid-column:1 / -1;width:82%;height:8px;align-self:start}
@keyframes waymark-skeleton-sweep{to{transform:translateX(100%)}}
@media(max-width:1050px){.skeleton-card:nth-child(3){display:none}}
@media(max-width:350px){.skeleton-card:nth-child(2){display:none}}
:root[data-motion="reduce"] *, :root[data-motion="reduce"] *::before, :root[data-motion="reduce"] *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
:root[data-motion="reduce"] .card, :root[data-motion="reduce"] .card .open-arrow, :root[data-motion="reduce"] #search-icon{transform:none!important}
:root[data-motion="reduce"] :is(.button,.iconbutton,.edit-button,.navitem,.tag){scale:1!important}
@media(prefers-reduced-motion:reduce){
 html[data-theme-pack] .card,html[data-theme-pack] .card .open-arrow,#search-icon{transform:none!important}
 :is(.button,.iconbutton,.edit-button,.navitem,.tag){scale:1!important}
}
`, "text/css; charset=utf-8", '"8ceb01d71bd1242a86cacd26be41f8d9ecacd437348c5305757dccaf53fbddb7"'], "/orbit.svg": [`<svg xmlns="http://www.w3.org/2000/svg" width="420" height="268" viewBox="0 0 420 268" fill="none">
<defs><pattern id="g" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M0 22V0h22" fill="none" stroke="#afc0a9" stroke-opacity=".25" stroke-width=".65"/></pattern><linearGradient id="wash"><stop stop-color="#dfeacb" stop-opacity="0"/><stop offset="1" stop-color="#bbd1a6" stop-opacity=".58"/></linearGradient></defs>
<path d="M26 0h394v268H26z" fill="url(#wash)"/><path d="M133 0h287v268H133z" fill="url(#g)"/>
<g transform="translate(295 137)"><circle r="105" stroke="#416450" stroke-opacity=".3" stroke-dasharray="2 4"/><circle r="88" stroke="#416450" stroke-opacity=".37"/><circle r="65" stroke="#416450" stroke-opacity=".3"/><circle r="47" stroke="#416450" stroke-opacity=".24"/><path d="M-104 0h208M0-103v206M-64-64 64 64m0-128-128 128" stroke="#416450" stroke-opacity=".35" stroke-width=".75"/>
<path d="m0-76 12 53 42-19-24 34L75 0 30 8l24 34-42-19L0 76l-12-53-42 19 24-34L-75 0l45-8-24-34 42 19z" fill="#d8e591" stroke="#43644c" stroke-opacity=".58" stroke-width=".75"/><path d="m0-76 12 53L0 0l-12-23zm75 76L30 8 0 0l30-8zM0 76l-12-53L0 0l12 23zM-75 0l45-8L0 0l-30 8z" fill="#2e5540"/><circle r="5" fill="#233c32" stroke="#e9edcc" stroke-width="1.5"/></g>
<g font-family="ui-monospace,monospace" font-size="10" fill="#416450"><text x="292" y="27">N</text><text x="292" y="252">S</text><text x="176" y="140">W</text><text x="408" y="140">E</text><text x="100" y="228" font-size="8" letter-spacing="2">FIG. 01</text></g>
<path d="M101 213h49l32-30" stroke="#416450" stroke-opacity=".42"/><circle cx="182" cy="183" r="3" fill="#496c52"/>
</svg>
`, "image/svg+xml; charset=utf-8", '"8c2ef8c7004efbb61f3b5050c9b4e285552709c8cd6d80983d8986857d489e9d"'], "/prepare-admin.css": [`.setup-panel{max-width:540px;margin:36px auto;padding:22px;background:var(--paper);border:1px solid var(--line);border-radius:16px;width:calc(100% - 26px)}.setup-panel h1{font-size:25px}.setup-panel p{color:var(--sub)}.setup-panel .error{color:var(--red)}.setup-panel #setup-output{padding:12px;background:var(--bg);border:1px solid var(--line);border-radius:9px}.setup-back{color:var(--accent-text);text-decoration:underline;text-underline-offset:3px}.setup-panel textarea{overflow-wrap:anywhere}
`, "text/css; charset=utf-8", '"73f2498b81ab6675414440a9fca740b8487ce2233b84e7060b4d1aa3e1824247"'], "/prepare-admin.html": [`<!doctype html>
<html lang="zh-CN" data-theme-pack="forest" data-theme="auto">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>\u8BBE\u7F6E\u8DEF\u6807\u7BA1\u7406\u5BC6\u7801</title>
<link rel="stylesheet" href="/themes/forest.css"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/themes/dawn.css"><script src="/themes/registry.js"><\/script>
<link rel="stylesheet" href="/prepare-admin.css"><script type="module" src="/prepare-admin.js"><\/script></head>
<body><main class="setup-panel form">
<a class="setup-back" href="/">\u8FD4\u56DE\u8DEF\u6807</a>
<h1>\u8BBE\u7F6E\u7BA1\u7406\u5BC6\u7801</h1>
<p>\u7528\u5BC6\u7801\u7BA1\u7406\u5668\u751F\u6210\u81F3\u5C11 24 \u4F4D\u7684\u968F\u673A\u5BC6\u7801\u5E76\u4FDD\u5B58\u3002\u7C98\u8D34\u5230\u4E0B\u9762\u7684\u4F4D\u7F6E\uFF0C\u9875\u9762\u4F1A\u5728\u5F53\u524D\u6D4F\u89C8\u5668\u91CC\u8BA1\u7B97\u4E00\u4E2A\u6821\u9A8C\u503C\u3002\u5BC6\u7801\u4E0D\u4F1A\u88AB\u53D1\u9001\u6216\u4FDD\u5B58\u3002</p>
<label>\u8DEF\u6807\u7BA1\u7406\u5BC6\u7801<input type="password" id="setup-password" minlength="24" maxlength="300" autocomplete="new-password" spellcheck="false" autocapitalize="none"></label>
<button type="button" id="setup-generate" class="button primary">\u751F\u6210\u6821\u9A8C\u503C</button>
<p id="setup-error" role="alert" class="error" hidden></p>
<div class="form" id="setup-output" hidden>
  <label>\u6821\u9A8C\u503C<textarea id="setup-value" rows="3" readonly spellcheck="false"></textarea></label>
  <button type="button" id="setup-copy" class="button quiet">\u590D\u5236\u6821\u9A8C\u503C</button>
  <p class="hint" id="setup-status" role="status">\u5728 Cloudflare Worker \u7684\u53D8\u91CF\u548C\u5BC6\u94A5\u91CC\u65B0\u589E\u540D\u4E3A ADMIN_VERIFIER \u7684\u5BC6\u94A5\uFF0C\u53EA\u7C98\u8D34\u6821\u9A8C\u503C\uFF0C\u4E0D\u8981\u7C98\u8D34\u5BC6\u7801\u3002\u4FDD\u5B58\u5E76\u90E8\u7F72\u540E\uFF0C\u7528\u539F\u5BC6\u7801\u767B\u5F55\u8DEF\u6807\u3002</p>
</div>
<noscript><p>\u9700\u8981\u5F00\u542F JavaScript \u624D\u80FD\u5728\u672C\u673A\u8BA1\u7B97\u6821\u9A8C\u503C\u3002</p></noscript>
</main></body></html>
`, "text/html; charset=utf-8", '"dbe2c2c153337120540f3ee723eeeab33329207f257116b07982f158470d1d0f"'], "/prepare-admin.js": [`const byId=id=>document.getElementById(id);
const password=byId('setup-password'), error=byId('setup-error'), result=byId('setup-output'), value=byId('setup-value');
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
let generation=0;
function clear(){generation++;password.value='';value.value='';result.hidden=true;error.hidden=true;}
password.addEventListener('input',()=>{generation++;value.value='';result.hidden=true;error.hidden=true;});
password.addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.isComposing){event.preventDefault();byId('setup-generate').click();}});
byId('setup-generate').addEventListener('click',async()=>{
  const input=password.value;
  const revision=++generation;
  error.hidden=true;result.hidden=true;value.value='';
  if(!isSecureContext||!globalThis.crypto?.subtle||input.length<24||input.length>300||/[\\r\\n]/u.test(input)){
    error.textContent='\u8BF7\u7528 HTTPS \u6253\u5F00\u9875\u9762\uFF0C\u5E76\u8F93\u5165\u81F3\u5C11 24 \u4F4D\u7684\u968F\u673A\u5BC6\u7801\u3002';error.hidden=false;return;
  }
  try {
    const salt=hex(crypto.getRandomValues(new Uint8Array(16)));
    const hash=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(\`\${salt}:\${input}\`))));
    if(revision!==generation)return;
    password.value='';value.value=\`\${salt}.\${hash}\`;result.hidden=false;value.select();
  }catch{error.textContent='\u65E0\u6CD5\u5728\u6B64\u6D4F\u89C8\u5668\u751F\u6210\u6821\u9A8C\u503C\u3002';error.hidden=false;}
});
byId('setup-copy').addEventListener('click',async()=>{if(result.hidden||!value.value)return;try{await navigator.clipboard.writeText(value.value);byId('setup-status').textContent='\u6821\u9A8C\u503C\u5DF2\u590D\u5236\u3002\u8BF7\u5C06\u5B83\u586B\u5230 Cloudflare \u7684 ADMIN_VERIFIER \u5BC6\u94A5\u3002';}catch{value.select();byId('setup-status').textContent='\u6D4F\u89C8\u5668\u6CA1\u6709\u5141\u8BB8\u81EA\u52A8\u590D\u5236\u3002\u8BF7\u590D\u5236\u5DF2\u9009\u4E2D\u7684\u6821\u9A8C\u503C\u3002';}});
window.addEventListener('pagehide',clear);
`, "text/javascript; charset=utf-8", '"f914076c2f54e392dd919abd7c4c6ab7f7d16929cdd64420731cce73a693e302"'], "/style.css": [`*{box-sizing:border-box}[hidden]{display:none!important}body{margin:0;background:var(--bg);color:var(--text);font:14px/1.55 var(--sans);min-width:280px}h1,h2,h3,p{margin:0}a{color:inherit;text-decoration:none}button,input,select{font:inherit}button{cursor:pointer}button:disabled{cursor:wait;opacity:.7}svg{display:block}button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--focus);outline-offset:3px}.topbar{border-bottom:1px solid var(--line);background:var(--glass)}.topinner{max-width:1360px;min-height:74px;margin:auto;padding:0 clamp(24px,4.4vw,65px);display:flex;align-items:center;justify-content:space-between;gap:12px}.brand{display:flex;align-items:center;gap:10px;font-weight:800;font-size:18px;line-height:1.1;white-space:nowrap}.brand small{display:block;font:600 9px/1.5 var(--mono);letter-spacing:.16em;color:var(--faint);margin-top:3px}.topactions{display:flex;align-items:center;gap:10px}.button,.iconbutton{border:1px solid var(--line);border-radius:var(--radius-control);background:var(--paper);color:var(--text);display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:39px;padding:0 14px;font-weight:650;white-space:nowrap}.button:hover,.iconbutton:hover{background:var(--chip)}.iconbutton{width:39px;padding:0}.primary{background:var(--accent);color:var(--on-accent);border-color:var(--accent)}.primary:hover{background:var(--accent);filter:brightness(1.12)}.danger{color:var(--red)}.quiet{color:var(--accent-text)}.shell{max-width:1360px;margin:auto;padding:32px clamp(24px,4.4vw,65px);display:grid;grid-template-columns:198px minmax(0,1fr);gap:38px}.sidebar{padding-top:11px;position:sticky;top:20px;align-self:start;min-width:0}.section-label{font-size:11px;font-weight:700;letter-spacing:.14em;color:var(--faint)}.sidebar .section-label{padding-left:10px;margin-bottom:7px}.sidebar nav{display:flex;flex-direction:column;gap:3px}.navitem{border:1px solid transparent;background:transparent;border-radius:8px;min-height:39px;display:flex;align-items:center;gap:10px;text-align:left;color:var(--sub);padding:5px 9px;width:100%;min-width:0}.navitem span:nth-child(2){overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.navitem[aria-pressed=true]{background:var(--active);color:var(--accent-text);font-weight:750}.navitem:hover:not([aria-pressed=true]){background:var(--chip)}.navitem b{font:11px var(--mono);margin-left:auto;color:var(--faint)}.separator{height:1px;background:var(--line);margin:18px 3px}.sidebar-foot{display:flex;gap:8px;margin:31px 11px;color:var(--faint);align-items:center;font-size:12px}.status-dot,.eyebrow span{display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--signal);flex:none}.hero{position:relative;isolation:isolate;overflow:hidden;background:var(--hero);border:1px solid color-mix(in srgb,var(--focus) 22%,var(--hero));border-radius:var(--radius-hero);min-height:240px;display:flex;align-items:center;color:var(--hero-text)}.hero-art{position:absolute;right:0;inset-block:0;z-index:-1;height:100%;width:auto;max-width:58%;object-fit:cover;object-position:left center}.hero-content{width:min(72%,565px);padding:27px 32px}.eyebrow{font:700 10px var(--mono);letter-spacing:.17em;color:var(--hero-sub);display:flex;align-items:center;gap:8px;margin-bottom:12px}.hero h1{font-size:clamp(27px,3.25vw,47px);line-height:1.18;letter-spacing:-.055em;font-weight:800}.hero p{color:var(--hero-sub);margin:10px 0 20px;line-height:1.45}.search{display:flex;align-items:center;gap:10px;background:var(--paper);color:var(--sub);border:1px solid var(--line);box-shadow:var(--shadow);padding:0 12px;border-radius:10px;min-height:47px;max-width:440px}.search:focus-within{outline:2px solid var(--focus);outline-offset:2px}.search input{border:0;outline:0!important;color:var(--text);background:transparent;min-width:0;flex:1;font-size:13px}.search input::placeholder{color:var(--faint)}kbd{font:600 11px var(--mono);border:1px solid var(--line);padding:2px 6px;border-radius:4px;color:var(--faint)}.catalog{margin-top:27px}.catalog-head{display:flex;align-items:end;justify-content:space-between;gap:15px;margin-bottom:13px}.catalog-head h2{font-size:25px;letter-spacing:-.035em;line-height:1.35;overflow-wrap:anywhere}.catalog-head .section-label{margin-bottom:3px}#results-count{white-space:nowrap;color:var(--faint);font-size:12px;margin-bottom:2px}.tags{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px}.tag{font:650 11px var(--sans);border:1px solid var(--line);padding:5px 10px;min-height:29px;background:transparent;border-radius:999px;color:var(--sub);white-space:nowrap}.tag:hover{background:var(--chip)}.tag[aria-pressed=true]{background:var(--accent);color:var(--on-accent);border-color:var(--accent)}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px}.group-block+.group-block{margin-top:25px}.group-head{display:flex;align-items:center;gap:7px;margin:0 0 9px;font-size:13px;color:var(--sub)}.group-head svg{color:var(--accent-text)}.group-head:after{content:'';height:1px;background:var(--line);flex:1;margin-left:5px}.card{position:relative;isolation:isolate;border:1px solid var(--card-border);background:var(--card-surface);color:var(--card-ink);border-radius:var(--radius-card);padding:13px;min-width:0;display:flex;flex-direction:column;gap:8px;transition:border-color .18s,transform .18s,box-shadow .18s}.card:hover,.card:focus-within{border-color:color-mix(in srgb,var(--focus) 58%,var(--line));box-shadow:var(--shadow);transform:translateY(-2px)}.card-head{display:flex;align-items:center;gap:9px;min-width:0}.badge{height:36px;width:36px;flex:none;display:grid;place-items:center;border-radius:10px;font-weight:850;font-size:15px;color:var(--badge-ink-0);background:var(--badge-0)}.badge[data-color='1']{background:var(--badge-1);color:var(--badge-ink-1)}.badge[data-color='2']{background:var(--badge-2);color:var(--badge-ink-2)}.badge[data-color='3']{background:var(--badge-3);color:var(--badge-ink-3)}.badge[data-color='4']{background:var(--badge-4);color:var(--badge-ink-4)}.card-title{margin-right:auto;min-width:0}.card h3{font-size:14px;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.card a:after{content:'';position:absolute;inset:0;border-radius:inherit}.card a:focus-visible{outline:none}.card a:focus-visible:after{outline:2px solid var(--focus);outline-offset:3px}.domain,.card p{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.domain{color:var(--card-faint);font:10px/1.4 var(--mono);margin-top:2px}.card p{color:var(--card-muted);font-size:12px}.card-tail{display:flex;align-items:center;gap:5px;flex-wrap:wrap}.marker{background:var(--card-chip);color:var(--card-chip-ink);border-radius:5px;font-size:10px;padding:2px 6px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.marker.locked{display:inline-flex;align-items:center;gap:3px;color:var(--card-inset)}.open-arrow{color:var(--card-faint);align-self:flex-start;flex:none}.edit-button{position:relative;z-index:1;touch-action:manipulation;min-height:32px;width:32px;border:0;border-radius:7px;background:var(--card-chip);color:var(--card-inset);display:grid;place-items:center;flex:none}.edit-button:hover{background:color-mix(in srgb,var(--card-ink) 16%,var(--card-chip))}.empty{text-align:center;padding:28px 14px;border:1px dashed var(--line);border-radius:12px;color:var(--faint);background:var(--glass)}.footer{display:flex;justify-content:space-between;gap:15px;padding:12px 0 5px;margin-top:24px;border-top:1px solid var(--line);color:var(--faint);font-size:11px}.footer span:first-child{font-family:var(--mono);letter-spacing:.06em}dialog{padding:0;color:var(--text);background:var(--paper);border:1px solid var(--line);border-radius:var(--radius-dialog);width:min(480px,calc(100% - 28px));max-height:calc(100dvh - 26px);box-shadow:var(--dialog-shadow)}dialog::backdrop{background:var(--dialog-backdrop)}.form{padding:22px;display:grid;gap:12px}.dialog-head{display:flex;align-items:start;justify-content:space-between;gap:8px}.dialog-head h2{font-size:23px}.close{font-size:23px;font-weight:400}.form label{min-width:0;display:grid;gap:5px;font-weight:650;font-size:13px}.form small{font-size:11px;color:var(--faint);font-weight:400;display:inline}.form input:not([type=checkbox]),.form select{padding:9px 10px;width:100%;min-width:0;min-height:42px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--text)}.field-row{display:grid;grid-template-columns:1fr 1fr;gap:9px}.form .check{display:flex;align-items:center;gap:7px}.check input{width:18px;height:18px;accent-color:var(--accent-text)}.hint,.error{font-size:12px;color:var(--sub)}.visibility-hint{margin-top:-6px}.error{color:var(--red)}.dialog-actions{display:flex;justify-content:end;gap:8px}.dialog-actions .danger{margin-right:auto}#toast{position:fixed;z-index:5;inset:auto 18px 18px auto;max-width:calc(100% - 36px);background:var(--accent);color:var(--on-accent);padding:10px 15px;border-radius:9px;box-shadow:var(--shadow)}
@media(max-width:1050px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.shell{grid-template-columns:165px minmax(0,1fr);gap:26px}}
@media(max-width:720px){.topinner{min-height:61px;padding:0 15px}.topactions{gap:5px}.topactions .button{padding:0 9px}.shell{display:flex;flex-direction:column;padding:15px;gap:11px}.sidebar{position:static;padding:0;display:flex;flex-direction:column;gap:5px;width:100%}.sidebar nav{flex-direction:row;overflow:auto;scrollbar-width:thin;padding:3px}.sidebar .section-label,.sidebar-foot,.separator{display:none}.navitem{background:var(--paper);border-color:var(--line);width:auto;min-height:32px;flex:none;gap:6px;font-size:11px}.sidebar .navitem b{font-size:10px}.hero{min-height:192px;border-radius:14px}.hero-content{width:100%;padding:20px 16px}.hero h1{font-size:clamp(24px,6vw,37px);max-width:90%}.hero p{font-size:12px;margin:8px 0 15px;max-width:78%}.hero-art{opacity:.38;object-position:66% center;max-width:66%}.eyebrow{font-size:9px;margin-bottom:10px}.search{min-height:39px;max-width:100%}.search kbd{display:none}.catalog{margin-top:22px}.catalog-head h2{font-size:21px}.catalog-head{margin-bottom:10px}.tags{gap:4px;margin-bottom:13px}.tag{min-height:27px;padding:4px 8px}.grid{gap:7px}.card{padding:9px;gap:6px}.card-head{gap:6px}.badge{width:29px;height:29px;font-size:12px;border-radius:7px}.card h3{font-size:12px}.card p{font-size:11px}.domain{font-size:9px}.open-arrow{display:none}.group-block+.group-block{margin-top:16px}.form{padding:15px}}
@media(max-width:350px){.grid,.field-row{grid-template-columns:1fr}.brand small{display:none}.topactions .button{font-size:12px}.hero h1{max-width:100%}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
@media(max-width:720px){.topactions .button,.topactions .iconbutton,.sidebar .navitem,.search,.edit-button{min-height:44px}.topactions .iconbutton,.edit-button{min-width:44px}.tag{min-height:34px}.card p{white-space:normal;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}.hero p{max-width:100%}}
.sr-only{position:absolute;width:1px;height:1px;padding:0;clip-path:inset(50%);overflow:hidden;white-space:nowrap}.card[data-size=compact]{padding:9px 11px;gap:5px}.card[data-size=compact] .badge{width:28px;height:28px;border-radius:7px}.card[data-size=featured]{grid-column:span 2;background:var(--card-featured);border-color:color-mix(in srgb,var(--focus) 40%,var(--line))}.card[data-size=featured] .badge{width:42px;height:42px}.card[data-size=featured] h3{font-size:16px}.card.keyboard-active{outline:2px solid var(--focus);outline-offset:2px;box-shadow:var(--shadow)}.card-controls{display:flex;gap:4px;flex:none}.card-controls button{position:relative;z-index:1}.card .private-note{white-space:normal;color:var(--card-inset);border-left:2px solid var(--focus);padding-left:7px;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}.order-tip{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:0 0 12px;background:var(--active);color:var(--accent-text);padding:8px 10px;border-radius:9px;font-size:12px}.ordering .card{cursor:grab}.ordering .card a{pointer-events:none}.ordering .card.is-over,.ordering .group-head.is-over{outline:2px dashed var(--focus);outline-offset:3px}.ordering .group-head{padding:8px;border-radius:7px}.form textarea,.tool-section input[type=file]{padding:9px 10px;width:100%;min-width:0;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--text);font:inherit}.form textarea{resize:vertical}.advanced,.tool-section{border:1px solid var(--line);padding:9px 11px;border-radius:9px}.advanced summary{cursor:pointer;font-weight:700;color:var(--accent-text)}.advanced label,.advanced p{margin-top:8px}.pinned-field{align-self:end;padding-bottom:8px}.tool-section{display:grid;gap:8px}.tool-section h3{font-size:14px}.tool-actions{display:flex;gap:6px;flex-wrap:wrap}.address-list{display:grid;gap:7px}.address-list a{overflow-wrap:anywhere;white-space:normal;justify-content:flex-start;padding-block:6px}.address-list small{font-size:10px}.import-row{margin-top:5px;color:var(--sub);overflow-wrap:anywhere}.import-row strong{color:var(--text)}
@media(max-width:720px){.card[data-size=featured]{grid-column:span 2}.card[data-size=featured] .badge{width:34px;height:34px}.topactions [hidden]{display:none}.topactions .button{font-size:12px;padding:0 6px}.topactions .iconbutton{min-width:33px}.card-controls{gap:2px;flex-wrap:wrap;justify-content:end}.card-controls .edit-button{min-width:32px;width:32px}.ordering .grid{grid-template-columns:1fr}.ordering .card,.ordering .card[data-size=featured]{grid-column:span 1}.ordering .card-controls .edit-button{width:auto;padding:0 8px}.tool-section .button{min-height:44px}}
@media(max-width:350px){.card[data-size=featured]{grid-column:span 1}.topactions .button{font-size:11px}}
@media(max-width:350px){.topinner{padding-inline:9px;gap:5px}.topactions{gap:4px}.brand{gap:6px}.topactions .button{padding-inline:5px}}

/* GitHub Mark for a secondary profile link. Source: Primer Octicons, notices/primer-octicons-LICENSE.txt. */
.footer{align-items:center}
.footer-profile{display:grid;place-items:center;width:40px;height:36px;border-radius:8px;flex:none}
.footer-profile img{display:block;width:17px;height:17px}
.footer-profile:hover{background:var(--chip)}
[data-theme="dark"] .footer-profile img{filter:invert(1)}
@media(prefers-color-scheme:dark){[data-theme="auto"] .footer-profile img{filter:invert(1)}}
@media(max-width:720px){.footer-profile{width:44px;height:44px}}
.appearance-field{margin:0;padding:0;border:0;min-width:0}.appearance-field legend{padding:0;margin-bottom:6px;font-weight:700;font-size:13px}.pack-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.form .pack-choice,.mode-options label{position:relative;cursor:pointer;gap:0}.pack-choice input,.mode-options input{position:absolute;inline-size:1px!important;block-size:1px!important;min-height:0!important;padding:0!important;opacity:0}.pack-tile{border:1px solid var(--line);border-radius:var(--radius-control);display:grid;min-width:0;background:var(--paper);color:var(--text);padding:9px;gap:8px}.pack-swatch{height:38px;border-radius:6px;display:flex;gap:5px;align-items:center;padding:6px;background:var(--hero);border:1px solid var(--line)}.pack-swatch i{border-radius:50%;width:15px;height:15px;background:var(--accent);display:block}.pack-swatch i:nth-child(2){background:var(--card-surface);border:1px solid var(--card-border)}.pack-swatch i:nth-child(3){background:var(--signal);width:10px;height:10px}.pack-label{white-space:normal;display:grid;gap:3px}.pack-label small{line-height:1.3}.pack-choice input:checked+.pack-tile,.pack-choice input:focus-visible+.pack-tile{outline:2px solid var(--focus);outline-offset:1px}.mode-options{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:4px;background:var(--chip);border:1px solid var(--line);border-radius:999px;padding:4px}.mode-options span{display:grid;place-items:center;border-radius:999px;text-align:center;min-height:39px;color:var(--sub)}.mode-options input:checked+span{background:var(--paper);color:var(--text);box-shadow:var(--shadow);font-weight:750}.mode-options input:focus-visible+span{outline:2px solid var(--focus);outline-offset:1px}

#runtime-dialog{width:min(660px,calc(100% - 26px))}
#runtime-fields{display:grid;gap:12px}
.runtime-group{min-width:0;margin:0;padding:12px;border:1px solid var(--line);border-radius:9px;display:grid;gap:10px}
.runtime-group legend{font-weight:700;padding:0 4px}
.runtime-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(120px,auto);gap:5px 12px;align-items:center;border-top:1px solid var(--line);padding-top:10px}
.runtime-label{min-width:0;font-size:13px;overflow-wrap:anywhere}
.runtime-label small{margin-inline-start:7px;color:var(--sub);white-space:nowrap}
.runtime-value{display:block;color:var(--sub);margin-top:2px}
.runtime-row [data-value]{grid-column:1/-1}
@media(max-width:440px){.runtime-group{padding:9px}.runtime-row{gap:5px 8px}.runtime-row select{font-size:12px}}
#runtime-form .dialog-actions{position:sticky;bottom:0;z-index:1;padding-block:8px;background:var(--paper);border-top:1px solid var(--line)}
`, "text/css; charset=utf-8", '"121be992c378295c2aadc768b905dd4f2d097ada42769c9af5ea39313416f674"'], "/themes/dawn-horizon.svg": [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1040 280" preserveAspectRatio="xMidYMid slice" fill="none">
<defs>
 <pattern id="guide" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M44 0H0v44" stroke="#8d837b" stroke-opacity=".16" stroke-width="1"/></pattern>
 <linearGradient id="beam"><stop stop-color="#b96238" stop-opacity=".72"/><stop offset=".34" stop-color="#d47b54" stop-opacity=".08"/><stop offset=".66" stop-color="#d47b54" stop-opacity=".08"/><stop offset="1" stop-color="#c27753" stop-opacity=".68"/></linearGradient>
</defs>
<path fill="url(#guide)" d="M0 0h1040v280H0z"/>
<g transform="translate(35 145)" stroke="url(#beam)" stroke-width="1.1">
 <path d="M-45 112Q67 72 124-36T249-18Q278 45 319 38M-45 93q122-33 175-127t119 8q31 57 70 55M-45 74q130-25 181-111t120 3q28 56 63 56M-45 55q137-17 187-93t120 0q25 53 57 53M-45 36q144-10 194-76t120 0q25 52 50 50M-45 17q150-1 198-58t120 2q25 49 46 46M-45-2q156 7 204-40t120 1q26 49 40 42"/>
 <path d="M690 34Q740 38 798-40T1050 47M690 26q51 2 112-78t248 83M690 18q54-1 118-80t242 77M690 10q57-4 124-83t236 73M690 2q60-7 128-85t232 65M690-6q63-10 134-88t226 60M690-14q65-13 139-92t221 55"/>
</g>
<g fill="#b75c34"><circle cx="179" cy="95" r="2.4"/><circle cx="873" cy="63" r="3"/><circle cx="90" cy="237" r="2"/></g>
</svg>
`, "image/svg+xml; charset=utf-8", '"78f6e9c8562a83f122cdae1122840555a0781f2f607b2978abc75056d01710c7"'], "/themes/dawn.css": [`/* Dawn: independently drawn and styled. No DawnUI scripts, code, icons, fonts, or images. */
[data-theme-pack="dawn"]{
  color-scheme:light;
  --bg:#f6f6f5;--paper:#fff;--glass:#f9f9f8;--text:#171717;--sub:#4b4b4b;--faint:#5d5d5b;--line:#dededb;
  --accent:#1d1c1b;--on-accent:#fff;--accent-text:#232120;--active:#e9e8e5;--chip:#ededeb;--focus:#a74920;--red:#a33325;
  --shadow:0 10px 24px #00000013;--signal:#cf632b;--dialog-backdrop:#151515c4;--dialog-shadow:0 24px 88px #0005;
  --hero:#fafaf8;--hero-text:#171717;--hero-sub:#575351;
  --card-surface:#201f1e;--card-featured:#302622;--card-ink:#fbfafa;--card-muted:#dfddda;--card-faint:#c3c1be;
  --card-border:#3a3734;--card-chip:#3c3836;--card-chip-ink:#efedeb;--card-inset:#ffc7a9;
  --radius-control:13px;--radius-card:15px;--radius-hero:18px;--radius-dialog:22px;
  --badge-0:#ece9e6;--badge-ink-0:#282321;--badge-1:#f3dfd3;--badge-ink-1:#562d1c;--badge-2:#f4d9c8;--badge-ink-2:#59280f;
  --badge-3:#dfdfe0;--badge-ink-3:#282424;--badge-4:#ebe5dd;--badge-ink-4:#40342d;
}
[data-theme-pack="dawn"][data-theme="dark"]{
  color-scheme:dark;--bg:#151514;--paper:#232220;--glass:#191918;--text:#f7f5f2;--sub:#dedbd7;--faint:#c0bcb8;--line:#413e3c;
  --accent:#f2ede9;--on-accent:#242020;--accent-text:#f6ede8;--active:#363332;--chip:#2f2d2b;--focus:#f4a881;--red:#ffa89f;
  --shadow:0 12px 27px #0004;--signal:#ec966b;--dialog-backdrop:#000b;--dialog-shadow:0 24px 88px #0008;
  --hero:#1c1b1a;--hero-text:#faf7f5;--hero-sub:#d3cbc5;--card-surface:#262322;--card-featured:#332720;--card-border:#49423e;
}
@media(prefers-color-scheme:dark){
  [data-theme-pack="dawn"][data-theme="auto"]{
    color-scheme:dark;--bg:#151514;--paper:#232220;--glass:#191918;--text:#f7f5f2;--sub:#dedbd7;--faint:#c0bcb8;--line:#413e3c;
    --accent:#f2ede9;--on-accent:#242020;--accent-text:#f6ede8;--active:#363332;--chip:#2f2d2b;--focus:#f4a881;--red:#ffa89f;
    --shadow:0 12px 27px #0004;--signal:#ec966b;--dialog-backdrop:#000b;--dialog-shadow:0 24px 88px #0008;
    --hero:#1c1b1a;--hero-text:#faf7f5;--hero-sub:#d3cbc5;--card-surface:#262322;--card-featured:#332720;--card-border:#49423e;
  }
}
html[data-theme-pack="dawn"] .brand img{filter:grayscale(1);border-radius:10px}
html[data-theme-pack="dawn"] .hero{min-height:275px;justify-content:center;text-align:center;border-color:var(--line)}
html[data-theme-pack="dawn"] .hero-content{width:min(92%,700px);padding:31px 22px}
html[data-theme-pack="dawn"] .hero h1{font-size:clamp(28px,4.1vw,58px);letter-spacing:-.065em;font-weight:850}
html[data-theme-pack="dawn"] .hero .eyebrow{display:inline-flex;justify-content:center;background:var(--paper);border:1px solid var(--line);border-radius:999px;padding:6px 10px;margin-bottom:14px}
html[data-theme-pack="dawn"] .hero-art{inset:0;width:100%;max-width:none;height:100%;object-fit:cover;object-position:center center;opacity:.7}
html[data-theme-pack="dawn"] .search{margin-inline:auto;text-align:left;border-radius:15px}
html[data-theme-pack="dawn"] .tag[aria-pressed="true"]{box-shadow:0 2px 4px #0002}
html[data-theme-pack="dawn"] .navitem[aria-pressed="true"]{border-color:var(--line);box-shadow:inset 2px 0 var(--signal)}
html[data-theme-pack="dawn"] .card{background-image:linear-gradient(140deg,#ffffff09,transparent 65%)}
html[data-theme-pack="dawn"] .card:hover{transform:translateY(-2px);border-color:var(--signal)}
html[data-theme-pack="dawn"] .card:active{transform:translateY(0)}
@media(max-width:720px){
 html[data-theme-pack="dawn"] .hero{min-height:207px}
 html[data-theme-pack="dawn"] .hero h1{max-width:none;letter-spacing:-.055em;font-size:clamp(23px,6.5vw,34px)}
 html[data-theme-pack="dawn"] .hero-content{width:100%;padding:19px 11px}
 html[data-theme-pack="dawn"] .hero .eyebrow{margin-bottom:9px}
 html[data-theme-pack="dawn"] .hero-art{opacity:.48}
}
@media(prefers-reduced-motion:reduce){html[data-theme-pack="dawn"] .card:hover,html[data-theme-pack="dawn"] .card:active{transform:none}}
`, "text/css; charset=utf-8", '"d719acf31cd89856a028acfcee4d62246b292396b4c234cc907f4606ddfcf995"'], "/themes/forest.css": [`/* Waymark original palette. Appearance packs override semantic tokens, not app behavior. */
:root,[data-theme-pack="forest"]{color-scheme:light;--card-surface:var(--paper);--card-ink:var(--text);--card-muted:var(--sub);--card-faint:var(--faint);--card-border:var(--line);--card-chip:var(--chip);--card-inset:var(--accent-text);--card-chip-ink:var(--sub);--card-featured:color-mix(in srgb,var(--active) 38%,var(--paper));--signal:#79a466;--dialog-backdrop:#12291ed0;--dialog-shadow:0 24px 90px #0a21134c;--radius-control:9px;--radius-card:12px;--radius-hero:19px;--radius-dialog:17px;--badge-0:#ddebcc;--badge-ink-0:#253c31;--badge-1:#dce4ec;--badge-ink-1:#2a425c;--badge-2:#f0dfcc;--badge-ink-2:#674630;--badge-3:#e8dfee;--badge-ink-3:#5a3c65;--badge-4:#efe8c0;--badge-ink-4:#5a5028;--bg:#f5f6f0;--paper:#fbfcf8;--glass:#f9faf5;--text:#1d3229;--sub:#53645a;--faint:#66746a;--line:#dce3d9;--accent:#284d3b;--accent-text:#284d3b;--on-accent:#f5fae7;--active:#e1ecd9;--chip:#edf0e8;--hero:#e4ebd5;--hero-text:#253d31;--hero-sub:#4a6450;--shadow:0 10px 28px #243f2c0b;--focus:#487344;--red:#9a3932;--mono:ui-monospace,SFMono-Regular,Consolas,monospace;--sans:Inter,-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei','Noto Sans CJK SC',system-ui,sans-serif}
[data-theme-pack="forest"][data-theme="dark"]{color-scheme:dark;--bg:#151d19;--paper:#1c2720;--glass:#19231e;--text:#e5eee7;--sub:#b1c2b7;--faint:#9bac9f;--line:#34463b;--accent:#cde59b;--accent-text:#cde59b;--on-accent:#263621;--active:#314538;--chip:#27372d;--hero:#2a3c30;--hero-text:#edfae7;--hero-sub:#c6d7bd;--focus:#a2c879;--red:#ffa29b;--shadow:0 10px 28px #0002}
@media(prefers-color-scheme:dark){[data-theme-pack="forest"][data-theme="auto"]{color-scheme:dark;--bg:#151d19;--paper:#1c2720;--glass:#19231e;--text:#e5eee7;--sub:#b1c2b7;--faint:#9bac9f;--line:#34463b;--accent:#cde59b;--accent-text:#cde59b;--on-accent:#263621;--active:#314538;--chip:#27372d;--hero:#2a3c30;--hero-text:#edfae7;--hero-sub:#c6d7bd;--focus:#a2c879;--red:#ffa29b;--shadow:0 10px 28px #0002}}
`, "text/css; charset=utf-8", '"aee5062e3eb337a21495b111c6456ed1a13a31c4117768b005a2aa4064dffcd0"'], "/themes/registry.js": [`/* Add an original theme's stylesheet in index.html and register its id here. */
(() => {
  const themes = [
    {id:'forest',name:'\u677E\u6797',description:'\u539F\u6709\u7684\u7EFF\u8272\u6307\u5357\u9488\u98CE\u683C',hero:'/orbit.svg'},
    {id:'dawn',name:'\u66D9\u5149',description:'\u9ED1\u767D\u76EE\u5F55\uFF0C\u5E26\u4E00\u70B9\u6696\u6A59',hero:'/themes/dawn-horizon.svg'},
  ];
  const modes = ['auto','light','dark'];
  const root = document.documentElement;
  function apply(id, mode, save=false){
    const entry=themes.find(x=>x.id===id)??themes[0];
    const appearance=modes.includes(mode)?mode:'auto';
    root.dataset.themePack=entry.id;root.dataset.theme=appearance;
    if(save){try{localStorage.setItem('waymark-theme-pack',entry.id);localStorage.setItem('waymark-theme',appearance);}catch{}}
    return entry;
  }
  let pack, mode;
  try{pack=localStorage.getItem('waymark-theme-pack');mode=localStorage.getItem('waymark-theme');if(localStorage.getItem('waymark-reduced-motion')==='yes')root.dataset.motion='reduce';}catch{}
  apply(pack,mode);
  window.WaymarkThemes={catalog:themes,apply};
})();
`, "text/javascript; charset=utf-8", '"f2003b2fdcc2b48c2ff8689c1305e6932f7fb6e700d1b9a84fa9cdd37e8380b5"'] };

// src/single-entry.mjs
function staticAssets(request) {
  let path = new URL(request.url).pathname;
  if (path === "/" && (path = "/index.html"), (path === "/prepare-admin" || path === "/prepare-admin/") && (path = "/prepare-admin.html"), !Object.hasOwn(waymark_embedded_assets_default, path)) return new Response("Not found", { status: 404 });
  if (!["GET", "HEAD"].includes(request.method)) return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
  let [body, type, etag] = waymark_embedded_assets_default[path], headers = { "Content-Type": type, "Cache-Control": "public, max-age=0, must-revalidate", ETag: etag }, tags = (request.headers.get("If-None-Match") || "").split(",").map((value) => value.trim().replace(/^W\//, ""));
  return tags.includes("*") || tags.includes(etag) ? new Response(null, { status: 304, headers }) : new Response(request.method === "HEAD" ? null : body, { headers });
}
var single_entry_default = { fetch(request, env) {
  return worker_default.fetch(request, { ...env, ASSETS: { fetch: staticAssets } });
} };
export {
  single_entry_default as default
};
