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


The ISC License

Copyright (c) Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR
IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

====

The following license is the one that governed sax, from which saxes
was forked. Isaac Schlueter is not *directly* involved with saxes so
don't go bugging him for saxes issues.

The ISC License

Copyright (c) Isaac Z. Schlueter and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR
IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

====

`String.fromCodePoint` by Mathias Bynens is no longer used, but it can
still be found in old commits. It was once used according to terms of
MIT License, as follows:

    Copyright Mathias Bynens <https://mathiasbynens.be/>

    Permission is hereby granted, free of charge, to any person obtaining
    a copy of this software and associated documentation files (the
    "Software"), to deal in the Software without restriction, including
    without limitation the rights to use, copy, modify, merge, publish,
    distribute, sublicense, and/or sell copies of the Software, and to
    permit persons to whom the Software is furnished to do so, subject to
    the following conditions:

    The above copyright notice and this permission notice shall be
    included in all copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
    EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
    MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
    NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
    LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
    OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
    WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.


Copyright Louis-Dominique Dubeau and contributors to xmlchars

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

*/
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf, __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from == "object" || typeof from == "function")
    for (let key of __getOwnPropNames(from))
      !__hasOwnProp.call(to, key) && key !== except && __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: !0 }) : target,
  mod
));

// node_modules/xmlchars/xml/1.0/ed5.js
var require_ed5 = __commonJS({
  "node_modules/xmlchars/xml/1.0/ed5.js"(exports) {
    "use strict";
    /**
     * Character classes and associated utilities for the 5th edition of XML 1.0.
     *
     * @author Louis-Dominique Dubeau
     * @license MIT
     * @copyright Louis-Dominique Dubeau
     */
    Object.defineProperty(exports, "__esModule", { value: !0 });
    exports.CHAR = `	
\r -\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}`;
    exports.S = ` 	\r
`;
    exports.NAME_START_CHAR = ":A-Z_a-z\xC0-\xD6\xD8-\xF6\xF8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u{10000}-\u{EFFFF}";
    exports.NAME_CHAR = "-" + exports.NAME_START_CHAR + ".0-9\xB7\u0300-\u036F\u203F-\u2040";
    exports.CHAR_RE = new RegExp("^[" + exports.CHAR + "]$", "u");
    exports.S_RE = new RegExp("^[" + exports.S + "]+$", "u");
    exports.NAME_START_CHAR_RE = new RegExp("^[" + exports.NAME_START_CHAR + "]$", "u");
    exports.NAME_CHAR_RE = new RegExp("^[" + exports.NAME_CHAR + "]$", "u");
    exports.NAME_RE = new RegExp("^[" + exports.NAME_START_CHAR + "][" + exports.NAME_CHAR + "]*$", "u");
    exports.NMTOKEN_RE = new RegExp("^[" + exports.NAME_CHAR + "]+$", "u");
    var TAB = 9, NL = 10, CR = 13, SPACE = 32;
    exports.S_LIST = [SPACE, NL, CR, TAB];
    function isChar(c) {
      return c >= SPACE && c <= 55295 || c === NL || c === CR || c === TAB || c >= 57344 && c <= 65533 || c >= 65536 && c <= 1114111;
    }
    exports.isChar = isChar;
    function isS(c) {
      return c === SPACE || c === NL || c === CR || c === TAB;
    }
    exports.isS = isS;
    function isNameStartChar(c) {
      return c >= 65 && c <= 90 || c >= 97 && c <= 122 || c === 58 || c === 95 || c === 8204 || c === 8205 || c >= 192 && c <= 214 || c >= 216 && c <= 246 || c >= 248 && c <= 767 || c >= 880 && c <= 893 || c >= 895 && c <= 8191 || c >= 8304 && c <= 8591 || c >= 11264 && c <= 12271 || c >= 12289 && c <= 55295 || c >= 63744 && c <= 64975 || c >= 65008 && c <= 65533 || c >= 65536 && c <= 983039;
    }
    exports.isNameStartChar = isNameStartChar;
    function isNameChar(c) {
      return isNameStartChar(c) || c >= 48 && c <= 57 || c === 45 || c === 46 || c === 183 || c >= 768 && c <= 879 || c >= 8255 && c <= 8256;
    }
    exports.isNameChar = isNameChar;
  }
});

// node_modules/xmlchars/xml/1.1/ed2.js
var require_ed2 = __commonJS({
  "node_modules/xmlchars/xml/1.1/ed2.js"(exports) {
    "use strict";
    /**
     * Character classes and associated utilities for the 2nd edition of XML 1.1.
     *
     * @author Louis-Dominique Dubeau
     * @license MIT
     * @copyright Louis-Dominique Dubeau
     */
    Object.defineProperty(exports, "__esModule", { value: !0 });
    exports.CHAR = "-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}";
    exports.RESTRICTED_CHAR = "-\b\v\f-\x7F-\x84\x86-\x9F";
    exports.S = ` 	\r
`;
    exports.NAME_START_CHAR = ":A-Z_a-z\xC0-\xD6\xD8-\xF6\xF8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u{10000}-\u{EFFFF}";
    exports.NAME_CHAR = "-" + exports.NAME_START_CHAR + ".0-9\xB7\u0300-\u036F\u203F-\u2040";
    exports.CHAR_RE = new RegExp("^[" + exports.CHAR + "]$", "u");
    exports.RESTRICTED_CHAR_RE = new RegExp("^[" + exports.RESTRICTED_CHAR + "]$", "u");
    exports.S_RE = new RegExp("^[" + exports.S + "]+$", "u");
    exports.NAME_START_CHAR_RE = new RegExp("^[" + exports.NAME_START_CHAR + "]$", "u");
    exports.NAME_CHAR_RE = new RegExp("^[" + exports.NAME_CHAR + "]$", "u");
    exports.NAME_RE = new RegExp("^[" + exports.NAME_START_CHAR + "][" + exports.NAME_CHAR + "]*$", "u");
    exports.NMTOKEN_RE = new RegExp("^[" + exports.NAME_CHAR + "]+$", "u");
    var TAB = 9, NL = 10, CR = 13, SPACE = 32;
    exports.S_LIST = [SPACE, NL, CR, TAB];
    function isChar(c) {
      return c >= 1 && c <= 55295 || c >= 57344 && c <= 65533 || c >= 65536 && c <= 1114111;
    }
    exports.isChar = isChar;
    function isRestrictedChar(c) {
      return c >= 1 && c <= 8 || c === 11 || c === 12 || c >= 14 && c <= 31 || c >= 127 && c <= 132 || c >= 134 && c <= 159;
    }
    exports.isRestrictedChar = isRestrictedChar;
    function isCharAndNotRestricted(c) {
      return c === 9 || c === 10 || c === 13 || c > 31 && c < 127 || c === 133 || c > 159 && c <= 55295 || c >= 57344 && c <= 65533 || c >= 65536 && c <= 1114111;
    }
    exports.isCharAndNotRestricted = isCharAndNotRestricted;
    function isS(c) {
      return c === SPACE || c === NL || c === CR || c === TAB;
    }
    exports.isS = isS;
    function isNameStartChar(c) {
      return c >= 65 && c <= 90 || c >= 97 && c <= 122 || c === 58 || c === 95 || c === 8204 || c === 8205 || c >= 192 && c <= 214 || c >= 216 && c <= 246 || c >= 248 && c <= 767 || c >= 880 && c <= 893 || c >= 895 && c <= 8191 || c >= 8304 && c <= 8591 || c >= 11264 && c <= 12271 || c >= 12289 && c <= 55295 || c >= 63744 && c <= 64975 || c >= 65008 && c <= 65533 || c >= 65536 && c <= 983039;
    }
    exports.isNameStartChar = isNameStartChar;
    function isNameChar(c) {
      return isNameStartChar(c) || c >= 48 && c <= 57 || c === 45 || c === 46 || c === 183 || c >= 768 && c <= 879 || c >= 8255 && c <= 8256;
    }
    exports.isNameChar = isNameChar;
  }
});

// node_modules/xmlchars/xmlns/1.0/ed3.js
var require_ed3 = __commonJS({
  "node_modules/xmlchars/xmlns/1.0/ed3.js"(exports) {
    "use strict";
    /**
     * Character class utilities for XML NS 1.0 edition 3.
     *
     * @author Louis-Dominique Dubeau
     * @license MIT
     * @copyright Louis-Dominique Dubeau
     */
    Object.defineProperty(exports, "__esModule", { value: !0 });
    exports.NC_NAME_START_CHAR = "A-Z_a-z\xC0-\xD6\xD8-\xF6\xF8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u{10000}-\u{EFFFF}";
    exports.NC_NAME_CHAR = "-" + exports.NC_NAME_START_CHAR + ".0-9\xB7\u0300-\u036F\u203F-\u2040";
    exports.NC_NAME_START_CHAR_RE = new RegExp("^[" + exports.NC_NAME_START_CHAR + "]$", "u");
    exports.NC_NAME_CHAR_RE = new RegExp("^[" + exports.NC_NAME_CHAR + "]$", "u");
    exports.NC_NAME_RE = new RegExp("^[" + exports.NC_NAME_START_CHAR + "][" + exports.NC_NAME_CHAR + "]*$", "u");
    function isNCNameStartChar(c) {
      return c >= 65 && c <= 90 || c === 95 || c >= 97 && c <= 122 || c >= 192 && c <= 214 || c >= 216 && c <= 246 || c >= 248 && c <= 767 || c >= 880 && c <= 893 || c >= 895 && c <= 8191 || c >= 8204 && c <= 8205 || c >= 8304 && c <= 8591 || c >= 11264 && c <= 12271 || c >= 12289 && c <= 55295 || c >= 63744 && c <= 64975 || c >= 65008 && c <= 65533 || c >= 65536 && c <= 983039;
    }
    exports.isNCNameStartChar = isNCNameStartChar;
    function isNCNameChar(c) {
      return isNCNameStartChar(c) || c === 45 || c === 46 || c >= 48 && c <= 57 || c === 183 || c >= 768 && c <= 879 || c >= 8255 && c <= 8256;
    }
    exports.isNCNameChar = isNCNameChar;
  }
});

// node_modules/saxes/saxes.js
var require_saxes = __commonJS({
  "node_modules/saxes/saxes.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: !0 });
    exports.SaxesParser = exports.EVENTS = void 0;
    var ed5 = require_ed5(), ed2 = require_ed2(), NSed3 = require_ed3(), isS = ed5.isS, isChar10 = ed5.isChar, isNameStartChar = ed5.isNameStartChar, isNameChar = ed5.isNameChar, S_LIST = ed5.S_LIST, NAME_RE = ed5.NAME_RE, isChar11 = ed2.isChar, isNCNameStartChar = NSed3.isNCNameStartChar, isNCNameChar = NSed3.isNCNameChar, NC_NAME_RE = NSed3.NC_NAME_RE, XML_NAMESPACE = "http://www.w3.org/XML/1998/namespace", XMLNS_NAMESPACE = "http://www.w3.org/2000/xmlns/", rootNS = {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment
      __proto__: null,
      xml: XML_NAMESPACE,
      xmlns: XMLNS_NAMESPACE
    }, XML_ENTITIES = {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment
      __proto__: null,
      amp: "&",
      gt: ">",
      lt: "<",
      quot: '"',
      apos: "'"
    }, EOC = -1, NL_LIKE = -2, S_BEGIN = 0, S_BEGIN_WHITESPACE = 1, S_DOCTYPE = 2, S_DOCTYPE_QUOTE = 3, S_DTD = 4, S_DTD_QUOTED = 5, S_DTD_OPEN_WAKA = 6, S_DTD_OPEN_WAKA_BANG = 7, S_DTD_COMMENT = 8, S_DTD_COMMENT_ENDING = 9, S_DTD_COMMENT_ENDED = 10, S_DTD_PI = 11, S_DTD_PI_ENDING = 12, S_TEXT = 13, S_ENTITY = 14, S_OPEN_WAKA = 15, S_OPEN_WAKA_BANG = 16, S_COMMENT = 17, S_COMMENT_ENDING = 18, S_COMMENT_ENDED = 19, S_CDATA = 20, S_CDATA_ENDING = 21, S_CDATA_ENDING_2 = 22, S_PI_FIRST_CHAR = 23, S_PI_REST = 24, S_PI_BODY = 25, S_PI_ENDING = 26, S_XML_DECL_NAME_START = 27, S_XML_DECL_NAME = 28, S_XML_DECL_EQ = 29, S_XML_DECL_VALUE_START = 30, S_XML_DECL_VALUE = 31, S_XML_DECL_SEPARATOR = 32, S_XML_DECL_ENDING = 33, S_OPEN_TAG = 34, S_OPEN_TAG_SLASH = 35, S_ATTRIB = 36, S_ATTRIB_NAME = 37, S_ATTRIB_NAME_SAW_WHITE = 38, S_ATTRIB_VALUE = 39, S_ATTRIB_VALUE_QUOTED = 40, S_ATTRIB_VALUE_CLOSED = 41, S_ATTRIB_VALUE_UNQUOTED = 42, S_CLOSE_TAG = 43, S_CLOSE_TAG_SAW_WHITE = 44, TAB = 9, NL = 10, CR = 13, SPACE = 32, BANG = 33, DQUOTE = 34, AMP = 38, SQUOTE = 39, MINUS = 45, FORWARD_SLASH = 47, SEMICOLON = 59, LESS = 60, EQUAL = 61, GREATER = 62, QUESTION = 63, OPEN_BRACKET = 91, CLOSE_BRACKET = 93, NEL = 133, LS = 8232, isQuote = (c) => c === DQUOTE || c === SQUOTE, QUOTES = [DQUOTE, SQUOTE], DOCTYPE_TERMINATOR = [...QUOTES, OPEN_BRACKET, GREATER], DTD_TERMINATOR = [...QUOTES, LESS, CLOSE_BRACKET], XML_DECL_NAME_TERMINATOR = [EQUAL, QUESTION, ...S_LIST], ATTRIB_VALUE_UNQUOTED_TERMINATOR = [...S_LIST, GREATER, AMP, LESS];
    function nsPairCheck(parser, prefix, uri) {
      switch (prefix) {
        case "xml":
          uri !== XML_NAMESPACE && parser.fail(`xml prefix must be bound to ${XML_NAMESPACE}.`);
          break;
        case "xmlns":
          uri !== XMLNS_NAMESPACE && parser.fail(`xmlns prefix must be bound to ${XMLNS_NAMESPACE}.`);
          break;
        default:
      }
      switch (uri) {
        case XMLNS_NAMESPACE:
          parser.fail(prefix === "" ? `the default namespace may not be set to ${uri}.` : `may not assign a prefix (even "xmlns") to the URI ${XMLNS_NAMESPACE}.`);
          break;
        case XML_NAMESPACE:
          switch (prefix) {
            case "xml":
              break;
            case "":
              parser.fail(`the default namespace may not be set to ${uri}.`);
              break;
            default:
              parser.fail("may not assign the xml namespace to another prefix.");
          }
          break;
        default:
      }
    }
    function nsMappingCheck(parser, mapping) {
      for (let local of Object.keys(mapping))
        nsPairCheck(parser, local, mapping[local]);
    }
    var isNCName = (name) => NC_NAME_RE.test(name), isName = (name) => NAME_RE.test(name), FORBIDDEN_START = 0, FORBIDDEN_BRACKET = 1, FORBIDDEN_BRACKET_BRACKET = 2;
    exports.EVENTS = [
      "xmldecl",
      "text",
      "processinginstruction",
      "doctype",
      "comment",
      "opentagstart",
      "attribute",
      "opentag",
      "closetag",
      "cdata",
      "error",
      "end",
      "ready"
    ];
    var EVENT_NAME_TO_HANDLER_NAME = {
      xmldecl: "xmldeclHandler",
      text: "textHandler",
      processinginstruction: "piHandler",
      doctype: "doctypeHandler",
      comment: "commentHandler",
      opentagstart: "openTagStartHandler",
      attribute: "attributeHandler",
      opentag: "openTagHandler",
      closetag: "closeTagHandler",
      cdata: "cdataHandler",
      error: "errorHandler",
      end: "endHandler",
      ready: "readyHandler"
    }, SaxesParser2 = class {
      /**
       * @param opt The parser options.
       */
      constructor(opt) {
        this.opt = opt ?? {}, this.fragmentOpt = !!this.opt.fragment;
        let xmlnsOpt = this.xmlnsOpt = !!this.opt.xmlns;
        if (this.trackPosition = this.opt.position !== !1, this.fileName = this.opt.fileName, xmlnsOpt) {
          this.nameStartCheck = isNCNameStartChar, this.nameCheck = isNCNameChar, this.isName = isNCName, this.processAttribs = this.processAttribsNS, this.pushAttrib = this.pushAttribNS, this.ns = Object.assign({ __proto__: null }, rootNS);
          let additional = this.opt.additionalNamespaces;
          additional != null && (nsMappingCheck(this, additional), Object.assign(this.ns, additional));
        } else
          this.nameStartCheck = isNameStartChar, this.nameCheck = isNameChar, this.isName = isName, this.processAttribs = this.processAttribsPlain, this.pushAttrib = this.pushAttribPlain;
        this.stateTable = [
          /* eslint-disable @typescript-eslint/unbound-method */
          this.sBegin,
          this.sBeginWhitespace,
          this.sDoctype,
          this.sDoctypeQuote,
          this.sDTD,
          this.sDTDQuoted,
          this.sDTDOpenWaka,
          this.sDTDOpenWakaBang,
          this.sDTDComment,
          this.sDTDCommentEnding,
          this.sDTDCommentEnded,
          this.sDTDPI,
          this.sDTDPIEnding,
          this.sText,
          this.sEntity,
          this.sOpenWaka,
          this.sOpenWakaBang,
          this.sComment,
          this.sCommentEnding,
          this.sCommentEnded,
          this.sCData,
          this.sCDataEnding,
          this.sCDataEnding2,
          this.sPIFirstChar,
          this.sPIRest,
          this.sPIBody,
          this.sPIEnding,
          this.sXMLDeclNameStart,
          this.sXMLDeclName,
          this.sXMLDeclEq,
          this.sXMLDeclValueStart,
          this.sXMLDeclValue,
          this.sXMLDeclSeparator,
          this.sXMLDeclEnding,
          this.sOpenTag,
          this.sOpenTagSlash,
          this.sAttrib,
          this.sAttribName,
          this.sAttribNameSawWhite,
          this.sAttribValue,
          this.sAttribValueQuoted,
          this.sAttribValueClosed,
          this.sAttribValueUnquoted,
          this.sCloseTag,
          this.sCloseTagSawWhite
          /* eslint-enable @typescript-eslint/unbound-method */
        ], this._init();
      }
      /**
       * Indicates whether or not the parser is closed. If ``true``, wait for
       * the ``ready`` event to write again.
       */
      get closed() {
        return this._closed;
      }
      _init() {
        var _a;
        this.openWakaBang = "", this.text = "", this.name = "", this.piTarget = "", this.entity = "", this.q = null, this.tags = [], this.tag = null, this.topNS = null, this.chunk = "", this.chunkPosition = 0, this.i = 0, this.prevI = 0, this.carriedFromPrevious = void 0, this.forbiddenState = FORBIDDEN_START, this.attribList = [];
        let { fragmentOpt } = this;
        this.state = fragmentOpt ? S_TEXT : S_BEGIN, this.reportedTextBeforeRoot = this.reportedTextAfterRoot = this.closedRoot = this.sawRoot = fragmentOpt, this.xmlDeclPossible = !fragmentOpt, this.xmlDeclExpects = ["version"], this.entityReturnState = void 0;
        let { defaultXMLVersion } = this.opt;
        if (defaultXMLVersion === void 0) {
          if (this.opt.forceXMLVersion === !0)
            throw new Error("forceXMLVersion set but defaultXMLVersion is not set");
          defaultXMLVersion = "1.0";
        }
        this.setXMLVersion(defaultXMLVersion), this.positionAtNewLine = 0, this.doctype = !1, this._closed = !1, this.xmlDecl = {
          version: void 0,
          encoding: void 0,
          standalone: void 0
        }, this.line = 1, this.column = 0, this.ENTITIES = Object.create(XML_ENTITIES), (_a = this.readyHandler) === null || _a === void 0 || _a.call(this);
      }
      /**
       * The stream position the parser is currently looking at. This field is
       * zero-based.
       *
       * This field is not based on counting Unicode characters but is to be
       * interpreted as a plain index into a JavaScript string.
       */
      get position() {
        return this.chunkPosition + this.i;
      }
      /**
       * The column number of the next character to be read by the parser.  *
       * This field is zero-based. (The first column in a line is 0.)
       *
       * This field reports the index at which the next character would be in the
       * line if the line were represented as a JavaScript string.  Note that this
       * *can* be different to a count based on the number of *Unicode characters*
       * due to how JavaScript handles astral plane characters.
       *
       * See [[column]] for a number that corresponds to a count of Unicode
       * characters.
       */
      get columnIndex() {
        return this.position - this.positionAtNewLine;
      }
      /**
       * Set an event listener on an event. The parser supports one handler per
       * event type. If you try to set an event handler over an existing handler,
       * the old handler is silently overwritten.
       *
       * @param name The event to listen to.
       *
       * @param handler The handler to set.
       */
      on(name, handler) {
        this[EVENT_NAME_TO_HANDLER_NAME[name]] = handler;
      }
      /**
       * Unset an event handler.
       *
       * @parma name The event to stop listening to.
       */
      off(name) {
        this[EVENT_NAME_TO_HANDLER_NAME[name]] = void 0;
      }
      /**
       * Make an error object. The error object will have a message that contains
       * the ``fileName`` option passed at the creation of the parser. If position
       * tracking was turned on, it will also have line and column number
       * information.
       *
       * @param message The message describing the error to report.
       *
       * @returns An error object with a properly formatted message.
       */
      makeError(message2) {
        var _a;
        let msg = (_a = this.fileName) !== null && _a !== void 0 ? _a : "";
        return this.trackPosition && (msg.length > 0 && (msg += ":"), msg += `${this.line}:${this.column}`), msg.length > 0 && (msg += ": "), new Error(msg + message2);
      }
      /**
       * Report a parsing error. This method is made public so that client code may
       * check for issues that are outside the scope of this project and can report
       * errors.
       *
       * @param message The error to report.
       *
       * @returns this
       */
      fail(message2) {
        let err = this.makeError(message2), handler = this.errorHandler;
        if (handler === void 0)
          throw err;
        return handler(err), this;
      }
      /**
       * Write a XML data to the parser.
       *
       * @param chunk The XML data to write.
       *
       * @returns this
       */
      // We do need object for the type here. Yes, it often causes problems
      // but not in this case.
      write(chunk) {
        if (this.closed)
          return this.fail("cannot write after close; assign an onready handler.");
        let end = !1;
        chunk === null ? (end = !0, chunk = "") : typeof chunk == "object" && (chunk = chunk.toString()), this.carriedFromPrevious !== void 0 && (chunk = `${this.carriedFromPrevious}${chunk}`, this.carriedFromPrevious = void 0);
        let limit = chunk.length, lastCode = chunk.charCodeAt(limit - 1);
        !end && // A trailing CR or surrogate must be carried over to the next
        // chunk.
        (lastCode === CR || lastCode >= 55296 && lastCode <= 56319) && (this.carriedFromPrevious = chunk[limit - 1], limit--, chunk = chunk.slice(0, limit));
        let { stateTable } = this;
        for (this.chunk = chunk, this.i = 0; this.i < limit; )
          stateTable[this.state].call(this);
        return this.chunkPosition += limit, end ? this.end() : this;
      }
      /**
       * Close the current stream. Perform final well-formedness checks and reset
       * the parser tstate.
       *
       * @returns this
       */
      close() {
        return this.write(null);
      }
      /**
       * Get a single code point out of the current chunk. This updates the current
       * position if we do position tracking.
       *
       * This is the algorithm to use for XML 1.0.
       *
       * @returns The character read.
       */
      getCode10() {
        let { chunk, i } = this;
        if (this.prevI = i, this.i = i + 1, i >= chunk.length)
          return EOC;
        let code = chunk.charCodeAt(i);
        if (this.column++, code < 55296) {
          if (code >= SPACE || code === TAB)
            return code;
          switch (code) {
            case NL:
              return this.line++, this.column = 0, this.positionAtNewLine = this.position, NL;
            case CR:
              return chunk.charCodeAt(i + 1) === NL && (this.i = i + 2), this.line++, this.column = 0, this.positionAtNewLine = this.position, NL_LIKE;
            default:
              return this.fail("disallowed character."), code;
          }
        }
        if (code > 56319)
          return code >= 57344 && code <= 65533 || this.fail("disallowed character."), code;
        let final = 65536 + (code - 55296) * 1024 + (chunk.charCodeAt(i + 1) - 56320);
        return this.i = i + 2, final > 1114111 && this.fail("disallowed character."), final;
      }
      /**
       * Get a single code point out of the current chunk. This updates the current
       * position if we do position tracking.
       *
       * This is the algorithm to use for XML 1.1.
       *
       * @returns {number} The character read.
       */
      getCode11() {
        let { chunk, i } = this;
        if (this.prevI = i, this.i = i + 1, i >= chunk.length)
          return EOC;
        let code = chunk.charCodeAt(i);
        if (this.column++, code < 55296) {
          if (code > 31 && code < 127 || code > 159 && code !== LS || code === TAB)
            return code;
          switch (code) {
            case NL:
              return this.line++, this.column = 0, this.positionAtNewLine = this.position, NL;
            case CR: {
              let next = chunk.charCodeAt(i + 1);
              (next === NL || next === NEL) && (this.i = i + 2);
            }
            /* yes, fall through */
            case NEL:
            // 0x85
            case LS:
              return this.line++, this.column = 0, this.positionAtNewLine = this.position, NL_LIKE;
            default:
              return this.fail("disallowed character."), code;
          }
        }
        if (code > 56319)
          return code >= 57344 && code <= 65533 || this.fail("disallowed character."), code;
        let final = 65536 + (code - 55296) * 1024 + (chunk.charCodeAt(i + 1) - 56320);
        return this.i = i + 2, final > 1114111 && this.fail("disallowed character."), final;
      }
      /**
       * Like ``getCode`` but with the return value normalized so that ``NL`` is
       * returned for ``NL_LIKE``.
       */
      getCodeNorm() {
        let c = this.getCode();
        return c === NL_LIKE ? NL : c;
      }
      unget() {
        this.i = this.prevI, this.column--;
      }
      /**
       * Capture characters into a buffer until encountering one of a set of
       * characters.
       *
       * @param chars An array of codepoints. Encountering a character in the array
       * ends the capture. (``chars`` may safely contain ``NL``.)
       *
       * @return The character code that made the capture end, or ``EOC`` if we hit
       * the end of the chunk. The return value cannot be NL_LIKE: NL is returned
       * instead.
       */
      captureTo(chars) {
        let { i: start } = this, { chunk } = this;
        for (; ; ) {
          let c = this.getCode(), isNLLike = c === NL_LIKE, final = isNLLike ? NL : c;
          if (final === EOC || chars.includes(final))
            return this.text += chunk.slice(start, this.prevI), final;
          isNLLike && (this.text += `${chunk.slice(start, this.prevI)}
`, start = this.i);
        }
      }
      /**
       * Capture characters into a buffer until encountering a character.
       *
       * @param char The codepoint that ends the capture. **NOTE ``char`` MAY NOT
       * CONTAIN ``NL``.** Passing ``NL`` will result in buggy behavior.
       *
       * @return ``true`` if we ran into the character. Otherwise, we ran into the
       * end of the current chunk.
       */
      captureToChar(char) {
        let { i: start } = this, { chunk } = this;
        for (; ; ) {
          let c = this.getCode();
          switch (c) {
            case NL_LIKE:
              this.text += `${chunk.slice(start, this.prevI)}
`, start = this.i, c = NL;
              break;
            case EOC:
              return this.text += chunk.slice(start), !1;
            default:
          }
          if (c === char)
            return this.text += chunk.slice(start, this.prevI), !0;
        }
      }
      /**
       * Capture characters that satisfy ``isNameChar`` into the ``name`` field of
       * this parser.
       *
       * @return The character code that made the test fail, or ``EOC`` if we hit
       * the end of the chunk. The return value cannot be NL_LIKE: NL is returned
       * instead.
       */
      captureNameChars() {
        let { chunk, i: start } = this;
        for (; ; ) {
          let c = this.getCode();
          if (c === EOC)
            return this.name += chunk.slice(start), EOC;
          if (!isNameChar(c))
            return this.name += chunk.slice(start, this.prevI), c === NL_LIKE ? NL : c;
        }
      }
      /**
       * Skip white spaces.
       *
       * @return The character that ended the skip, or ``EOC`` if we hit
       * the end of the chunk. The return value cannot be NL_LIKE: NL is returned
       * instead.
       */
      skipSpaces() {
        for (; ; ) {
          let c = this.getCodeNorm();
          if (c === EOC || !isS(c))
            return c;
        }
      }
      setXMLVersion(version) {
        this.currentXMLVersion = version, version === "1.0" ? (this.isChar = isChar10, this.getCode = this.getCode10) : (this.isChar = isChar11, this.getCode = this.getCode11);
      }
      // STATE ENGINE METHODS
      // This needs to be a state separate from S_BEGIN_WHITESPACE because we want
      // to be sure never to come back to this state later.
      sBegin() {
        this.chunk.charCodeAt(0) === 65279 && (this.i++, this.column++), this.state = S_BEGIN_WHITESPACE;
      }
      sBeginWhitespace() {
        let iBefore = this.i, c = this.skipSpaces();
        switch (this.prevI !== iBefore && (this.xmlDeclPossible = !1), c) {
          case LESS:
            if (this.state = S_OPEN_WAKA, this.text.length !== 0)
              throw new Error("no-empty text at start");
            break;
          case EOC:
            break;
          default:
            this.unget(), this.state = S_TEXT, this.xmlDeclPossible = !1;
        }
      }
      sDoctype() {
        var _a;
        let c = this.captureTo(DOCTYPE_TERMINATOR);
        switch (c) {
          case GREATER: {
            (_a = this.doctypeHandler) === null || _a === void 0 || _a.call(this, this.text), this.text = "", this.state = S_TEXT, this.doctype = !0;
            break;
          }
          case EOC:
            break;
          default:
            this.text += String.fromCodePoint(c), c === OPEN_BRACKET ? this.state = S_DTD : isQuote(c) && (this.state = S_DOCTYPE_QUOTE, this.q = c);
        }
      }
      sDoctypeQuote() {
        let q = this.q;
        this.captureToChar(q) && (this.text += String.fromCodePoint(q), this.q = null, this.state = S_DOCTYPE);
      }
      sDTD() {
        let c = this.captureTo(DTD_TERMINATOR);
        c !== EOC && (this.text += String.fromCodePoint(c), c === CLOSE_BRACKET ? this.state = S_DOCTYPE : c === LESS ? this.state = S_DTD_OPEN_WAKA : isQuote(c) && (this.state = S_DTD_QUOTED, this.q = c));
      }
      sDTDQuoted() {
        let q = this.q;
        this.captureToChar(q) && (this.text += String.fromCodePoint(q), this.state = S_DTD, this.q = null);
      }
      sDTDOpenWaka() {
        let c = this.getCodeNorm();
        switch (this.text += String.fromCodePoint(c), c) {
          case BANG:
            this.state = S_DTD_OPEN_WAKA_BANG, this.openWakaBang = "";
            break;
          case QUESTION:
            this.state = S_DTD_PI;
            break;
          default:
            this.state = S_DTD;
        }
      }
      sDTDOpenWakaBang() {
        let char = String.fromCodePoint(this.getCodeNorm()), owb = this.openWakaBang += char;
        this.text += char, owb !== "-" && (this.state = owb === "--" ? S_DTD_COMMENT : S_DTD, this.openWakaBang = "");
      }
      sDTDComment() {
        this.captureToChar(MINUS) && (this.text += "-", this.state = S_DTD_COMMENT_ENDING);
      }
      sDTDCommentEnding() {
        let c = this.getCodeNorm();
        this.text += String.fromCodePoint(c), this.state = c === MINUS ? S_DTD_COMMENT_ENDED : S_DTD_COMMENT;
      }
      sDTDCommentEnded() {
        let c = this.getCodeNorm();
        this.text += String.fromCodePoint(c), c === GREATER ? this.state = S_DTD : (this.fail("malformed comment."), this.state = S_DTD_COMMENT);
      }
      sDTDPI() {
        this.captureToChar(QUESTION) && (this.text += "?", this.state = S_DTD_PI_ENDING);
      }
      sDTDPIEnding() {
        let c = this.getCodeNorm();
        this.text += String.fromCodePoint(c), c === GREATER && (this.state = S_DTD);
      }
      sText() {
        this.tags.length !== 0 ? this.handleTextInRoot() : this.handleTextOutsideRoot();
      }
      sEntity() {
        let { i: start } = this, { chunk } = this;
        loop:
          for (; ; )
            switch (this.getCode()) {
              case NL_LIKE:
                this.entity += `${chunk.slice(start, this.prevI)}
`, start = this.i;
                break;
              case SEMICOLON: {
                let { entityReturnState } = this, entity = this.entity + chunk.slice(start, this.prevI);
                this.state = entityReturnState;
                let parsed;
                entity === "" ? (this.fail("empty entity name."), parsed = "&;") : (parsed = this.parseEntity(entity), this.entity = ""), (entityReturnState !== S_TEXT || this.textHandler !== void 0) && (this.text += parsed);
                break loop;
              }
              case EOC:
                this.entity += chunk.slice(start);
                break loop;
              default:
            }
      }
      sOpenWaka() {
        let c = this.getCode();
        if (isNameStartChar(c))
          this.state = S_OPEN_TAG, this.unget(), this.xmlDeclPossible = !1;
        else
          switch (c) {
            case FORWARD_SLASH:
              this.state = S_CLOSE_TAG, this.xmlDeclPossible = !1;
              break;
            case BANG:
              this.state = S_OPEN_WAKA_BANG, this.openWakaBang = "", this.xmlDeclPossible = !1;
              break;
            case QUESTION:
              this.state = S_PI_FIRST_CHAR;
              break;
            default:
              this.fail("disallowed character in tag name"), this.state = S_TEXT, this.xmlDeclPossible = !1;
          }
      }
      sOpenWakaBang() {
        switch (this.openWakaBang += String.fromCodePoint(this.getCodeNorm()), this.openWakaBang) {
          case "[CDATA[":
            !this.sawRoot && !this.reportedTextBeforeRoot && (this.fail("text data outside of root node."), this.reportedTextBeforeRoot = !0), this.closedRoot && !this.reportedTextAfterRoot && (this.fail("text data outside of root node."), this.reportedTextAfterRoot = !0), this.state = S_CDATA, this.openWakaBang = "";
            break;
          case "--":
            this.state = S_COMMENT, this.openWakaBang = "";
            break;
          case "DOCTYPE":
            this.state = S_DOCTYPE, (this.doctype || this.sawRoot) && this.fail("inappropriately located doctype declaration."), this.openWakaBang = "";
            break;
          default:
            this.openWakaBang.length >= 7 && this.fail("incorrect syntax.");
        }
      }
      sComment() {
        this.captureToChar(MINUS) && (this.state = S_COMMENT_ENDING);
      }
      sCommentEnding() {
        var _a;
        let c = this.getCodeNorm();
        c === MINUS ? (this.state = S_COMMENT_ENDED, (_a = this.commentHandler) === null || _a === void 0 || _a.call(this, this.text), this.text = "") : (this.text += `-${String.fromCodePoint(c)}`, this.state = S_COMMENT);
      }
      sCommentEnded() {
        let c = this.getCodeNorm();
        c !== GREATER ? (this.fail("malformed comment."), this.text += `--${String.fromCodePoint(c)}`, this.state = S_COMMENT) : this.state = S_TEXT;
      }
      sCData() {
        this.captureToChar(CLOSE_BRACKET) && (this.state = S_CDATA_ENDING);
      }
      sCDataEnding() {
        let c = this.getCodeNorm();
        c === CLOSE_BRACKET ? this.state = S_CDATA_ENDING_2 : (this.text += `]${String.fromCodePoint(c)}`, this.state = S_CDATA);
      }
      sCDataEnding2() {
        var _a;
        let c = this.getCodeNorm();
        switch (c) {
          case GREATER: {
            (_a = this.cdataHandler) === null || _a === void 0 || _a.call(this, this.text), this.text = "", this.state = S_TEXT;
            break;
          }
          case CLOSE_BRACKET:
            this.text += "]";
            break;
          default:
            this.text += `]]${String.fromCodePoint(c)}`, this.state = S_CDATA;
        }
      }
      // We need this separate state to check the first character fo the pi target
      // with this.nameStartCheck which allows less characters than this.nameCheck.
      sPIFirstChar() {
        let c = this.getCodeNorm();
        this.nameStartCheck(c) ? (this.piTarget += String.fromCodePoint(c), this.state = S_PI_REST) : c === QUESTION || isS(c) ? (this.fail("processing instruction without a target."), this.state = c === QUESTION ? S_PI_ENDING : S_PI_BODY) : (this.fail("disallowed character in processing instruction name."), this.piTarget += String.fromCodePoint(c), this.state = S_PI_REST);
      }
      sPIRest() {
        let { chunk, i: start } = this;
        for (; ; ) {
          let c = this.getCodeNorm();
          if (c === EOC) {
            this.piTarget += chunk.slice(start);
            return;
          }
          if (!this.nameCheck(c)) {
            this.piTarget += chunk.slice(start, this.prevI);
            let isQuestion = c === QUESTION;
            isQuestion || isS(c) ? this.piTarget === "xml" ? (this.xmlDeclPossible || this.fail("an XML declaration must be at the start of the document."), this.state = isQuestion ? S_XML_DECL_ENDING : S_XML_DECL_NAME_START) : this.state = isQuestion ? S_PI_ENDING : S_PI_BODY : (this.fail("disallowed character in processing instruction name."), this.piTarget += String.fromCodePoint(c));
            break;
          }
        }
      }
      sPIBody() {
        if (this.text.length === 0) {
          let c = this.getCodeNorm();
          c === QUESTION ? this.state = S_PI_ENDING : isS(c) || (this.text = String.fromCodePoint(c));
        } else this.captureToChar(QUESTION) && (this.state = S_PI_ENDING);
      }
      sPIEnding() {
        var _a;
        let c = this.getCodeNorm();
        if (c === GREATER) {
          let { piTarget } = this;
          piTarget.toLowerCase() === "xml" && this.fail("the XML declaration must appear at the start of the document."), (_a = this.piHandler) === null || _a === void 0 || _a.call(this, {
            target: piTarget,
            body: this.text
          }), this.piTarget = this.text = "", this.state = S_TEXT;
        } else c === QUESTION ? this.text += "?" : (this.text += `?${String.fromCodePoint(c)}`, this.state = S_PI_BODY);
        this.xmlDeclPossible = !1;
      }
      sXMLDeclNameStart() {
        let c = this.skipSpaces();
        if (c === QUESTION) {
          this.state = S_XML_DECL_ENDING;
          return;
        }
        c !== EOC && (this.state = S_XML_DECL_NAME, this.name = String.fromCodePoint(c));
      }
      sXMLDeclName() {
        let c = this.captureTo(XML_DECL_NAME_TERMINATOR);
        if (c === QUESTION) {
          this.state = S_XML_DECL_ENDING, this.name += this.text, this.text = "", this.fail("XML declaration is incomplete.");
          return;
        }
        if (isS(c) || c === EQUAL) {
          if (this.name += this.text, this.text = "", !this.xmlDeclExpects.includes(this.name))
            switch (this.name.length) {
              case 0:
                this.fail("did not expect any more name/value pairs.");
                break;
              case 1:
                this.fail(`expected the name ${this.xmlDeclExpects[0]}.`);
                break;
              default:
                this.fail(`expected one of ${this.xmlDeclExpects.join(", ")}`);
            }
          this.state = c === EQUAL ? S_XML_DECL_VALUE_START : S_XML_DECL_EQ;
        }
      }
      sXMLDeclEq() {
        let c = this.getCodeNorm();
        if (c === QUESTION) {
          this.state = S_XML_DECL_ENDING, this.fail("XML declaration is incomplete.");
          return;
        }
        isS(c) || (c !== EQUAL && this.fail("value required."), this.state = S_XML_DECL_VALUE_START);
      }
      sXMLDeclValueStart() {
        let c = this.getCodeNorm();
        if (c === QUESTION) {
          this.state = S_XML_DECL_ENDING, this.fail("XML declaration is incomplete.");
          return;
        }
        isS(c) || (isQuote(c) ? this.q = c : (this.fail("value must be quoted."), this.q = SPACE), this.state = S_XML_DECL_VALUE);
      }
      sXMLDeclValue() {
        let c = this.captureTo([this.q, QUESTION]);
        if (c === QUESTION) {
          this.state = S_XML_DECL_ENDING, this.text = "", this.fail("XML declaration is incomplete.");
          return;
        }
        if (c === EOC)
          return;
        let value = this.text;
        switch (this.text = "", this.name) {
          case "version": {
            this.xmlDeclExpects = ["encoding", "standalone"];
            let version = value;
            this.xmlDecl.version = version, /^1\.[0-9]+$/.test(version) ? this.opt.forceXMLVersion || this.setXMLVersion(version) : this.fail("version number must match /^1\\.[0-9]+$/.");
            break;
          }
          case "encoding":
            /^[A-Za-z][A-Za-z0-9._-]*$/.test(value) || this.fail("encoding value must match /^[A-Za-z0-9][A-Za-z0-9._-]*$/."), this.xmlDeclExpects = ["standalone"], this.xmlDecl.encoding = value;
            break;
          case "standalone":
            value !== "yes" && value !== "no" && this.fail('standalone value must match "yes" or "no".'), this.xmlDeclExpects = [], this.xmlDecl.standalone = value;
            break;
          default:
        }
        this.name = "", this.state = S_XML_DECL_SEPARATOR;
      }
      sXMLDeclSeparator() {
        let c = this.getCodeNorm();
        if (c === QUESTION) {
          this.state = S_XML_DECL_ENDING;
          return;
        }
        isS(c) || (this.fail("whitespace required."), this.unget()), this.state = S_XML_DECL_NAME_START;
      }
      sXMLDeclEnding() {
        var _a;
        this.getCodeNorm() === GREATER ? (this.piTarget !== "xml" ? this.fail("processing instructions are not allowed before root.") : this.name !== "version" && this.xmlDeclExpects.includes("version") && this.fail("XML declaration must contain a version."), (_a = this.xmldeclHandler) === null || _a === void 0 || _a.call(this, this.xmlDecl), this.name = "", this.piTarget = this.text = "", this.state = S_TEXT) : this.fail("The character ? is disallowed anywhere in XML declarations."), this.xmlDeclPossible = !1;
      }
      sOpenTag() {
        var _a;
        let c = this.captureNameChars();
        if (c === EOC)
          return;
        let tag2 = this.tag = {
          name: this.name,
          attributes: /* @__PURE__ */ Object.create(null)
        };
        switch (this.name = "", this.xmlnsOpt && (this.topNS = tag2.ns = /* @__PURE__ */ Object.create(null)), (_a = this.openTagStartHandler) === null || _a === void 0 || _a.call(this, tag2), this.sawRoot = !0, !this.fragmentOpt && this.closedRoot && this.fail("documents may contain only one root."), c) {
          case GREATER:
            this.openTag();
            break;
          case FORWARD_SLASH:
            this.state = S_OPEN_TAG_SLASH;
            break;
          default:
            isS(c) || this.fail("disallowed character in tag name."), this.state = S_ATTRIB;
        }
      }
      sOpenTagSlash() {
        this.getCode() === GREATER ? this.openSelfClosingTag() : (this.fail("forward-slash in opening tag not followed by >."), this.state = S_ATTRIB);
      }
      sAttrib() {
        let c = this.skipSpaces();
        c !== EOC && (isNameStartChar(c) ? (this.unget(), this.state = S_ATTRIB_NAME) : c === GREATER ? this.openTag() : c === FORWARD_SLASH ? this.state = S_OPEN_TAG_SLASH : this.fail("disallowed character in attribute name."));
      }
      sAttribName() {
        let c = this.captureNameChars();
        c === EQUAL ? this.state = S_ATTRIB_VALUE : isS(c) ? this.state = S_ATTRIB_NAME_SAW_WHITE : c === GREATER ? (this.fail("attribute without value."), this.pushAttrib(this.name, this.name), this.name = this.text = "", this.openTag()) : c !== EOC && this.fail("disallowed character in attribute name.");
      }
      sAttribNameSawWhite() {
        let c = this.skipSpaces();
        switch (c) {
          case EOC:
            return;
          case EQUAL:
            this.state = S_ATTRIB_VALUE;
            break;
          default:
            this.fail("attribute without value."), this.text = "", this.name = "", c === GREATER ? this.openTag() : isNameStartChar(c) ? (this.unget(), this.state = S_ATTRIB_NAME) : (this.fail("disallowed character in attribute name."), this.state = S_ATTRIB);
        }
      }
      sAttribValue() {
        let c = this.getCodeNorm();
        isQuote(c) ? (this.q = c, this.state = S_ATTRIB_VALUE_QUOTED) : isS(c) || (this.fail("unquoted attribute value."), this.state = S_ATTRIB_VALUE_UNQUOTED, this.unget());
      }
      sAttribValueQuoted() {
        let { q, chunk } = this, { i: start } = this;
        for (; ; )
          switch (this.getCode()) {
            case q:
              this.pushAttrib(this.name, this.text + chunk.slice(start, this.prevI)), this.name = this.text = "", this.q = null, this.state = S_ATTRIB_VALUE_CLOSED;
              return;
            case AMP:
              this.text += chunk.slice(start, this.prevI), this.state = S_ENTITY, this.entityReturnState = S_ATTRIB_VALUE_QUOTED;
              return;
            case NL:
            case NL_LIKE:
            case TAB:
              this.text += `${chunk.slice(start, this.prevI)} `, start = this.i;
              break;
            case LESS:
              this.text += chunk.slice(start, this.prevI), this.fail("disallowed character.");
              return;
            case EOC:
              this.text += chunk.slice(start);
              return;
            default:
          }
      }
      sAttribValueClosed() {
        let c = this.getCodeNorm();
        isS(c) ? this.state = S_ATTRIB : c === GREATER ? this.openTag() : c === FORWARD_SLASH ? this.state = S_OPEN_TAG_SLASH : isNameStartChar(c) ? (this.fail("no whitespace between attributes."), this.unget(), this.state = S_ATTRIB_NAME) : this.fail("disallowed character in attribute name.");
      }
      sAttribValueUnquoted() {
        let c = this.captureTo(ATTRIB_VALUE_UNQUOTED_TERMINATOR);
        switch (c) {
          case AMP:
            this.state = S_ENTITY, this.entityReturnState = S_ATTRIB_VALUE_UNQUOTED;
            break;
          case LESS:
            this.fail("disallowed character.");
            break;
          case EOC:
            break;
          default:
            this.text.includes("]]>") && this.fail('the string "]]>" is disallowed in char data.'), this.pushAttrib(this.name, this.text), this.name = this.text = "", c === GREATER ? this.openTag() : this.state = S_ATTRIB;
        }
      }
      sCloseTag() {
        let c = this.captureNameChars();
        c === GREATER ? this.closeTag() : isS(c) ? this.state = S_CLOSE_TAG_SAW_WHITE : c !== EOC && this.fail("disallowed character in closing tag.");
      }
      sCloseTagSawWhite() {
        switch (this.skipSpaces()) {
          case GREATER:
            this.closeTag();
            break;
          case EOC:
            break;
          default:
            this.fail("disallowed character in closing tag.");
        }
      }
      // END OF STATE ENGINE METHODS
      handleTextInRoot() {
        let { i: start, forbiddenState } = this, { chunk, textHandler: handler } = this;
        scanLoop:
          for (; ; )
            switch (this.getCode()) {
              case LESS: {
                if (this.state = S_OPEN_WAKA, handler !== void 0) {
                  let { text } = this, slice = chunk.slice(start, this.prevI);
                  text.length !== 0 ? (handler(text + slice), this.text = "") : slice.length !== 0 && handler(slice);
                }
                forbiddenState = FORBIDDEN_START;
                break scanLoop;
              }
              case AMP:
                this.state = S_ENTITY, this.entityReturnState = S_TEXT, handler !== void 0 && (this.text += chunk.slice(start, this.prevI)), forbiddenState = FORBIDDEN_START;
                break scanLoop;
              case CLOSE_BRACKET:
                switch (forbiddenState) {
                  case FORBIDDEN_START:
                    forbiddenState = FORBIDDEN_BRACKET;
                    break;
                  case FORBIDDEN_BRACKET:
                    forbiddenState = FORBIDDEN_BRACKET_BRACKET;
                    break;
                  case FORBIDDEN_BRACKET_BRACKET:
                    break;
                  default:
                    throw new Error("impossible state");
                }
                break;
              case GREATER:
                forbiddenState === FORBIDDEN_BRACKET_BRACKET && this.fail('the string "]]>" is disallowed in char data.'), forbiddenState = FORBIDDEN_START;
                break;
              case NL_LIKE:
                handler !== void 0 && (this.text += `${chunk.slice(start, this.prevI)}
`), start = this.i, forbiddenState = FORBIDDEN_START;
                break;
              case EOC:
                handler !== void 0 && (this.text += chunk.slice(start));
                break scanLoop;
              default:
                forbiddenState = FORBIDDEN_START;
            }
        this.forbiddenState = forbiddenState;
      }
      handleTextOutsideRoot() {
        let { i: start } = this, { chunk, textHandler: handler } = this, nonSpace = !1;
        outRootLoop:
          for (; ; ) {
            let code = this.getCode();
            switch (code) {
              case LESS: {
                if (this.state = S_OPEN_WAKA, handler !== void 0) {
                  let { text } = this, slice = chunk.slice(start, this.prevI);
                  text.length !== 0 ? (handler(text + slice), this.text = "") : slice.length !== 0 && handler(slice);
                }
                break outRootLoop;
              }
              case AMP:
                this.state = S_ENTITY, this.entityReturnState = S_TEXT, handler !== void 0 && (this.text += chunk.slice(start, this.prevI)), nonSpace = !0;
                break outRootLoop;
              case NL_LIKE:
                handler !== void 0 && (this.text += `${chunk.slice(start, this.prevI)}
`), start = this.i;
                break;
              case EOC:
                handler !== void 0 && (this.text += chunk.slice(start));
                break outRootLoop;
              default:
                isS(code) || (nonSpace = !0);
            }
          }
        nonSpace && (!this.sawRoot && !this.reportedTextBeforeRoot && (this.fail("text data outside of root node."), this.reportedTextBeforeRoot = !0), this.closedRoot && !this.reportedTextAfterRoot && (this.fail("text data outside of root node."), this.reportedTextAfterRoot = !0));
      }
      pushAttribNS(name, value) {
        var _a;
        let { prefix, local } = this.qname(name), attr = { name, prefix, local, value };
        if (this.attribList.push(attr), (_a = this.attributeHandler) === null || _a === void 0 || _a.call(this, attr), prefix === "xmlns") {
          let trimmed = value.trim();
          this.currentXMLVersion === "1.0" && trimmed === "" && this.fail("invalid attempt to undefine prefix in XML 1.0"), this.topNS[local] = trimmed, nsPairCheck(this, local, trimmed);
        } else if (name === "xmlns") {
          let trimmed = value.trim();
          this.topNS[""] = trimmed, nsPairCheck(this, "", trimmed);
        }
      }
      pushAttribPlain(name, value) {
        var _a;
        let attr = { name, value };
        this.attribList.push(attr), (_a = this.attributeHandler) === null || _a === void 0 || _a.call(this, attr);
      }
      /**
       * End parsing. This performs final well-formedness checks and resets the
       * parser to a clean state.
       *
       * @returns this
       */
      end() {
        var _a, _b;
        this.sawRoot || this.fail("document must contain a root element.");
        let { tags } = this;
        for (; tags.length > 0; ) {
          let tag2 = tags.pop();
          this.fail(`unclosed tag: ${tag2.name}`);
        }
        this.state !== S_BEGIN && this.state !== S_TEXT && this.fail("unexpected end.");
        let { text } = this;
        return text.length !== 0 && ((_a = this.textHandler) === null || _a === void 0 || _a.call(this, text), this.text = ""), this._closed = !0, (_b = this.endHandler) === null || _b === void 0 || _b.call(this), this._init(), this;
      }
      /**
       * Resolve a namespace prefix.
       *
       * @param prefix The prefix to resolve.
       *
       * @returns The namespace URI or ``undefined`` if the prefix is not defined.
       */
      resolve(prefix) {
        var _a, _b;
        let uri = this.topNS[prefix];
        if (uri !== void 0)
          return uri;
        let { tags } = this;
        for (let index = tags.length - 1; index >= 0; index--)
          if (uri = tags[index].ns[prefix], uri !== void 0)
            return uri;
        return uri = this.ns[prefix], uri !== void 0 ? uri : (_b = (_a = this.opt).resolvePrefix) === null || _b === void 0 ? void 0 : _b.call(_a, prefix);
      }
      /**
       * Parse a qname into its prefix and local name parts.
       *
       * @param name The name to parse
       *
       * @returns
       */
      qname(name) {
        let colon = name.indexOf(":");
        if (colon === -1)
          return { prefix: "", local: name };
        let local = name.slice(colon + 1), prefix = name.slice(0, colon);
        return (prefix === "" || local === "" || local.includes(":")) && this.fail(`malformed name: ${name}.`), { prefix, local };
      }
      processAttribsNS() {
        var _a;
        let { attribList } = this, tag2 = this.tag;
        {
          let { prefix, local } = this.qname(tag2.name);
          tag2.prefix = prefix, tag2.local = local;
          let uri = tag2.uri = (_a = this.resolve(prefix)) !== null && _a !== void 0 ? _a : "";
          prefix !== "" && (prefix === "xmlns" && this.fail('tags may not have "xmlns" as prefix.'), uri === "" && (this.fail(`unbound namespace prefix: ${JSON.stringify(prefix)}.`), tag2.uri = prefix));
        }
        if (attribList.length === 0)
          return;
        let { attributes: attributes2 } = tag2, seen = /* @__PURE__ */ new Set();
        for (let attr of attribList) {
          let { name, prefix, local } = attr, uri, eqname;
          prefix === "" ? (uri = name === "xmlns" ? XMLNS_NAMESPACE : "", eqname = name) : (uri = this.resolve(prefix), uri === void 0 && (this.fail(`unbound namespace prefix: ${JSON.stringify(prefix)}.`), uri = prefix), eqname = `{${uri}}${local}`), seen.has(eqname) && this.fail(`duplicate attribute: ${eqname}.`), seen.add(eqname), attr.uri = uri, attributes2[name] = attr;
        }
        this.attribList = [];
      }
      processAttribsPlain() {
        let { attribList } = this, attributes2 = this.tag.attributes;
        for (let { name, value } of attribList)
          attributes2[name] !== void 0 && this.fail(`duplicate attribute: ${name}.`), attributes2[name] = value;
        this.attribList = [];
      }
      /**
       * Handle a complete open tag. This parser code calls this once it has seen
       * the whole tag. This method checks for well-formeness and then emits
       * ``onopentag``.
       */
      openTag() {
        var _a;
        this.processAttribs();
        let { tags } = this, tag2 = this.tag;
        tag2.isSelfClosing = !1, (_a = this.openTagHandler) === null || _a === void 0 || _a.call(this, tag2), tags.push(tag2), this.state = S_TEXT, this.name = "";
      }
      /**
       * Handle a complete self-closing tag. This parser code calls this once it has
       * seen the whole tag. This method checks for well-formeness and then emits
       * ``onopentag`` and ``onclosetag``.
       */
      openSelfClosingTag() {
        var _a, _b, _c;
        this.processAttribs();
        let { tags } = this, tag2 = this.tag;
        tag2.isSelfClosing = !0, (_a = this.openTagHandler) === null || _a === void 0 || _a.call(this, tag2), (_b = this.closeTagHandler) === null || _b === void 0 || _b.call(this, tag2), (this.tag = (_c = tags[tags.length - 1]) !== null && _c !== void 0 ? _c : null) === null && (this.closedRoot = !0), this.state = S_TEXT, this.name = "";
      }
      /**
       * Handle a complete close tag. This parser code calls this once it has seen
       * the whole tag. This method checks for well-formeness and then emits
       * ``onclosetag``.
       */
      closeTag() {
        let { tags, name } = this;
        if (this.state = S_TEXT, this.name = "", name === "") {
          this.fail("weird empty close tag."), this.text += "</>";
          return;
        }
        let handler = this.closeTagHandler, l = tags.length;
        for (; l-- > 0; ) {
          let tag2 = this.tag = tags.pop();
          if (this.topNS = tag2.ns, handler?.(tag2), tag2.name === name)
            break;
          this.fail("unexpected close tag.");
        }
        l === 0 ? this.closedRoot = !0 : l < 0 && (this.fail(`unmatched closing tag: ${name}.`), this.text += `</${name}>`);
      }
      /**
       * Resolves an entity. Makes any necessary well-formedness checks.
       *
       * @param entity The entity to resolve.
       *
       * @returns The parsed entity.
       */
      parseEntity(entity) {
        if (entity[0] !== "#") {
          let defined = this.ENTITIES[entity];
          return defined !== void 0 ? defined : (this.fail(this.isName(entity) ? "undefined entity." : "disallowed character in entity name."), `&${entity};`);
        }
        let num = NaN;
        return entity[1] === "x" && /^#x[0-9a-f]+$/i.test(entity) ? num = parseInt(entity.slice(2), 16) : /^#[0-9]+$/.test(entity) && (num = parseInt(entity.slice(1), 10)), this.isChar(num) ? String.fromCodePoint(num) : (this.fail("malformed character entity."), `&${entity};`);
      }
    };
    exports.SaxesParser = SaxesParser2;
  }
});

// src/encrypted-backup.mjs
var BACKUP_CRON = "*/5 * * * *";
var backupWeek = (stamp) => Math.floor((stamp - 181200) / 604800), now = () => Math.floor(Date.now() / 1e3), FORMAT = "waymark-backup-v1", SEALED = "waymark-backup-v2", AAD = new TextEncoder().encode(SEALED), DOMAIN = new TextEncoder().encode("WayMark X25519 backup key"), MAX_SNAPSHOT = 3 * 1024 * 1024, backupFields = {
  bookmarks: "id title url description group_name tags_json visibility pinned created_at updated_at private_note alternate_json card_size display_order check_enabled".split(" "),
  group_grants: "provider group_name kind value".split(" "),
  read_later: "id url title created_at".split(" "),
  runtime_settings: "id revision oidc_generation overrides".split(" ")
}, maxRows = { bookmarks: 1e3, group_grants: 2e3, read_later: 200, runtime_settings: 1 }, ordered = { bookmarks: "id", group_grants: "provider,group_name,kind,value", read_later: "id", runtime_settings: "id" };
function base64(bytes) {
  let text = "";
  for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(text);
}
function decode(text) {
  return Uint8Array.from(atob(text), (x) => x.charCodeAt(0));
}
async function readSnapshot(db, stamp, lease) {
  let entries = Object.entries(backupFields), result = await db.batch([
    db.prepare("SELECT name FROM d1_migrations ORDER BY name"),
    ...entries.map(([table, cols]) => db.prepare(`SELECT ${cols.join(",")} FROM ${table} ORDER BY ${ordered[table]} LIMIT ${maxRows[table] + 1}`)),
    ...lease ? [db.prepare("SELECT pending_token,heartbeat_week,instance_id FROM backup_pending WHERE id=1 AND lease_token=?").bind(lease)] : []
  ]), state = lease ? result.at(-1).results[0] : null;
  if (lease && !state) return null;
  let tables = {};
  for (let [i, [key]] of entries.entries())
    if (tables[key] = result[i + 1].results, tables[key].length > maxRows[key]) throw Error("WayMark backup data exceeds supported limits");
  return { snapshot: { format: FORMAT, createdAt: new Date(stamp * 1e3).toISOString(), migrations: result[0].results.map((x) => x.name), tables }, state };
}
async function encryptBackup(snapshot, spki) {
  let bytes = new TextEncoder().encode(JSON.stringify(snapshot));
  if (bytes.byteLength > MAX_SNAPSHOT) throw Error("WayMark backup exceeds supported size");
  let params = { name: "X25519" }, publicKey = await crypto.subtle.importKey("spki", decode(spki), params, !1, []), ephemeral = await crypto.subtle.generateKey(params, !1, ["deriveBits"]), salt = crypto.getRandomValues(new Uint8Array(32)), iv = crypto.getRandomValues(new Uint8Array(12)), secret2 = new Uint8Array(await crypto.subtle.deriveBits({ name: "X25519", public: publicKey }, ephemeral.privateKey, 256));
  try {
    let material = await crypto.subtle.importKey("raw", secret2, "HKDF", !1, ["deriveKey"]), key = await crypto.subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt, info: DOMAIN }, material, { name: "AES-GCM", length: 256 }, !1, ["encrypt"]), [gzip, exchange] = await Promise.all([
      new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer(),
      crypto.subtle.exportKey("spki", ephemeral.publicKey)
    ]), ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: AAD }, key, gzip);
    return { format: SEALED, ephemeral: base64(new Uint8Array(exchange)), salt: base64(salt), iv: base64(iv), ciphertext: base64(new Uint8Array(ciphertext)) };
  } finally {
    secret2.fill(0);
  }
}
var encryptedFile = "waymark-latest.json", metadataFile = "waymark-status.json";
async function pushScheduledBackup(env, stamp, request = fetch) {
  let gist = env.WAYMARK_BACKUP_GIST_ID, owner = env.WAYMARK_BACKUP_GIST_OWNER, token = env.WAYMARK_BACKUP_TOKEN, spki = env.WAYMARK_BACKUP_PUBLIC_KEY;
  if (!gist && !owner && !token && !spki) return { status: "disabled" };
  if (typeof gist != "string" || !/^([a-f0-9]{20,40})$/i.test(gist) || typeof owner != "string" || !/^[-a-z\d]{1,39}$/i.test(owner) || !token || !spki) throw Error("WayMark backup configuration incomplete");
  let lease = crypto.randomUUID(), time = now(), db = env.DB, week2 = backupWeek(stamp);
  if (!await db.prepare(`UPDATE backup_pending SET lease_token=?,lease_until=?
    WHERE id=1 AND (pending_token IS NOT NULL OR heartbeat_week<?) AND (lease_until IS NULL OR lease_until<=?) RETURNING id`).bind(lease, time + 240, week2, time).first()) return { status: "skipped" };
  let published = !1, pending = null, heartbeat = null;
  try {
    let current = await readSnapshot(db, stamp, lease);
    if (!current) return { status: "skipped" };
    let { snapshot, state } = current;
    if (pending = state.pending_token, heartbeat = state.heartbeat_week < week2 ? week2 : null, !pending && heartbeat === null) return { status: "skipped" };
    let material = new TextEncoder().encode(JSON.stringify([state.instance_id, pending, heartbeat])), digest2 = new Uint8Array(await crypto.subtle.digest("SHA-256", material)), marker = Array.from(digest2.slice(0, 16), (v) => v.toString(16).padStart(2, "0")).join(""), api2 = new URL(`https://api.github.com/gists/${gist}`), headers = { accept: "application/vnd.github+json", authorization: `Bearer ${token}`, "user-agent": "WayMark encrypted backup", "x-github-api-version": "2022-11-28" }, r = await request(api2, { headers, redirect: "manual", signal: AbortSignal.timeout(5e3) });
    if (!r.ok)
      throw await r.body?.cancel(), Error("Cannot verify the configured GitHub Gist");
    let info = await r.json();
    if (info.id !== gist || info.owner?.login?.toLowerCase() !== owner.toLowerCase() || info.public !== !1) throw Error("WayMark backups require the configured owner\u2019s secret Gist");
    if (info.files?.[encryptedFile] && info.files?.[metadataFile]?.content)
      try {
        let metadata = JSON.parse(info.files[metadataFile].content);
        if (metadata.format === SEALED && metadata.marker === marker)
          return published = !0, { status: "already" };
      } catch {
      }
    let encrypted = await encryptBackup(snapshot, spki), date = snapshot.createdAt.slice(0, 10), body = JSON.stringify({ files: {
      [encryptedFile]: { content: JSON.stringify(encrypted) + `
` },
      [metadataFile]: { content: JSON.stringify({ format: SEALED, date, marker }) + `
` }
    } });
    if (!await db.prepare("SELECT 1 FROM backup_pending WHERE id=1 AND lease_token=? AND lease_until>?").bind(lease, now()).first()) return { status: "skipped" };
    let write = await request(api2, { method: "PATCH", headers: { ...headers, "content-type": "application/json" }, redirect: "manual", signal: AbortSignal.timeout(9e3), body });
    if (write.status !== 200)
      throw await write.body?.cancel(), Error("GitHub did not accept the encrypted WayMark Gist backup");
    return published = !0, await write.body?.cancel(), { status: "written", date };
  } finally {
    await db.prepare(`UPDATE backup_pending SET lease_token=NULL,lease_until=NULL,
      pending_token=CASE WHEN pending_token=? THEN NULL ELSE pending_token END,
      changed_at=CASE WHEN pending_token=? THEN NULL ELSE changed_at END,
      heartbeat_week=MAX(heartbeat_week,COALESCE(?,heartbeat_week))
      WHERE id=1 AND lease_token=?`).bind(published ? pending : null, published ? pending : null, published ? heartbeat : null, lease).run();
  }
}

// src/favicon-svg.mjs
var import_saxes = __toESM(require_saxes(), 1), ns = "http://www.w3.org/2000/svg", words = (s) => new Set(s.split(" ")), shapes = words("path rect circle ellipse line polyline polygon"), elements = words("svg g defs clipPath mask linearGradient radialGradient stop path rect circle ellipse line polyline polygon"), definitions = words("defs clipPath mask linearGradient radialGradient"), attributes = words("id width height viewBox preserveAspectRatio x y x1 x2 y1 y2 rx ry cx cy r fx fy fr d points transform fill fill-rule fill-opacity stroke stroke-width stroke-linecap stroke-linejoin stroke-miterlimit stroke-dasharray stroke-dashoffset stroke-opacity opacity color vector-effect clip-path clip-rule clipPathUnits mask maskUnits maskContentUnits gradientUnits gradientTransform spreadMethod offset stop-color stop-opacity"), escape = (s) => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;"), fragment = /^url\(#[\w.:-]+\)$/;
function staticSVG(bytes) {
  try {
    let xml = new TextDecoder("utf-8", { fatal: !0 }).decode(bytes), reader = new import_saxes.SaxesParser({ xmlns: !0 }), output = [], root = !1, drawn = !1, depth = 0, skip = 0, count = 0, hiddenAt = 0;
    return reader.on("doctype", () => {
      throw Error("SVG doctype");
    }), reader.on("opentag", ({ local, uri, attributes: attrs }) => {
      if (++depth > 24 || ++count > 256) throw Error("SVG complexity");
      if (!root) {
        if (local !== "svg" || uri && uri !== ns) throw Error("Not SVG");
        root = !0;
      }
      if (skip) {
        skip++;
        return;
      }
      if (uri && uri !== ns || !elements.has(local)) {
        skip = 1;
        return;
      }
      !hiddenAt && definitions.has(local) && (hiddenAt = depth), !hiddenAt && shapes.has(local) && (drawn = !0);
      let tag2 = `<${local}`;
      depth === 1 && (tag2 += ` xmlns="${ns}"`);
      for (let { local: name, uri: attrNS, value } of Object.values(attrs))
        attrNS || !attributes.has(name) || (name === "clip-path" || name === "mask") && value !== "none" && !fragment.test(value) || /url\s*\(/i.test(value) && !fragment.test(value) || /[\\;{}\u0000-\u0008\u000b-\u001f]/u.test(value) || value.includes("/*") || (tag2 += ` ${name}="${escape(value)}"`);
      output.push(tag2 + ">");
    }), reader.on("closetag", ({ local }) => {
      depth === hiddenAt && (hiddenAt = 0), depth--, skip ? skip-- : output.push(`</${local}>`);
    }), reader.write(xml).close(), drawn ? new TextEncoder().encode(output.join("")) : null;
  } catch {
    return null;
  }
}

// src/link-indicators.mjs
var ICON_MAX = 32 * 1024, HTML_MAX = 64 * 1024, MANIFEST_MAX = 16 * 1024, ICON_REQUEST_LIMIT = 13, EXTERNAL_REQUEST_BUDGET = 48, BROWSER_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36", REDIRECTS = /* @__PURE__ */ new Set([301, 302, 303, 307, 308]), MAX_ICONS_PER_RUN = 3, MAX_CHECKS_PER_RUN = 8, MAX_PROBES = 18, ICON_TTL = 3600 * 24 * 7, NEGATIVE_TTL = 3600 * 24 * 2, ICON_REFRESH_CRON = "7 * * * *", STALE_AFTER = 5400;
function targetURL(raw) {
  try {
    let url = new URL(raw), h = url.hostname;
    return url.protocol !== "https:" || url.port || url.username || url.password || h.length > 253 || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/u.test(h) || /\.(?:local|localhost|lan|internal|intranet|home|corp|test|invalid|example|onion|arpa|ts\.net)$/u.test(h) ? null : (url.search = "", url.hash = "", url);
  } catch {
    return null;
  }
}
function publicIPv4(text) {
  let [a, b, c, d] = String(text).split(".").map(Number);
  return !/^\d{1,3}(?:\.\d{1,3}){3}$/.test(text) || [a, b, c, d].some((x) => x > 255) ? !1 : ![0, 10, 127].includes(a) && a < 224 && !(a === 100 && b >= 64 && b <= 127) && !(a === 169 && b === 254) && !(a === 172 && b >= 16 && b <= 31) && !(a === 192 && (b === 168 || b === 0 && [0, 2].includes(c) || b === 88 && c === 99)) && !(a === 198 && ([18, 19].includes(b) || b === 51 && c === 100)) && !(a === 203 && b === 0 && c === 113);
}
function publicIPv6(ip) {
  return /^[23][0-9a-f]{3}:/i.test(ip) && !/^2001:(?:0*:|db8:)|^2002:|^3fff:/i.test(ip);
}
async function bounded(response, max, keepPrefix = !1) {
  if (!response.body) return null;
  if (!keepPrefix && Number(response.headers.get("content-length")) > max)
    return await response.body.cancel(), null;
  let reader = response.body.getReader(), chunks = [], size = 0;
  for (; ; ) {
    let { done, value } = await reader.read();
    if (done) break;
    if (value.byteLength > max - size) {
      if (await reader.cancel(), !keepPrefix) return null;
      chunks.push(value.subarray(0, max - size)), size = max;
      break;
    }
    if (size += value.byteLength, chunks.push(value), keepPrefix && size === max) {
      await reader.cancel();
      break;
    }
  }
  let bytes = new Uint8Array(size), offset = 0;
  for (let chunk of chunks)
    bytes.set(chunk, offset), offset += chunk.byteLength;
  return bytes;
}
async function publicDNS(host, request = fetch, deadline) {
  let attempts = await Promise.all(["A", "AAAA"].map(async (type, i) => {
    let url = new URL("https://cloudflare-dns.com/dns-query");
    url.searchParams.set("name", host), url.searchParams.set("type", type);
    let r = await request(url, { headers: { accept: "application/dns-json" }, redirect: "manual", signal: deadline ? AbortSignal.any([deadline, AbortSignal.timeout(2200)]) : AbortSignal.timeout(2200) });
    if (!r.ok) throw Error("DNS unavailable");
    let bytes = await bounded(r, 12e3);
    if (!bytes) throw Error("DNS response unavailable");
    let data = JSON.parse(new TextDecoder().decode(bytes));
    if (data.Status !== 0 || data.TC === !0) return null;
    let rrType = i ? 28 : 1;
    return (data.Answer ?? []).filter((x) => x.type === rrType).map((x) => x.data);
  })), [a, aaaa] = attempts;
  return !!a && !!aaaa && a.length + aaaa.length > 0 && a.every(publicIPv4) && aaaa.every(publicIPv6);
}
function fetchExternal(url, request, method, signal) {
  return request(url, { method, redirect: "manual", signal });
}
async function checkLink(target, request = fetch, dns = publicDNS) {
  try {
    if (!await dns(target.hostname, request)) return "unknown";
  } catch {
    return "unknown";
  }
  try {
    let signal = AbortSignal.timeout(3500), response = await fetchExternal(target, request, "HEAD", signal);
    return await response.body?.cancel(), (response.status === 405 || response.status === 501) && (response = await request(target, { method: "GET", redirect: "manual", signal, headers: { range: "bytes=0-0" } }), await response.body?.cancel(), response.status === 405 || response.status === 501) ? "unknown" : response.status < 400 || [401, 403].includes(response.status) ? "up" : response.status === 429 ? "unknown" : "down";
  } catch {
    return "down";
  }
}
function statusWrite(db, job, result, stamp) {
  return db.prepare(`INSERT INTO bookmark_health(bookmark_id,target,status,checked_at) SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM bookmarks WHERE id=? AND check_enabled=1 AND url=?)
    ON CONFLICT(bookmark_id) DO UPDATE SET target=excluded.target,status=excluded.status,checked_at=excluded.checked_at WHERE excluded.checked_at>=bookmark_health.checked_at`).bind(job.id, job.url.href, result, stamp, job.id, job.savedURL);
}
async function checkBookmarkNow(db, id, savedURL, request = fetch) {
  let url = targetURL(savedURL);
  if (!url) return;
  let stamp = Math.floor(Date.now() / 1e3), result = await checkLink(url, request);
  await statusWrite(db, { id, url, savedURL }, result, stamp).run();
}
var starts = (bytes, ...values) => values.every((n, i) => bytes[i] === n);
function rasterType(bytes) {
  return bytes?.length ? starts(bytes, 137, 80, 78, 71, 13, 10, 26, 10) ? "image/png" : starts(bytes, 0, 0, 1, 0) ? "image/vnd.microsoft.icon" : starts(bytes, 255, 216, 255) ? "image/jpeg" : starts(bytes, 71, 73, 70, 56) ? "image/gif" : starts(bytes, 82, 73, 70, 70) && starts(bytes.subarray(8), 87, 69, 66, 80) ? "image/webp" : null : null;
}
function assetURL(raw, base) {
  if (typeof raw != "string" || !raw.trim() || raw.length > 2048) return null;
  try {
    let url = new URL(raw, base);
    return targetURL(url.href) ? (url.hash = "", url) : null;
  } catch {
    return null;
  }
}
var media = (r) => (r.headers.get("content-type") || "").split(";", 1)[0].trim().toLowerCase(), accept = { page: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.1", manifest: "application/manifest+json,application/json;q=0.9,*/*;q=0.1", icon: "image/svg+xml,image/png,image/webp,image/*;q=0.8,*/*;q=0.1" };
function iconScore({ url, type, sizes: sizes2, kind }) {
  let ext = url.pathname.split(".").pop().toLowerCase(), svg = type === "image/svg+xml" || ext === "svg" || ext === "svgz", dims = String(sizes2 || "").toLowerCase().split(/\s+/).map((v) => {
    let m = /^(\d{1,5})x(\d{1,5})$/.exec(v);
    return m ? Math.min(Number(m[1]), Number(m[2])) : 0;
  }), size = Math.max(0, ...dims), png = type === "image/png" || ext === "png";
  return (svg ? 500 : size >= 64 ? png ? 400 : 350 : size === 0 ? kind === "apple" ? 325 : png ? 305 : 300 : 200 + size) + (kind === "icon" ? 10 : kind === "mask" ? -400 : 0);
}
async function pageLinks(response) {
  let bytes = await bounded(response, HTML_MAX, !0);
  if (!bytes) return { icons: [] };
  let icons = [], manifest, base, inBody = !1;
  return await new HTMLRewriter().on("body", { element() {
    inBody = !0;
  } }).on("base[href]", { element(e) {
    !inBody && !base && (base = e.getAttribute("href"));
  } }).on("link[rel][href]", { element(e) {
    if (inBody) return;
    let rel = e.getAttribute("rel").toLowerCase().trim().split(/\s+/), href = e.getAttribute("href");
    if (rel.includes("manifest")) {
      manifest || (manifest = href);
      return;
    }
    let kind = rel.includes("icon") ? "icon" : rel.some((x) => x === "apple-touch-icon" || x === "apple-touch-icon-precomposed") ? "apple" : rel.includes("mask-icon") ? "mask" : null;
    kind && icons.length < 32 && icons.push({ href, kind, type: e.getAttribute("type") || "", sizes: e.getAttribute("sizes") || "" });
  } }).transform(new Response(bytes, { headers: { "content-type": "text/html; charset=utf-8" } })).arrayBuffer(), { icons, manifest, base };
}
async function fetchIcon(origin, request = fetch, dns = publicDNS, requestLimit = ICON_REQUEST_LIMIT) {
  let start = assetURL(origin);
  if (!start) return null;
  let deadline = AbortSignal.timeout(6500), hosts = /* @__PURE__ */ new Map(), remaining = requestLimit, limited = (url, options) => {
    if (remaining <= 0) throw Error("Favicon request budget");
    return remaining--, request(url, options);
  }, get = async (url, kind) => {
    let visited = /* @__PURE__ */ new Set(), signal = AbortSignal.any([deadline, AbortSignal.timeout(3e3)]), reserve = kind === "manifest" ? 1 : 0;
    for (let hops = 0; url && hops <= 3 && !signal.aborted && remaining > reserve; hops++) {
      if (visited.has(url.href)) return null;
      if (visited.add(url.href), !hosts.has(url.hostname)) {
        if (remaining < reserve + 3) return null;
        hosts.set(url.hostname, await dns(url.hostname, limited, signal).catch(() => !1));
      }
      if (!hosts.get(url.hostname) || signal.aborted || remaining <= reserve) return null;
      let response = await limited(url, { method: "GET", redirect: "manual", signal, headers: { accept: accept[kind], "user-agent": BROWSER_UA } });
      if (response.ok) return { response, url };
      await response.body?.cancel(), url = REDIRECTS.has(response.status) ? assetURL(response.headers.get("location"), url) : null;
    }
    return null;
  }, safely = async (fn) => {
    try {
      return await fn();
    } catch {
      return null;
    }
  }, hit = await safely(() => get(start, "page")), candidates = [], pageBase = start;
  if (hit) {
    pageBase = hit.url;
    let { response, url } = hit;
    if (["text/html", "application/xhtml+xml"].includes(media(response))) {
      let links = await safely(() => pageLinks(response));
      if (links) {
        let base = assetURL(links.base, url) || url;
        for (let icon of links.icons) {
          let asset = assetURL(icon.href, base);
          asset && candidates.push({ ...icon, url: asset });
        }
        let manifest = assetURL(links.manifest, base);
        manifest && remaining > 1 && await safely(async () => {
          let result = await get(manifest, "manifest");
          if (!result) return;
          let bytes = await bounded(result.response, MANIFEST_MAX);
          if (!bytes) return;
          let data = JSON.parse(new TextDecoder().decode(bytes));
          if (Array.isArray(data?.icons)) for (let icon of data.icons.slice(0, 32)) {
            let asset = assetURL(icon?.src, result.url);
            asset && candidates.push({ url: asset, kind: "manifest", type: typeof icon.type == "string" ? icon.type : "", sizes: typeof icon.sizes == "string" ? icon.sizes : "" });
          }
        });
      }
    } else await safely(() => response.body?.cancel());
  }
  candidates.sort((a, b) => iconScore(b) - iconScore(a));
  let unique = [...new Map(candidates.map(({ url }) => [url.href, url])).values()], fallback = new URL("/favicon.ico", pageBase), original = new URL("/favicon.ico", start), queue = [...unique.slice(0, 4), fallback, original], tried = /* @__PURE__ */ new Set();
  for (let url of queue) {
    if (remaining <= 0 || deadline.aborted) break;
    if (tried.has(url.href)) continue;
    tried.add(url.href);
    let icon = await safely(async () => {
      let hit2 = await get(url, "icon");
      if (!hit2) return null;
      let type = media(hit2.response);
      if (type && !type.startsWith("image/") && !["application/octet-stream", "text/plain", "application/xml", "text/xml"].includes(type))
        return await hit2.response.body?.cancel(), null;
      let bytes = await bounded(hit2.response, ICON_MAX), mime = rasterType(bytes);
      if (mime) return { bytes, mime };
      if (!bytes?.length || !["", "image/svg+xml", "application/octet-stream", "text/plain", "application/xml", "text/xml"].includes(type)) return null;
      let svg = staticSVG(bytes);
      return svg && svg.byteLength <= ICON_MAX ? { bytes: svg, mime: "image/svg+xml" } : null;
    });
    if (icon) return icon;
  }
  return null;
}
function faviconWrite(db, origin, icon, stamp, bookmark) {
  let guard = bookmark ? "WHERE EXISTS(SELECT 1 FROM bookmarks WHERE id=? AND url=? AND visibility='public')" : "WHERE true";
  return db.prepare(
    `INSERT INTO favicon_cache(origin,mime,bytes,checked_at) SELECT ?,?,?,? ${guard}
    ON CONFLICT(origin) DO UPDATE SET mime=COALESCE(excluded.mime,favicon_cache.mime),
      bytes=CASE WHEN excluded.mime IS NULL OR (favicon_cache.mime IS excluded.mime AND favicon_cache.bytes IS excluded.bytes) THEN favicon_cache.bytes ELSE excluded.bytes END,
      checked_at=excluded.checked_at WHERE excluded.checked_at>=favicon_cache.checked_at`
  ).bind(origin, icon?.mime ?? null, icon?.bytes?.buffer ?? null, stamp, ...bookmark ? [bookmark.id, bookmark.url] : []);
}
async function refreshBookmarkIcon(db, bookmark, origin, request = fetch) {
  let icon = await fetchIcon(origin, request), stamp = Math.floor(Date.now() / 1e3), [before, stored] = await db.batch([
    db.prepare("SELECT mime, (mime IS ? AND bytes IS ?) AS same FROM favicon_cache WHERE origin=?").bind(icon?.mime ?? null, icon?.bytes?.buffer ?? null, origin),
    faviconWrite(db, origin, icon, stamp, bookmark)
  ]);
  if (!stored.meta.changes) return { status: "conflict" };
  let old = before.results[0];
  return icon ? old?.same ? { status: "unchanged" } : { status: "updated", bytes: icon.bytes } : { status: old?.mime ? "retained" : "missing" };
}
async function updateIndicators(env, stamp = Math.floor(Date.now() / 1e3), request = fetch, refreshCached = !1) {
  let [{ results: links }, { results: cache2 }, { results: checks }] = await env.DB.batch([
    env.DB.prepare("SELECT id,url,visibility,check_enabled FROM bookmarks WHERE visibility='public' OR check_enabled=1 LIMIT 1000"),
    env.DB.prepare("SELECT origin,mime,checked_at FROM favicon_cache"),
    env.DB.prepare("SELECT bookmark_id,target,checked_at FROM bookmark_health")
  ]), icons = new Map(cache2.map((x) => [x.origin, x])), health = new Map(checks.map((x) => [x.bookmark_id, x])), publicOrigins = /* @__PURE__ */ new Set(), jobs = [];
  for (let row of links) {
    let url = targetURL(row.url);
    if (url && (row.visibility === "public" && publicOrigins.add(url.origin), !refreshCached && row.check_enabled)) {
      let saved = health.get(row.id), last = saved?.target === url.href ? saved.checked_at : 0;
      last + 900 <= stamp && jobs.push({ id: row.id, url, savedURL: row.url, stamp: last });
    }
  }
  let iconJobs = [...publicOrigins].filter((origin) => {
    let hit = icons.get(origin);
    return refreshCached ? !!hit?.mime && hit.checked_at + ICON_TTL <= stamp : !hit || !hit.mime && hit.checked_at + NEGATIVE_TTL <= stamp;
  }).sort((a, b) => (icons.get(a)?.checked_at ?? 0) - (icons.get(b)?.checked_at ?? 0)).slice(0, MAX_ICONS_PER_RUN);
  jobs.sort((a, b) => a.stamp - b.stamp);
  let checkCount = Math.min(jobs.length, MAX_CHECKS_PER_RUN), requestLimit = Math.min(ICON_REQUEST_LIMIT, Math.floor((EXTERNAL_REQUEST_BUDGET - 4 * checkCount) / Math.max(1, iconJobs.length))), stores = [], work = jobs.slice(0, checkCount).map((job) => async () => {
    let result = await checkLink(job.url, request);
    stores.push(statusWrite(env.DB, job, result, stamp));
  });
  for (let origin of iconJobs) work.push(async () => {
    let icon = await fetchIcon(origin, request, publicDNS, requestLimit);
    stores.push(faviconWrite(env.DB, origin, icon, stamp));
  });
  for (let i = 0; i < work.length; i += 2) await Promise.all(work.slice(i, i + 2).map((run) => run()));
  if (!refreshCached) for (let icon of cache2) publicOrigins.has(icon.origin) || stores.push(env.DB.prepare("DELETE FROM favicon_cache WHERE origin=? AND checked_at<=?").bind(icon.origin, stamp));
  stores.length && await env.DB.batch(stores.slice(0, 36));
}

// src/wayback.mjs
var archiveOrigin = "https://web.archive.org", capture = /^\d{14}$/;
function archiveHref(raw, snapshot, expectedStamp) {
  let target = targetURL(raw);
  if (!target || new URL(raw).search || typeof snapshot != "string") return null;
  try {
    let reported = new URL(snapshot);
    if (!["https:", "http:"].includes(reported.protocol) || reported.hostname !== "web.archive.org" || reported.port || reported.username || reported.password || reported.search || reported.hash) return null;
    let match = /^\/web\/(\d{14})\/(https?:\/\/.+)$/.exec(reported.pathname);
    if (!match || expectedStamp !== void 0 && match[1] !== expectedStamp) return null;
    let original = new URL(match[2]);
    return !["https:", "http:"].includes(original.protocol) || original.port || original.username || original.password || original.search || original.hash || original.host !== target.host || original.pathname !== target.pathname ? null : `${archiveOrigin}/web/${match[1]}/${original.href}`;
  } catch {
    return null;
  }
}
async function findSnapshot(raw, request = fetch) {
  let target = targetURL(raw);
  if (!target || new URL(raw).search) return null;
  let available = new URL("https://archive.org/wayback/available");
  available.searchParams.set("url", target.href);
  try {
    let response = await request(available, { method: "GET", redirect: "manual", credentials: "omit", headers: { accept: "application/json" }, signal: AbortSignal.timeout(2600) });
    if (!response.ok)
      return await response.body?.cancel(), null;
    let bytes = await bounded(response, 8192);
    if (!bytes) return null;
    let match = JSON.parse(new TextDecoder().decode(bytes))?.archived_snapshots?.closest;
    return match?.available !== !0 || String(match.status) !== "200" || typeof match.timestamp != "string" || !capture.test(match.timestamp) || typeof match.url != "string" ? null : archiveHref(raw, match.url, match.timestamp);
  } catch {
    return null;
  }
}

// src/weekly-link-audit.mjs
var LINK_AUDIT_CRON = "17 * * * *", AUDIT_WEEK = 10080 * 60, LIMIT = 8, projection = `SELECT b.id,b.title,b.url,b.group_name,b.visibility,s.target,s.status,s.checked_at
  FROM bookmarks b LEFT JOIN weekly_link_audit s ON s.bookmark_id=b.id LIMIT 1000`, targetOf = (row) => targetURL(row.url)?.href ?? "", lastCheck = (row, target) => row.target === target && row.checked_at ? row.checked_at : 0;
async function runLinkAudit(db, stamp, request = fetch) {
  let { results } = await db.prepare(projection).all(), batch = results.map((row) => ({ ...row, nextTarget: targetOf(row) })).filter((r) => lastCheck(r, r.nextTarget) + AUDIT_WEEK <= stamp).sort((a, b) => lastCheck(a, a.nextTarget) - lastCheck(b, b.nextTarget) || a.id.localeCompare(b.id)).slice(0, LIMIT), seen = /* @__PURE__ */ new Map(), archives2 = /* @__PURE__ */ new Map(), writes = [];
  for (let row of batch) {
    seen.has(row.nextTarget) || seen.set(row.nextTarget, row.nextTarget ? await checkLink(new URL(row.nextTarget), request) : "unsupported");
    let status = seen.get(row.nextTarget), snapshot = null;
    status === "down" && row.visibility === "public" && !new URL(row.url).search && await db.prepare("SELECT 1 FROM bookmarks WHERE id=? AND url=? AND visibility='public'").bind(row.id, row.url).first() && (archives2.has(row.nextTarget) || archives2.set(row.nextTarget, await findSnapshot(row.url, request)), snapshot = archives2.get(row.nextTarget)), writes.push(db.prepare(`INSERT INTO weekly_link_audit(bookmark_id,target,status,checked_at,archive_url)
      SELECT ?,?,?,?,CASE WHEN visibility='public' THEN ? ELSE NULL END FROM bookmarks WHERE id=? AND url=?
      ON CONFLICT(bookmark_id) DO UPDATE SET target=excluded.target,status=excluded.status,checked_at=excluded.checked_at,archive_url=excluded.archive_url
      WHERE excluded.checked_at>=weekly_link_audit.checked_at`).bind(row.id, row.nextTarget, status, stamp, snapshot, row.id, row.url));
  }
  writes.length && await db.batch(writes);
}
async function linkAuditReport(db, stamp) {
  let { results } = await db.prepare(projection).all(), counts = { up: 0, down: 0, unknown: 0, unsupported: 0, pending: 0 }, issues = [], latest = 0;
  for (let row of results) {
    let target = targetOf(row), last = lastCheck(row, target);
    latest = Math.max(latest, last);
    let status = last && last + AUDIT_WEEK > stamp ? row.status : "pending";
    counts[status]++, (status === "down" || status === "unknown") && issues.push({ id: row.id, title: row.title, url: row.url, group: row.group_name, visibility: row.visibility, status, checkedAt: last });
  }
  return { counts, issues, latest };
}

// public/shared-link.js
function webURL(raw) {
  if (typeof raw != "string" || raw.length > 2e3 || /[\u0000-\u0020\u007f]/u.test(raw)) return "";
  try {
    let url = new URL(raw);
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password && url.href.length <= 2e3 ? url.href : "";
  } catch {
    return "";
  }
}
function sharedDraft({ url = "", text = "", title = "", mode = "" }) {
  let cleanTitle = typeof title == "string" ? title.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/gu, "").trim().slice(0, 90) : "", extract = (value) => {
    if (typeof value != "string") return "";
    let exact = webURL(value.trim());
    return exact || (value.slice(0, 8192).match(/https?:\/\/[^\s<>"“”]+/giu) || []).map((raw) => webURL(raw.replace(/[)\]，。；！？,;]+$/u, ""))).find(Boolean) || "";
  }, link = extract(url) || extract(text) || extract(title);
  return link ? { url: link, title: cleanTitle && cleanTitle !== link ? cleanTitle : "", mode: mode === "bookmark" ? "bookmark" : "later" } : null;
}

// src/initial-page.mjs
var escape2 = (value) => String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]), collator = new Intl.Collator("zh-CN", { numeric: !0 }), states = { up: "\u5728\u7EBF", down: "\u65E0\u6CD5\u8BBF\u95EE", unknown: "\u65E0\u6CD5\u786E\u8BA4", pending: "\u5F85\u786E\u8BA4" }, sizes = /* @__PURE__ */ new Set(["normal", "compact", "featured"]), jsonText = (data) => JSON.stringify(data).replace(/[<>&\u2028\u2029]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`), MAX_INITIAL_BYTES = 192 * 1024, MAX_SERVER_CARDS = 36, headingIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h7l2 2h9v10H3z"/></svg>';
function card(item, first) {
  let url = new URL(item.url);
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return "";
  let title = escape2(item.title), letter = escape2(Array.from(item.title)[0]?.toLocaleUpperCase() || "\xB7"), shade = [...item.title].reduce((n, c) => n + c.codePointAt(0), 0) % 5, badges = `${item.visibility === "private" ? '<span class="marker locked">\u79C1\u5BC6</span>' : ""}${Object.hasOwn(states, item.status) ? `<span class="marker service-mark" data-status="${item.status}"><span class="service-dot"></span>${states[item.status]}</span>` : ""}${item.archive ? `<a class="marker archive-link" href="${escape2(item.archive)}" target="_blank" rel="noopener noreferrer">\u67E5\u770B\u5B58\u6863</a>` : ""}${item.pinned ? '<span class="marker locked">\u7F6E\u9876</span>' : ""}${item.tags.slice(0, 4).map((t) => `<span class="marker">#${escape2(t)}</span>`).join("")}`;
  return `<article class="card" data-id="${escape2(item.id)}" data-size="${sizes.has(item.size) ? item.size : "normal"}"><div class="card-head"><span class="badge" data-color="${shade}" aria-hidden="true">${letter}</span><div class="card-title"><h3${first ? ' elementtiming="waymark-first-bookmark"' : ""}><a href="${escape2(url.href)}" target="_blank" rel="noopener noreferrer" title="${title}">${title}</a></h3><div class="domain">${escape2(url.host)}</div></div></div>${item.description ? `<p class="card-description" title="${escape2(item.description)}">${escape2(item.description)}</p>` : badges ? '<p class="card-description" aria-hidden="true"></p>' : ""}${badges ? `<div class="card-tail">${badges}</div>` : ""}</article>`;
}
function initialPage(data, { inlineData = !0 } = {}) {
  let serialized = inlineData ? jsonText(data) : "", inline = inlineData && new TextEncoder().encode(serialized).byteLength <= MAX_INITIAL_BYTES, groups = /* @__PURE__ */ new Map();
  for (let item of data.bookmarks)
    groups.has(item.group) || groups.set(item.group, []), groups.get(item.group).push(item);
  let shown = 0;
  return `${[...groups].sort((a, b) => collator.compare(a[0], b[0])).map(([group, items]) => {
    if (shown >= MAX_SERVER_CARDS) return "";
    let inner = items.slice(0, MAX_SERVER_CARDS - shown).map((item) => card(item, shown++ === 0)).join("");
    return `<section class="group-block"><h3 class="group-head">${headingIcon}<span>${escape2(group)}</span></h3><div class="grid">${inner}</div></section>`;
  }).join("") || '<p class="empty">\u8FD9\u4E2A\u5206\u7EC4\u8FD8\u6CA1\u6709\u4E66\u7B7E\u3002</p>'}${inline ? `<script type="application/json" id="initial-catalog">${serialized}<\/script>` : ""}`;
}

// src/access.mjs
var validClaim = (value) => typeof value == "string" && value.length > 0 && value.length <= 255 && value.trim() === value && !/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(value);
function claimsList(value, limit = 100) {
  return Array.isArray(value) && value.length <= limit && value.every(validClaim) ? [...new Set(value)] : null;
}
var grantMatch = "provider=? AND ((kind='sub' AND value=?) OR (kind='group' AND value IN (SELECT value FROM json_each(?))))";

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
function decode2(input) {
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
    return decode2(value);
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
    return key.k ? decode2(key.k) : handleJWK(key, key, alg, !0);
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
      return decode2(jwk.k);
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
      let protectedHeader = decode2(jws.protected);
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
  let { currentDate } = options, now3 = epoch(currentDate || /* @__PURE__ */ new Date());
  if ((payload.iat !== void 0 || maxTokenAge) && typeof payload.iat != "number")
    throw new JWTClaimValidationFailed('"iat" claim must be a number', payload, "iat", "invalid");
  if (payload.nbf !== void 0) {
    if (typeof payload.nbf != "number")
      throw new JWTClaimValidationFailed('"nbf" claim must be a number', payload, "nbf", "invalid");
    if (payload.nbf > now3 + tolerance)
      throw new JWTClaimValidationFailed('"nbf" claim timestamp check failed', payload, "nbf", "check_failed");
  }
  if (payload.exp !== void 0) {
    if (typeof payload.exp != "number")
      throw new JWTClaimValidationFailed('"exp" claim must be a number', payload, "exp", "invalid");
    if (payload.exp <= now3 - tolerance)
      throw new JWTExpired('"exp" claim timestamp check failed', payload, "exp", "check_failed");
  }
  if (maxTokenAge) {
    let age = now3 - payload.iat, max = typeof maxTokenAge == "number" ? maxTokenAge : secs(maxTokenAge);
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
var TRANSACTION_COOKIE = "__Host-waymark-oidc", END = "/auth/oidc/callback", encoder2 = new TextEncoder(), hex = (b) => Array.from(b, (v) => v.toString(16).padStart(2, "0")).join(""), random = () => hex(crypto.getRandomValues(new Uint8Array(32))), now2 = () => Math.floor(Date.now() / 1e3), asBytes = async (value) => new Uint8Array(await crypto.subtle.digest("SHA-256", encoder2.encode(value))), digest = async (value) => hex(await asBytes(value)), b64url = (value) => btoa(String.fromCharCode(...value)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), opaque = /^[0-9a-f]{64}$/, supportedAlgorithms = ["RS256", "RS512", "ES256", "ES384", "ES512"], stateCookie = (value, age) => `${TRANSACTION_COOKIE}=${value}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`, getState = (req) => req.headers.get("Cookie")?.match(/(?:^|;\s*)__Host-waymark-oidc=([0-9a-f]{64})(?:;|$)/)?.[1] || null, caches = /* @__PURE__ */ new Map();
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
  if (saved && saved.until > now2()) return saved.data;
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
  return caches.set(key, { until: now2() + 300, data: out }), out;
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
      let provider2 = await discover(config), state2 = random(), nonce = random(), verifier = random(), stamp = now2(), stateDigest = await stateKey(state2);
      await env.DB.batch([
        env.DB.prepare("DELETE FROM oidc_transactions WHERE expires_at<=?").bind(stamp),
        env.DB.prepare("INSERT INTO oidc_transactions (state_digest,verifier,nonce,origin,expires_at) VALUES (?,?,?,?,?)").bind(stateDigest, verifier, nonce, url.origin, stamp + 300)
      ]);
      let go = new URL(provider2.authorize);
      return go.search = new URLSearchParams({ client_id: config.clientId, redirect_uri: config.redirectUri, response_type: "code", scope: "openid", state: state2, nonce, code_challenge: b64url(await asBytes(verifier)), code_challenge_method: "S256" }), redirect(go.href, { transaction: stateCookie(state2, 300), headers: security2 });
    }
    let query = url.searchParams, state = query.get("state"), code = query.get("code");
    if (!opaque.test(state || "") || getState(request) !== state || query.getAll("state").length !== 1 || query.getAll("code").length !== 1 || !code || code.length > 2048 || query.has("error") || query.has("iss") && (query.getAll("iss").length !== 1 || query.get("iss") !== config.issuer)) return deny();
    let flow = await env.DB.prepare("DELETE FROM oidc_transactions WHERE state_digest=? AND origin=? AND expires_at>? RETURNING verifier,nonce").bind(await stateKey(state), url.origin, now2()).first();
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
    if (payload.nonce !== flow.nonce || payload.sub !== config.ownerSub && !validClaim(payload.sub) || Array.isArray(payload.aud) && payload.aud.length > 1 && payload.azp !== config.clientId || payload.azp !== void 0 && payload.azp !== config.clientId) return deny();
    let identity = payload.sub === config.ownerSub ? null : { sub: payload.sub, groups: claimsList(payload.groups) ?? [] }, session = await createSession2(config, identity);
    return session ? redirect("/", { transaction: close, session, headers: security2 }) : deny();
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
var oidcGeneration = /* @__PURE__ */ Symbol("oidcGeneration"), encoder3 = new TextEncoder(), SESSION = "__Host-waymark", MAX_AGE = 43200, VIEWER_AGE = 1800, providerKey = async (config) => asHex(await sha(JSON.stringify([config.issuer, config.clientId]))), viewerDigest = async (config, host, token) => asHex(await sha(`viewer:${oidcIdentityKey(config)}:${config.generation}:${host}:${token}`)), MAX_BOOKMARKS = 1e3, MAX_CATALOG_BYTES = 45e4, storedBytes = "length(CAST(title||url||description||group_name||tags_json||visibility||card_size||private_note||alternate_json AS BLOB))", uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/, seedId = /^seed-[a-z]+$/, adminVerifier = /^[a-f\d]{32}\.[a-f\d]{64}$/, security = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self'; manifest-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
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
  let match = (request.headers.get("Cookie") || "").match(/(?:^|;\s*)__Host-waymark=([sv]\.)?([a-f\d]{64})(?:;|$)/);
  if (!match) return null;
  let url = new URL(request.url);
  if (match[1]) {
    let config = options ? options.sso : oidcSettings(env, url.origin, env[oidcGeneration]);
    return config ? match[1] === "v." ? viewerDigest(config, url.host, match[2]) : asHex(await sha(`oidc:${oidcIdentityKey(config)}:${url.host}:${match[2]}`)) : null;
  }
  return !adminVerifier.test(env.ADMIN_VERIFIER ?? "") || !optionsForRevocation && !(options ?? await loginOptions(env, url)).passwordSession ? null : asHex(await sha(`${env.ADMIN_VERIFIER}:${url.host}:${match[2]}`));
}
async function createSession(env, url, config = null, identity = null) {
  if (identity) {
    let token2 = randomHex(32), digest3 = await viewerDigest(config, url.host, token2), stamp2 = epoch2(), groups = JSON.stringify(identity.groups);
    return (await env.DB.prepare(`INSERT INTO sessions (digest,expires_at,viewer_sub,viewer_groups)
      SELECT ?,?,?,? WHERE (SELECT oidc_generation FROM runtime_settings WHERE id=1)=? AND EXISTS (SELECT 1 FROM group_grants WHERE ${grantMatch})`).bind(digest3, stamp2 + VIEWER_AGE, identity.sub, groups, config.generation, await providerKey(config), identity.sub, groups).run()).meta.changes ? cookie(`v.${token2}`, VIEWER_AGE) : null;
  }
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
  return !!digest2 && !!await env.DB.prepare("SELECT 1 FROM sessions WHERE digest = ? AND expires_at > ? AND viewer_sub IS NULL").bind(digest2, epoch2()).first();
}
async function viewerSession(request, env, options) {
  if (!options.sso || !/(?:^|;\s*)__Host-waymark=v\./.test(request.headers.get("Cookie") || "")) return null;
  let digest2 = await sessionDigest(request, env, options);
  return digest2 && env.DB.prepare("SELECT viewer_sub,viewer_groups FROM sessions WHERE digest=? AND expires_at>? AND viewer_sub IS NOT NULL").bind(digest2, epoch2()).first();
}
async function readJSON(req, max = 16e3) {
  /^application\/json(?:\s*;|$)/i.test(req.headers.get("content-type") || "") || fail(415, "\u8BF7\u4F7F\u7528 JSON\u3002"), Number(req.headers.get("content-length")) > max && fail(413, "\u63D0\u4EA4\u5185\u5BB9\u592A\u5927\u3002");
  let reader = req.body?.getReader();
  reader || fail(400, "\u8BF7\u6C42\u7F3A\u5C11\u5185\u5BB9\u3002");
  let length = 0, text = "", decode3 = new TextDecoder("utf-8", { fatal: !0 });
  try {
    for (; ; ) {
      let { done, value } = await reader.read();
      if (done) break;
      (length += value.byteLength) > max && (await reader.cancel(), fail(413, "\u63D0\u4EA4\u5185\u5BB9\u592A\u5927\u3002")), text += decode3.decode(value, { stream: !0 });
    }
    let obj = JSON.parse(text + decode3.decode());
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
function checkSetting(body) {
  return body.statusEnabled === void 0 ? null : (typeof body.statusEnabled != "boolean" && fail(422, "\u5728\u7EBF\u68C0\u67E5\u5F00\u5173\u65E0\u6548\u3002"), body.statusEnabled && !targetURL(body.url) && fail(422, "\u5728\u7EBF\u68C0\u67E5\u53EA\u652F\u6301\u4E0D\u7528\u81EA\u5B9A\u4E49\u7AEF\u53E3\u7684\u516C\u7F51 HTTPS \u57DF\u540D\u3002"), +body.statusEnabled);
}
var baseColumns = "id,title,url,description,group_name,tags_json,visibility,pinned,card_size", sort = "group_name COLLATE NOCASE,display_order,title COLLATE NOCASE,id";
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
  let payload = JSON.stringify(plan.rows.map((r) => [crypto.randomUUID(), ...r.value])), byteDelta = plan.rows.reduce((sum, r) => sum + byteLen(r.value), 0), now3 = epoch2(), result = await env.DB.prepare(`WITH incoming AS MATERIALIZED (
    SELECT CAST(key AS INTEGER) AS idx,value AS v,json_extract(value,'$[2]') AS url FROM json_each(?)
  ), room AS MATERIALIZED (SELECT count(*) AS used,COALESCE(sum(${storedBytes}),0) AS bytes FROM bookmarks)
  INSERT INTO bookmarks (id,title,url,description,group_name,tags_json,visibility,pinned,card_size,private_note,alternate_json,display_order,created_at,updated_at)
  SELECT json_extract(v,'$[0]'),json_extract(v,'$[1]'),url,json_extract(v,'$[3]'),json_extract(v,'$[4]'),json_extract(v,'$[5]'),json_extract(v,'$[6]'),json_extract(v,'$[7]'),json_extract(v,'$[8]'),json_extract(v,'$[9]'),json_extract(v,'$[10]'),COALESCE((SELECT max(display_order) FROM bookmarks),0)+(idx+1)*10,?,?
  FROM incoming WHERE (SELECT used FROM room)+(SELECT count(*) FROM incoming)<=${MAX_BOOKMARKS} AND (SELECT bytes FROM room)+?<=${MAX_CATALOG_BYTES} AND NOT EXISTS (SELECT 1 FROM bookmarks AS b JOIN incoming AS i ON b.url=i.url) RETURNING id`).bind(payload, now3, now3, byteDelta).all();
  return result.results.length !== plan.rows.length && fail(409, "\u76EE\u5F55\u5DF2\u53D8\u5316\u6216\u8FBE\u5230\u5BB9\u91CF\u4E0A\u9650\uFF0C\u672A\u5BFC\u5165\u4EFB\u4F55\u6761\u76EE\u3002"), json({ ...summary, added: result.results.length });
}
function validId(id) {
  return typeof id == "string" && (uuid.test(id) || seedId.test(id));
}
async function move(request, env) {
  await loginRequired(request, env);
  let { id, beforeId, group: rawGroup } = await readJSON(request), group = field(rawGroup, "\u76EE\u6807\u5206\u7EC4", 40, !0);
  return (!validId(id) || beforeId !== null && (!validId(beforeId) || id === beforeId)) && fail(422, "\u4E66\u7B7E\u4F4D\u7F6E\u65E0\u6548\u3002"), (await env.DB.prepare(`WITH candidate AS MATERIALIZED (SELECT id FROM bookmarks WHERE id=?1),
  candidates AS MATERIALIZED (SELECT id,row_number() OVER (ORDER BY display_order,title COLLATE NOCASE,id) AS pos FROM bookmarks WHERE group_name=?2 AND id<>?1),
  stack AS MATERIALIZED (SELECT id,pos*2 AS seq FROM candidates UNION ALL SELECT id,COALESCE((SELECT pos*2-1 FROM candidates WHERE id=?3),(SELECT count(*)*2+1 FROM candidates)) FROM candidate WHERE ?3 IS NULL OR EXISTS(SELECT 1 FROM candidates WHERE id=?3)),
  placed AS MATERIALIZED (SELECT id,row_number() OVER (ORDER BY seq)*10 AS pos FROM stack WHERE EXISTS(SELECT 1 FROM candidate) AND (?3 IS NULL OR EXISTS(SELECT 1 FROM candidates WHERE id=?3)))
  UPDATE bookmarks SET group_name=?2,display_order=(SELECT pos FROM placed WHERE placed.id=bookmarks.id),updated_at=?4 WHERE id IN (SELECT id FROM placed)`).bind(id, group, beforeId, epoch2()).run()).meta.changes || fail(409, "\u4F4D\u7F6E\u5DF2\u53D8\u5316\uFF0C\u8BF7\u5237\u65B0\u540E\u518D\u8BD5\u3002"), json({ id });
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
async function groupAccess(request, env, url) {
  await loginRequired(request, env);
  let config = oidcSettings(env, url.origin, env[oidcGeneration]);
  if (!config) return request.method === "GET" ? json({ available: !1, groups: [], grants: [] }) : fail(409, "\u8BF7\u5148\u5728\u5F53\u524D\u7F51\u5740\u914D\u7F6E\u6709\u6548\u7684 SSO\u3002");
  let provider = await providerKey(config);
  if (request.method === "GET") {
    let [{ results: groups2 }, { results: grants }] = await env.DB.batch([
      env.DB.prepare("SELECT DISTINCT group_name AS name FROM bookmarks ORDER BY name"),
      env.DB.prepare("SELECT group_name AS name, kind, value FROM group_grants WHERE provider=? ORDER BY name,kind,value").bind(provider)
    ]);
    return json({ available: !0, groups: groups2.map((g) => g.name), grants });
  }
  let input = await readJSON(request, 6e4), name = field(input.name, "\u5206\u7EC4", 40, !0), subs = claimsList(input.subs, 50), groups = claimsList(input.groups, 50);
  (!subs || !groups) && fail(422, "\u6BCF\u7C7B\u6700\u591A 50 \u9879\uFF0C\u8BF7\u586B\u5199\u6709\u6548\u7684 sub \u6216\u7FA4\u7EC4\u540D\u79F0\u3002");
  let payload = JSON.stringify([...subs.map((v) => ["sub", v]), ...groups.map((v) => ["group", v])]);
  return await env.DB.batch([
    env.DB.prepare("DELETE FROM group_grants WHERE provider=? AND group_name=?").bind(provider, name),
    env.DB.prepare(`INSERT INTO group_grants(provider,group_name,kind,value)
      SELECT ?,?,json_extract(value,'$[0]'),json_extract(value,'$[1]') FROM json_each(?) WHERE EXISTS(SELECT 1 FROM bookmarks WHERE group_name=?)`).bind(provider, name, payload, name)
  ]), json({ saved: !0 });
}
async function readLater(request, env, path) {
  if (await loginRequired(request, env), path === "/api/read-later" && request.method === "GET") {
    let { results } = await env.DB.prepare("SELECT id,url,title,created_at FROM read_later ORDER BY created_at DESC,rowid DESC LIMIT 200").all();
    return json({ items: results });
  }
  if (path === "/api/read-later" && request.method === "POST") {
    let input = await readJSON(request), url = parseURL(input.url), title = field(input.title || "", "\u540D\u79F0", 90) || new URL(url).hostname, existing = await env.DB.prepare("SELECT id FROM read_later WHERE url=?").bind(url).first();
    if (existing) return json({ id: existing.id, already: !0 });
    let id2 = crypto.randomUUID();
    if (!(await env.DB.prepare("INSERT INTO read_later (id,url,title,created_at) SELECT ?,?,?,? WHERE (SELECT count(*) FROM read_later)<200 ON CONFLICT(url) DO NOTHING").bind(id2, url, title, epoch2()).run()).meta.changes) {
      let raced = await env.DB.prepare("SELECT id FROM read_later WHERE url=?").bind(url).first();
      if (raced) return json({ id: raced.id, already: !0 });
      fail(409, "\u7A0D\u540E\u8BFB\u6700\u591A\u4FDD\u7559 200 \u6761\uFF0C\u8BF7\u5148\u5220\u9664\u5DF2\u8BFB\u94FE\u63A5\u3002");
    }
    return json({ id: id2 }, 201);
  }
  let id = path.slice(16);
  if (request.method === "DELETE" && uuid.test(id) && (await env.DB.prepare("DELETE FROM read_later WHERE id=?").bind(id).run()).meta.changes)
    return json({ id });
  fail(404, "\u6CA1\u6709\u627E\u5230\u8FD9\u6761\u7A0D\u540E\u8BFB\u94FE\u63A5\u3002");
}
async function favicon(request, env, id) {
  validId(id) || fail(404, "\u6CA1\u6709\u56FE\u6807\u3002");
  let row = await env.DB.prepare("SELECT url FROM bookmarks WHERE id=? AND visibility='public'").bind(id).first(), url = targetURL(row?.url);
  url || fail(404, "\u6CA1\u6709\u56FE\u6807\u3002");
  let icon = await env.DB.prepare("SELECT mime,bytes FROM favicon_cache WHERE origin=? AND mime IS NOT NULL").bind(url.origin).first();
  icon?.bytes || fail(404, "\u6CA1\u6709\u56FE\u6807\u3002");
  let bytes = Uint8Array.from(icon.bytes), etag = `"${asHex(await sha(bytes))}"`, headers = { ...security, "Content-Type": icon.mime, "Content-Security-Policy": "sandbox; default-src 'none'; base-uri 'none'; frame-ancestors 'none'", "Cache-Control": "private, no-cache", "Cross-Origin-Resource-Policy": "same-origin", ETag: etag }, tags = (request.headers.get("If-None-Match") || "").split(",").map((t) => t.trim().replace(/^W\//, ""));
  return tags.includes("*") || tags.includes(etag) ? new Response(null, { status: 304, headers }) : new Response(request.method === "HEAD" ? null : bytes, { headers });
}
async function refreshFavicon(request, env, id) {
  await loginRequired(request, env), validId(id) || fail(404, "\u6CA1\u6709\u627E\u5230\u8FD9\u6761\u4E66\u7B7E\u3002");
  let row = await env.DB.prepare("SELECT id,url FROM bookmarks WHERE id=? AND visibility='public'").bind(id).first();
  row || fail(404, "\u6CA1\u6709\u627E\u5230\u8FD9\u6761\u516C\u5F00\u4E66\u7B7E\u3002");
  let link = targetURL(row.url);
  link || fail(422, "\u53EA\u6709\u516C\u7F51 HTTPS \u4E66\u7B7E\u652F\u6301\u5237\u65B0\u56FE\u6807\u3002");
  let { status, bytes } = await refreshBookmarkIcon(env.DB, row, link.origin);
  return status === "conflict" && fail(409, "\u8FD9\u6761\u4E66\u7B7E\u5DF2\u66F4\u6539\uFF0C\u8BF7\u91CD\u8BD5\u3002"), json({ status, ...bytes ? { version: asHex(await sha(bytes)) } : {} });
}
async function bookmarkCatalog(request, env, url, { publicOnly = !1 } = {}) {
  let options = await loginOptions(env, url), owner = !publicOnly && await authenticated(request, env, options), columns = `${baseColumns},check_enabled${owner ? ",private_note,alternate_json" : ""}`, viewer = publicOnly || owner ? null : await viewerSession(request, env, options), filter = owner ? "" : `WHERE visibility='public'${viewer ? ` OR group_name IN (SELECT group_name FROM group_grants WHERE ${grantMatch})` : ""}`, statement = env.DB.prepare(`SELECT ${columns} FROM bookmarks ${filter} ORDER BY ${sort} LIMIT ${MAX_BOOKMARKS}`);
  viewer && (statement = statement.bind(await providerKey(options.sso), viewer.viewer_sub, viewer.viewer_groups));
  let [{ results }, { results: cached }, { results: health }, { results: archives2 }] = await env.DB.batch([
    statement,
    env.DB.prepare("SELECT origin FROM favicon_cache WHERE mime IS NOT NULL"),
    env.DB.prepare("SELECT bookmark_id,target,status FROM bookmark_health WHERE checked_at>=?").bind(epoch2() - STALE_AFTER),
    env.DB.prepare("SELECT bookmark_id,target,archive_url FROM weekly_link_audit WHERE checked_at>? AND status='down' AND archive_url IS NOT NULL").bind(epoch2() - AUDIT_WEEK)
  ]), icons = new Set(cached.map((x) => x.origin)), checks = new Map(health.map((x) => [x.bookmark_id, x])), snapshots = new Map(archives2.map((x) => [x.bookmark_id, x])), bookmarks = results.map((row) => {
    let out = represent(row, owner), link = targetURL(row.url);
    if (row.visibility === "public" && link) {
      let snapshot = snapshots.get(row.id);
      if (snapshot?.target === link.href) {
        let archive = archiveHref(row.url, snapshot.archive_url);
        archive && (out.archive = archive);
      }
      icons.has(link.origin) && (out.favicon = `/api/favicon/${row.id}`), owner && (out.faviconRefreshable = !0);
    }
    if (row.check_enabled && (owner || row.visibility === "public")) {
      let health2 = checks.get(row.id);
      out.status = health2?.target === link?.href && health2?.status ? health2.status : "pending", owner && (out.statusEnabled = !0);
    }
    return out;
  }), headers = !owner && !viewer && (request.headers.get("Cookie") || "").includes(`${SESSION}=`) ? { "Set-Cookie": cookie("", 0) } : {};
  return { data: { authenticated: owner, ...viewer ? { viewer: !0 } : {}, bookmarks, ssoAvailable: !!options.sso, ssoLabel: options.label, passwordEnabled: options.password }, headers };
}
async function api(request, env, url, settings) {
  let { method } = request, path = url.pathname;
  if (method !== "GET" && method !== "HEAD" && request.headers.get("Origin") !== url.origin && fail(403, "\u8BF7\u6C42\u6765\u6E90\u65E0\u6548\u3002"), path.startsWith("/api/favicon/")) {
    let id = path.slice(13);
    if (["GET", "HEAD"].includes(method)) return favicon(request, env, id);
    if (method === "POST") return refreshFavicon(request, env, id);
  }
  if (path === "/api/admin/link-audit" && method === "GET")
    return await loginRequired(request, env), json(await linkAuditReport(env.DB, epoch2()));
  if (path === "/api/admin/group-access" && ["GET", "PUT"].includes(method)) return groupAccess(request, env, url);
  if (path === "/api/read-later" || path.startsWith("/api/read-later/")) return readLater(request, env, path);
  if (path === "/api/admin/settings" && ["GET", "PUT"].includes(method)) return adminSettings(request, env, url, settings);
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
    let { data, headers } = await bookmarkCatalog(request, env, url);
    return json(data, 200, { ...headers, Vary: "Cookie", "CDN-Cache-Control": "no-store", "Cloudflare-CDN-Cache-Control": "no-store" });
  }
  if (path === "/api/order" && method === "POST") return move(request, env);
  if (["/api/import/preview", "/api/import/commit"].includes(path) && method === "POST") return importAction(request, env, path);
  if (path === "/api/export" && method === "GET") {
    await loginRequired(request, env);
    let full = url.searchParams.get("scope") === "owner", { results } = await env.DB.prepare(`SELECT ${baseColumns}${full ? ",private_note,alternate_json" : ""} FROM bookmarks ${full ? "" : "WHERE visibility='public'"} ORDER BY ${sort} LIMIT ${MAX_BOOKMARKS}`).all(), snapshots = new Map(archives.map((x) => [x.bookmark_id, x])), bookmarks = results.map((row) => {
      let { id, ...data } = represent(row, full);
      return data;
    });
    return json({ format: "waymark-bookmarks", version: 1, scope: full ? "owner" : "public", bookmarks }, 200, { "Content-Disposition": `attachment; filename="waymark-${full ? "backup" : "public"}.json"` });
  }
  if (path === "/api/bookmarks" && method === "POST") {
    await authenticated(request, env) || fail(401, "\u8BF7\u5148\u767B\u5F55\u3002");
    let body = await readJSON(request), values = validate(body), check = checkSetting(body) ?? 0, id = crypto.randomUUID(), now3 = epoch2(), source = body.sourceInbox ?? null;
    source !== null && (typeof source != "string" || !uuid.test(source)) && fail(422, "\u7A0D\u540E\u8BFB\u94FE\u63A5\u65E0\u6548\u3002");
    let insert = env.DB.prepare(`INSERT INTO bookmarks (id,title,url,description,group_name,tags_json,visibility,pinned,card_size,private_note,alternate_json,created_at,updated_at,check_enabled,display_order) SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,?,CASE WHEN ?=1 THEN COALESCE((SELECT min(display_order) FROM bookmarks WHERE group_name=?),10)-10 ELSE COALESCE((SELECT max(display_order) FROM bookmarks WHERE group_name=?),0)+10 END WHERE (SELECT count(*) FROM bookmarks)<${MAX_BOOKMARKS} AND (SELECT COALESCE(sum(${storedBytes}),0) FROM bookmarks)+?<=${MAX_CATALOG_BYTES} AND (?=0 OR (SELECT count(*) FROM bookmarks WHERE check_enabled=1)<${MAX_PROBES}) AND (? IS NULL OR (EXISTS(SELECT 1 FROM read_later WHERE id=?) AND NOT EXISTS(SELECT 1 FROM bookmarks WHERE url=?)))`).bind(id, ...values, now3, now3, check, values[6], values[3], values[3], byteLen(values), check, source, source, values[1]), result;
    return source ? [result] = await env.DB.batch([insert, env.DB.prepare("DELETE FROM read_later WHERE id=? AND EXISTS(SELECT 1 FROM bookmarks WHERE id=?)").bind(source, id)]) : result = await insert.run(), result.meta.changes || (source && (await env.DB.prepare("SELECT 1 FROM read_later WHERE id=?").bind(source).first() || fail(404, "\u8FD9\u6761\u7A0D\u540E\u8BFB\u94FE\u63A5\u5DF2\u4E0D\u5B58\u5728\u3002"), await env.DB.prepare("SELECT 1 FROM bookmarks WHERE url=?").bind(values[1]).first() && fail(409, "\u5DF2\u6709\u76F8\u540C\u7F51\u5740\u7684\u4E66\u7B7E\uFF0C\u672A\u8986\u76D6\u5185\u5BB9\uFF0C\u4E5F\u672A\u79FB\u9664\u7A0D\u540E\u8BFB\u94FE\u63A5\u3002")), fail(409, "\u4E66\u7B7E\u6570\u91CF\u3001\u5B58\u50A8\u5BB9\u91CF\u6216\u5728\u7EBF\u68C0\u67E5\u6570\u5DF2\u8FBE\u5230\u4E0A\u9650\u3002")), check && await checkBookmarkNow(env.DB, id, values[1]).catch(() => {
    }), json({ id }, 201);
  }
  if (path.startsWith("/api/bookmarks/") && ["PUT", "DELETE"].includes(method)) {
    await authenticated(request, env) || fail(401, "\u8BF7\u5148\u767B\u5F55\u3002");
    let id = path.slice(15);
    !uuid.test(id) && !seedId.test(id) && fail(404, "\u6CA1\u6709\u627E\u5230\u8FD9\u6761\u4E66\u7B7E\u3002");
    let result;
    if (method === "PUT") {
      let body = await readJSON(request), values = validate(body), check = checkSetting(body), target = targetURL(values[1]), previous = check === 0 || !target ? null : await env.DB.prepare("SELECT b.check_enabled,h.target AS last_target FROM bookmarks b LEFT JOIN bookmark_health h ON h.bookmark_id=b.id WHERE b.id=?").bind(id).first();
      result = await env.DB.prepare(`UPDATE bookmarks SET display_order=CASE WHEN ?=1 AND pinned=0 THEN COALESCE((SELECT min(display_order) FROM bookmarks WHERE group_name=?),10)-10 WHEN group_name<>? THEN COALESCE((SELECT max(display_order) FROM bookmarks WHERE group_name=?),0)+10 ELSE display_order END,title=?,url=?,description=?,group_name=?,tags_json=?,visibility=?,pinned=?,card_size=?,private_note=?,alternate_json=?,check_enabled=COALESCE(?,check_enabled),updated_at=? WHERE id=? AND (SELECT COALESCE(sum(${storedBytes}),0) FROM bookmarks WHERE id<>?)+?<=${MAX_CATALOG_BYTES} AND (coalesce(?,0)=0 OR check_enabled=1 OR (SELECT count(*) FROM bookmarks WHERE check_enabled=1)<${MAX_PROBES})`).bind(values[6], values[3], values[3], values[3], ...values, target ? check : 0, epoch2(), id, id, byteLen(values), check).run(), !result.meta.changes && await env.DB.prepare("SELECT 1 FROM bookmarks WHERE id=?").bind(id).first() && fail(409, "\u5B58\u50A8\u5BB9\u91CF\u6216\u5728\u7EBF\u68C0\u67E5\u6570\u5DF2\u8FBE\u5230\u4E0A\u9650\u3002"), result.meta.changes && target && (check ?? previous?.check_enabled) && (!previous?.check_enabled || previous.last_target !== target.href) && await checkBookmarkNow(env.DB, id, values[1]).catch(() => {
      });
    } else
      result = await env.DB.prepare("DELETE FROM bookmarks WHERE id = ?").bind(id).run();
    return result.meta.changes || fail(404, "\u6CA1\u6709\u627E\u5230\u8FD9\u6761\u4E66\u7B7E\u3002"), json({ id });
  }
  fail(404, "\u6CA1\u6709\u627E\u5230\u8FD9\u4E2A\u63A5\u53E3\u3002");
}
async function home(request, env, url) {
  let settingsPromise = readSettings(env.DB).then((settings) => {
    let runtime = effectiveEnv(env, settings);
    return runtime[oidcGeneration] = settings.generation, runtime;
  }).catch(() => null), htmlURL = new URL("/", url), incoming = new Headers(request.headers);
  for (let key of ["If-None-Match", "If-Modified-Since", "Range", "Cookie", "Authorization"]) incoming.delete(key);
  incoming.set("Accept-Encoding", "identity");
  let assetPromise = env.ASSETS.fetch(new Request(htmlURL, { method: request.method, headers: incoming })), context = settingsPromise.then((runtime) => {
    if (!runtime) return null;
    let param = passwordURLParam(runtime);
    if (url.searchParams.has(param)) return { param };
    if (request.method === "HEAD") return null;
    let hasSession = /(?:^|;\s*)__Host-waymark=/u.test(request.headers.get("Cookie") || "");
    return { catalog: bookmarkCatalog(request, runtime, url, { publicOnly: !0 }).then(({ data }) => ({ html: initialPage(data, { inlineData: !hasSession }), count: data.bookmarks.length })).catch(() => null) };
  }), asset = await assetPromise, headers = new Headers(asset.headers);
  for (let [key, value] of Object.entries(security)) headers.set(key, value);
  for (let key of ["ETag", "Last-Modified", "Content-Length", "Content-Encoding", "CF-Cache-Status", "Age"]) headers.delete(key);
  headers.set("Cache-Control", "private, no-store"), headers.set("CDN-Cache-Control", "no-store"), headers.set("Cloudflare-CDN-Cache-Control", "no-store"), headers.append("Vary", "Cookie");
  let response = new Response(asset.body, { status: asset.status, headers });
  if (request.method === "HEAD" || !asset.ok) return response;
  let page = new HTMLRewriter(), canonical = new URL("/", url).href, preview = new URL("/social-card.png", url).href;
  return page.on('meta[property="og:url"]', { element(el) {
    el.setAttribute("content", canonical);
  } }).on('meta[property="og:image"], meta[name="twitter:image"]', { element(el) {
    el.setAttribute("content", preview);
  } }), url.search && page.on("html", { async element(el) {
    let entry = await context;
    entry?.param && el.setAttribute("data-password-url-param", entry.param);
  } }), page.on("#results-count", {
    async element(el) {
      let entry = await (await context)?.catalog;
      entry?.html && el.setInnerContent(`${entry.count} \u4E2A\u94FE\u63A5`);
    }
  }).on("#results", {
    async element(el) {
      let entry = await (await context)?.catalog;
      entry?.html && (el.setAttribute("aria-busy", "false"), el.setInnerContent(entry.html, { html: !0 }));
    }
  }).transform(response);
}
async function shareTarget(request, env, url) {
  /^application\/x-www-form-urlencoded(?:\s*;|$)/i.test(request.headers.get("content-type") || "") || fail(415, "\u5206\u4EAB\u683C\u5F0F\u4E0D\u53D7\u652F\u6301\u3002"), Number(request.headers.get("content-length")) > 16e3 && fail(413, "\u5206\u4EAB\u5185\u5BB9\u8FC7\u5927\u3002");
  let reader = request.body?.getReader(), decoder2 = new TextDecoder(), size = 0, body = "";
  if (reader) for (; ; ) {
    let { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength, size > 16e3 && (await reader.cancel(), fail(413, "\u5206\u4EAB\u5185\u5BB9\u8FC7\u5927\u3002")), body += decoder2.decode(value, { stream: !0 });
  }
  let p = new URLSearchParams(body + decoder2.decode()), draft = sharedDraft({ title: p.get("title"), text: p.get("text"), url: p.get("url") }), homeURL = new URL("/", url), response = await home(new Request(homeURL, { headers: request.headers }), env, homeURL), data = JSON.stringify(draft).replace(/</g, "\\u003c");
  return new HTMLRewriter().on("body", { element(el) {
    el.prepend(`<script id="shared-draft" type="application/json">${data}<\/script>`, { html: !0 });
  } }).transform(response);
}
var worker_default = {
  async scheduled(event, env) {
    let stamp = Math.floor(event.scheduledTime / 1e3);
    if (event.cron === LINK_AUDIT_CRON) return runLinkAudit(env.DB, stamp);
    if (event.cron === BACKUP_CRON) {
      let tasks = [pushScheduledBackup(env, stamp)];
      new Date(event.scheduledTime).getUTCMinutes() % 15 === 0 && tasks.push(updateIndicators(env, stamp, fetch, !1));
      let failure = (await Promise.allSettled(tasks)).find((r) => r.status === "rejected");
      if (failure) throw failure.reason;
      return;
    }
    if (event.cron === ICON_REFRESH_CRON) return updateIndicators(env, stamp, fetch, !0);
    if (event.cron === "*/15 * * * *") return updateIndicators(env, stamp, fetch, !1);
  },
  async fetch(request, env) {
    try {
      let url = new URL(request.url);
      if (url.pathname === "/share-target" && request.method === "POST") return await shareTarget(request, env, url);
      let oidcRoute = ["/auth/oidc/start", "/auth/oidc/callback"].includes(url.pathname), apiRoute = url.pathname === "/api" || url.pathname.startsWith("/api/");
      if ((url.pathname === "/" || url.pathname === "/index.html") && ["GET", "HEAD"].includes(request.method)) return await home(request, env, url);
      if (oidcRoute || apiRoute) {
        let settings = await readSettings(env.DB);
        if (env = effectiveEnv(env, settings), env[oidcGeneration] = settings.generation, oidcRoute) return await handleOIDC(request, env, { security, generation: settings.generation, createSession: (config, identity) => createSession(env, url, config, identity) });
        if (apiRoute) return await api(request, env, url, settings);
      }
      let asset = await env.ASSETS.fetch(request), headers = new Headers(asset.headers);
      for (let [key, value] of Object.entries(security)) headers.set(key, value);
      return new Response(asset.body, { status: asset.status, headers });
    } catch (err) {
      return err instanceof Problem ? json({ error: err.message }, err.status) : json({ error: "\u670D\u52A1\u6682\u65F6\u4E0D\u53EF\u7528\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" }, 503);
    }
  }
};

// waymark-assets:waymark:embedded-assets
var waymark_embedded_assets_default = { "/address-choice.js": [`export function suggestedNetwork(hostname){
  const host=hostname.toLowerCase().replace(/\\.$/,'');
  const parts=/^(\\d+)\\.(\\d+)\\.(\\d+)\\.(\\d+)$/.exec(host)?.slice(1).map(Number);
  if(host.endsWith('.ts.net')||host.endsWith('.vpn')||(parts?.[0]===100&&parts[1]>=64&&parts[1]<=127))return 'vpn';
  if(host==='localhost'||host.endsWith('.localhost')||host.endsWith('.local')||host.endsWith('.lan')||host.endsWith('.home.arpa')||/^(?:\\[f[cd][0-9a-f]{2}:|\\[fe[89ab][0-9a-f]:|\\[::1\\]$)/.test(host)||parts&&(parts[0]===10||parts[0]===127||parts[0]===192&&parts[1]===168||parts[0]===172&&parts[1]>=16&&parts[1]<=31||parts[0]===169&&parts[1]===254))return 'home';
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
`, "text/javascript; charset=utf-8", '"f4824e83896fcbb0b1fe5cc61661eab9d2a1281f2432402443893c4593af6a62"', !1], "/app.js": [`import {countsKey,settingKey,readPopularity,countOpen,popularWithinGroup} from './local-popularity.js';
import {chooseAddress} from './address-choice.js';
import {sharedDraft} from './shared-link.js';
const landing=new URL(location.href);
const passwordURLParam=document.documentElement.dataset.passwordUrlParam;
let urlPassword;
if(passwordURLParam){
  const values=landing.searchParams.getAll(passwordURLParam);
  if(values.length===1&&values[0])urlPassword=values[0];
  landing.searchParams.delete(passwordURLParam);
  delete document.documentElement.dataset.passwordUrlParam;
  history.replaceState(null,'',landing.pathname+landing.search+landing.hash);
}
const shareKey='waymark-share-draft';
function rememberShare(draft,confirmed=false){
  try{if(draft)sessionStorage.setItem(shareKey,JSON.stringify({draft,confirmed,expires:Date.now()+15*60e3}));else sessionStorage.removeItem(shareKey);}catch{}
}
function stageShare(){
  const source=document.getElementById('shared-draft'), fragment=new URLSearchParams(location.hash.slice(1));
  const extension=fragment.has('waymark-share');
  if(source||extension){
    let draft=null;
    try{draft=source?JSON.parse(source.textContent):sharedDraft({url:fragment.get('waymark-share'),title:fragment.get('title'),mode:fragment.get('save')});}catch{}
    source?.remove();
    // Shared URLs never go into a query string or an identity-provider redirect.
    history.replaceState(null,'/', '/'+location.search);
    rememberShare(draft);
    return {draft,received:true};
  }
  try{
    const saved=JSON.parse(sessionStorage.getItem(shareKey));
    if(saved?.expires>Date.now())return {draft:sharedDraft(saved.draft),received:true,confirmed:saved.confirmed===true};
    sessionStorage.removeItem(shareKey);
  }catch{}
  return {draft:null,received:false};
}
let pendingShare=stageShare();
const $ = s => document.querySelector(s);
const list = $('#results');
const loadingTemplate=$('#loading-skeleton');
const mediaReduced=matchMedia('(prefers-reduced-motion: reduce)');
const feedbackAnimations=new Map(), cardAnimations=new Set();
function hasMotion(){return !mediaReduced.matches&&document.documentElement.dataset.motion!=='reduce';}
function feedback(element){
  if(!hasMotion()||!element?.animate)return;
  feedbackAnimations.get(element)?.cancel();
  const bounce=element.animate([{scale:'0.965'},{scale:'1.035',offset:0.56},{scale:'1'}],{duration:245,easing:'cubic-bezier(.2,.75,.25,1)'});
  feedbackAnimations.set(element,bounce);
  const clear=()=>{if(feedbackAnimations.get(element)===bounce)feedbackAnimations.delete(element);};
  bounce.onfinish=clear;bounce.oncancel=clear;
}
function clearMotion(){for(const animation of feedbackAnimations.values())animation.cancel();feedbackAnimations.clear();clearCardAnimations();document.documentElement.classList.remove('motion-theme');}
function clearCardAnimations(){for(const animation of cardAnimations)animation.cancel();cardAnimations.clear();}
window.addEventListener('resize',clearCardAnimations);
mediaReduced.addEventListener('change',()=>{if(!hasMotion())clearMotion();});
function placeSkeleton(){if(!list.querySelector('.skeletons'))list.replaceChildren(loadingTemplate.content.cloneNode(true));}
if(list.getAttribute('aria-busy')!=='false')placeSkeleton();
const loginDialog = $('#login-dialog'), loginForm = $('#login-form'), editDialog = $('#edit-dialog'), editForm = $('#edit-form');
const shareDialog=$('#share-dialog'), linkAuditDialog=$('#link-audit-dialog');
const loginToggle = $('#login-toggle'), add = $('#add-top'), remove = $('#remove');
const toolsDialog=$('#tools-dialog'), moveDialog=$('#move-dialog'), addressDialog=$('#address-dialog'), moveForm=$('#move-form');
const groupAccessDialog=$('#group-access-dialog'),groupAccessForm=$('#group-access-form');
const runtimeDialog=$('#runtime-dialog'),runtimeForm=$('#runtime-form'),runtimeFields=$('#runtime-fields');
const networkNames={home:'\u5BB6\u4E2D / \u5185\u7F51',vpn:'VPN',other:'\u5176\u4ED6'};
let network='auto', orderMode=false, dragId=null, moving=null, importFile=null, importStamp=null;
let touchDrag=null, scrollDragFrame=0, dropMark=null, reorderBusy=false;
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
  hash:'M10 3L6 21M18 3l-4 18M4 9h17M3 15h17',
  check:'m5 12 4 4L19 6',
  compass:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm3.5-13.5-2 5-5 2 2-5 5-2Z',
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
const el=(tag,cls,text)=>{const n=document.createElement(tag); if(cls)n.className=cls; if(text!==undefined)n.textContent=text; return n;};
const fold=v=>v.normalize('NFKC').toLowerCase();
const collator = new Intl.Collator('zh-CN',{numeric:true});
const state={items:[],auth:false,viewer:false,view:'all',group:null,tag:null,query:'',inbox:false,error:'',loaded:false,sso:false,ssoLabel:'SSO \u767B\u5F55',passwordEnabled:false};
const PAGE_SIZE=72;
let local;
try{local=window.localStorage;}catch{}
let popularityTimer;
function refreshPopularity(){
  clearTimeout(popularityTimer);
  popularityTimer=setTimeout(()=>{
    if(!state.loaded||state.error||state.inbox||orderMode||state.query.trim()||document.querySelector('dialog[open]'))return;
    const active=document.activeElement;
    if(list.contains(active)&&!active.matches('.card-title a'))return;
    const id=active?.closest('.card')?.dataset.id;
    render();
    if(id)searchCards().find(node=>node.dataset.id===id)?.querySelector('.card-title a')?.focus({preventScroll:true});
  },280);
}
function trackBookmarkLink(link,item){
  const track=e=>{if(!orderMode&&!e.defaultPrevented&&countOpen(local,item.id))refreshPopularity();};
  link.addEventListener('click',e=>{if(e.button===0)track(e);});
  link.addEventListener('auxclick',e=>{if(e.button===1)track(e);});
}
window.addEventListener('storage',e=>{if(e.key===countsKey||e.key===settingKey||e.key===null)refreshPopularity();});
let editing=null, sourceInbox=null, editScroll=null, version=0, visibleLimit=PAGE_SIZE, lastScope;
const iconVersions=new Map();
const refreshIconButton=$('#refresh-icon'), iconRefreshResult=$('#icon-refresh-result');
const iconRefreshHint='\u91CD\u65B0\u6293\u53D6\u5DF2\u4FDD\u5B58\u7684\u516C\u5F00\u7F51\u5740\u56FE\u6807\u3002\u540C\u4E00\u4E3B\u7AD9\u7684\u4E66\u7B7E\u5171\u7528\u56FE\u6807\u3002';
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
  version++; state.auth=false;state.viewer=false;clearInbox(); state.items=state.items.filter(i=>i.visibility==='public');
  state.view='all'; state.group=null; state.tag=null;state.query='';state.inbox=false;
  for(const d of [editDialog,toolsDialog,runtimeDialog,moveDialog,addressDialog,groupAccessDialog,linkAuditDialog])if(d.open)d.close();
  editForm.reset(); editing=null; moving=null; orderMode=false; endDrag(); network='auto'; resetImport(true);resetBrowserImport(true); $('#address-list').replaceChildren();render();
}
function setCatalog(data){
  if(state.auth&&!data.authenticated||state.viewer&&!data.viewer)clearPrivate();
  state.items=data.bookmarks;state.auth=data.authenticated;state.viewer=data.viewer===true;state.error='';state.sso=data.ssoAvailable===true;state.ssoLabel=data.ssoLabel||'SSO \u767B\u5F55';state.passwordEnabled=data.passwordEnabled===true;
}
async function load(){
  const id=++version;
  try{
    const data=await api('bookmarks'+location.search);
    if(id!==version)return;
    setCatalog(data);
  } catch { if(id!==version)return; clearPrivate(); state.error='\u4E66\u7B7E\u6682\u65F6\u65E0\u6CD5\u52A0\u8F7D\u3002'; }
  state.loaded=true; render();
}
function card(item){
  const box=el('article','card'), head=el('div','card-head');box.dataset.size=item.size||'normal';box.dataset.id=item.id;
  const badge=el('span','badge',Array.from(item.title)[0]?.toLocaleUpperCase() || '\xB7');
  badge.setAttribute('aria-hidden','true');
  badge.dataset.color=String([...item.title].reduce((n,c)=>n+c.codePointAt(0),0)%5);
  if(item.favicon){
    const image=el('img','favicon');image.loading='lazy';image.alt='';image.width=24;image.height=24;
    image.addEventListener('load',()=>{badge.replaceChildren(image);image.classList.add("ready");},{once:true});
    const version=iconVersions.get(new URL(item.url).origin);
    image.src=version?\`\${item.favicon}?v=\${version}\`:item.favicon;badge.append(image);
  }
  const title=el('div','card-title'), h=el('h3');h.setAttribute('elementtiming','waymark-bookmark');
  const url=new URL(chosenAddress(item));
  const a=el('a','',item.title);a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';a.title=item.title;
  trackBookmarkLink(a,item);h.append(a);title.append(h,el('div','domain',url.host));head.append(badge,title);
  if(state.auth){
    const controls=el('div','card-controls');
    if(orderMode){
      box.draggable=true;a.tabIndex=-1;a.addEventListener('click',e=>e.preventDefault());
      box.addEventListener('dragstart',e=>{
        if(e.target!==box||touchDrag||reorderBusy){e.preventDefault();return;}
        dragId=item.id;box.classList.add('is-dragging');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',item.id);
      });
      box.addEventListener('dragend',endDrag);
      dropZone(box,item.group,item.id);
      const handle=el('button','edit-button drag-handle','\u283F');handle.type='button';handle.setAttribute('aria-label',\`\u62D6\u52A8 \${item.title}\`);handle.title='\u62D6\u52A8\u6392\u5E8F';
      handle.addEventListener('pointerdown',e=>startHandleDrag(e,item.id,box));
      handle.addEventListener('pointermove',moveHandleDrag);
      handle.addEventListener('pointerup',dropHandleDrag);
      handle.addEventListener('pointercancel',endDrag);
      handle.addEventListener('lostpointercapture',endDrag);
      // Enter/Space on the drag handle opens the accessible move controls.
      handle.addEventListener('click',e=>{if(e.detail===0)openMove(item);});
      const b=el('button','edit-button','\u79FB\u52A8');b.type='button';b.setAttribute('aria-label',\`\u79FB\u52A8 \${item.title}\`);b.addEventListener('click',()=>openMove(item));controls.append(handle,b);
    }else{
      if(item.alternates?.length){const v=el('button','edit-button');v.type='button';v.setAttribute('aria-label',\`\u9009\u62E9 \${item.title} \u7684\u5730\u5740\`);v.title='\u9009\u62E9\u6253\u5F00\u5730\u5740';v.append(icon('menu',15));v.addEventListener('click',()=>openAddresses(item));controls.append(v);}
      const b=el('button','edit-button');b.type='button';b.setAttribute('aria-label',\`\u7F16\u8F91 \${item.title}\`);b.title=\`\u7F16\u8F91 \${item.title}\`;b.append(icon('edit',15));b.addEventListener('click',()=>openEditor(item));controls.append(b);
    }
    head.append(controls);
  }else{const arrow=el('span','open-arrow');arrow.append(icon('arrow',16));head.append(arrow);}
  box.append(head);
  if(state.auth&&item.note){const note=el('p','private-note',item.note);note.title=item.note;box.append(note);}
  const meta=el('div','card-tail');
  if(item.visibility==='private'){const m=el('span','marker locked');m.append(icon('lock',10),document.createTextNode('\u79C1\u5BC6'));meta.append(m);}
  if(item.status){
    const title={up:'\u5728\u7EBF',down:'\u65E0\u6CD5\u8BBF\u95EE',unknown:'\u65E0\u6CD5\u786E\u8BA4',pending:'\u5F85\u786E\u8BA4'}[item.status];
    const status=el('span','marker service-mark',title);status.dataset.status=item.status;
    status.prepend(el('span','service-dot'));meta.append(status);
  }
  if(item.archive&&!orderMode){
    const archive=el('a','marker archive-link','\u67E5\u770B\u5B58\u6863');archive.href=item.archive;archive.target='_blank';archive.rel='noopener noreferrer';meta.append(archive);
  }
  if(item.pinned){const m=el('span','marker locked');m.append(icon('star',10),document.createTextNode('\u7F6E\u9876'));meta.append(m);}
  for(const tag of item.tags.slice(0,4)){meta.append(el('span','marker',\`#\${tag}\`));}
  if(item.description||meta.children.length){
    const description=el('p','card-description',item.description||'');
    if(item.description)description.title=item.description;else description.setAttribute('aria-hidden','true');
    head.after(description);
  }
  if(meta.children.length)box.append(meta);
  return box;
}
const countGroups=items=>{const map=new Map();for(const item of items)map.set(item.group,(map.get(item.group)||0)+1);return map;};
const filterDialog=$('#filter-dialog'), filterOptions=$('#filter-options'), filterQuery=$('#filter-query');
const paletteOpen=$('#palette-open');
const filterKinds={scope:['\u8303\u56F4','grid'],group:['\u5206\u7EC4','folder'],tag:['\u6807\u7B7E','hash']};
let paletteKind=null,filterData={},enterCards=false;
document.documentElement.dataset.catalogMotion='palette';
$('#palette-launch-icon').append(icon('search',19));$('#filter-search-glyph').append(icon('search',17));
const paletteTabs={};
for(const [key,title] of [[null,'\u5168\u90E8'],['book','\u4E66\u7B7E'],...Object.entries(filterKinds).map(([key,[label]])=>[key,label])]){
  const tab=el('button','palette-section',title);tab.type='button';
  tab.addEventListener('click',()=>{paletteKind=key;paintPalette();tab.focus({preventScroll:true});});paletteTabs[key]=tab;$('#palette-sections').append(tab);
}
function openPalette(keyboard=false){
  if(paletteOpen.disabled||state.inbox||filterDialog.open)return;
  filterQuery.value=state.query;paletteKind=null;paintPalette();paletteOpen.setAttribute('aria-expanded','true');filterDialog.showModal();
  if(keyboard||!matchMedia('(pointer: coarse)').matches)filterQuery.focus();
}
paletteOpen.addEventListener('click',()=>openPalette());
function closePalette(){
  if(!filterDialog.open)return;
  paletteOpen.setAttribute('aria-expanded','false');filterDialog.close();
  if(!paletteOpen.disabled&&!state.inbox)paletteOpen.focus({preventScroll:true});
}
$('#filter-close').addEventListener('click',closePalette);
filterDialog.addEventListener('cancel',e=>{e.preventDefault();closePalette();});
filterQuery.addEventListener('input',paintPalette);
filterDialog.addEventListener('click',e=>{if(e.target===filterDialog)closePalette();});
filterDialog.addEventListener('close',()=>{if(!filterDialog.open){paletteOpen.setAttribute('aria-expanded','false');if(!paletteOpen.disabled&&!state.inbox)paletteOpen.focus({preventScroll:true});}});
window.addEventListener('keydown',e=>{
  if(e.key.toLowerCase()==='k'&&(e.metaKey||e.ctrlKey)&&!e.altKey&&!document.querySelector('dialog[open]')&&!paletteOpen.disabled&&!state.inbox){e.preventDefault();openPalette(true);}
});
function onFilterKeys(e,root,field){
  if(e.isComposing||e.altKey||e.metaKey||e.ctrlKey)return;
  if(!['ArrowUp','ArrowDown','Enter'].includes(e.key)||(!e.target.classList.contains('filter-option')&&e.target!==field))return;
  const entries=[...root.querySelectorAll('.filter-option')];if(!entries.length)return;
  if(e.key==='Enter'){if(e.target===field){e.preventDefault();entries[0].click();}return;}
  e.preventDefault();const i=entries.indexOf(e.target), next=i<0?(e.key==='ArrowUp'?entries.length-1:0):i+(e.key==='ArrowUp'?-1:1);
  (entries[next]||(next<0?field:entries.at(-1))).focus();
}
filterDialog.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!e.isComposing){e.preventDefault();closePalette();return;}
  onFilterKeys(e,filterOptions,filterQuery);
});
function showCatalogResults(){
  if(filterDialog.open)closePalette();
  enterCards=true;render();
  const top=document.querySelector('#catalog').getBoundingClientRect().top;
  if(top>innerHeight*.55)document.querySelector('#catalog').scrollIntoView({block:'start'});
  animateFilteredCards();$('#results-title').focus({preventScroll:true});
}
function pickFilter(kind,key){
  if(kind==='scope'){state.view=key;state.group=null;state.tag=null;}
  if(kind==='group'){state.group=key;state.tag=null;}
  if(kind==='tag')state.tag=key;
  state.query='';state.inbox=false;showCatalogResults();
}
$('#catalog-clear').addEventListener('click',()=>{state.view='all';state.group=null;state.tag=null;state.query='';showCatalogResults();});
$('#catalog-tab').addEventListener('click',()=>{state.inbox=false;render();window.scrollTo(0,0);});
$('#inbox-tab').addEventListener('click',()=>{state.inbox=true;render();window.scrollTo(0,0);loadInbox();});
function cardAnimation(node,frames,options){
  const animation=node.animate(frames,options);cardAnimations.add(animation);
  const cleanup=()=>cardAnimations.delete(animation);animation.onfinish=cleanup;animation.oncancel=cleanup;
}
function animateFilteredCards(){
  if(!enterCards)return;enterCards=false;
  if(!hasMotion()||orderMode||state.inbox)return;
  searchCards().filter(node=>{const {top,bottom}=node.getBoundingClientRect();return top<innerHeight&&bottom>0;}).slice(0,7).forEach((node,i)=>{
    cardAnimation(node,[{translate:'0 7px',opacity:.65},{translate:'0 0',opacity:1}],{duration:225,delay:i*16,fill:'backwards',easing:'cubic-bezier(.19,.75,.28,1)'});
  });
}
function captureOrder(){
  if(!hasMotion())return null;
  return {width:innerWidth,positions:new Map(searchCards().flatMap(node=>{const rect=node.getBoundingClientRect();return rect.top<innerHeight+200&&rect.bottom>-200?[[node.dataset.id,rect]]:[];}))};
}
function animateOrder(previous){
  if(!previous||previous.width!==innerWidth||!hasMotion())return;
  for(const node of searchCards()){
    const before=previous.positions.get(node.dataset.id);if(!before)continue;
    const now=node.getBoundingClientRect(),x=before.left-now.left,y=before.top-now.top;
    if(Math.abs(x)+Math.abs(y)<2||Math.abs(y)>innerHeight)continue;
    cardAnimation(node,[{translate:\`\${x}px \${y}px\`},{translate:'0 0'}],{duration:300,easing:'cubic-bezier(.2,.72,.24,1)'});
  }
}
function filterOption(kind,entry){
  const [key,label,symbol,num]=entry, selected=filterData[kind].active===key;
  const choice=el('button','filter-option');choice.type='button';choice.setAttribute('aria-pressed',String(selected));
  const badge=el('span','filter-option-icon');badge.append(icon(symbol,16));choice.append(badge,el('span','filter-option-name',label));
  if(num!==undefined)choice.append(el('span','filter-option-count',num));
  const tick=el('span','filter-tick');if(selected)tick.append(icon('check',16));choice.append(tick);
  choice.addEventListener('click',()=>pickFilter(kind,key));return choice;
}
function matchingOptions(kind,query){return (filterData[kind]?.entries||[]).filter(([,label])=>!query||query.split(/\\s+/u).every(term=>fold(label).includes(term)));}
function paintPalette(){
  const query=fold(filterQuery.value.trim());
  if(paletteKind==='tag'&&filterData.tag?.disabled)paletteKind=null;
  for(const key of [null,'book',...Object.keys(filterKinds)]){
    paletteTabs[key].setAttribute('aria-pressed',String(paletteKind===key));
    paletteTabs[key].hidden=key==='tag'&&!!filterData.tag?.disabled;
  }
  const sections=[];
  if(paletteKind==='book'||(query&&!paletteKind)){
    const terms=query.split(/\\s+/u).filter(Boolean);
    const matched=state.items.filter(item=>(state.view==='all'||item.visibility===state.view)&&(!state.group||item.group===state.group)&&(!state.tag||item.tags.some(t=>fold(t)===state.tag))&&terms.every(t=>fold([item.title,item.url,item.description,item.group,...item.tags].join(' ')).includes(t)));
    if(query)matched.sort((a,b)=>rank(b,terms)-rank(a,terms));
    if(matched.length){
      const section=el('section','palette-results'), title=el('h3','palette-results-title',query?'\u4E66\u7B7E\u7ED3\u679C':'\u70B9\u9009\u6253\u5F00\u4E66\u7B7E');
      const all=el('button','palette-more',\`\u5728\u76EE\u5F55\u4E2D\u67E5\u770B \${matched.length} \u9879 \u2197\`);all.type='button';all.addEventListener('click',()=>{state.query=filterQuery.value.trim();showCatalogResults();});title.append(all);section.append(title);
      for(const item of matched.slice(0,paletteKind==='book'?20:4)){
        const link=el('a','filter-option palette-book');link.href=chosenAddress(item);link.target='_blank';link.rel='noopener noreferrer';trackBookmarkLink(link,item);link.addEventListener('click',closePalette);
        const badge=el('span','filter-option-icon');badge.append(icon('arrow',16));
        const copy=el('span','palette-book-copy');copy.append(el('strong','',item.title),el('small','',\`\${new URL(item.url).hostname} \xB7 \${item.description||item.group}\`));
        link.append(badge,copy);section.append(link);
      }sections.push(section);
    }else if(paletteKind==='book'&&!query){
      const empty=el('p','filter-empty','\u5F53\u524D\u8303\u56F4\u6216\u7B5B\u9009\u4E0B\u6CA1\u6709\u4E66\u7B7E\u3002');empty.setAttribute('role','status');sections.push(empty);
    }
  }
  for(const kind of paletteKind?(paletteKind==='book'?[]:[paletteKind]):Object.keys(filterKinds)){
    if(filterData[kind]?.disabled)continue;
    const entries=matchingOptions(kind,query);if(!entries.length)continue;
    const section=el('section','palette-results'), title=el('h3','palette-results-title',filterKinds[kind][0]);
    const limited=!query&&!paletteKind&&kind!=='scope'&&entries.length>3;
    if(limited){
      const more=el('button','palette-more',\`\u67E5\u770B\u5168\u90E8 \${entries.length-1} \u9879 \u2197\`);more.type='button';
      more.addEventListener('click',()=>{paletteKind=kind;paintPalette();paletteTabs[kind].focus();});title.append(more);
    }
    section.append(title,...(limited?entries.slice(0,3):entries).map(entry=>filterOption(kind,entry)));sections.push(section);
  }
  filterOptions.replaceChildren(...sections);filterOptions.scrollTop=0;$('#filter-empty').hidden=sections.length>0;
}
function renderFilters(scope,choices,names,groupMap,tagMap){
  filterData={
    scope:{entries:choices,active:state.view},
    group:{entries:[[null,'\u5168\u90E8\u5206\u7EC4','folder',scope.length],...names.map(name=>[name,name,'folder',groupMap.get(name)])],active:state.group,disabled:!names.length},
    tag:{entries:[[null,'\u5168\u90E8\u6807\u7B7E','hash'],...[...tagMap].sort((a,b)=>collator.compare(a[1],b[1])).map(([key,t])=>[key,\`# \${t}\`,'hash'])],active:state.tag,disabled:!tagMap.size}
  };
  paletteOpen.disabled=!state.loaded||!!state.error||orderMode;
  const trail=[choices.find(([key])=>key===state.view)?.[1]||choices[0][1],state.group,state.tag?\`# \${tagMap.get(state.tag)||state.tag}\`:null,state.query?\`\u641C\u7D22\uFF1A\${state.query}\`:null].filter(Boolean);
  const filtered=state.view!=='all'||state.group!==null||state.tag!==null||!!state.query;
  $('#catalog-summary').hidden=!state.loaded||!!state.error||orderMode||!filtered;
  $('#catalog-path').replaceChildren(...trail.map(name=>el('span','catalog-path-item',name)));
  $('#catalog-clear').hidden=!filtered;
  if(filterDialog.open)paintPalette();
}
function render(){
  $('#sso-entry').hidden=!state.sso;$('#sso-entry').textContent=state.ssoLabel;$('#sso-hint').hidden=!(state.sso&&state.passwordEnabled);$('#password-field').hidden=!state.passwordEnabled;$('#password-submit').hidden=!state.passwordEnabled;loginForm.elements.password.disabled=!state.passwordEnabled;loginToggle.hidden=!(state.auth||state.viewer||state.passwordEnabled||state.sso);
  loginToggle.textContent=(state.auth||state.viewer)?'\u9000\u51FA\u767B\u5F55':'\u767B\u5F55'; add.hidden=!state.auth;$('#tools-toggle').hidden=!state.auth;$('#order-tip').hidden=!orderMode;list.classList.toggle('ordering',orderMode);
  const inInbox=!orderMode&&state.auth&&state.inbox;
  $('#owner-nav').hidden=!state.auth;$('#catalog-tab').setAttribute('aria-pressed',String(!inInbox));$('#inbox-tab').setAttribute('aria-pressed',String(inInbox));$('.hero').hidden=inInbox;
  const scope=orderMode||state.view==='all'||inInbox?state.items:state.items.filter(e=>e.visibility===state.view);
  const groupMap=countGroups(scope);
  if(state.group!==null&&!groupMap.has(state.group))groupMap.set(state.group,0);
  const names=[...groupMap.keys()].sort(collator.compare);
  const choices=[['all','\u5168\u90E8\u4E66\u7B7E','grid',state.items.length],['public','\u516C\u5F00\u4E66\u7B7E','globe',state.items.filter(v=>v.visibility==='public').length]];
  if(state.auth||state.viewer)choices.push(['private','\u79C1\u5BC6\u4E66\u7B7E','lock',state.items.filter(v=>v.visibility==='private').length]);
  $('#inbox').hidden=!inInbox;$('#catalog').hidden=inInbox;
  const byGroup=state.group===null?scope:scope.filter(i=>i.group===state.group);
  const tagMap=new Map();if(!inInbox)for(const i of byGroup)for(const t of i.tags)if(!tagMap.has(fold(t)))tagMap.set(fold(t),t);
  if(state.tag!==null&&!tagMap.has(state.tag))tagMap.set(state.tag,state.tag);
  renderFilters(scope,choices,names,groupMap,tagMap,inInbox);
  if(inInbox)return;
  const query=fold(state.query.trim()), terms=query.split(/\\s+/u).filter(Boolean);
  const viewKey=JSON.stringify([state.view,state.group,state.tag,query,orderMode]);
  if(viewKey!==lastScope){lastScope=viewKey;visibleLimit=PAGE_SIZE;}
  const matches=byGroup.filter(i=>{
    if(!orderMode&&state.tag!==null&&!i.tags.some(t=>fold(t)===state.tag))return false;
    const hay=fold([i.title,i.url,i.description,i.group,...i.tags].join(' '));return terms.every(t=>hay.includes(t));
  });
  $('#results-title').textContent=state.group||choices.find(v=>v[0]===state.view)?.[1]||'\u5168\u90E8\u4E66\u7B7E';
  $('#results-count').textContent=state.loaded&&!state.error?\`\${matches.length} \u4E2A\u94FE\u63A5\`:'';
  list.setAttribute('aria-busy',String(!state.loaded));
  if(!state.loaded){placeSkeleton();return;}
  if(state.error){const p=el('div','empty',state.error+' '), b=el('button','button','\u91CD\u8BD5');b.addEventListener('click',load);p.append(b);list.replaceChildren(p);return;}
  if(!matches.length){list.replaceChildren(el('p','empty',terms.length||state.tag?'\u6CA1\u6709\u5339\u914D\u7684\u4E66\u7B7E\u3002\u8BD5\u8BD5\u6362\u4E2A\u5173\u952E\u8BCD\u6216\u6807\u7B7E\u3002':state.view==='private'?'\u8FD8\u6CA1\u6709\u79C1\u5BC6\u4E66\u7B7E\u3002\u53EF\u4EE5\u4ECE\u300C\u6DFB\u52A0\u4E66\u7B7E\u300D\u5F00\u59CB\u3002':'\u8FD9\u4E2A\u5206\u7EC4\u8FD8\u6CA1\u6709\u4E66\u7B7E\u3002'));return;}
  const limit=orderMode?Infinity:visibleLimit;
  const more=()=>{
    if(matches.length<=limit)return;
    const button=el('button','button quiet more-cards',\`\u663E\u793A\u66F4\u591A\uFF08\u8FD8\u6709 \${matches.length-limit} \u4E2A\uFF09\`);button.type='button';
    button.addEventListener('click',()=>{
      const anchor=searchCards().at(-1)?.dataset.id;
      visibleLimit+=PAGE_SIZE;render();
      // Focus the first revealed link without shifting the reader to the top.
      if(anchor){const cards=searchCards(), i=cards.findIndex(c=>c.dataset.id===anchor);cards[i+1]?.querySelector('a')?.focus({preventScroll:true});}
    });
    list.append(button);
  };
  if(terms.length){
    const ranked=matches.map(item=>({item,score:rank(item,terms)})).sort((a,b)=>b.score-a.score).slice(0,limit);
    const grid=el('div','grid');grid.append(...ranked.map(({item})=>card(item)));list.replaceChildren(grid);more();return;
  }
  const byName=new Map();for(const i of matches){if(!byName.has(i.group))byName.set(i.group,[]);byName.get(i.group).push(i);}
  const popularity=orderMode?null:readPopularity(local);
  let remaining=limit;
  list.replaceChildren(...[...byName].sort((a,b)=>collator.compare(a[0],b[0])).flatMap(([name,items])=>{
    if(!remaining)return [];
    const section=el('section','group-block'), title=el('h3','group-head');title.append(icon('folder',15));
    if(orderMode||state.group===name)title.append(el('span','',name));else{const jump=el('button','group-jump',name);jump.type='button';jump.setAttribute('aria-label',\`\u6D4F\u89C8\u5206\u7EC4\uFF1A\${name}\`);jump.addEventListener('click',()=>pickFilter('group',name));title.append(jump);}
    if(orderMode)dropZone(title,name,null);
    const grid=el('div','grid'), visible=(popularity?.enabled?popularWithinGroup(items,popularity.counts):items).slice(0,remaining);remaining-=visible.length;
    grid.append(...visible.map(card));section.append(title,grid);return [section];
  }));more();
}
function rank(item,terms){
  const name=fold(item.title), labels=item.tags.map(fold), group=fold(item.group), host=fold(new URL(item.url).hostname);
  return Number(name===terms.join(' '))*100+terms.reduce((n,t)=>n+(name.startsWith(t)?18:labels.includes(t)?14:name.includes(t)?9:host.includes(t)?5:group.includes(t)?3:1),0);
}
const searchCards=()=>[...list.querySelectorAll('.card')];
window.addEventListener('keydown',e=>{if(e.key==='/'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.target.closest?.('input,textarea,select,button,[contenteditable]')&&!document.querySelector('dialog[open]')&&!orderMode&&!state.inbox){e.preventDefault();openPalette(true);}});
const theme=$('#theme'), appearanceDialog=$('#theme-dialog'), packOptions=$('#pack-options'), modeOptions=$('#mode-options');
const modeNames={auto:'\u8DDF\u968F\u7CFB\u7EDF',light:'\u6D45\u8272',dark:'\u6DF1\u8272'};
const registry=window.WaymarkThemes, motionSwitch=$('#reduce-motion');
const popularitySwitch=$('#local-popularity'), popularityReset=$('#local-popularity-reset');
function paintPopularity(){
  const info=readPopularity(local);popularitySwitch.checked=info.enabled;popularityReset.disabled=!info.counts.size;
}
popularitySwitch.addEventListener('change',()=>{
  try{local.setItem(settingKey,popularitySwitch.checked?'on':'off');}catch{say('\u5F53\u524D\u6D4F\u89C8\u5668\u65E0\u6CD5\u4FDD\u5B58\u6392\u5E8F\u504F\u597D\u3002');}
  render();paintPopularity();
});
popularityReset.addEventListener('click',()=>{
  try{local.removeItem(countsKey);}catch{say('\u5F53\u524D\u6D4F\u89C8\u5668\u65E0\u6CD5\u6E05\u9664\u6392\u5E8F\u8BB0\u5F55\u3002');}
  render();paintPopularity();popularitySwitch.focus();
});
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
theme.addEventListener('click',()=>{paintAppearance();markReduced();paintPopularity();appearanceDialog.showModal();});
packOptions.addEventListener('change',e=>{if(e.target.name==='theme-pack')applyAppearance('themePack',e.target.value);});
modeOptions.addEventListener('change',e=>{if(e.target.name==='color-mode')applyAppearance('theme',e.target.value);});
document.addEventListener('click',e=>{const b=e.target.closest('button,#sso-entry');if(b&&!b.disabled)feedback(b);});
function forgetShare(){
  pendingShare={draft:null,received:false};
  try{sessionStorage.removeItem(shareKey);}catch{}
}
function promptShare(){
  if(!pendingShare.received||shareDialog.open)return;
  const draft=pendingShare.draft, confirm=$('#share-confirm');
  if(state.auth&&draft&&pendingShare.confirmed){void commitShare();return;}
  $('#share-name').textContent=draft?.title||'';$('#share-url').textContent=draft?.url||'';
  $('#share-error').hidden=true;confirm.hidden=!draft;
  $('#share-hint').textContent=!draft?'\u6CA1\u627E\u5230\u53EF\u4FDD\u5B58\u7684\u7F51\u9875\u94FE\u63A5\u3002':state.auth?'\u786E\u8BA4\u540E\u53EA\u4F1A\u4FDD\u5B58\u5230\u4F60\u7684\u8DEF\u6807\u3002':'\u8BF7\u5148\u767B\u5F55\u7BA1\u7406\u5E10\u53F7\uFF0C\u5206\u4EAB\u94FE\u63A5\u4F1A\u4FDD\u7559\u5728\u6B64\u6807\u7B7E\u9875\u3002';
  $('#share-cancel').textContent=draft?'\u53D6\u6D88':'\u5173\u95ED';
  confirm.textContent=!state.auth?'\u767B\u5F55\u540E\u4FDD\u5B58':draft?.mode==='bookmark'?'\u7EE7\u7EED\u6DFB\u52A0\u4E66\u7B7E':'\u52A0\u5165\u7A0D\u540E\u8BFB';
  shareDialog.showModal();
}
function cancelShare(){forgetShare();shareDialog.close();}
$('#share-cancel').addEventListener('click',cancelShare);
shareDialog.querySelector('.close').addEventListener('click',cancelShare);
shareDialog.addEventListener('cancel',()=>forgetShare());
let savingShare=false;
async function commitShare(){
  const draft=pendingShare.draft, confirm=$('#share-confirm');if(!draft||savingShare)return;
  if(!state.auth){
    shareDialog.close();
    if(!state.viewer){pendingShare.confirmed=true;rememberShare(draft,true);loginToggle.click();}
    else{say('\u8BF7\u9000\u51FA\u5206\u7EC4\u8BBF\u95EE\uFF0C\u518D\u4EE5\u7BA1\u7406\u5E10\u53F7\u767B\u5F55\u3002');forgetShare();}
    return;
  }
  if(draft.mode==='bookmark'){
    forgetShare();shareDialog.close();openEditor();
    editForm.elements.url.value=draft.url;
    editForm.elements.title.value=draft.title||new URL(draft.url).hostname;
    return;
  }
  confirm.disabled=true;savingShare=true;
  try{
    const result=await api('read-later',{method:'POST',body:{url:draft.url,title:draft.title}});
    forgetShare();shareDialog.close();if(state.inbox)loadInbox();say(result.already?'\u8FD9\u6761\u94FE\u63A5\u5DF2\u5728\u7A0D\u540E\u8BFB\u3002':'\u5DF2\u52A0\u5165\u7A0D\u540E\u8BFB\u3002');
  }catch(e){pendingShare.confirmed=false;rememberShare(draft);promptShare();const error=$('#share-error');error.textContent=e.message;error.hidden=false;}
  finally{confirm.disabled=false;savingShare=false;}
}
$('#share-confirm').addEventListener('click',commitShare);
let toastTimer;
function say(text){const t=$('#toast');t.textContent=text;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{t.hidden=true;t.textContent='';},3000);}
function error(form,text=''){const p=form.querySelector('.error');p.textContent=text;p.hidden=!text;}
for(const d of [loginDialog,editDialog,toolsDialog,runtimeDialog,moveDialog,addressDialog,appearanceDialog,groupAccessDialog,linkAuditDialog]) d.querySelector('.close').addEventListener('click',()=>d.close());
loginDialog.addEventListener('close',()=>loginForm.reset());
const restoreEditScroll=pos=>{if(pos&&state.auth)window.scrollTo({left:pos.x,top:pos.y,behavior:'instant'});};
editDialog.addEventListener('close',()=>{sourceInbox=null;editForm.reset();editForm.querySelector('details').open=false;editing=null;restoreEditScroll(editScroll);editScroll=null;});
addressDialog.addEventListener('close',()=>$('#address-list').replaceChildren());
toolsDialog.addEventListener('close',()=>{resetImport(true);resetBrowserImport(true);});
moveDialog.addEventListener('close',()=>{moving=null;moveForm.reset();});
loginToggle.addEventListener('click',async()=>{
  if(!state.auth&&!state.viewer){error(loginForm);loginDialog.showModal();(state.sso?$('#sso-entry'):loginForm.elements.password).focus();return;}
  loginToggle.disabled=true;
  try{await api('logout',{method:'POST'});clearPrivate();broadcast?.postMessage('changed');await load();say(state.sso?'\u5DF2\u9000\u51FA\u8DEF\u6807\u3002\u5355\u70B9\u767B\u5F55\u670D\u52A1\u7684\u4F1A\u8BDD\u672A\u9000\u51FA\u3002':'\u5DF2\u9000\u51FA\u767B\u5F55\u3002');}catch(e){say(e.message);}finally{loginToggle.disabled=false;}
});
loginForm.addEventListener('submit',async e=>{
  e.preventDefault();if(!state.passwordEnabled)return;const submit=loginForm.querySelector('[type=submit]');submit.disabled=true;error(loginForm);
  try{await api('login'+location.search,{method:'POST',body:{password:loginForm.elements.password.value}});loginDialog.close();await load();broadcast?.postMessage('changed');say('\u5DF2\u767B\u5F55\u3002');promptShare();}
  catch(e){error(loginForm,e.message);loginForm.elements.password.select();}finally{submit.disabled=false;}
});
function visibilityHint(){
  const isPublic=editForm.elements.visibility.value==='public';$('#visibility-hint').textContent=isPublic?'\u6240\u6709\u8BBF\u5BA2\u90FD\u80FD\u770B\u5230\u8FD9\u6761\u4E66\u7B7E\u3002':'\u4EC5\u7BA1\u7406\u8005\u53CA\u83B7\u8BE5\u5206\u7EC4\u6388\u6743\u7684\u7528\u6237\u53EF\u89C1\u3002';
  $('#icon-tools').hidden=!editing?.faviconRefreshable||!isPublic||editForm.elements.url.value.trim()!==editing.url;
}
function openEditor(item,inboxItem=null){
  if(!state.auth)return;
  sourceInbox=inboxItem?.id??null;editing=item??null;editScroll=editing?{x:scrollX,y:scrollY}:null;error(editForm);editForm.reset();
  $('#edit-title').textContent=editing?'\u7F16\u8F91\u4E66\u7B7E':inboxItem?'\u5B58\u4E3A\u4E66\u7B7E':'\u6DFB\u52A0\u4E66\u7B7E';
  remove.hidden=!editing;iconRefreshResult.textContent=iconRefreshHint;
  $('#group-options').replaceChildren(...[...countGroups(state.items).keys()].sort(collator.compare).map(v=>{const o=el('option');o.value=v;return o;}));
  for(const [k,v] of Object.entries({title:item?.title??inboxItem?.title??'',url:item?.url??inboxItem?.url??'',description:item?.description??'',group:item?.group??state.group??'',tags:item?.tags.join(', ')??'',visibility:item?.visibility??'private'}))editForm.elements[k].value=v;
  editForm.elements.pinned.checked=!!item?.pinned;editForm.elements.statusEnabled.checked=!!item?.statusEnabled;editForm.elements.size.value=item?.size||'normal';editForm.elements.note.value=item?.note||'';
  for(const alt of item?.alternates||[]){editForm.elements[\`alt-\${alt.mode}-label\`].value=alt.label;editForm.elements[\`alt-\${alt.mode}-url\`].value=alt.url;}
  editForm.querySelector('details').open=!!(item?.note||item?.alternates?.length);
  visibilityHint();editDialog.showModal();
}
add.addEventListener('click',()=>openEditor());editForm.elements.visibility.addEventListener('change',visibilityHint);editForm.elements.url.addEventListener('input',visibilityHint);
refreshIconButton.addEventListener('click',async()=>{
  const item=editing;
  if(!state.auth||!item?.faviconRefreshable||$('#icon-tools').hidden)return;
  refreshIconButton.disabled=true;error(editForm);iconRefreshResult.textContent='\u6B63\u5728\u6293\u53D6\u56FE\u6807\u2026';
  try{
    const result=await api(\`favicon/\${item.id}\`,{method:'POST'});
    if(result.status==='updated'){
      iconVersions.set(new URL(item.url).origin,result.version);await load();
    }
    const message={updated:'\u5DF2\u5237\u65B0\u56FE\u6807\u3002',unchanged:'\u56FE\u6807\u6CA1\u6709\u53D8\u5316\u3002',retained:'\u8FD9\u6B21\u6CA1\u6293\u5230\uFF0C\u5DF2\u4FDD\u7559\u539F\u56FE\u6807\u3002',missing:'\u6CA1\u6709\u6293\u5230\u53EF\u7528\u56FE\u6807\uFF0C\u5C06\u7EE7\u7EED\u663E\u793A\u9996\u5B57\u6BCD\u3002'}[result.status];
    if(editDialog.open&&editing===item)iconRefreshResult.textContent=message||iconRefreshHint;
    else if(message)say(message);
  }catch(e){
    if(editing===item&&editDialog.open)iconRefreshResult.textContent=iconRefreshHint;
    await handleEditError(e);
  }finally{refreshIconButton.disabled=false;}
});
async function handleEditError(e){if(e.status===401){clearPrivate();await load();say('\u767B\u5F55\u5DF2\u8FC7\u671F\u3002\u8BF7\u91CD\u65B0\u767B\u5F55\u3002');}else error(editForm,e.message);}
editForm.addEventListener('submit',async e=>{
  e.preventDefault();error(editForm);
  const fields=editForm.elements;const body={...Object.fromEntries(['title','url','description','group','visibility'].map(k=>[k,fields[k].value])),tags:fields.tags.value.split(/[,\uFF0C]/u).map(t=>t.trim()).filter(Boolean),pinned:fields.pinned.checked};
  body.statusEnabled=fields.statusEnabled.checked;body.size=fields.size.value;body.note=fields.note.value;
  body.alternates=Object.entries(networkNames).flatMap(([mode,label])=>{const url=fields[\`alt-\${mode}-url\`].value.trim();const name=fields[\`alt-\${mode}-label\`].value.trim();return url?[{mode,label:name||label,url}]:[];});
  if(body.visibility==='public'&&editing?.visibility!=='public'&&!confirm('\u8FD9\u6761\u4E66\u7B7E\u7684\u540D\u79F0\u3001\u7F51\u5740\u3001\u7B80\u4ECB\u3001\u5206\u7EC4\u548C\u6807\u7B7E\u5C06\u5BF9\u6240\u6709\u8BBF\u5BA2\u53EF\u89C1\u3002\u7EE7\u7EED\u516C\u5F00\uFF1F'))return;
  const id=editing?.id, inboxId=sourceInbox, position=editScroll, submit=editForm.querySelector('[type=submit]');submit.disabled=true;remove.disabled=true;
  try{
    await api(id?\`bookmarks/\${id}\`:'bookmarks',{method:id?'PUT':'POST',body:inboxId?{...body,sourceInbox:inboxId}:body});
    editDialog.close();
    if(!id&&!inboxId){state.view=body.visibility==='private'?'private':'all';state.group=body.group.trim().normalize('NFC');state.tag=null;state.query='';state.inbox=false;}
    await load();if(inboxId&&state.inbox)await loadInbox();restoreEditScroll(position);say(inboxId?'\u5DF2\u5B58\u4E3A\u4E66\u7B7E\uFF0C\u5E76\u4ECE\u7A0D\u540E\u8BFB\u79FB\u9664\u3002':id?'\u5DF2\u4FDD\u5B58\u4FEE\u6539\u3002':'\u5DF2\u6DFB\u52A0\u4E66\u7B7E\u3002');
  }catch(e){await handleEditError(e);}finally{submit.disabled=false;remove.disabled=false;}
});
remove.addEventListener('click',async()=>{
  if(!editing||!confirm('\u5220\u9664\u8FD9\u6761\u4E66\u7B7E\uFF1F\u6B64\u64CD\u4F5C\u65E0\u6CD5\u64A4\u9500\u3002'))return;
  const submit=editForm.querySelector('[type=submit]');remove.disabled=true;submit.disabled=true;error(editForm);
  try{await api(\`bookmarks/\${editing.id}\`,{method:'DELETE'});editDialog.close();await load();say('\u5DF2\u5220\u9664\u4E66\u7B7E\u3002');}
  catch(e){await handleEditError(e);}finally{remove.disabled=false;submit.disabled=false;}
});
function chosenAddress(item){return state.auth?chooseAddress(item,network,location.hostname):item.url;}
function openAddresses(item){
  if(!state.auth)return;
  $('#address-title').textContent=item.title;
  $('#address-list').replaceChildren(...[{label:'\u4E3B\u5730\u5740',url:item.url},...(item.alternates||[])].map(({label,url})=>{
    const a=el('a','button',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.append(el('small','',new URL(url).host));return a;
  }));
  addressDialog.showModal();
}
function dropPosition(node,y,id){
  if(!node||!id||reorderBusy||!orderMode)return null;
  const {sortGroup:group,sortId:target}=node.dataset;
  if(target===id)return null;
  if(!target)return {group,beforeId:null,side:'end',node};
  const bounds=node.getBoundingClientRect();
  if(y<bounds.top+bounds.height/2)return {group,beforeId:target,side:'before',node};
  const peers=state.items.filter(item=>item.group===group&&item.id!==id);
  return {group,beforeId:peers[peers.findIndex(item=>item.id===target)+1]?.id??null,side:'after',node};
}
function markDrop(target){
  dropMark?.node.removeAttribute('data-drop-side');dropMark=target;
  if(target)target.node.dataset.dropSide=target.side;
}
function endDrag(){
  if(touchDrag?.active||dragId)list.querySelectorAll('.is-dragging').forEach(n=>n.classList.remove('is-dragging'));
  touchDrag=null;dragId=null;markDrop(null);
  cancelAnimationFrame(scrollDragFrame);scrollDragFrame=0;
}
async function dropBookmark(id,target){
  endDrag();if(!target)return;
  try{await submitMove(id,target.group,target.beforeId);say('\u987A\u5E8F\u5DF2\u4FDD\u5B58\u3002');}catch(e){say(e.message);}
}
function dropZone(node,group,id){
  node.dataset.sortGroup=group;if(id)node.dataset.sortId=id;
  node.addEventListener('dragover',e=>{
    const target=dropPosition(node,e.clientY,dragId);
    if(target){e.preventDefault();e.dataTransfer.dropEffect='move';markDrop(target);}
  });
  node.addEventListener('dragleave',e=>{if(dropMark?.node===node&&!node.contains(e.relatedTarget))markDrop(null);});
  node.addEventListener('drop',e=>{
    const id=dragId, target=dropPosition(node,e.clientY,id);
    if(target){e.preventDefault();e.stopPropagation();void dropBookmark(id,target);}
  });
}
function startHandleDrag(e,id,card){
  if(!e.isPrimary||e.button!==0||touchDrag||reorderBusy)return;
  e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);
  touchDrag={pointer:e.pointerId,id,card,startX:e.clientX,startY:e.clientY,active:false};
}
function handleTarget(x,y,id){return dropPosition(document.elementFromPoint(x,y)?.closest('[data-sort-group]'),y,id);}
function scrollWhileDragging(){
  if(!touchDrag?.active)return;
  const {x,y,id}=touchDrag;
  const edge=Math.min(65,innerHeight/6);
  if(y<edge||y>innerHeight-edge){
    window.scrollBy({top:y<edge?-12:12,behavior:'instant'});markDrop(handleTarget(x,y,id));
  }
  scrollDragFrame=requestAnimationFrame(scrollWhileDragging);
}
function moveHandleDrag(e){
  if(touchDrag?.pointer!==e.pointerId)return;
  const d=touchDrag;d.x=e.clientX;d.y=e.clientY;
  if(!d.active){
    if(Math.hypot(d.x-d.startX,d.y-d.startY)<7)return;
    d.active=true;d.card.classList.add('is-dragging');scrollDragFrame=requestAnimationFrame(scrollWhileDragging);
  }
  markDrop(handleTarget(d.x,d.y,d.id));
}
function dropHandleDrag(e){
  if(touchDrag?.pointer!==e.pointerId)return;
  const {id,active}=touchDrag;
  if(active)void dropBookmark(id,handleTarget(e.clientX,e.clientY,id));else endDrag();
}
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&(dragId||touchDrag))endDrag();});
async function submitMove(id,group,beforeId){
  if(reorderBusy)throw Error('\u6B63\u5728\u4FDD\u5B58\u987A\u5E8F\uFF0C\u8BF7\u7A0D\u5019\u3002');
  reorderBusy=true;
  try{await api('order',{method:'POST',body:{id,group,beforeId}});const previous=captureOrder();await load();animateOrder(previous);}
  finally{reorderBusy=false;}
}
function movePeers(item){return state.items.filter(i=>i.group===item.group);}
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
function stopOrder(){orderMode=false;endDrag();render();}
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

$('#start-order').addEventListener('click',()=>{toolsDialog.close();orderMode=true;state.view='all';state.group=null;state.tag=null;state.query='';state.inbox=false;render();});
$('#tools-toggle').addEventListener('click',()=>{error(toolsDialog);$('#address-choice').value=network;$('#group-options').replaceChildren(...[...countGroups(state.items).keys()].sort(collator.compare).map(v=>{const o=el('option');o.value=v;return o;}));$('#browser-group').value=state.group??'';toolsDialog.showModal();});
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
const browserInput=$('#browser-file'), browserGroup=$('#browser-group'), browserVisibility=$('#browser-visibility'), browserSummary=$('#browser-summary'), browserCommit=$('#browser-commit');
let browserPlan=null,browserPreviewVersion=0;
function resetBrowserImport(clear=false){
  browserPreviewVersion++;browserPlan=null;browserSummary.hidden=true;browserSummary.replaceChildren();browserCommit.hidden=true;
  if(clear){browserInput.value='';browserGroup.value='';browserVisibility.value='private';}
}
for(const input of [browserInput,browserGroup,browserVisibility])input.addEventListener('input',()=>resetBrowserImport());
$('#browser-preview').addEventListener('click',async e=>{
  resetBrowserImport();error(toolsDialog);
  const file=browserInput.files[0], group=browserGroup.value.trim(), visibility=browserVisibility.value;
  if(!file||!group){error(toolsDialog,'\u8BF7\u9009\u62E9 HTML \u6587\u4EF6\u5E76\u586B\u5199\u76EE\u6807\u5206\u7EC4\u3002');return;}
  if(file.size>1400000){error(toolsDialog,'\u6587\u4EF6\u8FC7\u5927\uFF08\u6700\u591A 1.4 MB\uFF09\u3002');return;}
  const version=browserPreviewVersion;e.target.disabled=true;
  try{
    const {parseBrowserBookmarks,decodeBookmarkFile}=await import('./browser-bookmarks.js');
    const {data,skipped}=parseBrowserBookmarks(decodeBookmarkFile(await file.arrayBuffer()),{group,visibility});
    const form={data,preservePublic:visibility==='public'};
    const result=await api('import/preview',{method:'POST',body:form});
    if(!toolsDialog.open||version!==browserPreviewVersion)return;
    browserSummary.hidden=false;
    browserSummary.append(el('p','import-row',\`\u53EF\u5BFC\u5165 \${result.accepted} \u6761 \xB7 \u8DF3\u8FC7\u91CD\u590D \${result.duplicates.length} \u6761 \xB7 \u8DF3\u8FC7\u975E\u7F51\u9875\u94FE\u63A5 \${skipped} \u6761 \xB7 \u683C\u5F0F\u9519\u8BEF \${result.invalid.length} \u6761\`));
    for(const item of result.items)browserSummary.append(el('div','import-row',\`\${item.title} \xB7 \${item.group} \xB7 \${item.visibility==='private'?'\u79C1\u5BC6':'\u516C\u5F00'}\`));
    for(const bad of result.invalid.slice(0,8))browserSummary.append(el('p','import-row',\`\u7B2C \${bad.row} \u6761\uFF1A\${bad.error}\`));
    if(result.accepted&&!result.invalid.length){browserPlan={...form,stamp:result.stamp};browserCommit.hidden=false;}
    browserSummary.scrollIntoView({block:'center'});
  }catch(err){if(version===browserPreviewVersion)error(toolsDialog,err.message);}finally{e.target.disabled=false;}
});
browserCommit.addEventListener('click',async()=>{
  const plan=browserPlan;
  if(!plan||plan.preservePublic&&!confirm('\u5BFC\u5165\u7684\u4E66\u7B7E\u5C06\u5BF9\u6240\u6709\u8BBF\u5BA2\u53EF\u89C1\u3002\u7EE7\u7EED\uFF1F'))return;
  browserCommit.disabled=true;error(toolsDialog);
  try{const {added}=await api('import/commit',{method:'POST',body:plan});resetBrowserImport(true);await load();say(\`\u5DF2\u5BFC\u5165 \${added} \u6761\u4E66\u7B7E\u3002\`);}
  catch(err){resetBrowserImport();error(toolsDialog,err.message);}finally{browserCommit.disabled=false;}
});
const inboxForm=$('#inbox-form'),inboxItems=$('#inbox-items');let inboxVersion=0;
function clearInbox(){inboxVersion++;inboxForm.reset();error(inboxForm);inboxItems.replaceChildren();}
async function loadInbox(){
  const stamp=++inboxVersion;
  try{
    const {items}=await api('read-later');
    if(!state.auth||stamp!==inboxVersion)return;
    inboxItems.replaceChildren(...(items.length?items.map(item=>{
      const row=el('div','inbox-row'),label=el('div','inbox-link'),a=el('a','',item.title),done=el('button','button quiet','\u79FB\u9664');
      a.href=item.url;a.target='_blank';a.rel='noopener noreferrer';label.append(a,el('div','domain',new URL(item.url).hostname));
      done.type='button';done.setAttribute('aria-label',\`\u79FB\u9664 \${item.title}\`);
      done.addEventListener('click',async()=>{done.disabled=true;try{await api(\`read-later/\${item.id}\`,{method:'DELETE'});row.remove();if(!inboxItems.children.length)await loadInbox();say('\u5DF2\u4ECE\u7A0D\u540E\u8BFB\u79FB\u9664\u3002');}catch(err){error(inboxForm,err.message);done.disabled=false;}});
      const save=el('button','button primary','\u5B58\u4E3A\u4E66\u7B7E');save.type='button';save.setAttribute('aria-label',\`\u5B58\u4E3A\u4E66\u7B7E\uFF1A\${item.title}\`);save.addEventListener('click',()=>openEditor(null,item));
      const actions=el('div','inbox-actions');actions.append(save,done);row.append(label,actions);return row;
    }):[el('p','empty','\u6682\u65F6\u6CA1\u6709\u7A0D\u540E\u8BFB\u94FE\u63A5\u3002')]));
  }catch(err){if(stamp===inboxVersion)error(inboxForm,err.message);}
}
inboxForm.addEventListener('submit',async event=>{
  event.preventDefault();if(!state.auth)return;
  const submit=inboxForm.querySelector('[type=submit]');submit.disabled=true;error(inboxForm);
  const url=inboxForm.elements.url.value;
  try{const result=await api('read-later',{method:'POST',body:{url}});inboxForm.reset();if(state.auth)await loadInbox();say(result.already?'\u8FD9\u6761\u94FE\u63A5\u5DF2\u5728\u7A0D\u540E\u8BFB\u3002':'\u5DF2\u52A0\u5165\u7A0D\u540E\u8BFB\u3002');}
  catch(err){if(state.auth)error(inboxForm,err.message);}finally{submit.disabled=false;}
});
let auditRevision=0;
linkAuditDialog.addEventListener('close',()=>{auditRevision++;$('#link-audit-issues').replaceChildren();$('#link-audit-summary').textContent='';});
$('#link-audit-open').addEventListener('click',async()=>{
  if(!state.auth)return;
  toolsDialog.close();const id=++auditRevision,summary=$('#link-audit-summary'),list=$('#link-audit-issues');
  summary.textContent='\u6B63\u5728\u8BFB\u53D6\u5DE1\u68C0\u2026';list.replaceChildren();linkAuditDialog.showModal();
  try{
    const {counts,issues}=await api('admin/link-audit');if(id!==auditRevision)return;
    summary.textContent=\`\u5728\u7EBF \${counts.up} \xB7 \u65E0\u6CD5\u8BBF\u95EE \${counts.down} \xB7 \u65E0\u6CD5\u786E\u8BA4 \${counts.unknown} \xB7 \u4E0D\u652F\u6301 \${counts.unsupported} \xB7 \u5F85\u68C0 \${counts.pending}\`;
    list.replaceChildren(...issues.map(item=>{
      const row=el('li');const link=el('a','',item.title);link.href=item.url;link.target='_blank';link.rel='noopener noreferrer';
      row.append(link,document.createTextNode(\` \xB7 \${item.group} \xB7 \${item.visibility==='private'?'\u79C1\u5BC6 \xB7 ':''}\${item.status==='down'?'\u65E0\u6CD5\u8BBF\u95EE':'\u65E0\u6CD5\u786E\u8BA4'}\`));return row;
    }));
  }catch(err){if(id===auditRevision)summary.textContent=err.message;}
});
const accessFields=groupAccessForm.querySelector('fieldset');
let accessVersion=0,accessData=[];
function showGrants(){
  const {target,subs,groups}=groupAccessForm.elements,name=target.value;
  const matches=accessData.filter(g=>g.name===name);
  subs.value=matches.filter(g=>g.kind==='sub').map(g=>g.value).join('\\n');
  groups.value=matches.filter(g=>g.kind==='group').map(g=>g.value).join('\\n');
}
groupAccessForm.elements.target.addEventListener('change',showGrants);
groupAccessDialog.addEventListener('close',()=>{accessVersion++;accessData=[];groupAccessForm.reset();groupAccessForm.elements.target.replaceChildren();});
$('#group-access-open').addEventListener('click',async()=>{
  toolsDialog.close();error(groupAccessForm);accessFields.disabled=true;groupAccessDialog.showModal();const stamp=++accessVersion;
  try{
    const data=await api('admin/group-access');
    if(stamp!==accessVersion||!groupAccessDialog.open)return;
    if(!data.available){error(groupAccessForm,'\u8BF7\u5148\u5728\u5F53\u524D\u7F51\u5740\u914D\u7F6E\u6709\u6548\u7684 SSO\u3002');return;}
    accessData=data.grants;
    const names=[...new Set([...data.groups,...data.grants.map(g=>g.name)])].sort(collator.compare);
    if(!names.length){error(groupAccessForm,'\u8BF7\u5148\u6DFB\u52A0\u4E00\u4E2A\u4E66\u7B7E\u5206\u7EC4\u3002');return;}
    groupAccessForm.elements.target.replaceChildren(...names.map(name=>el('option','',name)));
    if(names.includes(state.group))groupAccessForm.elements.target.value=state.group;
    showGrants();accessFields.disabled=false;
  }catch(err){if(stamp===accessVersion)error(groupAccessForm,err.message);}
});
groupAccessForm.addEventListener('submit',async e=>{
  e.preventDefault();if(accessFields.disabled||!state.auth)return;
  const {target,subs,groups}=groupAccessForm.elements;
  const split=text=>[...new Set(text.split(/\\r?\\n/u).map(s=>s.trim()).filter(Boolean))];
  const body={name:target.value,subs:split(subs.value),groups:split(groups.value)};
  if((body.subs.length||body.groups.length)&&!confirm(\`\u5141\u8BB8\u6307\u5B9A\u7684\u8D26\u53F7\u6216\u7FA4\u7EC4\u67E5\u770B\u300C\${body.name}\u300D\u4E2D\u7684\u79C1\u5BC6\u4E66\u7B7E\u3002\u4FDD\u5B58\uFF1F\`))return;
  accessFields.disabled=true;error(groupAccessForm);const stamp=accessVersion;
  try{await api('admin/group-access',{method:'PUT',body});if(stamp===accessVersion)groupAccessDialog.close();say('\u5DF2\u4FDD\u5B58\u5206\u7EC4\u6743\u9650\u3002');}
  catch(err){if(stamp===accessVersion){error(groupAccessForm,err.message);accessFields.disabled=false;}}
});
if(broadcast)broadcast.onmessage=()=>{clearPrivate();load();};
window.addEventListener('pagehide',()=>{if(state.auth||state.viewer)clearPrivate();});
window.addEventListener('pageshow',e=>{if(e.persisted)load();});
async function start(){
  if(landing.searchParams.get('sso')==='unavailable'){landing.searchParams.delete('sso');history.replaceState(null,'',landing.pathname+landing.search+landing.hash);say('\u5355\u70B9\u767B\u5F55\u672A\u5B8C\u6210\u3002\u8BF7\u786E\u8BA4\u8D26\u53F7\u6709\u8DEF\u6807\u6216\u5206\u7EC4\u6743\u9650\uFF0C\u518D\u91CD\u8BD5\u3002');}
  if(urlPassword!==undefined){
    try{
      const login=api('login',{method:'POST',body:{password:urlPassword,fromURL:true}});
      urlPassword=undefined;
      await login;
      broadcast?.postMessage('changed');say('\u5DF2\u767B\u5F55\u3002');
    }catch(e){say(e.message);}
  }
  const initial=$('#initial-catalog');
  if(initial&&pendingShare.received)initial.remove();
  else if(initial){
    try{
      const data=JSON.parse(initial.textContent);
      if(Array.isArray(data.bookmarks)){
        initial.remove();setCatalog(data);state.loaded=true;render();performance.mark('waymark-catalog-ready');promptShare();return;
      }
    }catch{/* The ordinary API is still available if bootstrapping fails. */}
    initial.remove();
  }
  await load();performance.mark('waymark-catalog-ready');promptShare();
}
start();
`, "text/javascript; charset=utf-8", '"185c5a23653dddc2470b0913bc3000f9859b5c56f05ba5a200ebd49461a75c9a"', !1], "/browser-bookmarks.js": [`export function decodeBookmarkFile(buffer){
  const bytes=new Uint8Array(buffer);
  const bom=bytes[0]===0xff&&bytes[1]===0xfe?'utf-16le':bytes[0]===0xfe&&bytes[1]===0xff?'utf-16be':null;
  const header=new TextDecoder('windows-1252').decode(bytes.subarray(0,4096));
  const declared=header.match(/<meta\\b[^>]*?charset\\s*=\\s*["']?([a-z\\d_-]+)/i)?.[1];
  const aliases={gb2312:'gbk',gb_2312:'gbk',cp936:'gbk',big5:'big5','x-sjis':'shift_jis',unicode:'utf-16le'};
  const label=declared?.toLowerCase();
  try{return new TextDecoder(bom||aliases[label]||label||'utf-8',{fatal:true}).decode(bytes);}
  catch{throw new Error('\u65E0\u6CD5\u8BFB\u53D6\u6587\u4EF6\u7F16\u7801\uFF0C\u8BF7\u4ECE\u6D4F\u89C8\u5668\u91CD\u65B0\u5BFC\u51FA\u4E66\u7B7E HTML\uFF0C\u6216\u5C06\u6587\u4EF6\u53E6\u5B58\u4E3A UTF-8\u3002');}
}
// The template is inert: never attach untrusted nodes to the live page.
export function parseBrowserBookmarks(source,{group,visibility},doc=document){
  const template=doc.createElement('template');
  template.innerHTML=source;
  const anchors=template.content.querySelectorAll('a[href],a[feedurl],hr');
  if(!anchors.length)throw new Error('\u672A\u627E\u5230\u4E66\u7B7E\uFF0C\u8BF7\u9009\u62E9 \u6D4F\u89C8\u5668\u5BFC\u51FA\u7684\u4E66\u7B7E HTML\u3002');
  if(anchors.length>1000)throw new Error('\u6BCF\u6B21\u6700\u591A\u5BFC\u5165 1000 \u6761\u4E66\u7B7E\u3002');
  const bookmarks=[];let skipped=0;
  for(const a of anchors){
    if(a.localName==='hr'||a.hasAttribute('feedurl')){skipped++;continue;}
    const raw=a.getAttribute('href')?.trim()??'';
    let target;
    try{target=new URL(raw);}catch{skipped++;continue;}
    if(!/^https?:\\/\\//i.test(raw)||target.username||target.password||target.href.length>2000){skipped++;continue;}
    const clean=(a.textContent||target.hostname).replace(/[\\u0000-\\u001f\\u007f\\u202a-\\u202e\\u2066-\\u2069]/gu,' ').trim()||target.hostname;
    const title=clean.slice(0,90).replace(/[\\uD800-\\uDBFF]$/u,'');
    bookmarks.push({title,url:target.href,group,visibility,tags:[],pinned:false});
  }
  return {data:{format:'waymark-bookmarks',version:1,bookmarks},skipped};
}
`, "text/javascript; charset=utf-8", '"750754f9da5e4f90035cc4df7466747f7fd04d5d387c2d31b7686e34615b229f"', !1], "/github-mark.svg": ['<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656"/></svg>', "image/svg+xml; charset=utf-8", '"7421820090b50ac79d7c2bf7c951a433d7098a8a9c474809207bdd45f62d9d46"', !1], "/hero-mark-dark.png": ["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", "image/png", '"c800df2a35edaa1277c0e22b7db2920eb0c5701193e043fa107adcc83d53184c"', !0], "/hero-mark-light.png": ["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", "image/png", '"7694f3c7d25bfe2486ae9807aa922074a24d37a79e36098dcbe0aada03c1bf4e"', !0], "/icon.svg": [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="12" fill="#294f3d"/><path fill="#ddec9e" d="m20 6 3.65 10.35L34 20l-10.35 3.65L20 34l-3.65-10.35L6 20l10.35-3.65z"/><circle cx="20" cy="20" r="2" fill="#294f3d"/></svg>
`, "image/svg+xml; charset=utf-8", '"e787a4f2e449d19594abf90c671bb724bf3db137a66fc0317d8066065579bc67"', !1], "/index.html": [`<!doctype html>
<html lang="zh-CN" data-theme-pack="forest" data-theme="auto">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="\u8DEF\u6807\uFF0C\u4E00\u5904\u7B80\u6D01\u7684\u4E66\u7B7E\u5BFC\u822A\u3002\u6309\u5206\u7EC4\u3001\u6807\u7B7E\u6216\u641C\u7D22\u627E\u5230\u5E38\u7528\u7F51\u7AD9\u3002">
<title>\u8DEF\u6807 \xB7 \u4E66\u7B7E\u5BFC\u822A</title>
<meta property="og:type" content="website">
<meta property="og:locale" content="zh_CN">
<meta property="og:site_name" content="\u8DEF\u6807 WayMark">
<meta property="og:title" content="\u8DEF\u6807\xB7\u5728\u65F7\u91CE\u4E2D\uFF0C\u5B89\u9759\u5B88\u671B">
<meta property="og:description" content="\u4E00\u5904\u7B80\u6D01\u7684\u4E66\u7B7E\u5BFC\u822A\u3002\u6309\u5206\u7EC4\u3001\u6807\u7B7E\u6216\u641C\u7D22\u627E\u5230\u5E38\u7528\u7F51\u7AD9\u3002">
<meta property="og:url" content="/">
<meta property="og:image" content="/social-card.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="\u5706\u5F62\u8DEF\u6807\u548C\u661F\u661F\uFF0C\u65C1\u8FB9\u662F\u6807\u8BED\uFF1A\u8DEF\u6807\xB7\u5728\u65F7\u91CE\u4E2D\uFF0C\u5B89\u9759\u5B88\u671B">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="/social-card.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/pwa-180.png">
<meta name="theme-color" content="#173326">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/themes/forest.css">
<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/themes/dawn.css">
<link rel="stylesheet" href="/motion.css">
<script src="/themes/registry.js"><\/script>
<script type="module" src="/install.js"><\/script>
<link rel="modulepreload" href="/address-choice.js">
<link rel="modulepreload" href="/shared-link.js">
<script type="module" src="/app.js"><\/script>
</head>
<body>
<header class="topbar"><div class="topinner">
  <a class="brand" href="/" aria-label="\u8DEF\u6807\u9996\u9875"><img width="34" height="34" src="/icon.svg" alt=""><span>\u8DEF\u6807<small>WAYMARK</small></span></a>
  <div class="topactions">
    <button id="theme" class="iconbutton" type="button" aria-label="\u5916\u89C2\u8BBE\u7F6E" title="\u5916\u89C2\u8BBE\u7F6E" aria-haspopup="dialog"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18h1.1a1.9 1.9 0 0 0 1.4-3.2 1.3 1.3 0 0 1 1-2.2H18a3 3 0 0 0 3-3A9 9 0 0 0 12 3Zm-4 7h.1m3-3h.1m4 1h.1m2 3h.1"/></svg></button>
    <button id="login-toggle" class="button quiet" type="button">\u767B\u5F55</button>
    <button id="add-top" class="button primary" type="button" hidden>\uFF0B \u6DFB\u52A0\u4E66\u7B7E</button>
  </div>
</div></header>
<div class="shell">
  <main id="main">
    <nav id="owner-nav" class="owner-nav" aria-label="\u7BA1\u7406\u5DE5\u4F5C\u533A" hidden>
      <button id="catalog-tab" type="button" aria-pressed="true">\u76EE\u5F55</button><button id="inbox-tab" type="button" aria-pressed="false">\u7A0D\u540E\u8BFB</button><button id="tools-toggle" type="button">\u7BA1\u7406</button>
    </nav>
    <section class="hero" aria-labelledby="title">
      <div class="hero-content">
      <span class="hero-mark" aria-hidden="true"><img src="/hero-mark-light.png" alt="" width="224" height="224"><img src="/hero-mark-dark.png" alt="" width="224" height="224"></span>
      <h1 id="title"><span class="hero-title-name">\u8DEF\u6807 \xB7 <span class="hero-title-wordmark">WAYMARK</span></span>
      <span class="hero-title-line">\u5728\u65F7\u91CE\u4E2D<span class="hero-title-divider">\xB7</span>\u5B89\u9759\u5B88\u671B</span></h1>
      <button id="palette-open" class="palette-launch" type="button" aria-haspopup="dialog" aria-controls="filter-dialog" aria-expanded="false" disabled>
        <span id="palette-launch-icon" class="palette-launch-icon" aria-hidden="true"></span><span class="palette-launch-copy"><strong>\u641C\u7D22\u4E66\u7B7E\u3001\u5206\u7EC4\u6216\u6807\u7B7E</strong><small>\u67E5\u627E \xB7 \u7B5B\u9009 \xB7 \u76F4\u63A5\u6253\u5F00</small></span><kbd aria-hidden="true">\u2318 K</kbd><span class="palette-mobile-arrow" aria-hidden="true">\u2197</span>
      </button></div>
    </section>
    <section id="catalog" class="catalog" aria-labelledby="results-title">
      <div class="catalog-head"><div><div class="section-label">\u76EE\u5F55</div><h2 id="results-title" tabindex="-1">\u5168\u90E8\u4E66\u7B7E</h2></div><span id="results-count" aria-live="polite"></span></div>
      <div id="catalog-summary" class="catalog-summary" hidden><div id="catalog-path" class="catalog-path" aria-live="polite"></div><button id="catalog-clear" class="button quiet" type="button" hidden>\u6E05\u9664\u7B5B\u9009</button></div>
      <div id="order-tip" class="order-tip" hidden>\u6392\u5E8F\u6A21\u5F0F\uFF1A\u62D6\u52A8\u624B\u67C4\u5230\u4EFB\u610F\u5361\u7247\u524D\u540E\uFF0C\u6216\u62D6\u5230\u5206\u7EC4\u6807\u9898\u8FFD\u52A0\u3002\u4E5F\u53EF\u70B9\u300C\u79FB\u52A8\u300D\u3002<button type="button" id="order-done" class="button quiet">\u7ED3\u675F\u6392\u5E8F</button></div>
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
    <section id="inbox" class="catalog" aria-labelledby="inbox-title" hidden>
      <div class="catalog-head"><div><div class="section-label">\u79C1\u5BC6\u6536\u4EF6\u7BB1</div><h2 id="inbox-title">\u7A0D\u540E\u8BFB</h2></div></div>
      <form id="inbox-form" class="inbox-form"><input name="url" type="url" inputmode="url" required maxlength="2000" aria-label="\u7A0D\u540E\u8BFB\u7F51\u5740" placeholder="\u7C98\u8D34\u7F51\u5740\uFF0C\u4F8B\u5982 https://\u2026"><button type="submit" class="button primary">\u52A0\u5165\u7A0D\u540E\u8BFB</button><p class="error" role="alert" hidden></p></form>
      <p class="hint">\u6536\u96C6\u7684\u94FE\u63A5\u53EA\u5BF9\u4F60\u53EF\u89C1\u3002\u60F3\u957F\u671F\u4FDD\u7559\u5C31\u5B58\u4E3A\u4E66\u7B7E\uFF0C\u4E0D\u9700\u8981\u7684\u53EF\u4EE5\u79FB\u9664\u3002</p>
      <div id="inbox-items" aria-live="polite"></div>
    </section>
    <footer class="footer"><span>\u8DEF\u6807 \xB7 WAYMARK</span><button type="button" id="install-app" class="button quiet" hidden>\u6DFB\u52A0\u5230\u4E3B\u5C4F\u5E55</button><a class="footer-profile" href="https://github.com/donma033x/WayMark" target="_blank" rel="noopener noreferrer" aria-label="WayMark \u9879\u76EE\u4ED3\u5E93" title="WayMark \u9879\u76EE\u4ED3\u5E93"><img src="/github-mark.svg" width="17" height="17" alt=""></a></footer>
  </main>
</div>
<div id="toast" role="status" aria-live="polite" hidden></div>
<dialog id="filter-dialog" class="filter-dialog" aria-labelledby="filter-title">
  <div class="filter-panel">
    <header class="filter-head"><div><div class="section-label">WAYMARK / GO TO</div><h2 id="filter-title">\u5FEB\u901F\u5B9A\u4F4D</h2></div><button id="filter-close" type="button" class="iconbutton close" aria-label="\u5173\u95ED\u5FEB\u901F\u5B9A\u4F4D" autofocus>\xD7</button></header>
    <label class="filter-search"><span id="filter-search-glyph" aria-hidden="true"></span><input id="filter-query" type="search" placeholder="\u641C\u7D22\u540D\u79F0\u3001\u7F51\u5740\u3001\u7B80\u4ECB\u3001\u5206\u7EC4\u6216\u6807\u7B7E\u2026" autocomplete="off" enterkeyhint="search" aria-label="\u641C\u7D22\u4E66\u7B7E\u3001\u8303\u56F4\u3001\u5206\u7EC4\u6216\u6807\u7B7E"></label>
    <div id="palette-sections" class="palette-sections" role="group" aria-label="\u7F29\u5C0F\u5230\u6307\u5B9A\u5206\u7C7B"></div>
    <div id="filter-options" class="filter-options"></div>
    <p id="filter-empty" class="filter-empty" role="status" hidden>\u6CA1\u6709\u5339\u914D\u7684\u9009\u9879</p>
    <div class="palette-foot" aria-hidden="true"><span><kbd>\u2191</kbd> <kbd>\u2193</kbd> \u79FB\u52A8</span><span><kbd>\u21B5</kbd> \u9009\u62E9</span><span><kbd>Esc</kbd> \u9000\u51FA</span></div>
  </div>
</dialog>
<dialog id="link-audit-dialog" aria-labelledby="link-audit-title"><div class="form">
  <header class="dialog-head"><h2 id="link-audit-title">\u6B7B\u94FE\u5DE1\u68C0</h2><button type="button" class="iconbutton close" aria-label="\u5173\u95ED">\xD7</button></header>
  <p class="hint">\u7EA6\u6BCF\u5468\u4ECE\u670D\u52A1\u5668\u68C0\u67E5\u4E00\u6B21\u516C\u7F51 HTTPS \u4E3B\u5730\u5740\uFF0C\u542B\u79C1\u5BC6\u4E66\u7B7E\u3002\u4E0D\u4F1A\u68C0\u67E5\u5185\u7F51\u3001\u5E26\u51ED\u636E\u7684\u5730\u5740\u3001\u81EA\u5B9A\u4E49\u7AEF\u53E3\u6216\u5907\u7528\u5730\u5740\u3002</p>
  <p id="link-audit-summary" role="status"></p><ul id="link-audit-issues"></ul>
</div></dialog>
<dialog id="share-dialog" aria-labelledby="share-title"><div class="form">
  <header class="dialog-head"><h2 id="share-title">\u4FDD\u5B58\u5206\u4EAB\u94FE\u63A5</h2><button type="button" class="iconbutton close" aria-label="\u5173\u95ED">\xD7</button></header>
  <p id="share-name"></p><p id="share-url" class="hint share-url"></p><p id="share-hint" class="hint"></p><p id="share-error" class="error" role="alert" hidden></p>
  <div class="dialog-actions"><button id="share-cancel" type="button" class="button quiet">\u53D6\u6D88</button><button id="share-confirm" type="button" class="button primary">\u52A0\u5165\u7A0D\u540E\u8BFB</button></div>
</div></dialog>
<dialog id="install-dialog" aria-labelledby="install-title"><div class="form"><header class="dialog-head"><h2 id="install-title">\u6DFB\u52A0\u5230\u4E3B\u5C4F\u5E55</h2><button class="iconbutton close" type="button" aria-label="\u5173\u95ED">\xD7</button></header><p class="hint">iPhone \u6216 iPad\uFF1A\u5728 Safari \u7684\u5206\u4EAB\u83DC\u5355\u91CC\u9009\u62E9\u300C\u6DFB\u52A0\u5230\u4E3B\u5C4F\u5E55\u300D\u3002Android \u6216\u684C\u9762\uFF1A\u6253\u5F00\u6D4F\u89C8\u5668\u83DC\u5355\uFF0C\u9009\u62E9\u300C\u5B89\u88C5\u5E94\u7528\u300D\u6216\u300C\u6DFB\u52A0\u5230\u4E3B\u5C4F\u5E55\u300D\uFF08\u82E5\u6D4F\u89C8\u5668\u652F\u6301\uFF09\u3002\u8DEF\u6807\u9700\u8981\u8054\u7F51\uFF0C\u4E0D\u4F1A\u4E3A\u79BB\u7EBF\u4F7F\u7528\u4FDD\u5B58\u79C1\u5BC6\u4E66\u7B7E\u3002</p></div></dialog>
<dialog id="login-dialog" aria-labelledby="login-title">
  <form id="login-form" class="form">
    <header class="dialog-head"><div><div class="section-label">\u79C1\u5BC6\u7A7A\u95F4</div><h2 id="login-title">\u767B\u5F55\u8DEF\u6807</h2></div><button class="iconbutton close" type="button" aria-label="\u5173\u95ED">\xD7</button></header>
    <p class="hint">\u7BA1\u7406\u8005\u53EF\u4EE5\u7F16\u8F91\u76EE\u5F55\u3002\u83B7\u6388\u6743\u7684 Casdoor \u7528\u6237\u53EF\u67E5\u770B\u76F8\u5E94\u7684\u5206\u7EC4\u3002</p><a id="sso-entry" class="button primary wide" href="/auth/oidc/start" hidden>SSO \u767B\u5F55</a><p id="sso-hint" class="hint" hidden>\u4E5F\u53EF\u4EE5\u7528\u8DEF\u6807\u5BC6\u7801\u767B\u5F55\u3002</p>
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
    <div class="field-row"><label>\u5361\u7247\u5C3A\u5BF8<select name="size"><option value="compact">\u7D27\u51D1</option><option value="normal">\u6807\u51C6</option><option value="featured">\u5BBD\u5361</option></select></label><label class="check pinned-field"><input type="checkbox" class="motion-switch" role="switch" name="pinned">\u7F6E\u9876\uFF08\u52FE\u9009\u65F6\u79FB\u5230\u9996\u4F4D\uFF09</label></div>
    <label class="check"><input type="checkbox" class="motion-switch" role="switch" name="statusEnabled">\u68C0\u67E5\u4E3B\u5730\u5740\u662F\u5426\u5728\u7EBF</label><p class="hint">\u9ED8\u8BA4\u5173\u95ED\u3002\u5F00\u542F\u5E76\u4FDD\u5B58\u540E\u4F1A\u7ACB\u5373\u68C0\u67E5\u516C\u7F51 HTTPS \u4E3B\u5730\u5740\uFF0C\u4E0D\u542B\u67E5\u8BE2\u53C2\u6570\u3002\u6B64\u540E\u5B9A\u65F6\u91CD\u67E5\uFF0C\u4E0D\u68C0\u67E5\u5185\u7F51\u6216\u5907\u7528\u5730\u5740\u3002</p>
    <div id="icon-tools" class="tool-section" hidden><button id="refresh-icon" class="button quiet" type="button">\u5237\u65B0\u56FE\u6807</button><p id="icon-refresh-result" class="hint" role="status">\u91CD\u65B0\u6293\u53D6\u5DF2\u4FDD\u5B58\u7684\u516C\u5F00\u7F51\u5740\u56FE\u6807\u3002\u540C\u4E00\u4E3B\u7AD9\u7684\u4E66\u7B7E\u5171\u7528\u56FE\u6807\u3002</p></div>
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
    <button id="group-access-open" class="button quiet" type="button">\u5206\u7EC4\u8BBF\u95EE\u6743\u9650</button>
    <button id="link-audit-open" class="button quiet" type="button">\u6B7B\u94FE\u5DE1\u68C0</button>
    <button id="start-order" class="button quiet" type="button">\u5F00\u59CB\u6392\u5E8F</button>
    <div id="address-setting" class="tool-section"><h3>\u672C\u6B21\u8BBF\u95EE\u7684\u6253\u5F00\u65B9\u5F0F</h3><label>\u9ED8\u8BA4\u5730\u5740\u7C7B\u578B<select id="address-choice"><option value="auto">\u81EA\u52A8\u9009\u62E9</option><option value="primary">\u4E3B\u5730\u5740</option><option value="home">\u5BB6\u4E2D / \u5185\u7F51</option><option value="vpn">VPN</option><option value="other">\u5176\u4ED6</option></select></label><p class="hint">\u81EA\u52A8\u6309\u6253\u5F00\u8DEF\u6807\u65F6\u7684\u7F51\u5740\u5224\u65AD\u5BB6\u4E2D\u6216 VPN\uFF0C\u4E0D\u63A2\u6D4B\u7F51\u7EDC\u3002\u53EF\u4EE5\u5728\u6B64\u624B\u52A8\u8986\u76D6\uFF0C\u6216\u5728\u5361\u7247\u4E0A\u9009\u62E9\u5355\u4E2A\u5730\u5740\u3002\u6CA1\u6709\u5339\u914D\u7684\u5907\u7528\u7F51\u5740\u65F6\u4F7F\u7528\u4E3B\u5730\u5740\u3002</p></div>
    <div class="tool-section"><h3>\u5206\u4EAB\u548C\u5907\u4EFD</h3><p class="hint">\u516C\u5F00\u5206\u4EAB\u53EA\u542B\u516C\u5F00\u4E66\u7B7E\uFF0C\u4E0D\u542B\u79C1\u5BC6\u5907\u6CE8\u548C\u5907\u7528\u7F51\u5740\u3002</p><div class="tool-actions"><button id="export-public" class="button quiet" type="button">\u5BFC\u51FA\u516C\u5F00\u4E66\u7B7E</button><button id="export-owner" class="button quiet" type="button">\u4E0B\u8F7D\u5B8C\u6574\u5907\u4EFD</button></div></div>
    <div class="tool-section"><h3>\u5BFC\u5165\u8DEF\u6807 JSON</h3><label>\u9009\u62E9\u5907\u4EFD\u6587\u4EF6<input type="file" id="import-file" accept=".json,application/json"></label><label class="check"><input type="checkbox" class="motion-switch" role="switch" id="import-public">\u4FDD\u7559\u6587\u4EF6\u4E2D\u7684\u516C\u5F00\u6807\u8BB0</label><p class="hint">\u9ED8\u8BA4\u5BFC\u5165\u4E3A\u79C1\u5BC6\u3002\u91CD\u590D\u7F51\u5740\u4F1A\u8DF3\u8FC7\uFF0C\u4E0D\u8986\u76D6\u73B0\u6709\u4E66\u7B7E\u3002\u5148\u9884\u89C8\uFF0C\u518D\u5199\u5165\u3002</p><button type="button" class="button quiet" id="import-preview">\u9884\u89C8\u5BFC\u5165</button><div id="import-summary" hidden></div><button type="button" class="button primary" id="import-commit" hidden>\u786E\u8BA4\u5BFC\u5165</button></div>
    <div class="tool-section"><h3>\u5BFC\u5165\u6D4F\u89C8\u5668\u4E66\u7B7E</h3><label>\u4E66\u7B7E HTML \u6587\u4EF6\uFF08Chrome\u3001Edge\u3001Firefox\u3001Safari \u7B49\uFF09<input type="file" id="browser-file" accept=".html,.htm,text/html"></label><div class="field-row"><label>\u76EE\u6807\u5206\u7EC4<input id="browser-group" maxlength="40" list="group-options" placeholder="\u9009\u62E9\u6216\u65B0\u5EFA\u5206\u7EC4"></label><label>\u53EF\u89C1\u8303\u56F4<select id="browser-visibility"><option value="private">\u79C1\u5BC6</option><option value="public">\u516C\u5F00</option></select></label></div><p class="hint">\u6D4F\u89C8\u5668\u6587\u4EF6\u5939\u5C55\u5F00\u5230\u6240\u9009\u5206\u7EC4\u3002\u53EA\u5BFC\u5165 HTTP(S) \u94FE\u63A5\uFF0C\u91CD\u590D\u7F51\u5740\u4E0D\u8986\u76D6\u3002\u5148\u9884\u89C8\u518D\u786E\u8BA4\u3002</p><button type="button" id="browser-preview" class="button quiet">\u9884\u89C8\u6D4F\u89C8\u5668\u4E66\u7B7E</button><div id="browser-summary" hidden></div><button type="button" id="browser-commit" class="button primary" hidden>\u786E\u8BA4\u5BFC\u5165\u6D4F\u89C8\u5668\u4E66\u7B7E</button></div>
    <p class="error" role="alert" hidden></p>
  </div>
</dialog>
<dialog id="group-access-dialog" aria-labelledby="group-access-title">
  <form id="group-access-form" class="form" autocomplete="off">
    <header class="dialog-head"><h2 id="group-access-title">\u5206\u7EC4\u8BBF\u95EE\u6743\u9650</h2><button class="iconbutton close" type="button" aria-label="\u5173\u95ED">\xD7</button></header>
    <p class="hint">\u6307\u5B9A\u7684 Casdoor \u7528\u6237\u6216\u7FA4\u7EC4\u901A\u8FC7 SSO \u767B\u5F55\u540E\uFF0C\u53EF\u4EE5\u67E5\u770B\u8FD9\u4E2A\u5206\u7EC4\u5185\u7684\u79C1\u5BC6\u4E66\u7B7E\u3002\u7BA1\u7406\u6743\u9650\u3001\u5907\u6CE8\u548C\u5907\u7528\u7F51\u5740\u4E0D\u4F1A\u5171\u4EAB\uFF1B\u516C\u5F00\u4E66\u7B7E\u4ECD\u5BF9\u6240\u6709\u8BBF\u5BA2\u53EF\u89C1\u3002</p>
    <fieldset class="tool-section" disabled><label>\u4E66\u7B7E\u5206\u7EC4<select name="target" required></select></label><label>\u5141\u8BB8\u7684\u7528\u6237 sub\uFF08\u6BCF\u884C\u4E00\u4E2A\uFF09<textarea name="subs" rows="3" maxlength="12800" placeholder="Casdoor \u7528\u6237 ID\uFF0C\u4E0D\u662F\u7528\u6237\u540D"></textarea></label><label>\u5141\u8BB8\u7684 Casdoor \u7FA4\u7EC4\uFF08\u6BCF\u884C\u4E00\u4E2A\uFF09<textarea name="groups" rows="3" maxlength="12800" placeholder="\u4F8B\u5982\uFF1Abuilt-in/team"></textarea></label><button type="submit" class="button primary">\u4FDD\u5B58\u5206\u7EC4\u6743\u9650</button></fieldset>
    <p class="error" role="alert" hidden></p>
  </form>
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
  <fieldset class="appearance-field"><legend>\u76EE\u5F55\u6392\u5E8F</legend>
    <label class="check motion-preference"><input type="checkbox" class="motion-switch" role="switch" id="local-popularity">\u5E38\u7528\u4E66\u7B7E\u4F18\u5148</label>
    <p class="hint">\u6309\u5F53\u524D\u6D4F\u89C8\u5668\u7684\u6253\u5F00\u6B21\u6570\u5728\u5206\u7EC4\u5185\u6392\u5E8F\u3002\u4E0D\u4E0A\u4F20\uFF0C\u4E0D\u6539\u53D8\u7F6E\u9876\u3001\u624B\u52A8\u987A\u5E8F\u6216\u641C\u7D22\u7ED3\u679C\u3002</p>
    <button type="button" class="button quiet" id="local-popularity-reset">\u6E05\u9664\u672C\u673A\u6253\u5F00\u6B21\u6570</button>
  </fieldset>
</div></dialog>
<noscript><p class="empty">\u542F\u7528 JavaScript \u53EF\u641C\u7D22\u3001\u7B5B\u9009\u548C\u7BA1\u7406\u4E66\u7B7E\u3002</p></noscript>
</body></html>
`, "text/html; charset=utf-8", '"2ded9ea7ca747cd029f84cbabda5d64318fcba5679bf93177ae4c58e2c5f3bf2"', !1], "/install.js": [`const install=document.querySelector('#install-app');
const guide=document.querySelector('#install-dialog');
const standalone=matchMedia('(display-mode: standalone)');
let pending;
function refresh(){install.hidden=standalone.matches||navigator.standalone===true;}
refresh();standalone.addEventListener('change',refresh);
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();pending=event;});
window.addEventListener('appinstalled',()=>{pending=null;install.hidden=true;});
install.addEventListener('click',async()=>{
  if(pending){const request=pending;pending=null;try{await request.prompt();return;}catch{}}
  guide.showModal();
});
guide.querySelector('.close').addEventListener('click',()=>guide.close());

if('serviceWorker' in navigator)navigator.serviceWorker.register('/share-worker.js').catch(()=>{});
`, "text/javascript; charset=utf-8", '"045db4c54476c279da10e21e88bee7fa971e2aa1d05955082a6748b86dff6405"', !1], "/local-popularity.js": [`export const countsKey='waymark-local-bookmark-opens', settingKey='waymark-local-popularity';
const validID=id=>typeof id==='string'&&/^[a-z0-9_-]{1,80}$/i.test(id);
const max=1000, maxCount=1_000_000;
export function readPopularity(storage){
  try{
    const enabled=storage.getItem(settingKey)!=='off';
    let pairs;
    try{pairs=JSON.parse(storage.getItem(countsKey)||'[]');}catch{pairs=[];}
    if(!Array.isArray(pairs)||pairs.length>max)return {enabled,counts:new Map()};
    return {enabled,counts:new Map(pairs.filter(p=>Array.isArray(p)&&validID(p[0])&&Number.isSafeInteger(p[1])&&p[1]>0&&p[1]<=maxCount))};
  }catch{return {enabled:false,counts:new Map()};}
}
export function countOpen(storage,id){
  if(!validID(id))return false;
  const {enabled,counts}=readPopularity(storage);
  if(!enabled)return false;
  const n=counts.get(id)||0;
  if(n===maxCount)return false;
  counts.delete(id);counts.set(id,n+1);
  if(counts.size>max)counts.delete(counts.keys().next().value);
  try{storage.setItem(countsKey,JSON.stringify([...counts]));return true;}catch{return false;}
}
export function popularWithinGroup(items,counts){
  if(!counts.size)return items;
  const sort=items.filter(item=>!item.pinned).sort((a,b)=>(counts.get(b.id)||0)-(counts.get(a.id)||0));
  let i=0;
  return items.map(item=>item.pinned?item:sort[i++]);
}
`, "text/javascript; charset=utf-8", '"3d164a46eec5346805ef15de42e37d34134f03201eb1e6aa1c1d727e140a00e5"', !1], "/manifest.webmanifest": [`{
  "id":"/", "name":"\u8DEF\u6807 \xB7 WayMark", "short_name":"\u8DEF\u6807", "lang":"zh-CN",
  "start_url":"/", "scope":"/", "display":"standalone",
  "share_target":{"action":"/share-target","method":"POST","enctype":"application/x-www-form-urlencoded","params":{"title":"title","text":"text","url":"url"}},
  "background_color":"#f6f7f2", "theme_color":"#173326",
  "icons":[
    {"src":"/pwa-192.png", "sizes":"192x192", "type":"image/png", "purpose":"any"},
    {"src":"/pwa-512.png", "sizes":"512x512", "type":"image/png", "purpose":"any"},
    {"src":"/pwa-maskable.png", "sizes":"512x512", "type":"image/png", "purpose":"maskable"}
  ]
}
`, "application/manifest+json; charset=utf-8", '"7bf4cf6f3acdc45206323e8b5a18302eb3940112f54dee3ac520c49f6ede05ef"', !1], "/motion.css": [`/* Independently authored Waymark feedback. A preference in the page and the OS each suppress motion. */
:root{--motion-fast:135ms;--motion-theme-speed:285ms;--motion-snap:cubic-bezier(.2,.75,.28,1);--motion-theme-ease:cubic-bezier(.24,.7,.27,1)}
.button,.iconbutton,.edit-button{transition:scale var(--motion-fast) var(--motion-snap),background-color var(--motion-fast),border-color var(--motion-fast)}
.button:active,.iconbutton:active,.edit-button:active{scale:.965}
html[data-theme-pack] .card{transition:transform 200ms var(--motion-snap),box-shadow 200ms var(--motion-snap),border-color 170ms var(--motion-snap)}
html[data-theme-pack] .results:not(.ordering) .card:active{transform:translateY(0) scale(.985)}
.card .open-arrow{transition:transform 185ms var(--motion-snap)}
@media(hover:hover) and (pointer:fine){
 html[data-theme-pack] .results:not(.ordering) .card:hover{transform:translateY(-4px)}
 .results:not(.ordering) .card:hover .open-arrow{transform:translate(2px,-2px)}
 html[data-theme-pack] .results:not(.ordering) .card:active{transform:translateY(0) scale(.985)}
}
.results.ordering{overflow-x:clip;overflow-clip-margin:10px}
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
.motion-theme :is(body,.topbar,.hero,.button,.iconbutton,.search,.card,dialog,.pack-tile,.mode-options,.marker){transition:background-color var(--motion-theme-speed) var(--motion-theme-ease),color var(--motion-theme-speed) var(--motion-theme-ease),border-color var(--motion-theme-speed) var(--motion-theme-ease),box-shadow var(--motion-theme-speed) var(--motion-theme-ease)}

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
:root[data-motion="reduce"] :is(.button,.iconbutton,.edit-button){scale:1!important}
@media(prefers-reduced-motion:reduce){
 html[data-theme-pack] .card,html[data-theme-pack] .card .open-arrow,#search-icon{transform:none!important}
 :is(.button,.iconbutton,.edit-button){scale:1!important}
}
:root[data-catalog-motion] .card{--card-glow:color-mix(in srgb,var(--focus) 29%,transparent)}
:root[data-theme-pack="dawn"][data-catalog-motion] .card{--card-glow:color-mix(in srgb,var(--signal) 37%,transparent)}
@media(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference){
 :root[data-catalog-motion="palette"]:not([data-motion="reduce"]) .results:not(.ordering) .card:hover{transform:translateY(-4px);border-color:var(--card-inset);box-shadow:0 8px 24px var(--card-glow)}
}
@media(prefers-reduced-motion:no-preference){
 :root[data-catalog-motion]:not([data-motion="reduce"]) .results:not(.ordering) .card:active{transform:translateY(1px) scale(.98);border-color:var(--card-inset);box-shadow:none}
 :root[data-catalog-motion]:not([data-motion="reduce"]) .filter-dialog[open]{animation:palette-enter 190ms var(--motion-snap) both}
}
@keyframes palette-enter{from{transform:translateY(9px) scale(.985);opacity:.7}to{transform:none;opacity:1}}
`, "text/css; charset=utf-8", '"0028786c2eaf1e05e6b9022557b65822109a52431883ac71319bf7defcec6fc1"', !1], "/orbit.svg": [`<svg xmlns="http://www.w3.org/2000/svg" width="420" height="268" viewBox="0 0 420 268" fill="none">
<defs><pattern id="g" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M0 22V0h22" fill="none" stroke="#afc0a9" stroke-opacity=".25" stroke-width=".65"/></pattern><linearGradient id="wash"><stop stop-color="#dfeacb" stop-opacity="0"/><stop offset="1" stop-color="#bbd1a6" stop-opacity=".58"/></linearGradient></defs>
<path d="M26 0h394v268H26z" fill="url(#wash)"/><path d="M133 0h287v268H133z" fill="url(#g)"/>
<g transform="translate(295 137)"><circle r="105" stroke="#416450" stroke-opacity=".3" stroke-dasharray="2 4"/><circle r="88" stroke="#416450" stroke-opacity=".37"/><circle r="65" stroke="#416450" stroke-opacity=".3"/><circle r="47" stroke="#416450" stroke-opacity=".24"/><path d="M-104 0h208M0-103v206M-64-64 64 64m0-128-128 128" stroke="#416450" stroke-opacity=".35" stroke-width=".75"/>
<path d="m0-76 12 53 42-19-24 34L75 0 30 8l24 34-42-19L0 76l-12-53-42 19 24-34L-75 0l45-8-24-34 42 19z" fill="#d8e591" stroke="#43644c" stroke-opacity=".58" stroke-width=".75"/><path d="m0-76 12 53L0 0l-12-23zm75 76L30 8 0 0l30-8zM0 76l-12-53L0 0l12 23zM-75 0l45-8L0 0l-30 8z" fill="#2e5540"/><circle r="5" fill="#233c32" stroke="#e9edcc" stroke-width="1.5"/></g>
<g font-family="ui-monospace,monospace" font-size="10" fill="#416450"><text x="292" y="27">N</text><text x="292" y="252">S</text><text x="176" y="140">W</text><text x="408" y="140">E</text><text x="100" y="228" font-size="8" letter-spacing="2">FIG. 01</text></g>
<path d="M101 213h49l32-30" stroke="#416450" stroke-opacity=".42"/><circle cx="182" cy="183" r="3" fill="#496c52"/>
</svg>
`, "image/svg+xml; charset=utf-8", '"8c2ef8c7004efbb61f3b5050c9b4e285552709c8cd6d80983d8986857d489e9d"', !1], "/prepare-admin.css": [`.setup-panel{max-width:540px;margin:36px auto;padding:22px;background:var(--paper);border:1px solid var(--line);border-radius:16px;width:calc(100% - 26px)}.setup-panel h1{font-size:25px}.setup-panel p{color:var(--sub)}.setup-panel .error{color:var(--red)}.setup-panel #setup-output{padding:12px;background:var(--bg);border:1px solid var(--line);border-radius:9px}.setup-back{color:var(--accent-text);text-decoration:underline;text-underline-offset:3px}.setup-panel textarea{overflow-wrap:anywhere}
`, "text/css; charset=utf-8", '"73f2498b81ab6675414440a9fca740b8487ce2233b84e7060b4d1aa3e1824247"', !1], "/prepare-admin.html": [`<!doctype html>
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
`, "text/html; charset=utf-8", '"dbe2c2c153337120540f3ee723eeeab33329207f257116b07982f158470d1d0f"', !1], "/prepare-admin.js": [`const byId=id=>document.getElementById(id);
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
`, "text/javascript; charset=utf-8", '"f914076c2f54e392dd919abd7c4c6ab7f7d16929cdd64420731cce73a693e302"', !1], "/pwa-180.png": ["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", "image/png", '"e5ef2169309872542614e9872a60c59c90c07568a0736e87560be605fb3bc549"', !0], "/pwa-192.png": ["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", "image/png", '"dbfa5c8e26210213085dc3090f93c11d86ee295755ef4284838907d7a83c5663"', !0], "/pwa-512.png": ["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", "image/png", '"9871707c8da2216dc390c9b234db907b966aba8b3fa30b02a85bb38a35613add"', !0], "/pwa-maskable.png": ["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", "image/png", '"43a799f8411d9ac384a65af8ee597bc28a75825ea1f79f2dabd4a0d25977cb67"', !0], "/share-worker.js": [`// Web Share Target is network-only. Never cache the share URL, its form data,
// bookmark pages, or authenticated responses in a service worker.
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method==='POST'&&url.origin===self.location.origin&&url.pathname==='/share-target')event.respondWith(fetch(event.request));
});
`, "text/javascript; charset=utf-8", '"84dfa0976601cb64760d23b58dba5bf713dc228e8da054483146ebd159584b33"', !1], "/shared-link.js": [`// Shared-link inputs are untrusted. Only produce a draft; saving still requires
// the owner to confirm in WayMark, using its normal same-origin API.
function webURL(raw){
  if(typeof raw!=='string'||raw.length>2000||/[\\u0000-\\u0020\\u007f]/u.test(raw))return '';
  try{
    const url=new URL(raw);
    return ['http:','https:'].includes(url.protocol)&&!url.username&&!url.password&&url.href.length<=2000?url.href:'';
  }catch{return '';}
}
export function sharedDraft({url='',text='',title='',mode=''}){
  const cleanTitle=typeof title==='string'?title.replace(/[\\u0000-\\u001f\\u007f\\u202a-\\u202e\\u2066-\\u2069]/gu,'').trim().slice(0,90):'';
  const extract=value=>{
    if(typeof value!=='string')return '';
    const exact=webURL(value.trim());if(exact)return exact;
    const matches=value.slice(0,8192).match(/https?:\\/\\/[^\\s<>"\u201C\u201D]+/giu)||[];
    return matches.map(raw=>webURL(raw.replace(/[)\\]\uFF0C\u3002\uFF1B\uFF01\uFF1F,;]+$/u,''))).find(Boolean)||'';
  };
  const link=extract(url)||extract(text)||extract(title);
  return link?{url:link,title:cleanTitle&&cleanTitle!==link?cleanTitle:'',mode:mode==='bookmark'?'bookmark':'later'}:null;
}
`, "text/javascript; charset=utf-8", '"951e9eccd54f8a6011ca92333d455cc97cba74974b7eeadfdc6ab922635b0ae1"', !1], "/social-card.png": ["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", "image/png", '"ef026ca362fff0cb46abf0452f2ff8710db45ca0dc7fe3884db66035587ba6c4"', !0], "/style.css": [`*{box-sizing:border-box}[hidden]{display:none!important}body{margin:0;background:var(--bg);color:var(--text);font:14px/1.55 var(--sans);min-width:280px}h1,h2,h3,p{margin:0}a{color:inherit;text-decoration:none}button,input,select{font:inherit}button{cursor:pointer}button:disabled{cursor:wait;opacity:.7}svg{display:block}button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--focus);outline-offset:3px}.topbar{border-bottom:1px solid var(--line);background:var(--glass)}.topinner{max-width:1360px;min-height:74px;margin:auto;padding:0 clamp(24px,4.4vw,65px);display:flex;align-items:center;justify-content:space-between;gap:12px}.brand{display:flex;align-items:center;gap:10px;font-weight:800;font-size:18px;line-height:1.1;white-space:nowrap}.brand small{display:block;font:600 9px/1.5 var(--mono);letter-spacing:.16em;color:var(--faint);margin-top:3px}.topactions{display:flex;align-items:center;gap:10px}.button,.iconbutton{border:1px solid var(--line);border-radius:var(--radius-control);background:var(--paper);color:var(--text);display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:39px;padding:0 14px;font-weight:650;white-space:nowrap}.button:hover,.iconbutton:hover{background:var(--chip)}.iconbutton{width:39px;padding:0}.primary{background:var(--accent);color:var(--on-accent);border-color:var(--accent)}.primary:hover{background:var(--accent);filter:brightness(1.12)}.danger{color:var(--red)}.quiet{color:var(--accent-text)}.shell{max-width:1360px;margin:auto;padding:32px clamp(24px,4.4vw,65px);display:block}.section-label{font-size:11px;font-weight:700;letter-spacing:.14em;color:var(--faint)}.status-dot,.eyebrow span{display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--signal);flex:none}.hero{position:relative;isolation:isolate;overflow:hidden;background:var(--hero);border:1px solid color-mix(in srgb,var(--focus) 22%,var(--hero));border-radius:var(--radius-hero);min-height:240px;display:flex;align-items:center;color:var(--hero-text)}.hero-content{width:min(72%,565px);padding:27px 32px}.eyebrow{font:700 10px var(--mono);letter-spacing:.17em;color:var(--hero-sub);display:flex;align-items:center;gap:8px;margin-bottom:12px}.hero h1{font-size:clamp(27px,3.25vw,47px);line-height:1.18;letter-spacing:-.055em;font-weight:800}.hero p{color:var(--hero-sub);margin:10px 0 20px;line-height:1.45}.search{display:flex;align-items:center;gap:10px;background:var(--paper);color:var(--sub);border:1px solid var(--line);box-shadow:var(--shadow);padding:0 12px;border-radius:10px;min-height:47px;max-width:440px}.search:focus-within{outline:2px solid var(--focus);outline-offset:2px}.search input{border:0;outline:0!important;color:var(--text);background:transparent;min-width:0;flex:1;font-size:13px}.search input::placeholder{color:var(--faint)}kbd{font:600 11px var(--mono);border:1px solid var(--line);padding:2px 6px;border-radius:4px;color:var(--faint)}.catalog{margin-top:27px}.catalog-head{display:flex;align-items:end;justify-content:space-between;gap:15px;margin-bottom:13px}.catalog-head h2{font-size:25px;letter-spacing:-.035em;line-height:1.35;overflow-wrap:anywhere}.catalog-head .section-label{margin-bottom:3px}#results-count{white-space:nowrap;color:var(--faint);font-size:12px;margin-bottom:2px}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px}.group-block+.group-block{margin-top:25px}.group-head{display:flex;align-items:center;gap:7px;margin:0 0 9px;font-size:13px;color:var(--sub)}.group-head svg{color:var(--accent-text)}.group-head:after{content:'';height:1px;background:var(--line);flex:1;margin-left:5px}.card{position:relative;isolation:isolate;border:1px solid var(--card-border);background:var(--card-surface);color:var(--card-ink);border-radius:var(--radius-card);padding:13px;min-width:0;display:flex;flex-direction:column;gap:8px;transition:border-color .18s,transform .18s,box-shadow .18s}.card:hover,.card:focus-within{border-color:color-mix(in srgb,var(--focus) 58%,var(--line));box-shadow:var(--shadow);transform:translateY(-2px)}.card-head{display:flex;align-items:center;gap:9px;min-width:0}.badge{height:36px;width:36px;flex:none;display:grid;place-items:center;border-radius:10px;font-weight:850;font-size:15px;color:var(--badge-ink-0);background:var(--badge-0)}.badge[data-color='1']{background:var(--badge-1);color:var(--badge-ink-1)}.badge[data-color='2']{background:var(--badge-2);color:var(--badge-ink-2)}.badge[data-color='3']{background:var(--badge-3);color:var(--badge-ink-3)}.badge[data-color='4']{background:var(--badge-4);color:var(--badge-ink-4)}.card-title{margin-right:auto;min-width:0}.card h3{font-size:14px;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.card a:after{content:'';position:absolute;inset:0;border-radius:inherit}.card a:focus-visible{outline:none}.card a:focus-visible:after{outline:2px solid var(--focus);outline-offset:3px}.domain,.card p{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.domain{color:var(--card-faint);font:10px/1.4 var(--mono);margin-top:2px}.card p{color:var(--card-muted);font-size:12px}.card-tail{display:flex;align-items:center;gap:5px;flex-wrap:wrap}.marker{background:var(--card-chip);color:var(--card-chip-ink);border-radius:5px;font-size:10px;padding:2px 6px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.marker.locked{display:inline-flex;align-items:center;gap:3px;color:var(--card-inset)}.open-arrow{color:var(--card-faint);align-self:flex-start;flex:none}.edit-button{position:relative;z-index:1;touch-action:manipulation;min-height:32px;width:32px;border:0;border-radius:7px;background:var(--card-chip);color:var(--card-inset);display:grid;place-items:center;flex:none}.edit-button:hover{background:color-mix(in srgb,var(--card-ink) 16%,var(--card-chip))}.empty{text-align:center;padding:28px 14px;border:1px dashed var(--line);border-radius:12px;color:var(--faint);background:var(--glass)}.footer{display:flex;justify-content:space-between;gap:15px;padding:12px 0 5px;margin-top:24px;border-top:1px solid var(--line);color:var(--faint);font-size:11px}.footer span:first-child{font-family:var(--mono);letter-spacing:.06em}dialog{padding:0;color:var(--text);background:var(--paper);border:1px solid var(--line);border-radius:var(--radius-dialog);width:min(480px,calc(100% - 28px));max-height:calc(100dvh - 26px);box-shadow:var(--dialog-shadow)}dialog::backdrop{background:var(--dialog-backdrop)}.form{padding:22px;display:grid;gap:12px}.dialog-head{display:flex;align-items:start;justify-content:space-between;gap:8px}.dialog-head h2{font-size:23px}.close{font-size:23px;font-weight:400}.form label{min-width:0;display:grid;gap:5px;font-weight:650;font-size:13px}.form small{font-size:11px;color:var(--faint);font-weight:400;display:inline}.form input:not([type=checkbox]),.form select{padding:9px 10px;width:100%;min-width:0;min-height:42px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--text)}.field-row{display:grid;grid-template-columns:1fr 1fr;gap:9px}.form .check{display:flex;align-items:center;gap:7px}.check input{width:18px;height:18px;accent-color:var(--accent-text)}.hint,.error{font-size:12px;color:var(--sub)}.visibility-hint{margin-top:-6px}.error{color:var(--red)}.dialog-actions{display:flex;justify-content:end;gap:8px}.dialog-actions .danger{margin-right:auto}#toast{position:fixed;z-index:5;inset:auto 18px 18px auto;max-width:calc(100% - 36px);background:var(--accent);color:var(--on-accent);padding:10px 15px;border-radius:9px;box-shadow:var(--shadow)}
@media(max-width:1050px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:720px){.topinner{min-height:61px;padding:0 15px}.topactions{gap:5px}.topactions .button{padding:0 9px}.shell{padding:15px}.hero{min-height:192px;border-radius:14px}.hero-content{width:100%;padding:20px 16px}.hero h1{font-size:clamp(24px,6vw,37px);max-width:90%}.hero p{font-size:12px;margin:8px 0 15px;max-width:78%}.eyebrow{font-size:9px;margin-bottom:10px}.search{min-height:39px;max-width:100%}.search kbd{display:none}.catalog{margin-top:22px}.catalog-head h2{font-size:21px}.catalog-head{margin-bottom:10px}.grid{gap:7px}.card{padding:9px;gap:6px}.card-head{gap:6px}.badge{width:29px;height:29px;font-size:12px;border-radius:7px}.card h3{font-size:12px}.card p{font-size:11px}.domain{font-size:9px}.open-arrow{display:none}.group-block+.group-block{margin-top:16px}.form{padding:15px}}
@media(max-width:350px){.grid,.field-row{grid-template-columns:1fr}.brand small{display:none}.topactions .button{font-size:12px}.hero h1{max-width:100%}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
@media(max-width:720px){.topactions .button,.topactions .iconbutton,.search,.edit-button{min-height:44px}.topactions .iconbutton,.edit-button{min-width:44px}.card p{white-space:normal;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}.hero p{max-width:100%}}
.sr-only{position:absolute;width:1px;height:1px;padding:0;clip-path:inset(50%);overflow:hidden;white-space:nowrap}.card[data-size=compact]{padding:9px 11px;gap:5px}.card[data-size=compact] .badge{width:28px;height:28px;border-radius:7px}.card[data-size=featured]{grid-column:span 2;background:var(--card-featured);border-color:color-mix(in srgb,var(--focus) 40%,var(--line))}.card[data-size=featured] .badge{width:42px;height:42px}.card[data-size=featured] h3{font-size:16px}.card.keyboard-active{outline:2px solid var(--focus);outline-offset:2px;box-shadow:var(--shadow)}.card-controls{display:flex;gap:4px;flex:none}.card-controls button{position:relative;z-index:1}.card .private-note{white-space:normal;color:var(--card-inset);border-left:2px solid var(--focus);padding-left:7px;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}.order-tip{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:0 0 12px;background:var(--active);color:var(--accent-text);padding:8px 10px;border-radius:9px;font-size:12px}.ordering .card{cursor:grab}.ordering .card a{pointer-events:none}.ordering .group-head{padding:8px;border-radius:7px}.form textarea,.tool-section input[type=file]{padding:9px 10px;width:100%;min-width:0;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--text);font:inherit}.form textarea{resize:vertical}.advanced,.tool-section{border:1px solid var(--line);padding:9px 11px;border-radius:9px}.advanced summary{cursor:pointer;font-weight:700;color:var(--accent-text)}.advanced label,.advanced p{margin-top:8px}.pinned-field{align-self:end;padding-bottom:8px}.tool-section{display:grid;gap:8px}.tool-section h3{font-size:14px}.tool-actions{display:flex;gap:6px;flex-wrap:wrap}.address-list{display:grid;gap:7px}.address-list a{overflow-wrap:anywhere;white-space:normal;justify-content:flex-start;padding-block:6px}.address-list small{font-size:10px}.import-row{margin-top:5px;color:var(--sub);overflow-wrap:anywhere}.import-row strong{color:var(--text)}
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
.inbox-form { display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.65rem;align-items:center }
.inbox-form .error { grid-column:1/-1 }
.inbox-row { display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:.8rem 0;border-bottom:1px solid var(--line) }
.inbox-link { min-width:0;overflow-wrap:anywhere }
.inbox-row button { flex-shrink:0 }
#group-access-form fieldset { min-width:0 }
.inbox-form input { width:100%;min-width:0;font:inherit;padding:.75rem;border:1px solid var(--line);border-radius:.6rem;background:var(--paper);color:inherit }
.badge .favicon { display:block;object-fit:contain;width:min(24px,70%);height:auto;aspect-ratio:1;border-radius:3px }
.badge { position:relative }
.badge .favicon:not(.ready) { position:absolute;inset:0;margin:auto;opacity:0 }
.service-mark { display:inline-flex;align-items:center;gap:.3rem }
.service-dot { width:.46rem;height:.46rem;border-radius:50%;background:currentColor;opacity:.65 }
.service-mark[data-status=up] .service-dot { background:#27834c;opacity:1 }
.service-mark[data-status=down] .service-dot { background:#bc4839;opacity:1 }

.ordering .drag-handle{touch-action:none;cursor:grab;min-width:40px;min-height:40px;font-size:22px;line-height:1;user-select:none;-webkit-touch-callout:none}
.ordering .card.is-dragging{opacity:.55}
.ordering .card[data-drop-side]::before{content:'';position:absolute;inset-inline:0;height:3px;border-radius:4px;background:var(--focus);pointer-events:none}
.ordering .card[data-drop-side=before]::before{top:-6px}.ordering .card[data-drop-side=after]::before{bottom:-6px}
.ordering .group-head[data-drop-side=end]{outline:2px dashed var(--focus);outline-offset:2px}
.ordering .card-controls .edit-button{width:auto;min-height:40px;padding-inline:7px;white-space:nowrap}
.ordering .card-controls .drag-handle{width:40px;padding:0}

.more-cards{display:flex;margin:16px auto 0}

.share-url{overflow-wrap:anywhere;max-height:8em;overflow:auto}

#link-audit-issues{padding-left:1.3em;margin:0;display:grid;gap:8px;color:var(--sub)}#link-audit-issues a{text-decoration:underline;overflow-wrap:anywhere}

/* Reserve the description slot even when it's empty, and anchor card metadata to the bottom of the grid row. */
.card > .card-description{min-block-size:1.55em;min-block-size:1lh}
.card > .card-tail{margin-block-start:auto}
@media(max-width:720px){.card > .card-description{min-block-size:3.1em;min-block-size:2lh}}
/* Waymark search palette, with original styling and no third-party assets. */
[data-theme-pack="dawn"] .filter-dialog{--nav-signal:var(--signal)}
.palette-launch{display:flex;align-items:center;text-align:left;gap:12px;width:100%;min-height:59px;padding:7px 13px 7px 8px;color:var(--text);border:1px solid var(--line);border-radius:15px;background:var(--paper);box-shadow:0 3px 9px #0001}
.palette-launch:is(:hover,[data-filtered]){border-color:color-mix(in srgb,var(--nav-signal) 56%,var(--line));background:var(--nav-wash)}
.palette-launch-icon{display:grid;place-items:center;width:36px;height:36px;flex:none;color:var(--accent-text);background:var(--nav-wash);border:1px solid color-mix(in srgb,var(--nav-signal) 26%,var(--line));border-radius:10px}
.palette-launch-copy{display:grid;min-width:0;flex:1;gap:2px}
.palette-launch-copy strong{font-size:14px;line-height:1.2;letter-spacing:.015em}
.palette-launch-copy small{color:var(--sub);font-size:11px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.palette-launch kbd,.palette-foot kbd{font:11px var(--mono);color:var(--sub);background:var(--glass);border:1px solid var(--line);border-radius:6px;padding:3px 6px}
.palette-mobile-arrow{display:none;font-size:20px;color:var(--nav-signal)}
.filter-dialog{--nav-signal:var(--focus);--nav-wash:color-mix(in srgb,var(--nav-signal) 11%,var(--paper));width:min(540px,calc(100% - 28px));margin: min(11dvh,105px) auto auto;max-height:calc(100dvh - min(11dvh,105px) - 14px);overflow:auto}
.filter-dialog::backdrop{background:color-mix(in srgb,var(--dialog-backdrop) 72%,transparent);backdrop-filter:blur(4px)}
.filter-panel{padding:17px 18px 12px;display:grid;gap:11px}
.filter-head{display:flex;align-items:center;justify-content:space-between;gap:10px}
.filter-head .section-label{color:var(--faint);font-size:10px;font-family:var(--mono);letter-spacing:.13em}
.filter-head h2{font-size:23px;font-weight:800;line-height:1.2;margin-top:3px}
.filter-head .close{min-width:44px;min-height:44px}
.filter-search{min-width:0;display:flex;align-items:center;gap:9px;color:var(--faint);background:var(--glass);border:1px solid var(--line);border-radius:11px;padding:0 11px;min-height:44px}
.filter-search:focus-within{border-color:var(--nav-signal);box-shadow:0 0 0 3px color-mix(in srgb,var(--nav-signal) 15%,transparent)}
.filter-search>span{display:grid;flex:none}
.filter-search input{background:none;border:0;color:var(--text);outline:none!important;padding:6px 0;min-width:0;width:100%;font-size:16px}
.palette-sections{display:flex;gap:5px;background:var(--glass);padding:4px;border:1px solid var(--line);border-radius:10px}
.palette-section{background:none;color:var(--sub);border:0;border-radius:7px;flex:1;min-height:34px;font-size:12px;text-align:center}
.palette-section[aria-pressed=true]{background:var(--active);color:var(--text);font-weight:750;box-shadow:0 1px 3px #0002}
.filter-options{overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--line) transparent;min-height:0}
.filter-options{max-height:min(48dvh,410px);padding:1px 3px 1px 1px}
.palette-results+.palette-results{margin-top:7px}
.palette-results-title{display:flex;justify-content:space-between;align-items:center;gap:6px;margin:2px 5px 4px;font-size:11px;font-weight:700;color:var(--faint)}
.palette-more{min-height:33px;background:transparent;border:0;border-radius:6px;color:var(--sub);font-size:11px}
.filter-option{display:flex;width:100%;gap:9px;align-items:center;text-align:left;min-height:44px;padding:4px 5px;color:var(--text);background:transparent;border:1px solid transparent;border-radius:9px}
.filter-option:is(:hover,:focus-visible){background:var(--nav-wash)}
.filter-option[aria-pressed=true]{background:var(--active);border-color:var(--line);font-weight:750}
.filter-option-icon{display:grid;place-items:center;flex:none;width:27px;height:27px;border-radius:7px;background:var(--chip);color:var(--sub)}
.filter-option-name{flex:1;min-width:0;overflow-wrap:anywhere;font-size:13px}
.filter-option-count{font:11px var(--mono);color:var(--faint);text-align:right}
.filter-tick{width:17px;display:grid;flex:none;color:var(--accent-text)}
.filter-empty{padding:11px;text-align:center;color:var(--faint)}
.palette-foot{display:flex;gap:14px;justify-content:end;align-items:center;padding:9px 2px 0;border-top:1px solid var(--line);color:var(--faint);font-size:11px}
@media(min-width:721px){.palette-launch{width:min(440px,100%)}}
@media(max-width:720px){
 .palette-launch{min-height:53px}.palette-launch kbd,.palette-foot{display:none}.palette-mobile-arrow{display:block}
 .filter-dialog{margin: max(16px,env(safe-area-inset-top)) auto auto;max-height:calc(100dvh - 30px)}.filter-panel{padding:13px;gap:9px}.filter-options{max-height: min(56dvh,465px)}.palette-section{min-height:38px}
}
/* Usage prototype: same catalog across roles, a separate owner workspace. */
.owner-nav{display:flex;gap:4px;align-items:center;width:max-content;max-width:100%;margin:0 0 12px;padding:4px;border:1px solid var(--line);border-radius:12px;background:var(--paper)}
.owner-nav button{min-height:39px;border:1px solid transparent;border-radius:8px;background:none;color:var(--sub);padding:4px 14px;font-size:13px;white-space:nowrap}
.owner-nav button:is([aria-pressed=true],:hover){color:var(--text);background:var(--active);border-color:var(--line);font-weight:700}
.owner-nav button:last-child{border-inline-start-color:var(--line)}
.hero,.hero-content{--nav-signal:var(--focus);--nav-wash:color-mix(in srgb,var(--nav-signal) 15%,var(--paper))}
[data-theme-pack="dawn"] .hero,[data-theme-pack="dawn"] .hero-content{--nav-signal:var(--signal)}
.hero .palette-launch{width:min(100%,470px);margin:0;box-shadow:0 6px 19px #0002}
[data-theme-pack="dawn"] .hero .palette-launch{margin-inline:auto}
.hero .palette-launch-copy small{font-size:11px}
.catalog{scroll-margin-top:16px}
.catalog-summary{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:37px;margin:0 0 10px;padding:3px 0;border-block:1px solid var(--line)}
.catalog-path{display:flex;align-items:center;gap:6px;min-width:0;flex-wrap:wrap;font-size:11px;color:var(--sub)}
.catalog-path-item{overflow-wrap:anywhere}
.catalog-path-item+.catalog-path-item::before{content:'/';margin-right:6px;color:var(--faint)}
.catalog-path-item:last-child{font-weight:750;color:var(--text)}
.catalog-summary .button{flex:none;min-height:38px;padding-inline:9px;font-size:11px}
.group-jump{display:inline;background:none;border:0;color:inherit;padding:5px 2px;text-align:left;overflow-wrap:anywhere;font:inherit}
.group-jump:hover{color:var(--accent-text);text-decoration:underline;text-underline-offset:3px}
.catalog-head h2:focus{outline:0}
.palette-book{display:flex;min-height:48px}
.palette-book-copy{display:grid;gap:2px;flex:1;min-width:0}
.palette-book-copy strong,.palette-book-copy small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.3}
.palette-book-copy small{color:var(--faint);font-size:11px}
.inbox-actions{display:flex;gap:5px;flex:none}
.inbox-actions .button{min-height:44px;padding-inline:10px}
#inbox .hint{margin:11px 0 6px}
@media(max-width:720px){
 .owner-nav{width:auto;margin-bottom:10px}.owner-nav button{flex:1;min-height:44px}
 html[data-theme-pack] .hero{min-height:0}html[data-theme-pack] .hero-content{padding-block:16px}
 .hero .eyebrow{margin-bottom:8px}.hero p{margin-block:5px 12px}
 .hero .palette-launch{min-height:54px}.hero .palette-launch-copy strong{font-size:13px}
 .inbox-row{align-items:stretch;flex-direction:column;gap:6px}.inbox-actions .button{flex:1}
}

html[data-theme-pack] .hero{justify-content:center;min-height:0}
html[data-theme-pack] .hero .hero-content{width:min(100%,730px);padding:clamp(23px,4.5vw,47px) 22px;display:grid;grid-template-columns:132px minmax(0,1fr);gap:12px 29px;text-align:left}
.hero .hero-content .palette-launch{width:100%;margin:0}
.hero h1#title{display:grid;gap:6px;grid-column:2;min-width:0;max-width:100%;margin:0;font-size:clamp(29px,3.4vw,44px);line-height:1.1;letter-spacing:-.035em}
.hero-title-name,.hero-title-line{display:block;white-space:nowrap}
.hero-title-wordmark{font-size:.78em;font-weight:750;letter-spacing:.02em}
.hero-title-line{font-size:.70em;font-weight:650;line-height:1.26;letter-spacing:.015em}
.hero-title-divider{margin-inline:.14em}
.hero-mark{position:relative;grid-column:1;grid-row:1 / span 2;min-width:0}
.hero-mark img{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:contain}
.hero-mark img+img,[data-theme="dark"] .hero-mark img:first-child{display:none}
[data-theme="dark"] .hero-mark img+img{display:block}
@media(prefers-color-scheme:dark){
 [data-theme="auto"] .hero-mark img:first-child{display:none}
 [data-theme="auto"] .hero-mark img+img{display:block}
}
@media(max-width:720px){
 html[data-theme-pack] .hero .hero-content{width:min(100%,560px);padding:22px clamp(12px,4vw,23px);grid-template-columns:clamp(78px,24vw,112px) minmax(0,1fr);gap:8px clamp(9px,3.55vw,17px)}
 .hero h1#title{gap:4px;font-size:clamp(19px,6.15vw,33px)}
 .hero .hero-content .palette-launch{gap:7px;padding-inline:7px;min-width:0}
 .hero .palette-launch-copy strong{font-size:12px}
}
@media(max-width:365px){
 .hero .palette-mobile-arrow{display:none}
 html[data-theme-pack] .hero .hero-content{grid-template-columns:clamp(58px,23vw,85px) minmax(0,1fr)}
}

.card .archive-link{position:relative;z-index:1;color:var(--card-inset);font-weight:650;text-decoration:underline;text-underline-offset:2px}
.card .archive-link::after{content:none}
.card .archive-link:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
`, "text/css; charset=utf-8", '"114073200adb068cbaa9c341a6f7608935b10671e8bd7cdf7b1a5734d3a7762d"', !1], "/themes/dawn-horizon.svg": [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1040 280" preserveAspectRatio="xMidYMid slice" fill="none">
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
`, "image/svg+xml; charset=utf-8", '"78f6e9c8562a83f122cdae1122840555a0781f2f607b2978abc75056d01710c7"', !1], "/themes/dawn.css": [`/* Dawn: independently drawn and styled. No DawnUI scripts, code, icons, fonts, or images. */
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

html[data-theme-pack="dawn"] .search{margin-inline:auto;text-align:left;border-radius:15px}
html[data-theme-pack="dawn"] .card{background-image:linear-gradient(140deg,#ffffff09,transparent 65%)}
html[data-theme-pack="dawn"] .card:hover{transform:translateY(-2px);border-color:var(--signal)}
html[data-theme-pack="dawn"] .card:active{transform:translateY(0)}
@media(max-width:720px){
 html[data-theme-pack="dawn"] .hero{min-height:207px}
 html[data-theme-pack="dawn"] .hero h1{max-width:none;letter-spacing:-.055em;font-size:clamp(23px,6.5vw,34px)}
 html[data-theme-pack="dawn"] .hero-content{width:100%;padding:19px 11px}
 html[data-theme-pack="dawn"] .hero .eyebrow{margin-bottom:9px}

}
@media(prefers-reduced-motion:reduce){html[data-theme-pack="dawn"] .card:hover,html[data-theme-pack="dawn"] .card:active{transform:none}}
`, "text/css; charset=utf-8", '"4d7671806b29d6e1594bf38b9b23a84c3583a310ea4851a58882ede57441f895"', !1], "/themes/forest.css": [`/* Waymark original palette. Appearance packs override semantic tokens, not app behavior. */
:root,[data-theme-pack="forest"]{color-scheme:light;--card-surface:var(--paper);--card-ink:var(--text);--card-muted:var(--sub);--card-faint:var(--faint);--card-border:var(--line);--card-chip:var(--chip);--card-inset:var(--accent-text);--card-chip-ink:var(--sub);--card-featured:color-mix(in srgb,var(--active) 38%,var(--paper));--signal:#79a466;--dialog-backdrop:#12291ed0;--dialog-shadow:0 24px 90px #0a21134c;--radius-control:9px;--radius-card:12px;--radius-hero:19px;--radius-dialog:17px;--badge-0:#ddebcc;--badge-ink-0:#253c31;--badge-1:#dce4ec;--badge-ink-1:#2a425c;--badge-2:#f0dfcc;--badge-ink-2:#674630;--badge-3:#e8dfee;--badge-ink-3:#5a3c65;--badge-4:#efe8c0;--badge-ink-4:#5a5028;--bg:#f5f6f0;--paper:#fbfcf8;--glass:#f9faf5;--text:#1d3229;--sub:#53645a;--faint:#66746a;--line:#dce3d9;--accent:#284d3b;--accent-text:#284d3b;--on-accent:#f5fae7;--active:#e1ecd9;--chip:#edf0e8;--hero:#e4ebd5;--hero-text:#253d31;--hero-sub:#4a6450;--shadow:0 10px 28px #243f2c0b;--focus:#487344;--red:#9a3932;--mono:ui-monospace,SFMono-Regular,Consolas,monospace;--sans:Inter,-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei','Noto Sans CJK SC',system-ui,sans-serif}
[data-theme-pack="forest"][data-theme="dark"]{color-scheme:dark;--bg:#151d19;--paper:#1c2720;--glass:#19231e;--text:#e5eee7;--sub:#b1c2b7;--faint:#9bac9f;--line:#34463b;--accent:#cde59b;--accent-text:#cde59b;--on-accent:#263621;--active:#314538;--chip:#27372d;--hero:#2a3c30;--hero-text:#edfae7;--hero-sub:#c6d7bd;--focus:#a2c879;--red:#ffa29b;--shadow:0 10px 28px #0002}
@media(prefers-color-scheme:dark){[data-theme-pack="forest"][data-theme="auto"]{color-scheme:dark;--bg:#151d19;--paper:#1c2720;--glass:#19231e;--text:#e5eee7;--sub:#b1c2b7;--faint:#9bac9f;--line:#34463b;--accent:#cde59b;--accent-text:#cde59b;--on-accent:#263621;--active:#314538;--chip:#27372d;--hero:#2a3c30;--hero-text:#edfae7;--hero-sub:#c6d7bd;--focus:#a2c879;--red:#ffa29b;--shadow:0 10px 28px #0002}}
`, "text/css; charset=utf-8", '"aee5062e3eb337a21495b111c6456ed1a13a31c4117768b005a2aa4064dffcd0"', !1], "/themes/registry.js": [`/* Add an original theme's stylesheet in index.html and register its id here. */
(() => {
  const themes = [
    {id:'forest',name:'\u677E\u6797',description:'\u6E05\u723D\u7684\u677E\u6797\u7EFF'},
    {id:'dawn',name:'\u66D9\u5149',description:'\u9ED1\u767D\u76EE\u5F55\uFF0C\u5E26\u4E00\u70B9\u6696\u6A59'},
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
`, "text/javascript; charset=utf-8", '"877c4ed17a662b5fddcd3c1a7a2a4dea25598b1587c88d0ade3c0c28bce7f7b2"', !1] };

// src/single-entry.mjs
function staticAssets(request) {
  let path = new URL(request.url).pathname;
  if (path === "/" && (path = "/index.html"), (path === "/prepare-admin" || path === "/prepare-admin/") && (path = "/prepare-admin.html"), !Object.hasOwn(waymark_embedded_assets_default, path)) return new Response("Not found", { status: 404 });
  if (!["GET", "HEAD"].includes(request.method)) return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
  let [body, type, etag, binary] = waymark_embedded_assets_default[path], headers = { "Content-Type": type, "Cache-Control": "public, max-age=0, must-revalidate", ETag: etag }, tags = (request.headers.get("If-None-Match") || "").split(",").map((value) => value.trim().replace(/^W\//, ""));
  return tags.includes("*") || tags.includes(etag) ? new Response(null, { status: 304, headers }) : new Response(request.method === "HEAD" ? null : binary ? Uint8Array.from(atob(body), (c) => c.charCodeAt(0)) : body, { headers });
}
var single_entry_default = { scheduled: worker_default.scheduled, fetch(request, env) {
  return worker_default.fetch(request, { ...env, ASSETS: { fetch: staticAssets } });
} };
export {
  single_entry_default as default
};
