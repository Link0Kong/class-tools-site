var knowledgeOffline=(()=>{var ns=Object.defineProperty;var Nu=Object.getOwnPropertyDescriptor;var Lu=Object.getOwnPropertyNames;var Mu=Object.prototype.hasOwnProperty;var is=(e,t,r)=>()=>{if(r)throw r[0];try{return e&&(t=e(e=0)),t}catch(n){throw r=[n],n}};var ss=(e,t)=>{for(var r in t)ns(e,r,{get:t[r],enumerable:!0})},Pu=(e,t,r,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of Lu(t))!Mu.call(e,i)&&i!==r&&ns(e,i,{get:()=>t[i],enumerable:!(n=Nu(t,i))||n.enumerable});return e};var ju=e=>Pu(ns({},"__esModule",{value:!0}),e);function Zs(e,t){for(var r=65536,n=0;n<t.length;n+=2){if(r+=t[n],r>e)return!1;if(r+=t[n+1],r>=e)return!0}return!1}function cr(e,t){return e<65?e===36:e<91?!0:e<97?e===95:e<123?!0:e<=65535?e>=170&&uf.test(String.fromCharCode(e)):t===!1?!1:Zs(e,wl)}function Pr(e,t){return e<48?e===36:e<58?!0:e<65?!1:e<91?!0:e<97?e===95:e<123?!0:e<=65535?e>=170&&cf.test(String.fromCharCode(e)):t===!1?!1:Zs(e,wl)||Zs(e,sf)}function Kt(e,t){return new Pe(e,{beforeExpr:!0,binop:t})}function Oe(e,t){return t===void 0&&(t={}),t.keyword=e,Qs[e]=new Pe(e,t)}function mn(e){return e===10||e===13||e===8232||e===8233}function El(e,t,r){r===void 0&&(r=e.length);for(var n=t;n<r;n++){var i=e.charCodeAt(n);if(mn(i))return n<r-1&&i===13&&e.charCodeAt(n+1)===10?n+2:n+1}return-1}function Mr(e){return vl[e]||(vl[e]=new RegExp("^(?:"+e.replace(/ /g,"|")+")$"))}function vr(e){return e<=65535?String.fromCharCode(e):(e-=65536,String.fromCharCode((e>>10)+55296,(e&1023)+56320))}function Sl(e,t){for(var r=1,n=0;;){var i=El(e,n,t);if(i<0)return new Yn(r,t-n);++r,n=i}}function mf(e){var t={};for(var r in Gs)t[r]=e&&gn(e,r)?e[r]:Gs[r];if(t.ecmaVersion==="latest"?t.ecmaVersion=1e8:t.ecmaVersion==null?(!_l&&typeof console=="object"&&console.warn&&(_l=!0,console.warn(`Since Acorn 8.0.0, options.ecmaVersion is required.
Defaulting to 2020, but this will stop working in the future.`)),t.ecmaVersion=11):t.ecmaVersion>=2015&&(t.ecmaVersion-=2009),t.allowReserved==null&&(t.allowReserved=t.ecmaVersion<5),(!e||e.allowHashBang==null)&&(t.allowHashBang=t.ecmaVersion>=14),xl(t.onToken)){var n=t.onToken;t.onToken=function(i){return n.push(i)}}return xl(t.onComment)&&(t.onComment=gf(t,t.onComment)),t}function gf(e,t){return function(r,n,i,s,o,a){var l={type:r?"Block":"Line",value:n,start:i,end:s};e.locations&&(l.loc=new Pi(this,o,a)),e.ranges&&(l.range=[i,s]),t.push(l)}}function ra(e,t){return bn|(e?ea:0)|(t?Fl:0)}function vf(e,t){var r=t.key.name,n=e[r],i="true";return t.type==="MethodDefinition"&&(t.kind==="get"||t.kind==="set")&&(i=(t.static?"s":"i")+t.kind),n==="iget"&&i==="iset"||n==="iset"&&i==="iget"||n==="sget"&&i==="sset"||n==="sset"&&i==="sget"?(e[r]="true",!1):n?!0:(e[r]=i,!1)}function Ni(e,t){var r=e.computed,n=e.key;return!r&&(n.type==="Identifier"&&n.name===t||n.type==="Literal"&&n.value===t)}function Ml(e){return e.type==="Identifier"||e.type==="ParenthesizedExpression"&&Ml(e.expression)}function Xs(e){return e.type==="MemberExpression"&&e.property.type==="PrivateIdentifier"||e.type==="ChainExpression"&&Xs(e.expression)||e.type==="ParenthesizedExpression"&&Xs(e.expression)}function Pl(e,t,r,n){return e.type=t,e.end=r,this.options.locations&&(e.loc.end=n),this.options.ranges&&(e.range[1]=r),e}function Ff(e){var t=Zl[e]={binary:Mr(Cf[e]+" "+kl),binaryOfStrings:Mr(Df[e]),nonBinary:{General_Category:Mr(kl),Script:Mr(Sf[e])}};t.nonBinary.Script_Extensions=t.nonBinary.Script,t.nonBinary.gc=t.nonBinary.General_Category,t.nonBinary.sc=t.nonBinary.Script,t.nonBinary.scx=t.nonBinary.Script_Extensions}function Tf(e){for(var t in e)return!0;return!1}function If(e){return e===105||e===109||e===115}function Gl(e){return e===36||e>=40&&e<=43||e===46||e===63||e>=91&&e<=94||e>=123&&e<=125}function Of(e){return cr(e,!0)||e===36||e===95}function Bf(e){return Pr(e,!0)||e===36||e===95||e===8204||e===8205}function Yl(e){return e>=65&&e<=90||e>=97&&e<=122}function Nf(e){return e>=0&&e<=1114111}function Lf(e){return e===100||e===68||e===115||e===83||e===119||e===87}function Ql(e){return Yl(e)||e===95}function Mf(e){return Ql(e)||qi(e)}function Pf(e){return e===33||e>=35&&e<=38||e>=42&&e<=44||e===46||e>=58&&e<=64||e===94||e===96||e===126}function jf(e){return e===40||e===41||e===45||e===47||e>=91&&e<=93||e>=123&&e<=125}function zf(e){return e===33||e===35||e===37||e===38||e===44||e===45||e>=58&&e<=62||e===64||e===96||e===126}function qi(e){return e>=48&&e<=57}function eu(e){return e>=48&&e<=57||e>=65&&e<=70||e>=97&&e<=102}function tu(e){return e>=65&&e<=70?10+(e-65):e>=97&&e<=102?10+(e-97):e-48}function ru(e){return e>=48&&e<=55}function Uf(e,t){return t?parseInt(e,8):parseFloat(e.replace(/_/g,""))}function nu(e){return typeof BigInt!="function"?null:BigInt(e.replace(/_/g,""))}function su(e,t){return yt.parse(e,t)}var sf,wl,af,Cl,Js,Ks,of,lf,uf,cf,Pe,Ht,Mt,Qs,f,Pt,hf,Dl,It,Rl,pf,df,gn,xl,vl,ff,Yn,Pi,Gs,_l,Xn,bn,ea,Fl,ta,Tl,ji,Il,Xr,Qn,zi,Bi,na,kr,Ol,Bl,Nl,yt,hr,Nt,bf,Ui,ee,ia,yf,xf,Gn,Ys,Ll,Gt,er,st,yn,ve,_f,Li,jr,kf,Vi,ei,Af,jl,zl,Ul,Vl,ql,wf,Cf,Ef,Df,kl,$l,Wl,Jl,Kl,Hl,Rf,Sf,Zl,Al,Oi,Hs,X,Mi,pr,Xl,_r,Zt,sa,Te,iu,Vf,au=is(()=>{sf=[509,0,227,0,150,4,294,9,1368,2,2,1,6,3,41,2,5,0,166,1,574,3,9,9,7,9,32,4,318,1,80,3,71,10,50,3,123,2,54,14,32,10,3,1,11,3,46,10,8,0,46,9,7,2,37,13,2,9,6,1,45,0,13,2,49,13,9,3,2,11,83,11,7,0,3,0,158,11,6,9,7,3,56,1,2,6,3,1,3,2,10,0,11,1,3,6,4,4,68,8,2,0,3,0,2,3,2,4,2,0,15,1,83,17,10,9,5,0,82,19,13,9,214,6,3,8,28,1,83,16,16,9,82,12,9,9,7,19,58,14,5,9,243,14,166,9,71,5,2,1,3,3,2,0,2,1,13,9,120,6,3,6,4,0,29,9,41,6,2,3,9,0,10,10,47,15,343,9,54,7,2,7,17,9,57,21,2,13,123,5,4,0,2,1,2,6,2,0,9,9,49,4,2,1,2,4,9,9,330,3,10,1,2,0,49,6,4,4,14,10,5350,0,7,14,11465,27,2343,9,87,9,39,4,60,6,26,9,535,9,470,0,2,54,8,3,82,0,12,1,19628,1,4178,9,519,45,3,22,543,4,4,5,9,7,3,6,31,3,149,2,1418,49,513,54,5,49,9,0,15,0,23,4,2,14,1361,6,2,16,3,6,2,1,2,4,101,0,161,6,10,9,357,0,62,13,499,13,245,1,2,9,726,6,110,6,6,9,4759,9,787719,239],wl=[0,11,2,25,2,18,2,1,2,14,3,13,35,122,70,52,268,28,4,48,48,31,14,29,6,37,11,29,3,35,5,7,2,4,43,157,19,35,5,35,5,39,9,51,13,10,2,14,2,6,2,1,2,10,2,14,2,6,2,1,4,51,13,310,10,21,11,7,25,5,2,41,2,8,70,5,3,0,2,43,2,1,4,0,3,22,11,22,10,30,66,18,2,1,11,21,11,25,71,55,7,1,65,0,16,3,2,2,2,28,43,28,4,28,36,7,2,27,28,53,11,21,11,18,14,17,111,72,56,50,14,50,14,35,39,27,10,22,251,41,7,1,17,2,60,28,11,0,9,21,43,17,47,20,28,22,13,52,58,1,3,0,14,44,33,24,27,35,30,0,3,0,9,34,4,0,13,47,15,3,22,0,2,0,36,17,2,24,20,1,64,6,2,0,2,3,2,14,2,9,8,46,39,7,3,1,3,21,2,6,2,1,2,4,4,0,19,0,13,4,31,9,2,0,3,0,2,37,2,0,26,0,2,0,45,52,19,3,21,2,31,47,21,1,2,0,185,46,42,3,37,47,21,0,60,42,14,0,72,26,38,6,186,43,117,63,32,7,3,0,3,7,2,1,2,23,16,0,2,0,95,7,3,38,17,0,2,0,29,0,11,39,8,0,22,0,12,45,20,0,19,72,200,32,32,8,2,36,18,0,50,29,113,6,2,1,2,37,22,0,26,5,2,1,2,31,15,0,328,18,16,0,2,12,2,33,125,0,80,921,103,110,18,195,2637,96,16,1071,18,5,26,3994,6,582,6842,29,1763,568,8,30,18,78,18,29,19,47,17,3,32,20,6,18,433,44,212,63,129,74,6,0,67,12,65,1,2,0,29,6135,9,1237,42,9,8936,3,2,6,2,1,2,290,16,0,30,2,3,0,15,3,9,395,2309,106,6,12,4,8,8,9,5991,84,2,70,2,1,3,0,3,1,3,3,2,11,2,0,2,6,2,64,2,3,3,7,2,6,2,27,2,3,2,4,2,0,4,6,2,339,3,24,2,24,2,30,2,24,2,30,2,24,2,30,2,24,2,30,2,24,2,7,1845,30,7,5,262,61,147,44,11,6,17,0,322,29,19,43,485,27,229,29,3,0,496,6,2,3,2,1,2,14,2,196,60,67,8,0,1205,3,2,26,2,1,2,0,3,0,2,9,2,3,2,0,2,0,7,0,5,0,2,0,2,0,2,2,2,1,2,0,3,0,2,0,2,0,2,0,2,0,2,1,2,0,3,3,2,6,2,3,2,3,2,0,2,9,2,16,6,2,2,4,2,16,4421,42719,33,4153,7,221,3,5761,15,7472,16,621,2467,541,1507,4938,6,4191],af="\u200C\u200D\xB7\u0300-\u036F\u0387\u0483-\u0487\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7\u0610-\u061A\u064B-\u0669\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED\u06F0-\u06F9\u0711\u0730-\u074A\u07A6-\u07B0\u07C0-\u07C9\u07EB-\u07F3\u07FD\u0816-\u0819\u081B-\u0823\u0825-\u0827\u0829-\u082D\u0859-\u085B\u0897-\u089F\u08CA-\u08E1\u08E3-\u0903\u093A-\u093C\u093E-\u094F\u0951-\u0957\u0962\u0963\u0966-\u096F\u0981-\u0983\u09BC\u09BE-\u09C4\u09C7\u09C8\u09CB-\u09CD\u09D7\u09E2\u09E3\u09E6-\u09EF\u09FE\u0A01-\u0A03\u0A3C\u0A3E-\u0A42\u0A47\u0A48\u0A4B-\u0A4D\u0A51\u0A66-\u0A71\u0A75\u0A81-\u0A83\u0ABC\u0ABE-\u0AC5\u0AC7-\u0AC9\u0ACB-\u0ACD\u0AE2\u0AE3\u0AE6-\u0AEF\u0AFA-\u0AFF\u0B01-\u0B03\u0B3C\u0B3E-\u0B44\u0B47\u0B48\u0B4B-\u0B4D\u0B55-\u0B57\u0B62\u0B63\u0B66-\u0B6F\u0B82\u0BBE-\u0BC2\u0BC6-\u0BC8\u0BCA-\u0BCD\u0BD7\u0BE6-\u0BEF\u0C00-\u0C04\u0C3C\u0C3E-\u0C44\u0C46-\u0C48\u0C4A-\u0C4D\u0C55\u0C56\u0C62\u0C63\u0C66-\u0C6F\u0C81-\u0C83\u0CBC\u0CBE-\u0CC4\u0CC6-\u0CC8\u0CCA-\u0CCD\u0CD5\u0CD6\u0CE2\u0CE3\u0CE6-\u0CEF\u0CF3\u0D00-\u0D03\u0D3B\u0D3C\u0D3E-\u0D44\u0D46-\u0D48\u0D4A-\u0D4D\u0D57\u0D62\u0D63\u0D66-\u0D6F\u0D81-\u0D83\u0DCA\u0DCF-\u0DD4\u0DD6\u0DD8-\u0DDF\u0DE6-\u0DEF\u0DF2\u0DF3\u0E31\u0E34-\u0E3A\u0E47-\u0E4E\u0E50-\u0E59\u0EB1\u0EB4-\u0EBC\u0EC8-\u0ECE\u0ED0-\u0ED9\u0F18\u0F19\u0F20-\u0F29\u0F35\u0F37\u0F39\u0F3E\u0F3F\u0F71-\u0F84\u0F86\u0F87\u0F8D-\u0F97\u0F99-\u0FBC\u0FC6\u102B-\u103E\u1040-\u1049\u1056-\u1059\u105E-\u1060\u1062-\u1064\u1067-\u106D\u1071-\u1074\u1082-\u108D\u108F-\u109D\u135D-\u135F\u1369-\u1371\u1712-\u1715\u1732-\u1734\u1752\u1753\u1772\u1773\u17B4-\u17D3\u17DD\u17E0-\u17E9\u180B-\u180D\u180F-\u1819\u18A9\u1920-\u192B\u1930-\u193B\u1946-\u194F\u19D0-\u19DA\u1A17-\u1A1B\u1A55-\u1A5E\u1A60-\u1A7C\u1A7F-\u1A89\u1A90-\u1A99\u1AB0-\u1ABD\u1ABF-\u1ACE\u1B00-\u1B04\u1B34-\u1B44\u1B50-\u1B59\u1B6B-\u1B73\u1B80-\u1B82\u1BA1-\u1BAD\u1BB0-\u1BB9\u1BE6-\u1BF3\u1C24-\u1C37\u1C40-\u1C49\u1C50-\u1C59\u1CD0-\u1CD2\u1CD4-\u1CE8\u1CED\u1CF4\u1CF7-\u1CF9\u1DC0-\u1DFF\u200C\u200D\u203F\u2040\u2054\u20D0-\u20DC\u20E1\u20E5-\u20F0\u2CEF-\u2CF1\u2D7F\u2DE0-\u2DFF\u302A-\u302F\u3099\u309A\u30FB\uA620-\uA629\uA66F\uA674-\uA67D\uA69E\uA69F\uA6F0\uA6F1\uA802\uA806\uA80B\uA823-\uA827\uA82C\uA880\uA881\uA8B4-\uA8C5\uA8D0-\uA8D9\uA8E0-\uA8F1\uA8FF-\uA909\uA926-\uA92D\uA947-\uA953\uA980-\uA983\uA9B3-\uA9C0\uA9D0-\uA9D9\uA9E5\uA9F0-\uA9F9\uAA29-\uAA36\uAA43\uAA4C\uAA4D\uAA50-\uAA59\uAA7B-\uAA7D\uAAB0\uAAB2-\uAAB4\uAAB7\uAAB8\uAABE\uAABF\uAAC1\uAAEB-\uAAEF\uAAF5\uAAF6\uABE3-\uABEA\uABEC\uABED\uABF0-\uABF9\uFB1E\uFE00-\uFE0F\uFE20-\uFE2F\uFE33\uFE34\uFE4D-\uFE4F\uFF10-\uFF19\uFF3F\uFF65",Cl="\xAA\xB5\xBA\xC0-\xD6\xD8-\xF6\xF8-\u02C1\u02C6-\u02D1\u02E0-\u02E4\u02EC\u02EE\u0370-\u0374\u0376\u0377\u037A-\u037D\u037F\u0386\u0388-\u038A\u038C\u038E-\u03A1\u03A3-\u03F5\u03F7-\u0481\u048A-\u052F\u0531-\u0556\u0559\u0560-\u0588\u05D0-\u05EA\u05EF-\u05F2\u0620-\u064A\u066E\u066F\u0671-\u06D3\u06D5\u06E5\u06E6\u06EE\u06EF\u06FA-\u06FC\u06FF\u0710\u0712-\u072F\u074D-\u07A5\u07B1\u07CA-\u07EA\u07F4\u07F5\u07FA\u0800-\u0815\u081A\u0824\u0828\u0840-\u0858\u0860-\u086A\u0870-\u0887\u0889-\u088E\u08A0-\u08C9\u0904-\u0939\u093D\u0950\u0958-\u0961\u0971-\u0980\u0985-\u098C\u098F\u0990\u0993-\u09A8\u09AA-\u09B0\u09B2\u09B6-\u09B9\u09BD\u09CE\u09DC\u09DD\u09DF-\u09E1\u09F0\u09F1\u09FC\u0A05-\u0A0A\u0A0F\u0A10\u0A13-\u0A28\u0A2A-\u0A30\u0A32\u0A33\u0A35\u0A36\u0A38\u0A39\u0A59-\u0A5C\u0A5E\u0A72-\u0A74\u0A85-\u0A8D\u0A8F-\u0A91\u0A93-\u0AA8\u0AAA-\u0AB0\u0AB2\u0AB3\u0AB5-\u0AB9\u0ABD\u0AD0\u0AE0\u0AE1\u0AF9\u0B05-\u0B0C\u0B0F\u0B10\u0B13-\u0B28\u0B2A-\u0B30\u0B32\u0B33\u0B35-\u0B39\u0B3D\u0B5C\u0B5D\u0B5F-\u0B61\u0B71\u0B83\u0B85-\u0B8A\u0B8E-\u0B90\u0B92-\u0B95\u0B99\u0B9A\u0B9C\u0B9E\u0B9F\u0BA3\u0BA4\u0BA8-\u0BAA\u0BAE-\u0BB9\u0BD0\u0C05-\u0C0C\u0C0E-\u0C10\u0C12-\u0C28\u0C2A-\u0C39\u0C3D\u0C58-\u0C5A\u0C5D\u0C60\u0C61\u0C80\u0C85-\u0C8C\u0C8E-\u0C90\u0C92-\u0CA8\u0CAA-\u0CB3\u0CB5-\u0CB9\u0CBD\u0CDD\u0CDE\u0CE0\u0CE1\u0CF1\u0CF2\u0D04-\u0D0C\u0D0E-\u0D10\u0D12-\u0D3A\u0D3D\u0D4E\u0D54-\u0D56\u0D5F-\u0D61\u0D7A-\u0D7F\u0D85-\u0D96\u0D9A-\u0DB1\u0DB3-\u0DBB\u0DBD\u0DC0-\u0DC6\u0E01-\u0E30\u0E32\u0E33\u0E40-\u0E46\u0E81\u0E82\u0E84\u0E86-\u0E8A\u0E8C-\u0EA3\u0EA5\u0EA7-\u0EB0\u0EB2\u0EB3\u0EBD\u0EC0-\u0EC4\u0EC6\u0EDC-\u0EDF\u0F00\u0F40-\u0F47\u0F49-\u0F6C\u0F88-\u0F8C\u1000-\u102A\u103F\u1050-\u1055\u105A-\u105D\u1061\u1065\u1066\u106E-\u1070\u1075-\u1081\u108E\u10A0-\u10C5\u10C7\u10CD\u10D0-\u10FA\u10FC-\u1248\u124A-\u124D\u1250-\u1256\u1258\u125A-\u125D\u1260-\u1288\u128A-\u128D\u1290-\u12B0\u12B2-\u12B5\u12B8-\u12BE\u12C0\u12C2-\u12C5\u12C8-\u12D6\u12D8-\u1310\u1312-\u1315\u1318-\u135A\u1380-\u138F\u13A0-\u13F5\u13F8-\u13FD\u1401-\u166C\u166F-\u167F\u1681-\u169A\u16A0-\u16EA\u16EE-\u16F8\u1700-\u1711\u171F-\u1731\u1740-\u1751\u1760-\u176C\u176E-\u1770\u1780-\u17B3\u17D7\u17DC\u1820-\u1878\u1880-\u18A8\u18AA\u18B0-\u18F5\u1900-\u191E\u1950-\u196D\u1970-\u1974\u1980-\u19AB\u19B0-\u19C9\u1A00-\u1A16\u1A20-\u1A54\u1AA7\u1B05-\u1B33\u1B45-\u1B4C\u1B83-\u1BA0\u1BAE\u1BAF\u1BBA-\u1BE5\u1C00-\u1C23\u1C4D-\u1C4F\u1C5A-\u1C7D\u1C80-\u1C8A\u1C90-\u1CBA\u1CBD-\u1CBF\u1CE9-\u1CEC\u1CEE-\u1CF3\u1CF5\u1CF6\u1CFA\u1D00-\u1DBF\u1E00-\u1F15\u1F18-\u1F1D\u1F20-\u1F45\u1F48-\u1F4D\u1F50-\u1F57\u1F59\u1F5B\u1F5D\u1F5F-\u1F7D\u1F80-\u1FB4\u1FB6-\u1FBC\u1FBE\u1FC2-\u1FC4\u1FC6-\u1FCC\u1FD0-\u1FD3\u1FD6-\u1FDB\u1FE0-\u1FEC\u1FF2-\u1FF4\u1FF6-\u1FFC\u2071\u207F\u2090-\u209C\u2102\u2107\u210A-\u2113\u2115\u2118-\u211D\u2124\u2126\u2128\u212A-\u2139\u213C-\u213F\u2145-\u2149\u214E\u2160-\u2188\u2C00-\u2CE4\u2CEB-\u2CEE\u2CF2\u2CF3\u2D00-\u2D25\u2D27\u2D2D\u2D30-\u2D67\u2D6F\u2D80-\u2D96\u2DA0-\u2DA6\u2DA8-\u2DAE\u2DB0-\u2DB6\u2DB8-\u2DBE\u2DC0-\u2DC6\u2DC8-\u2DCE\u2DD0-\u2DD6\u2DD8-\u2DDE\u3005-\u3007\u3021-\u3029\u3031-\u3035\u3038-\u303C\u3041-\u3096\u309B-\u309F\u30A1-\u30FA\u30FC-\u30FF\u3105-\u312F\u3131-\u318E\u31A0-\u31BF\u31F0-\u31FF\u3400-\u4DBF\u4E00-\uA48C\uA4D0-\uA4FD\uA500-\uA60C\uA610-\uA61F\uA62A\uA62B\uA640-\uA66E\uA67F-\uA69D\uA6A0-\uA6EF\uA717-\uA71F\uA722-\uA788\uA78B-\uA7CD\uA7D0\uA7D1\uA7D3\uA7D5-\uA7DC\uA7F2-\uA801\uA803-\uA805\uA807-\uA80A\uA80C-\uA822\uA840-\uA873\uA882-\uA8B3\uA8F2-\uA8F7\uA8FB\uA8FD\uA8FE\uA90A-\uA925\uA930-\uA946\uA960-\uA97C\uA984-\uA9B2\uA9CF\uA9E0-\uA9E4\uA9E6-\uA9EF\uA9FA-\uA9FE\uAA00-\uAA28\uAA40-\uAA42\uAA44-\uAA4B\uAA60-\uAA76\uAA7A\uAA7E-\uAAAF\uAAB1\uAAB5\uAAB6\uAAB9-\uAABD\uAAC0\uAAC2\uAADB-\uAADD\uAAE0-\uAAEA\uAAF2-\uAAF4\uAB01-\uAB06\uAB09-\uAB0E\uAB11-\uAB16\uAB20-\uAB26\uAB28-\uAB2E\uAB30-\uAB5A\uAB5C-\uAB69\uAB70-\uABE2\uAC00-\uD7A3\uD7B0-\uD7C6\uD7CB-\uD7FB\uF900-\uFA6D\uFA70-\uFAD9\uFB00-\uFB06\uFB13-\uFB17\uFB1D\uFB1F-\uFB28\uFB2A-\uFB36\uFB38-\uFB3C\uFB3E\uFB40\uFB41\uFB43\uFB44\uFB46-\uFBB1\uFBD3-\uFD3D\uFD50-\uFD8F\uFD92-\uFDC7\uFDF0-\uFDFB\uFE70-\uFE74\uFE76-\uFEFC\uFF21-\uFF3A\uFF41-\uFF5A\uFF66-\uFFBE\uFFC2-\uFFC7\uFFCA-\uFFCF\uFFD2-\uFFD7\uFFDA-\uFFDC",Js={3:"abstract boolean byte char class double enum export extends final float goto implements import int interface long native package private protected public short static super synchronized throws transient volatile",5:"class enum extends super const export import",6:"enum",strict:"implements interface let package private protected public static yield",strictBind:"eval arguments"},Ks="break case catch continue debugger default do else finally for function if return switch throw try var while with null true false instanceof typeof void delete new in this",of={5:Ks,"5module":Ks+" export import",6:Ks+" const class extends export import super"},lf=/^in(stanceof)?$/,uf=new RegExp("["+Cl+"]"),cf=new RegExp("["+Cl+af+"]");Pe=function(e,t){t===void 0&&(t={}),this.label=e,this.keyword=t.keyword,this.beforeExpr=!!t.beforeExpr,this.startsExpr=!!t.startsExpr,this.isLoop=!!t.isLoop,this.isAssign=!!t.isAssign,this.prefix=!!t.prefix,this.postfix=!!t.postfix,this.binop=t.binop||null,this.updateContext=null};Ht={beforeExpr:!0},Mt={startsExpr:!0},Qs={};f={num:new Pe("num",Mt),regexp:new Pe("regexp",Mt),string:new Pe("string",Mt),name:new Pe("name",Mt),privateId:new Pe("privateId",Mt),eof:new Pe("eof"),bracketL:new Pe("[",{beforeExpr:!0,startsExpr:!0}),bracketR:new Pe("]"),braceL:new Pe("{",{beforeExpr:!0,startsExpr:!0}),braceR:new Pe("}"),parenL:new Pe("(",{beforeExpr:!0,startsExpr:!0}),parenR:new Pe(")"),comma:new Pe(",",Ht),semi:new Pe(";",Ht),colon:new Pe(":",Ht),dot:new Pe("."),question:new Pe("?",Ht),questionDot:new Pe("?."),arrow:new Pe("=>",Ht),template:new Pe("template"),invalidTemplate:new Pe("invalidTemplate"),ellipsis:new Pe("...",Ht),backQuote:new Pe("`",Mt),dollarBraceL:new Pe("${",{beforeExpr:!0,startsExpr:!0}),eq:new Pe("=",{beforeExpr:!0,isAssign:!0}),assign:new Pe("_=",{beforeExpr:!0,isAssign:!0}),incDec:new Pe("++/--",{prefix:!0,postfix:!0,startsExpr:!0}),prefix:new Pe("!/~",{beforeExpr:!0,prefix:!0,startsExpr:!0}),logicalOR:Kt("||",1),logicalAND:Kt("&&",2),bitwiseOR:Kt("|",3),bitwiseXOR:Kt("^",4),bitwiseAND:Kt("&",5),equality:Kt("==/!=/===/!==",6),relational:Kt("</>/<=/>=",7),bitShift:Kt("<</>>/>>>",8),plusMin:new Pe("+/-",{beforeExpr:!0,binop:9,prefix:!0,startsExpr:!0}),modulo:Kt("%",10),star:Kt("*",10),slash:Kt("/",10),starstar:new Pe("**",{beforeExpr:!0}),coalesce:Kt("??",1),_break:Oe("break"),_case:Oe("case",Ht),_catch:Oe("catch"),_continue:Oe("continue"),_debugger:Oe("debugger"),_default:Oe("default",Ht),_do:Oe("do",{isLoop:!0,beforeExpr:!0}),_else:Oe("else",Ht),_finally:Oe("finally"),_for:Oe("for",{isLoop:!0}),_function:Oe("function",Mt),_if:Oe("if"),_return:Oe("return",Ht),_switch:Oe("switch"),_throw:Oe("throw",Ht),_try:Oe("try"),_var:Oe("var"),_const:Oe("const"),_while:Oe("while",{isLoop:!0}),_with:Oe("with"),_new:Oe("new",{beforeExpr:!0,startsExpr:!0}),_this:Oe("this",Mt),_super:Oe("super",Mt),_class:Oe("class",Mt),_extends:Oe("extends",Ht),_export:Oe("export"),_import:Oe("import",Mt),_null:Oe("null",Mt),_true:Oe("true",Mt),_false:Oe("false",Mt),_in:Oe("in",{beforeExpr:!0,binop:7}),_instanceof:Oe("instanceof",{beforeExpr:!0,binop:7}),_typeof:Oe("typeof",{beforeExpr:!0,prefix:!0,startsExpr:!0}),_void:Oe("void",{beforeExpr:!0,prefix:!0,startsExpr:!0}),_delete:Oe("delete",{beforeExpr:!0,prefix:!0,startsExpr:!0})},Pt=/\r\n?|\n|\u2028|\u2029/,hf=new RegExp(Pt.source,"g");Dl=/[\u1680\u2000-\u200a\u202f\u205f\u3000\ufeff]/,It=/(?:\s|\/\/.*|\/\*[^]*?\*\/)*/g,Rl=Object.prototype,pf=Rl.hasOwnProperty,df=Rl.toString,gn=Object.hasOwn||(function(e,t){return pf.call(e,t)}),xl=Array.isArray||(function(e){return df.call(e)==="[object Array]"}),vl=Object.create(null);ff=/(?:[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF])/,Yn=function(e,t){this.line=e,this.column=t};Yn.prototype.offset=function(e){return new Yn(this.line,this.column+e)};Pi=function(e,t,r){this.start=t,this.end=r,e.sourceFile!==null&&(this.source=e.sourceFile)};Gs={ecmaVersion:null,sourceType:"script",onInsertedSemicolon:null,onTrailingComma:null,allowReserved:null,allowReturnOutsideFunction:!1,allowImportExportEverywhere:!1,allowAwaitOutsideFunction:null,allowSuperOutsideMethod:null,allowHashBang:!1,checkPrivateFields:!0,locations:!1,onToken:null,onComment:null,ranges:!1,program:null,sourceFile:null,directSourceFile:null,preserveParens:!1},_l=!1;Xn=1,bn=2,ea=4,Fl=8,ta=16,Tl=32,ji=64,Il=128,Xr=256,Qn=512,zi=Xn|bn|Xr;Bi=0,na=1,kr=2,Ol=3,Bl=4,Nl=5,yt=function(e,t,r){this.options=e=mf(e),this.sourceFile=e.sourceFile,this.keywords=Mr(of[e.ecmaVersion>=6?6:e.sourceType==="module"?"5module":5]);var n="";e.allowReserved!==!0&&(n=Js[e.ecmaVersion>=6?6:e.ecmaVersion===5?5:3],e.sourceType==="module"&&(n+=" await")),this.reservedWords=Mr(n);var i=(n?n+" ":"")+Js.strict;this.reservedWordsStrict=Mr(i),this.reservedWordsStrictBind=Mr(i+" "+Js.strictBind),this.input=String(t),this.containsEsc=!1,r?(this.pos=r,this.lineStart=this.input.lastIndexOf(`
`,r-1)+1,this.curLine=this.input.slice(0,this.lineStart).split(Pt).length):(this.pos=this.lineStart=0,this.curLine=1),this.type=f.eof,this.value=null,this.start=this.end=this.pos,this.startLoc=this.endLoc=this.curPosition(),this.lastTokEndLoc=this.lastTokStartLoc=null,this.lastTokStart=this.lastTokEnd=this.pos,this.context=this.initialContext(),this.exprAllowed=!0,this.inModule=e.sourceType==="module",this.strict=this.inModule||this.strictDirective(this.pos),this.potentialArrowAt=-1,this.potentialArrowInForAwait=!1,this.yieldPos=this.awaitPos=this.awaitIdentPos=0,this.labels=[],this.undefinedExports=Object.create(null),this.pos===0&&e.allowHashBang&&this.input.slice(0,2)==="#!"&&this.skipLineComment(2),this.scopeStack=[],this.enterScope(Xn),this.regexpState=null,this.privateNameStack=[]},hr={inFunction:{configurable:!0},inGenerator:{configurable:!0},inAsync:{configurable:!0},canAwait:{configurable:!0},allowSuper:{configurable:!0},allowDirectSuper:{configurable:!0},treatFunctionsAsVar:{configurable:!0},allowNewDotTarget:{configurable:!0},inClassStaticBlock:{configurable:!0}};yt.prototype.parse=function(){var e=this.options.program||this.startNode();return this.nextToken(),this.parseTopLevel(e)};hr.inFunction.get=function(){return(this.currentVarScope().flags&bn)>0};hr.inGenerator.get=function(){return(this.currentVarScope().flags&Fl)>0};hr.inAsync.get=function(){return(this.currentVarScope().flags&ea)>0};hr.canAwait.get=function(){for(var e=this.scopeStack.length-1;e>=0;e--){var t=this.scopeStack[e],r=t.flags;if(r&(Xr|Qn))return!1;if(r&bn)return(r&ea)>0}return this.inModule&&this.options.ecmaVersion>=13||this.options.allowAwaitOutsideFunction};hr.allowSuper.get=function(){var e=this.currentThisScope(),t=e.flags;return(t&ji)>0||this.options.allowSuperOutsideMethod};hr.allowDirectSuper.get=function(){return(this.currentThisScope().flags&Il)>0};hr.treatFunctionsAsVar.get=function(){return this.treatFunctionsAsVarInScope(this.currentScope())};hr.allowNewDotTarget.get=function(){for(var e=this.scopeStack.length-1;e>=0;e--){var t=this.scopeStack[e],r=t.flags;if(r&(Xr|Qn)||r&bn&&!(r&ta))return!0}return!1};hr.inClassStaticBlock.get=function(){return(this.currentVarScope().flags&Xr)>0};yt.extend=function(){for(var e=[],t=arguments.length;t--;)e[t]=arguments[t];for(var r=this,n=0;n<e.length;n++)r=e[n](r);return r};yt.parse=function(e,t){return new this(t,e).parse()};yt.parseExpressionAt=function(e,t,r){var n=new this(r,e,t);return n.nextToken(),n.parseExpression()};yt.tokenizer=function(e,t){return new this(t,e)};Object.defineProperties(yt.prototype,hr);Nt=yt.prototype,bf=/^(?:'((?:\\[^]|[^'\\])*?)'|"((?:\\[^]|[^"\\])*?)")/;Nt.strictDirective=function(e){if(this.options.ecmaVersion<5)return!1;for(;;){It.lastIndex=e,e+=It.exec(this.input)[0].length;var t=bf.exec(this.input.slice(e));if(!t)return!1;if((t[1]||t[2])==="use strict"){It.lastIndex=e+t[0].length;var r=It.exec(this.input),n=r.index+r[0].length,i=this.input.charAt(n);return i===";"||i==="}"||Pt.test(r[0])&&!(/[(`.[+\-/*%<>=,?^&]/.test(i)||i==="!"&&this.input.charAt(n+1)==="=")}e+=t[0].length,It.lastIndex=e,e+=It.exec(this.input)[0].length,this.input[e]===";"&&e++}};Nt.eat=function(e){return this.type===e?(this.next(),!0):!1};Nt.isContextual=function(e){return this.type===f.name&&this.value===e&&!this.containsEsc};Nt.eatContextual=function(e){return this.isContextual(e)?(this.next(),!0):!1};Nt.expectContextual=function(e){this.eatContextual(e)||this.unexpected()};Nt.canInsertSemicolon=function(){return this.type===f.eof||this.type===f.braceR||Pt.test(this.input.slice(this.lastTokEnd,this.start))};Nt.insertSemicolon=function(){if(this.canInsertSemicolon())return this.options.onInsertedSemicolon&&this.options.onInsertedSemicolon(this.lastTokEnd,this.lastTokEndLoc),!0};Nt.semicolon=function(){!this.eat(f.semi)&&!this.insertSemicolon()&&this.unexpected()};Nt.afterTrailingComma=function(e,t){if(this.type===e)return this.options.onTrailingComma&&this.options.onTrailingComma(this.lastTokStart,this.lastTokStartLoc),t||this.next(),!0};Nt.expect=function(e){this.eat(e)||this.unexpected()};Nt.unexpected=function(e){this.raise(e??this.start,"Unexpected token")};Ui=function(){this.shorthandAssign=this.trailingComma=this.parenthesizedAssign=this.parenthesizedBind=this.doubleProto=-1};Nt.checkPatternErrors=function(e,t){if(e){e.trailingComma>-1&&this.raiseRecoverable(e.trailingComma,"Comma is not permitted after the rest element");var r=t?e.parenthesizedAssign:e.parenthesizedBind;r>-1&&this.raiseRecoverable(r,t?"Assigning to rvalue":"Parenthesized pattern")}};Nt.checkExpressionErrors=function(e,t){if(!e)return!1;var r=e.shorthandAssign,n=e.doubleProto;if(!t)return r>=0||n>=0;r>=0&&this.raise(r,"Shorthand property assignments are valid only in destructuring patterns"),n>=0&&this.raiseRecoverable(n,"Redefinition of __proto__ property")};Nt.checkYieldAwaitInDefaultParams=function(){this.yieldPos&&(!this.awaitPos||this.yieldPos<this.awaitPos)&&this.raise(this.yieldPos,"Yield expression cannot be a default value"),this.awaitPos&&this.raise(this.awaitPos,"Await expression cannot be a default value")};Nt.isSimpleAssignTarget=function(e){return e.type==="ParenthesizedExpression"?this.isSimpleAssignTarget(e.expression):e.type==="Identifier"||e.type==="MemberExpression"};ee=yt.prototype;ee.parseTopLevel=function(e){var t=Object.create(null);for(e.body||(e.body=[]);this.type!==f.eof;){var r=this.parseStatement(null,!0,t);e.body.push(r)}if(this.inModule)for(var n=0,i=Object.keys(this.undefinedExports);n<i.length;n+=1){var s=i[n];this.raiseRecoverable(this.undefinedExports[s].start,"Export '"+s+"' is not defined")}return this.adaptDirectivePrologue(e.body),this.next(),e.sourceType=this.options.sourceType,this.finishNode(e,"Program")};ia={kind:"loop"},yf={kind:"switch"};ee.isLet=function(e){if(this.options.ecmaVersion<6||!this.isContextual("let"))return!1;It.lastIndex=this.pos;var t=It.exec(this.input),r=this.pos+t[0].length,n=this.input.charCodeAt(r);if(n===91||n===92)return!0;if(e)return!1;if(n===123||n>55295&&n<56320)return!0;if(cr(n,!0)){for(var i=r+1;Pr(n=this.input.charCodeAt(i),!0);)++i;if(n===92||n>55295&&n<56320)return!0;var s=this.input.slice(r,i);if(!lf.test(s))return!0}return!1};ee.isAsyncFunction=function(){if(this.options.ecmaVersion<8||!this.isContextual("async"))return!1;It.lastIndex=this.pos;var e=It.exec(this.input),t=this.pos+e[0].length,r;return!Pt.test(this.input.slice(this.pos,t))&&this.input.slice(t,t+8)==="function"&&(t+8===this.input.length||!(Pr(r=this.input.charCodeAt(t+8))||r>55295&&r<56320))};ee.isUsingKeyword=function(e,t){if(this.options.ecmaVersion<17||!this.isContextual(e?"await":"using"))return!1;It.lastIndex=this.pos;var r=It.exec(this.input),n=this.pos+r[0].length;if(Pt.test(this.input.slice(this.pos,n)))return!1;if(e){var i=n+5,s;if(this.input.slice(n,i)!=="using"||i===this.input.length||Pr(s=this.input.charCodeAt(i))||s>55295&&s<56320)return!1;It.lastIndex=i;var o=It.exec(this.input);if(o&&Pt.test(this.input.slice(i,i+o[0].length)))return!1}if(t){var a=n+2,l;if(this.input.slice(n,a)==="of"&&(a===this.input.length||!Pr(l=this.input.charCodeAt(a))&&!(l>55295&&l<56320)))return!1}var u=this.input.charCodeAt(n);return cr(u,!0)||u===92};ee.isAwaitUsing=function(e){return this.isUsingKeyword(!0,e)};ee.isUsing=function(e){return this.isUsingKeyword(!1,e)};ee.parseStatement=function(e,t,r){var n=this.type,i=this.startNode(),s;switch(this.isLet(e)&&(n=f._var,s="let"),n){case f._break:case f._continue:return this.parseBreakContinueStatement(i,n.keyword);case f._debugger:return this.parseDebuggerStatement(i);case f._do:return this.parseDoStatement(i);case f._for:return this.parseForStatement(i);case f._function:return e&&(this.strict||e!=="if"&&e!=="label")&&this.options.ecmaVersion>=6&&this.unexpected(),this.parseFunctionStatement(i,!1,!e);case f._class:return e&&this.unexpected(),this.parseClass(i,!0);case f._if:return this.parseIfStatement(i);case f._return:return this.parseReturnStatement(i);case f._switch:return this.parseSwitchStatement(i);case f._throw:return this.parseThrowStatement(i);case f._try:return this.parseTryStatement(i);case f._const:case f._var:return s=s||this.value,e&&s!=="var"&&this.unexpected(),this.parseVarStatement(i,s);case f._while:return this.parseWhileStatement(i);case f._with:return this.parseWithStatement(i);case f.braceL:return this.parseBlock(!0,i);case f.semi:return this.parseEmptyStatement(i);case f._export:case f._import:if(this.options.ecmaVersion>10&&n===f._import){It.lastIndex=this.pos;var o=It.exec(this.input),a=this.pos+o[0].length,l=this.input.charCodeAt(a);if(l===40||l===46)return this.parseExpressionStatement(i,this.parseExpression())}return this.options.allowImportExportEverywhere||(t||this.raise(this.start,"'import' and 'export' may only appear at the top level"),this.inModule||this.raise(this.start,"'import' and 'export' may appear only with 'sourceType: module'")),n===f._import?this.parseImport(i):this.parseExport(i,r);default:if(this.isAsyncFunction())return e&&this.unexpected(),this.next(),this.parseFunctionStatement(i,!0,!e);var u=this.isAwaitUsing(!1)?"await using":this.isUsing(!1)?"using":null;if(u)return t&&this.options.sourceType==="script"&&this.raise(this.start,"Using declaration cannot appear in the top level when source type is `script`"),u==="await using"&&(this.canAwait||this.raise(this.start,"Await using cannot appear outside of async function"),this.next()),this.next(),this.parseVar(i,!1,u),this.semicolon(),this.finishNode(i,"VariableDeclaration");var c=this.value,h=this.parseExpression();return n===f.name&&h.type==="Identifier"&&this.eat(f.colon)?this.parseLabeledStatement(i,c,h,e):this.parseExpressionStatement(i,h)}};ee.parseBreakContinueStatement=function(e,t){var r=t==="break";this.next(),this.eat(f.semi)||this.insertSemicolon()?e.label=null:this.type!==f.name?this.unexpected():(e.label=this.parseIdent(),this.semicolon());for(var n=0;n<this.labels.length;++n){var i=this.labels[n];if((e.label==null||i.name===e.label.name)&&(i.kind!=null&&(r||i.kind==="loop")||e.label&&r))break}return n===this.labels.length&&this.raise(e.start,"Unsyntactic "+t),this.finishNode(e,r?"BreakStatement":"ContinueStatement")};ee.parseDebuggerStatement=function(e){return this.next(),this.semicolon(),this.finishNode(e,"DebuggerStatement")};ee.parseDoStatement=function(e){return this.next(),this.labels.push(ia),e.body=this.parseStatement("do"),this.labels.pop(),this.expect(f._while),e.test=this.parseParenExpression(),this.options.ecmaVersion>=6?this.eat(f.semi):this.semicolon(),this.finishNode(e,"DoWhileStatement")};ee.parseForStatement=function(e){this.next();var t=this.options.ecmaVersion>=9&&this.canAwait&&this.eatContextual("await")?this.lastTokStart:-1;if(this.labels.push(ia),this.enterScope(0),this.expect(f.parenL),this.type===f.semi)return t>-1&&this.unexpected(t),this.parseFor(e,null);var r=this.isLet();if(this.type===f._var||this.type===f._const||r){var n=this.startNode(),i=r?"let":this.value;return this.next(),this.parseVar(n,!0,i),this.finishNode(n,"VariableDeclaration"),this.parseForAfterInit(e,n,t)}var s=this.isContextual("let"),o=!1,a=this.isUsing(!0)?"using":this.isAwaitUsing(!0)?"await using":null;if(a){var l=this.startNode();return this.next(),a==="await using"&&this.next(),this.parseVar(l,!0,a),this.finishNode(l,"VariableDeclaration"),this.parseForAfterInit(e,l,t)}var u=this.containsEsc,c=new Ui,h=this.start,g=t>-1?this.parseExprSubscripts(c,"await"):this.parseExpression(!0,c);return this.type===f._in||(o=this.options.ecmaVersion>=6&&this.isContextual("of"))?(t>-1?(this.type===f._in&&this.unexpected(t),e.await=!0):o&&this.options.ecmaVersion>=8&&(g.start===h&&!u&&g.type==="Identifier"&&g.name==="async"?this.unexpected():this.options.ecmaVersion>=9&&(e.await=!1)),s&&o&&this.raise(g.start,"The left-hand side of a for-of loop may not start with 'let'."),this.toAssignable(g,!1,c),this.checkLValPattern(g),this.parseForIn(e,g)):(this.checkExpressionErrors(c,!0),t>-1&&this.unexpected(t),this.parseFor(e,g))};ee.parseForAfterInit=function(e,t,r){return(this.type===f._in||this.options.ecmaVersion>=6&&this.isContextual("of"))&&t.declarations.length===1?(this.options.ecmaVersion>=9&&(this.type===f._in?r>-1&&this.unexpected(r):e.await=r>-1),this.parseForIn(e,t)):(r>-1&&this.unexpected(r),this.parseFor(e,t))};ee.parseFunctionStatement=function(e,t,r){return this.next(),this.parseFunction(e,Gn|(r?0:Ys),!1,t)};ee.parseIfStatement=function(e){return this.next(),e.test=this.parseParenExpression(),e.consequent=this.parseStatement("if"),e.alternate=this.eat(f._else)?this.parseStatement("if"):null,this.finishNode(e,"IfStatement")};ee.parseReturnStatement=function(e){return!this.inFunction&&!this.options.allowReturnOutsideFunction&&this.raise(this.start,"'return' outside of function"),this.next(),this.eat(f.semi)||this.insertSemicolon()?e.argument=null:(e.argument=this.parseExpression(),this.semicolon()),this.finishNode(e,"ReturnStatement")};ee.parseSwitchStatement=function(e){this.next(),e.discriminant=this.parseParenExpression(),e.cases=[],this.expect(f.braceL),this.labels.push(yf),this.enterScope(0);for(var t,r=!1;this.type!==f.braceR;)if(this.type===f._case||this.type===f._default){var n=this.type===f._case;t&&this.finishNode(t,"SwitchCase"),e.cases.push(t=this.startNode()),t.consequent=[],this.next(),n?t.test=this.parseExpression():(r&&this.raiseRecoverable(this.lastTokStart,"Multiple default clauses"),r=!0,t.test=null),this.expect(f.colon)}else t||this.unexpected(),t.consequent.push(this.parseStatement(null));return this.exitScope(),t&&this.finishNode(t,"SwitchCase"),this.next(),this.labels.pop(),this.finishNode(e,"SwitchStatement")};ee.parseThrowStatement=function(e){return this.next(),Pt.test(this.input.slice(this.lastTokEnd,this.start))&&this.raise(this.lastTokEnd,"Illegal newline after throw"),e.argument=this.parseExpression(),this.semicolon(),this.finishNode(e,"ThrowStatement")};xf=[];ee.parseCatchClauseParam=function(){var e=this.parseBindingAtom(),t=e.type==="Identifier";return this.enterScope(t?Tl:0),this.checkLValPattern(e,t?Bl:kr),this.expect(f.parenR),e};ee.parseTryStatement=function(e){if(this.next(),e.block=this.parseBlock(),e.handler=null,this.type===f._catch){var t=this.startNode();this.next(),this.eat(f.parenL)?t.param=this.parseCatchClauseParam():(this.options.ecmaVersion<10&&this.unexpected(),t.param=null,this.enterScope(0)),t.body=this.parseBlock(!1),this.exitScope(),e.handler=this.finishNode(t,"CatchClause")}return e.finalizer=this.eat(f._finally)?this.parseBlock():null,!e.handler&&!e.finalizer&&this.raise(e.start,"Missing catch or finally clause"),this.finishNode(e,"TryStatement")};ee.parseVarStatement=function(e,t,r){return this.next(),this.parseVar(e,!1,t,r),this.semicolon(),this.finishNode(e,"VariableDeclaration")};ee.parseWhileStatement=function(e){return this.next(),e.test=this.parseParenExpression(),this.labels.push(ia),e.body=this.parseStatement("while"),this.labels.pop(),this.finishNode(e,"WhileStatement")};ee.parseWithStatement=function(e){return this.strict&&this.raise(this.start,"'with' in strict mode"),this.next(),e.object=this.parseParenExpression(),e.body=this.parseStatement("with"),this.finishNode(e,"WithStatement")};ee.parseEmptyStatement=function(e){return this.next(),this.finishNode(e,"EmptyStatement")};ee.parseLabeledStatement=function(e,t,r,n){for(var i=0,s=this.labels;i<s.length;i+=1){var o=s[i];o.name===t&&this.raise(r.start,"Label '"+t+"' is already declared")}for(var a=this.type.isLoop?"loop":this.type===f._switch?"switch":null,l=this.labels.length-1;l>=0;l--){var u=this.labels[l];if(u.statementStart===e.start)u.statementStart=this.start,u.kind=a;else break}return this.labels.push({name:t,kind:a,statementStart:this.start}),e.body=this.parseStatement(n?n.indexOf("label")===-1?n+"label":n:"label"),this.labels.pop(),e.label=r,this.finishNode(e,"LabeledStatement")};ee.parseExpressionStatement=function(e,t){return e.expression=t,this.semicolon(),this.finishNode(e,"ExpressionStatement")};ee.parseBlock=function(e,t,r){for(e===void 0&&(e=!0),t===void 0&&(t=this.startNode()),t.body=[],this.expect(f.braceL),e&&this.enterScope(0);this.type!==f.braceR;){var n=this.parseStatement(null);t.body.push(n)}return r&&(this.strict=!1),this.next(),e&&this.exitScope(),this.finishNode(t,"BlockStatement")};ee.parseFor=function(e,t){return e.init=t,this.expect(f.semi),e.test=this.type===f.semi?null:this.parseExpression(),this.expect(f.semi),e.update=this.type===f.parenR?null:this.parseExpression(),this.expect(f.parenR),e.body=this.parseStatement("for"),this.exitScope(),this.labels.pop(),this.finishNode(e,"ForStatement")};ee.parseForIn=function(e,t){var r=this.type===f._in;return this.next(),t.type==="VariableDeclaration"&&t.declarations[0].init!=null&&(!r||this.options.ecmaVersion<8||this.strict||t.kind!=="var"||t.declarations[0].id.type!=="Identifier")&&this.raise(t.start,(r?"for-in":"for-of")+" loop variable declaration may not have an initializer"),e.left=t,e.right=r?this.parseExpression():this.parseMaybeAssign(),this.expect(f.parenR),e.body=this.parseStatement("for"),this.exitScope(),this.labels.pop(),this.finishNode(e,r?"ForInStatement":"ForOfStatement")};ee.parseVar=function(e,t,r,n){for(e.declarations=[],e.kind=r;;){var i=this.startNode();if(this.parseVarId(i,r),this.eat(f.eq)?i.init=this.parseMaybeAssign(t):!n&&r==="const"&&!(this.type===f._in||this.options.ecmaVersion>=6&&this.isContextual("of"))?this.unexpected():!n&&(r==="using"||r==="await using")&&this.options.ecmaVersion>=17&&this.type!==f._in&&!this.isContextual("of")?this.raise(this.lastTokEnd,"Missing initializer in "+r+" declaration"):!n&&i.id.type!=="Identifier"&&!(t&&(this.type===f._in||this.isContextual("of")))?this.raise(this.lastTokEnd,"Complex binding patterns require an initialization value"):i.init=null,e.declarations.push(this.finishNode(i,"VariableDeclarator")),!this.eat(f.comma))break}return e};ee.parseVarId=function(e,t){e.id=t==="using"||t==="await using"?this.parseIdent():this.parseBindingAtom(),this.checkLValPattern(e.id,t==="var"?na:kr,!1)};Gn=1,Ys=2,Ll=4;ee.parseFunction=function(e,t,r,n,i){this.initFunction(e),(this.options.ecmaVersion>=9||this.options.ecmaVersion>=6&&!n)&&(this.type===f.star&&t&Ys&&this.unexpected(),e.generator=this.eat(f.star)),this.options.ecmaVersion>=8&&(e.async=!!n),t&Gn&&(e.id=t&Ll&&this.type!==f.name?null:this.parseIdent(),e.id&&!(t&Ys)&&this.checkLValSimple(e.id,this.strict||e.generator||e.async?this.treatFunctionsAsVar?na:kr:Ol));var s=this.yieldPos,o=this.awaitPos,a=this.awaitIdentPos;return this.yieldPos=0,this.awaitPos=0,this.awaitIdentPos=0,this.enterScope(ra(e.async,e.generator)),t&Gn||(e.id=this.type===f.name?this.parseIdent():null),this.parseFunctionParams(e),this.parseFunctionBody(e,r,!1,i),this.yieldPos=s,this.awaitPos=o,this.awaitIdentPos=a,this.finishNode(e,t&Gn?"FunctionDeclaration":"FunctionExpression")};ee.parseFunctionParams=function(e){this.expect(f.parenL),e.params=this.parseBindingList(f.parenR,!1,this.options.ecmaVersion>=8),this.checkYieldAwaitInDefaultParams()};ee.parseClass=function(e,t){this.next();var r=this.strict;this.strict=!0,this.parseClassId(e,t),this.parseClassSuper(e);var n=this.enterClassBody(),i=this.startNode(),s=!1;for(i.body=[],this.expect(f.braceL);this.type!==f.braceR;){var o=this.parseClassElement(e.superClass!==null);o&&(i.body.push(o),o.type==="MethodDefinition"&&o.kind==="constructor"?(s&&this.raiseRecoverable(o.start,"Duplicate constructor in the same class"),s=!0):o.key&&o.key.type==="PrivateIdentifier"&&vf(n,o)&&this.raiseRecoverable(o.key.start,"Identifier '#"+o.key.name+"' has already been declared"))}return this.strict=r,this.next(),e.body=this.finishNode(i,"ClassBody"),this.exitClassBody(),this.finishNode(e,t?"ClassDeclaration":"ClassExpression")};ee.parseClassElement=function(e){if(this.eat(f.semi))return null;var t=this.options.ecmaVersion,r=this.startNode(),n="",i=!1,s=!1,o="method",a=!1;if(this.eatContextual("static")){if(t>=13&&this.eat(f.braceL))return this.parseClassStaticBlock(r),r;this.isClassElementNameStart()||this.type===f.star?a=!0:n="static"}if(r.static=a,!n&&t>=8&&this.eatContextual("async")&&((this.isClassElementNameStart()||this.type===f.star)&&!this.canInsertSemicolon()?s=!0:n="async"),!n&&(t>=9||!s)&&this.eat(f.star)&&(i=!0),!n&&!s&&!i){var l=this.value;(this.eatContextual("get")||this.eatContextual("set"))&&(this.isClassElementNameStart()?o=l:n=l)}if(n?(r.computed=!1,r.key=this.startNodeAt(this.lastTokStart,this.lastTokStartLoc),r.key.name=n,this.finishNode(r.key,"Identifier")):this.parseClassElementName(r),t<13||this.type===f.parenL||o!=="method"||i||s){var u=!r.static&&Ni(r,"constructor"),c=u&&e;u&&o!=="method"&&this.raise(r.key.start,"Constructor can't have get/set modifier"),r.kind=u?"constructor":o,this.parseClassMethod(r,i,s,c)}else this.parseClassField(r);return r};ee.isClassElementNameStart=function(){return this.type===f.name||this.type===f.privateId||this.type===f.num||this.type===f.string||this.type===f.bracketL||this.type.keyword};ee.parseClassElementName=function(e){this.type===f.privateId?(this.value==="constructor"&&this.raise(this.start,"Classes can't have an element named '#constructor'"),e.computed=!1,e.key=this.parsePrivateIdent()):this.parsePropertyName(e)};ee.parseClassMethod=function(e,t,r,n){var i=e.key;e.kind==="constructor"?(t&&this.raise(i.start,"Constructor can't be a generator"),r&&this.raise(i.start,"Constructor can't be an async method")):e.static&&Ni(e,"prototype")&&this.raise(i.start,"Classes may not have a static property named prototype");var s=e.value=this.parseMethod(t,r,n);return e.kind==="get"&&s.params.length!==0&&this.raiseRecoverable(s.start,"getter should have no params"),e.kind==="set"&&s.params.length!==1&&this.raiseRecoverable(s.start,"setter should have exactly one param"),e.kind==="set"&&s.params[0].type==="RestElement"&&this.raiseRecoverable(s.params[0].start,"Setter cannot use rest params"),this.finishNode(e,"MethodDefinition")};ee.parseClassField=function(e){return Ni(e,"constructor")?this.raise(e.key.start,"Classes can't have a field named 'constructor'"):e.static&&Ni(e,"prototype")&&this.raise(e.key.start,"Classes can't have a static field named 'prototype'"),this.eat(f.eq)?(this.enterScope(Qn|ji),e.value=this.parseMaybeAssign(),this.exitScope()):e.value=null,this.semicolon(),this.finishNode(e,"PropertyDefinition")};ee.parseClassStaticBlock=function(e){e.body=[];var t=this.labels;for(this.labels=[],this.enterScope(Xr|ji);this.type!==f.braceR;){var r=this.parseStatement(null);e.body.push(r)}return this.next(),this.exitScope(),this.labels=t,this.finishNode(e,"StaticBlock")};ee.parseClassId=function(e,t){this.type===f.name?(e.id=this.parseIdent(),t&&this.checkLValSimple(e.id,kr,!1)):(t===!0&&this.unexpected(),e.id=null)};ee.parseClassSuper=function(e){e.superClass=this.eat(f._extends)?this.parseExprSubscripts(null,!1):null};ee.enterClassBody=function(){var e={declared:Object.create(null),used:[]};return this.privateNameStack.push(e),e.declared};ee.exitClassBody=function(){var e=this.privateNameStack.pop(),t=e.declared,r=e.used;if(this.options.checkPrivateFields)for(var n=this.privateNameStack.length,i=n===0?null:this.privateNameStack[n-1],s=0;s<r.length;++s){var o=r[s];gn(t,o.name)||(i?i.used.push(o):this.raiseRecoverable(o.start,"Private field '#"+o.name+"' must be declared in an enclosing class"))}};ee.parseExportAllDeclaration=function(e,t){return this.options.ecmaVersion>=11&&(this.eatContextual("as")?(e.exported=this.parseModuleExportName(),this.checkExport(t,e.exported,this.lastTokStart)):e.exported=null),this.expectContextual("from"),this.type!==f.string&&this.unexpected(),e.source=this.parseExprAtom(),this.options.ecmaVersion>=16&&(e.attributes=this.parseWithClause()),this.semicolon(),this.finishNode(e,"ExportAllDeclaration")};ee.parseExport=function(e,t){if(this.next(),this.eat(f.star))return this.parseExportAllDeclaration(e,t);if(this.eat(f._default))return this.checkExport(t,"default",this.lastTokStart),e.declaration=this.parseExportDefaultDeclaration(),this.finishNode(e,"ExportDefaultDeclaration");if(this.shouldParseExportStatement())e.declaration=this.parseExportDeclaration(e),e.declaration.type==="VariableDeclaration"?this.checkVariableExport(t,e.declaration.declarations):this.checkExport(t,e.declaration.id,e.declaration.id.start),e.specifiers=[],e.source=null,this.options.ecmaVersion>=16&&(e.attributes=[]);else{if(e.declaration=null,e.specifiers=this.parseExportSpecifiers(t),this.eatContextual("from"))this.type!==f.string&&this.unexpected(),e.source=this.parseExprAtom(),this.options.ecmaVersion>=16&&(e.attributes=this.parseWithClause());else{for(var r=0,n=e.specifiers;r<n.length;r+=1){var i=n[r];this.checkUnreserved(i.local),this.checkLocalExport(i.local),i.local.type==="Literal"&&this.raise(i.local.start,"A string literal cannot be used as an exported binding without `from`.")}e.source=null,this.options.ecmaVersion>=16&&(e.attributes=[])}this.semicolon()}return this.finishNode(e,"ExportNamedDeclaration")};ee.parseExportDeclaration=function(e){return this.parseStatement(null)};ee.parseExportDefaultDeclaration=function(){var e;if(this.type===f._function||(e=this.isAsyncFunction())){var t=this.startNode();return this.next(),e&&this.next(),this.parseFunction(t,Gn|Ll,!1,e)}else if(this.type===f._class){var r=this.startNode();return this.parseClass(r,"nullableID")}else{var n=this.parseMaybeAssign();return this.semicolon(),n}};ee.checkExport=function(e,t,r){e&&(typeof t!="string"&&(t=t.type==="Identifier"?t.name:t.value),gn(e,t)&&this.raiseRecoverable(r,"Duplicate export '"+t+"'"),e[t]=!0)};ee.checkPatternExport=function(e,t){var r=t.type;if(r==="Identifier")this.checkExport(e,t,t.start);else if(r==="ObjectPattern")for(var n=0,i=t.properties;n<i.length;n+=1){var s=i[n];this.checkPatternExport(e,s)}else if(r==="ArrayPattern")for(var o=0,a=t.elements;o<a.length;o+=1){var l=a[o];l&&this.checkPatternExport(e,l)}else r==="Property"?this.checkPatternExport(e,t.value):r==="AssignmentPattern"?this.checkPatternExport(e,t.left):r==="RestElement"&&this.checkPatternExport(e,t.argument)};ee.checkVariableExport=function(e,t){if(e)for(var r=0,n=t;r<n.length;r+=1){var i=n[r];this.checkPatternExport(e,i.id)}};ee.shouldParseExportStatement=function(){return this.type.keyword==="var"||this.type.keyword==="const"||this.type.keyword==="class"||this.type.keyword==="function"||this.isLet()||this.isAsyncFunction()};ee.parseExportSpecifier=function(e){var t=this.startNode();return t.local=this.parseModuleExportName(),t.exported=this.eatContextual("as")?this.parseModuleExportName():t.local,this.checkExport(e,t.exported,t.exported.start),this.finishNode(t,"ExportSpecifier")};ee.parseExportSpecifiers=function(e){var t=[],r=!0;for(this.expect(f.braceL);!this.eat(f.braceR);){if(r)r=!1;else if(this.expect(f.comma),this.afterTrailingComma(f.braceR))break;t.push(this.parseExportSpecifier(e))}return t};ee.parseImport=function(e){return this.next(),this.type===f.string?(e.specifiers=xf,e.source=this.parseExprAtom()):(e.specifiers=this.parseImportSpecifiers(),this.expectContextual("from"),e.source=this.type===f.string?this.parseExprAtom():this.unexpected()),this.options.ecmaVersion>=16&&(e.attributes=this.parseWithClause()),this.semicolon(),this.finishNode(e,"ImportDeclaration")};ee.parseImportSpecifier=function(){var e=this.startNode();return e.imported=this.parseModuleExportName(),this.eatContextual("as")?e.local=this.parseIdent():(this.checkUnreserved(e.imported),e.local=e.imported),this.checkLValSimple(e.local,kr),this.finishNode(e,"ImportSpecifier")};ee.parseImportDefaultSpecifier=function(){var e=this.startNode();return e.local=this.parseIdent(),this.checkLValSimple(e.local,kr),this.finishNode(e,"ImportDefaultSpecifier")};ee.parseImportNamespaceSpecifier=function(){var e=this.startNode();return this.next(),this.expectContextual("as"),e.local=this.parseIdent(),this.checkLValSimple(e.local,kr),this.finishNode(e,"ImportNamespaceSpecifier")};ee.parseImportSpecifiers=function(){var e=[],t=!0;if(this.type===f.name&&(e.push(this.parseImportDefaultSpecifier()),!this.eat(f.comma)))return e;if(this.type===f.star)return e.push(this.parseImportNamespaceSpecifier()),e;for(this.expect(f.braceL);!this.eat(f.braceR);){if(t)t=!1;else if(this.expect(f.comma),this.afterTrailingComma(f.braceR))break;e.push(this.parseImportSpecifier())}return e};ee.parseWithClause=function(){var e=[];if(!this.eat(f._with))return e;this.expect(f.braceL);for(var t={},r=!0;!this.eat(f.braceR);){if(r)r=!1;else if(this.expect(f.comma),this.afterTrailingComma(f.braceR))break;var n=this.parseImportAttribute(),i=n.key.type==="Identifier"?n.key.name:n.key.value;gn(t,i)&&this.raiseRecoverable(n.key.start,"Duplicate attribute key '"+i+"'"),t[i]=!0,e.push(n)}return e};ee.parseImportAttribute=function(){var e=this.startNode();return e.key=this.type===f.string?this.parseExprAtom():this.parseIdent(this.options.allowReserved!=="never"),this.expect(f.colon),this.type!==f.string&&this.unexpected(),e.value=this.parseExprAtom(),this.finishNode(e,"ImportAttribute")};ee.parseModuleExportName=function(){if(this.options.ecmaVersion>=13&&this.type===f.string){var e=this.parseLiteral(this.value);return ff.test(e.value)&&this.raise(e.start,"An export name cannot include a lone surrogate."),e}return this.parseIdent(!0)};ee.adaptDirectivePrologue=function(e){for(var t=0;t<e.length&&this.isDirectiveCandidate(e[t]);++t)e[t].directive=e[t].expression.raw.slice(1,-1)};ee.isDirectiveCandidate=function(e){return this.options.ecmaVersion>=5&&e.type==="ExpressionStatement"&&e.expression.type==="Literal"&&typeof e.expression.value=="string"&&(this.input[e.start]==='"'||this.input[e.start]==="'")};Gt=yt.prototype;Gt.toAssignable=function(e,t,r){if(this.options.ecmaVersion>=6&&e)switch(e.type){case"Identifier":this.inAsync&&e.name==="await"&&this.raise(e.start,"Cannot use 'await' as identifier inside an async function");break;case"ObjectPattern":case"ArrayPattern":case"AssignmentPattern":case"RestElement":break;case"ObjectExpression":e.type="ObjectPattern",r&&this.checkPatternErrors(r,!0);for(var n=0,i=e.properties;n<i.length;n+=1){var s=i[n];this.toAssignable(s,t),s.type==="RestElement"&&(s.argument.type==="ArrayPattern"||s.argument.type==="ObjectPattern")&&this.raise(s.argument.start,"Unexpected token")}break;case"Property":e.kind!=="init"&&this.raise(e.key.start,"Object pattern can't contain getter or setter"),this.toAssignable(e.value,t);break;case"ArrayExpression":e.type="ArrayPattern",r&&this.checkPatternErrors(r,!0),this.toAssignableList(e.elements,t);break;case"SpreadElement":e.type="RestElement",this.toAssignable(e.argument,t),e.argument.type==="AssignmentPattern"&&this.raise(e.argument.start,"Rest elements cannot have a default value");break;case"AssignmentExpression":e.operator!=="="&&this.raise(e.left.end,"Only '=' operator can be used for specifying default value."),e.type="AssignmentPattern",delete e.operator,this.toAssignable(e.left,t);break;case"ParenthesizedExpression":this.toAssignable(e.expression,t,r);break;case"ChainExpression":this.raiseRecoverable(e.start,"Optional chaining cannot appear in left-hand side");break;case"MemberExpression":if(!t)break;default:this.raise(e.start,"Assigning to rvalue")}else r&&this.checkPatternErrors(r,!0);return e};Gt.toAssignableList=function(e,t){for(var r=e.length,n=0;n<r;n++){var i=e[n];i&&this.toAssignable(i,t)}if(r){var s=e[r-1];this.options.ecmaVersion===6&&t&&s&&s.type==="RestElement"&&s.argument.type!=="Identifier"&&this.unexpected(s.argument.start)}return e};Gt.parseSpread=function(e){var t=this.startNode();return this.next(),t.argument=this.parseMaybeAssign(!1,e),this.finishNode(t,"SpreadElement")};Gt.parseRestBinding=function(){var e=this.startNode();return this.next(),this.options.ecmaVersion===6&&this.type!==f.name&&this.unexpected(),e.argument=this.parseBindingAtom(),this.finishNode(e,"RestElement")};Gt.parseBindingAtom=function(){if(this.options.ecmaVersion>=6)switch(this.type){case f.bracketL:var e=this.startNode();return this.next(),e.elements=this.parseBindingList(f.bracketR,!0,!0),this.finishNode(e,"ArrayPattern");case f.braceL:return this.parseObj(!0)}return this.parseIdent()};Gt.parseBindingList=function(e,t,r,n){for(var i=[],s=!0;!this.eat(e);)if(s?s=!1:this.expect(f.comma),t&&this.type===f.comma)i.push(null);else{if(r&&this.afterTrailingComma(e))break;if(this.type===f.ellipsis){var o=this.parseRestBinding();this.parseBindingListItem(o),i.push(o),this.type===f.comma&&this.raiseRecoverable(this.start,"Comma is not permitted after the rest element"),this.expect(e);break}else i.push(this.parseAssignableListItem(n))}return i};Gt.parseAssignableListItem=function(e){var t=this.parseMaybeDefault(this.start,this.startLoc);return this.parseBindingListItem(t),t};Gt.parseBindingListItem=function(e){return e};Gt.parseMaybeDefault=function(e,t,r){if(r=r||this.parseBindingAtom(),this.options.ecmaVersion<6||!this.eat(f.eq))return r;var n=this.startNodeAt(e,t);return n.left=r,n.right=this.parseMaybeAssign(),this.finishNode(n,"AssignmentPattern")};Gt.checkLValSimple=function(e,t,r){t===void 0&&(t=Bi);var n=t!==Bi;switch(e.type){case"Identifier":this.strict&&this.reservedWordsStrictBind.test(e.name)&&this.raiseRecoverable(e.start,(n?"Binding ":"Assigning to ")+e.name+" in strict mode"),n&&(t===kr&&e.name==="let"&&this.raiseRecoverable(e.start,"let is disallowed as a lexically bound name"),r&&(gn(r,e.name)&&this.raiseRecoverable(e.start,"Argument name clash"),r[e.name]=!0),t!==Nl&&this.declareName(e.name,t,e.start));break;case"ChainExpression":this.raiseRecoverable(e.start,"Optional chaining cannot appear in left-hand side");break;case"MemberExpression":n&&this.raiseRecoverable(e.start,"Binding member expression");break;case"ParenthesizedExpression":return n&&this.raiseRecoverable(e.start,"Binding parenthesized expression"),this.checkLValSimple(e.expression,t,r);default:this.raise(e.start,(n?"Binding":"Assigning to")+" rvalue")}};Gt.checkLValPattern=function(e,t,r){switch(t===void 0&&(t=Bi),e.type){case"ObjectPattern":for(var n=0,i=e.properties;n<i.length;n+=1){var s=i[n];this.checkLValInnerPattern(s,t,r)}break;case"ArrayPattern":for(var o=0,a=e.elements;o<a.length;o+=1){var l=a[o];l&&this.checkLValInnerPattern(l,t,r)}break;default:this.checkLValSimple(e,t,r)}};Gt.checkLValInnerPattern=function(e,t,r){switch(t===void 0&&(t=Bi),e.type){case"Property":this.checkLValInnerPattern(e.value,t,r);break;case"AssignmentPattern":this.checkLValPattern(e.left,t,r);break;case"RestElement":this.checkLValPattern(e.argument,t,r);break;default:this.checkLValPattern(e,t,r)}};er=function(e,t,r,n,i){this.token=e,this.isExpr=!!t,this.preserveSpace=!!r,this.override=n,this.generator=!!i},st={b_stat:new er("{",!1),b_expr:new er("{",!0),b_tmpl:new er("${",!1),p_stat:new er("(",!1),p_expr:new er("(",!0),q_tmpl:new er("`",!0,!0,function(e){return e.tryReadTemplateToken()}),f_stat:new er("function",!1),f_expr:new er("function",!0),f_expr_gen:new er("function",!0,!1,null,!0),f_gen:new er("function",!1,!1,null,!0)},yn=yt.prototype;yn.initialContext=function(){return[st.b_stat]};yn.curContext=function(){return this.context[this.context.length-1]};yn.braceIsBlock=function(e){var t=this.curContext();return t===st.f_expr||t===st.f_stat?!0:e===f.colon&&(t===st.b_stat||t===st.b_expr)?!t.isExpr:e===f._return||e===f.name&&this.exprAllowed?Pt.test(this.input.slice(this.lastTokEnd,this.start)):e===f._else||e===f.semi||e===f.eof||e===f.parenR||e===f.arrow?!0:e===f.braceL?t===st.b_stat:e===f._var||e===f._const||e===f.name?!1:!this.exprAllowed};yn.inGeneratorContext=function(){for(var e=this.context.length-1;e>=1;e--){var t=this.context[e];if(t.token==="function")return t.generator}return!1};yn.updateContext=function(e){var t,r=this.type;r.keyword&&e===f.dot?this.exprAllowed=!1:(t=r.updateContext)?t.call(this,e):this.exprAllowed=r.beforeExpr};yn.overrideContext=function(e){this.curContext()!==e&&(this.context[this.context.length-1]=e)};f.parenR.updateContext=f.braceR.updateContext=function(){if(this.context.length===1){this.exprAllowed=!0;return}var e=this.context.pop();e===st.b_stat&&this.curContext().token==="function"&&(e=this.context.pop()),this.exprAllowed=!e.isExpr};f.braceL.updateContext=function(e){this.context.push(this.braceIsBlock(e)?st.b_stat:st.b_expr),this.exprAllowed=!0};f.dollarBraceL.updateContext=function(){this.context.push(st.b_tmpl),this.exprAllowed=!0};f.parenL.updateContext=function(e){var t=e===f._if||e===f._for||e===f._with||e===f._while;this.context.push(t?st.p_stat:st.p_expr),this.exprAllowed=!0};f.incDec.updateContext=function(){};f._function.updateContext=f._class.updateContext=function(e){e.beforeExpr&&e!==f._else&&!(e===f.semi&&this.curContext()!==st.p_stat)&&!(e===f._return&&Pt.test(this.input.slice(this.lastTokEnd,this.start)))&&!((e===f.colon||e===f.braceL)&&this.curContext()===st.b_stat)?this.context.push(st.f_expr):this.context.push(st.f_stat),this.exprAllowed=!1};f.colon.updateContext=function(){this.curContext().token==="function"&&this.context.pop(),this.exprAllowed=!0};f.backQuote.updateContext=function(){this.curContext()===st.q_tmpl?this.context.pop():this.context.push(st.q_tmpl),this.exprAllowed=!1};f.star.updateContext=function(e){if(e===f._function){var t=this.context.length-1;this.context[t]===st.f_expr?this.context[t]=st.f_expr_gen:this.context[t]=st.f_gen}this.exprAllowed=!0};f.name.updateContext=function(e){var t=!1;this.options.ecmaVersion>=6&&e!==f.dot&&(this.value==="of"&&!this.exprAllowed||this.value==="yield"&&this.inGeneratorContext())&&(t=!0),this.exprAllowed=t};ve=yt.prototype;ve.checkPropClash=function(e,t,r){if(!(this.options.ecmaVersion>=9&&e.type==="SpreadElement")&&!(this.options.ecmaVersion>=6&&(e.computed||e.method||e.shorthand))){var n=e.key,i;switch(n.type){case"Identifier":i=n.name;break;case"Literal":i=String(n.value);break;default:return}var s=e.kind;if(this.options.ecmaVersion>=6){i==="__proto__"&&s==="init"&&(t.proto&&(r?r.doubleProto<0&&(r.doubleProto=n.start):this.raiseRecoverable(n.start,"Redefinition of __proto__ property")),t.proto=!0);return}i="$"+i;var o=t[i];if(o){var a;s==="init"?a=this.strict&&o.init||o.get||o.set:a=o.init||o[s],a&&this.raiseRecoverable(n.start,"Redefinition of property")}else o=t[i]={init:!1,get:!1,set:!1};o[s]=!0}};ve.parseExpression=function(e,t){var r=this.start,n=this.startLoc,i=this.parseMaybeAssign(e,t);if(this.type===f.comma){var s=this.startNodeAt(r,n);for(s.expressions=[i];this.eat(f.comma);)s.expressions.push(this.parseMaybeAssign(e,t));return this.finishNode(s,"SequenceExpression")}return i};ve.parseMaybeAssign=function(e,t,r){if(this.isContextual("yield")){if(this.inGenerator)return this.parseYield(e);this.exprAllowed=!1}var n=!1,i=-1,s=-1,o=-1;t?(i=t.parenthesizedAssign,s=t.trailingComma,o=t.doubleProto,t.parenthesizedAssign=t.trailingComma=-1):(t=new Ui,n=!0);var a=this.start,l=this.startLoc;(this.type===f.parenL||this.type===f.name)&&(this.potentialArrowAt=this.start,this.potentialArrowInForAwait=e==="await");var u=this.parseMaybeConditional(e,t);if(r&&(u=r.call(this,u,a,l)),this.type.isAssign){var c=this.startNodeAt(a,l);return c.operator=this.value,this.type===f.eq&&(u=this.toAssignable(u,!1,t)),n||(t.parenthesizedAssign=t.trailingComma=t.doubleProto=-1),t.shorthandAssign>=u.start&&(t.shorthandAssign=-1),this.type===f.eq?this.checkLValPattern(u):this.checkLValSimple(u),c.left=u,this.next(),c.right=this.parseMaybeAssign(e),o>-1&&(t.doubleProto=o),this.finishNode(c,"AssignmentExpression")}else n&&this.checkExpressionErrors(t,!0);return i>-1&&(t.parenthesizedAssign=i),s>-1&&(t.trailingComma=s),u};ve.parseMaybeConditional=function(e,t){var r=this.start,n=this.startLoc,i=this.parseExprOps(e,t);if(this.checkExpressionErrors(t))return i;if(this.eat(f.question)){var s=this.startNodeAt(r,n);return s.test=i,s.consequent=this.parseMaybeAssign(),this.expect(f.colon),s.alternate=this.parseMaybeAssign(e),this.finishNode(s,"ConditionalExpression")}return i};ve.parseExprOps=function(e,t){var r=this.start,n=this.startLoc,i=this.parseMaybeUnary(t,!1,!1,e);return this.checkExpressionErrors(t)||i.start===r&&i.type==="ArrowFunctionExpression"?i:this.parseExprOp(i,r,n,-1,e)};ve.parseExprOp=function(e,t,r,n,i){var s=this.type.binop;if(s!=null&&(!i||this.type!==f._in)&&s>n){var o=this.type===f.logicalOR||this.type===f.logicalAND,a=this.type===f.coalesce;a&&(s=f.logicalAND.binop);var l=this.value;this.next();var u=this.start,c=this.startLoc,h=this.parseExprOp(this.parseMaybeUnary(null,!1,!1,i),u,c,s,i),g=this.buildBinary(t,r,e,h,l,o||a);return(o&&this.type===f.coalesce||a&&(this.type===f.logicalOR||this.type===f.logicalAND))&&this.raiseRecoverable(this.start,"Logical expressions and coalesce expressions cannot be mixed. Wrap either by parentheses"),this.parseExprOp(g,t,r,n,i)}return e};ve.buildBinary=function(e,t,r,n,i,s){n.type==="PrivateIdentifier"&&this.raise(n.start,"Private identifier can only be left side of binary expression");var o=this.startNodeAt(e,t);return o.left=r,o.operator=i,o.right=n,this.finishNode(o,s?"LogicalExpression":"BinaryExpression")};ve.parseMaybeUnary=function(e,t,r,n){var i=this.start,s=this.startLoc,o;if(this.isContextual("await")&&this.canAwait)o=this.parseAwait(n),t=!0;else if(this.type.prefix){var a=this.startNode(),l=this.type===f.incDec;a.operator=this.value,a.prefix=!0,this.next(),a.argument=this.parseMaybeUnary(null,!0,l,n),this.checkExpressionErrors(e,!0),l?this.checkLValSimple(a.argument):this.strict&&a.operator==="delete"&&Ml(a.argument)?this.raiseRecoverable(a.start,"Deleting local variable in strict mode"):a.operator==="delete"&&Xs(a.argument)?this.raiseRecoverable(a.start,"Private fields can not be deleted"):t=!0,o=this.finishNode(a,l?"UpdateExpression":"UnaryExpression")}else if(!t&&this.type===f.privateId)(n||this.privateNameStack.length===0)&&this.options.checkPrivateFields&&this.unexpected(),o=this.parsePrivateIdent(),this.type!==f._in&&this.unexpected();else{if(o=this.parseExprSubscripts(e,n),this.checkExpressionErrors(e))return o;for(;this.type.postfix&&!this.canInsertSemicolon();){var u=this.startNodeAt(i,s);u.operator=this.value,u.prefix=!1,u.argument=o,this.checkLValSimple(o),this.next(),o=this.finishNode(u,"UpdateExpression")}}if(!r&&this.eat(f.starstar))if(t)this.unexpected(this.lastTokStart);else return this.buildBinary(i,s,o,this.parseMaybeUnary(null,!1,!1,n),"**",!1);else return o};ve.parseExprSubscripts=function(e,t){var r=this.start,n=this.startLoc,i=this.parseExprAtom(e,t);if(i.type==="ArrowFunctionExpression"&&this.input.slice(this.lastTokStart,this.lastTokEnd)!==")")return i;var s=this.parseSubscripts(i,r,n,!1,t);return e&&s.type==="MemberExpression"&&(e.parenthesizedAssign>=s.start&&(e.parenthesizedAssign=-1),e.parenthesizedBind>=s.start&&(e.parenthesizedBind=-1),e.trailingComma>=s.start&&(e.trailingComma=-1)),s};ve.parseSubscripts=function(e,t,r,n,i){for(var s=this.options.ecmaVersion>=8&&e.type==="Identifier"&&e.name==="async"&&this.lastTokEnd===e.end&&!this.canInsertSemicolon()&&e.end-e.start===5&&this.potentialArrowAt===e.start,o=!1;;){var a=this.parseSubscript(e,t,r,n,s,o,i);if(a.optional&&(o=!0),a===e||a.type==="ArrowFunctionExpression"){if(o){var l=this.startNodeAt(t,r);l.expression=a,a=this.finishNode(l,"ChainExpression")}return a}e=a}};ve.shouldParseAsyncArrow=function(){return!this.canInsertSemicolon()&&this.eat(f.arrow)};ve.parseSubscriptAsyncArrow=function(e,t,r,n){return this.parseArrowExpression(this.startNodeAt(e,t),r,!0,n)};ve.parseSubscript=function(e,t,r,n,i,s,o){var a=this.options.ecmaVersion>=11,l=a&&this.eat(f.questionDot);n&&l&&this.raise(this.lastTokStart,"Optional chaining cannot appear in the callee of new expressions");var u=this.eat(f.bracketL);if(u||l&&this.type!==f.parenL&&this.type!==f.backQuote||this.eat(f.dot)){var c=this.startNodeAt(t,r);c.object=e,u?(c.property=this.parseExpression(),this.expect(f.bracketR)):this.type===f.privateId&&e.type!=="Super"?c.property=this.parsePrivateIdent():c.property=this.parseIdent(this.options.allowReserved!=="never"),c.computed=!!u,a&&(c.optional=l),e=this.finishNode(c,"MemberExpression")}else if(!n&&this.eat(f.parenL)){var h=new Ui,g=this.yieldPos,m=this.awaitPos,d=this.awaitIdentPos;this.yieldPos=0,this.awaitPos=0,this.awaitIdentPos=0;var C=this.parseExprList(f.parenR,this.options.ecmaVersion>=8,!1,h);if(i&&!l&&this.shouldParseAsyncArrow())return this.checkPatternErrors(h,!1),this.checkYieldAwaitInDefaultParams(),this.awaitIdentPos>0&&this.raise(this.awaitIdentPos,"Cannot use 'await' as identifier inside an async function"),this.yieldPos=g,this.awaitPos=m,this.awaitIdentPos=d,this.parseSubscriptAsyncArrow(t,r,C,o);this.checkExpressionErrors(h,!0),this.yieldPos=g||this.yieldPos,this.awaitPos=m||this.awaitPos,this.awaitIdentPos=d||this.awaitIdentPos;var b=this.startNodeAt(t,r);b.callee=e,b.arguments=C,a&&(b.optional=l),e=this.finishNode(b,"CallExpression")}else if(this.type===f.backQuote){(l||s)&&this.raise(this.start,"Optional chaining cannot appear in the tag of tagged template expressions");var _=this.startNodeAt(t,r);_.tag=e,_.quasi=this.parseTemplate({isTagged:!0}),e=this.finishNode(_,"TaggedTemplateExpression")}return e};ve.parseExprAtom=function(e,t,r){this.type===f.slash&&this.readRegexp();var n,i=this.potentialArrowAt===this.start;switch(this.type){case f._super:return this.allowSuper||this.raise(this.start,"'super' keyword outside a method"),n=this.startNode(),this.next(),this.type===f.parenL&&!this.allowDirectSuper&&this.raise(n.start,"super() call outside constructor of a subclass"),this.type!==f.dot&&this.type!==f.bracketL&&this.type!==f.parenL&&this.unexpected(),this.finishNode(n,"Super");case f._this:return n=this.startNode(),this.next(),this.finishNode(n,"ThisExpression");case f.name:var s=this.start,o=this.startLoc,a=this.containsEsc,l=this.parseIdent(!1);if(this.options.ecmaVersion>=8&&!a&&l.name==="async"&&!this.canInsertSemicolon()&&this.eat(f._function))return this.overrideContext(st.f_expr),this.parseFunction(this.startNodeAt(s,o),0,!1,!0,t);if(i&&!this.canInsertSemicolon()){if(this.eat(f.arrow))return this.parseArrowExpression(this.startNodeAt(s,o),[l],!1,t);if(this.options.ecmaVersion>=8&&l.name==="async"&&this.type===f.name&&!a&&(!this.potentialArrowInForAwait||this.value!=="of"||this.containsEsc))return l=this.parseIdent(!1),(this.canInsertSemicolon()||!this.eat(f.arrow))&&this.unexpected(),this.parseArrowExpression(this.startNodeAt(s,o),[l],!0,t)}return l;case f.regexp:var u=this.value;return n=this.parseLiteral(u.value),n.regex={pattern:u.pattern,flags:u.flags},n;case f.num:case f.string:return this.parseLiteral(this.value);case f._null:case f._true:case f._false:return n=this.startNode(),n.value=this.type===f._null?null:this.type===f._true,n.raw=this.type.keyword,this.next(),this.finishNode(n,"Literal");case f.parenL:var c=this.start,h=this.parseParenAndDistinguishExpression(i,t);return e&&(e.parenthesizedAssign<0&&!this.isSimpleAssignTarget(h)&&(e.parenthesizedAssign=c),e.parenthesizedBind<0&&(e.parenthesizedBind=c)),h;case f.bracketL:return n=this.startNode(),this.next(),n.elements=this.parseExprList(f.bracketR,!0,!0,e),this.finishNode(n,"ArrayExpression");case f.braceL:return this.overrideContext(st.b_expr),this.parseObj(!1,e);case f._function:return n=this.startNode(),this.next(),this.parseFunction(n,0);case f._class:return this.parseClass(this.startNode(),!1);case f._new:return this.parseNew();case f.backQuote:return this.parseTemplate();case f._import:return this.options.ecmaVersion>=11?this.parseExprImport(r):this.unexpected();default:return this.parseExprAtomDefault()}};ve.parseExprAtomDefault=function(){this.unexpected()};ve.parseExprImport=function(e){var t=this.startNode();if(this.containsEsc&&this.raiseRecoverable(this.start,"Escape sequence in keyword import"),this.next(),this.type===f.parenL&&!e)return this.parseDynamicImport(t);if(this.type===f.dot){var r=this.startNodeAt(t.start,t.loc&&t.loc.start);return r.name="import",t.meta=this.finishNode(r,"Identifier"),this.parseImportMeta(t)}else this.unexpected()};ve.parseDynamicImport=function(e){if(this.next(),e.source=this.parseMaybeAssign(),this.options.ecmaVersion>=16)this.eat(f.parenR)?e.options=null:(this.expect(f.comma),this.afterTrailingComma(f.parenR)?e.options=null:(e.options=this.parseMaybeAssign(),this.eat(f.parenR)||(this.expect(f.comma),this.afterTrailingComma(f.parenR)||this.unexpected())));else if(!this.eat(f.parenR)){var t=this.start;this.eat(f.comma)&&this.eat(f.parenR)?this.raiseRecoverable(t,"Trailing comma is not allowed in import()"):this.unexpected(t)}return this.finishNode(e,"ImportExpression")};ve.parseImportMeta=function(e){this.next();var t=this.containsEsc;return e.property=this.parseIdent(!0),e.property.name!=="meta"&&this.raiseRecoverable(e.property.start,"The only valid meta property for import is 'import.meta'"),t&&this.raiseRecoverable(e.start,"'import.meta' must not contain escaped characters"),this.options.sourceType!=="module"&&!this.options.allowImportExportEverywhere&&this.raiseRecoverable(e.start,"Cannot use 'import.meta' outside a module"),this.finishNode(e,"MetaProperty")};ve.parseLiteral=function(e){var t=this.startNode();return t.value=e,t.raw=this.input.slice(this.start,this.end),t.raw.charCodeAt(t.raw.length-1)===110&&(t.bigint=t.value!=null?t.value.toString():t.raw.slice(0,-1).replace(/_/g,"")),this.next(),this.finishNode(t,"Literal")};ve.parseParenExpression=function(){this.expect(f.parenL);var e=this.parseExpression();return this.expect(f.parenR),e};ve.shouldParseArrow=function(e){return!this.canInsertSemicolon()};ve.parseParenAndDistinguishExpression=function(e,t){var r=this.start,n=this.startLoc,i,s=this.options.ecmaVersion>=8;if(this.options.ecmaVersion>=6){this.next();var o=this.start,a=this.startLoc,l=[],u=!0,c=!1,h=new Ui,g=this.yieldPos,m=this.awaitPos,d;for(this.yieldPos=0,this.awaitPos=0;this.type!==f.parenR;)if(u?u=!1:this.expect(f.comma),s&&this.afterTrailingComma(f.parenR,!0)){c=!0;break}else if(this.type===f.ellipsis){d=this.start,l.push(this.parseParenItem(this.parseRestBinding())),this.type===f.comma&&this.raiseRecoverable(this.start,"Comma is not permitted after the rest element");break}else l.push(this.parseMaybeAssign(!1,h,this.parseParenItem));var C=this.lastTokEnd,b=this.lastTokEndLoc;if(this.expect(f.parenR),e&&this.shouldParseArrow(l)&&this.eat(f.arrow))return this.checkPatternErrors(h,!1),this.checkYieldAwaitInDefaultParams(),this.yieldPos=g,this.awaitPos=m,this.parseParenArrowList(r,n,l,t);(!l.length||c)&&this.unexpected(this.lastTokStart),d&&this.unexpected(d),this.checkExpressionErrors(h,!0),this.yieldPos=g||this.yieldPos,this.awaitPos=m||this.awaitPos,l.length>1?(i=this.startNodeAt(o,a),i.expressions=l,this.finishNodeAt(i,"SequenceExpression",C,b)):i=l[0]}else i=this.parseParenExpression();if(this.options.preserveParens){var _=this.startNodeAt(r,n);return _.expression=i,this.finishNode(_,"ParenthesizedExpression")}else return i};ve.parseParenItem=function(e){return e};ve.parseParenArrowList=function(e,t,r,n){return this.parseArrowExpression(this.startNodeAt(e,t),r,!1,n)};_f=[];ve.parseNew=function(){this.containsEsc&&this.raiseRecoverable(this.start,"Escape sequence in keyword new");var e=this.startNode();if(this.next(),this.options.ecmaVersion>=6&&this.type===f.dot){var t=this.startNodeAt(e.start,e.loc&&e.loc.start);t.name="new",e.meta=this.finishNode(t,"Identifier"),this.next();var r=this.containsEsc;return e.property=this.parseIdent(!0),e.property.name!=="target"&&this.raiseRecoverable(e.property.start,"The only valid meta property for new is 'new.target'"),r&&this.raiseRecoverable(e.start,"'new.target' must not contain escaped characters"),this.allowNewDotTarget||this.raiseRecoverable(e.start,"'new.target' can only be used in functions and class static block"),this.finishNode(e,"MetaProperty")}var n=this.start,i=this.startLoc;return e.callee=this.parseSubscripts(this.parseExprAtom(null,!1,!0),n,i,!0,!1),this.eat(f.parenL)?e.arguments=this.parseExprList(f.parenR,this.options.ecmaVersion>=8,!1):e.arguments=_f,this.finishNode(e,"NewExpression")};ve.parseTemplateElement=function(e){var t=e.isTagged,r=this.startNode();return this.type===f.invalidTemplate?(t||this.raiseRecoverable(this.start,"Bad escape sequence in untagged template literal"),r.value={raw:this.value.replace(/\r\n?/g,`
`),cooked:null}):r.value={raw:this.input.slice(this.start,this.end).replace(/\r\n?/g,`
`),cooked:this.value},this.next(),r.tail=this.type===f.backQuote,this.finishNode(r,"TemplateElement")};ve.parseTemplate=function(e){e===void 0&&(e={});var t=e.isTagged;t===void 0&&(t=!1);var r=this.startNode();this.next(),r.expressions=[];var n=this.parseTemplateElement({isTagged:t});for(r.quasis=[n];!n.tail;)this.type===f.eof&&this.raise(this.pos,"Unterminated template literal"),this.expect(f.dollarBraceL),r.expressions.push(this.parseExpression()),this.expect(f.braceR),r.quasis.push(n=this.parseTemplateElement({isTagged:t}));return this.next(),this.finishNode(r,"TemplateLiteral")};ve.isAsyncProp=function(e){return!e.computed&&e.key.type==="Identifier"&&e.key.name==="async"&&(this.type===f.name||this.type===f.num||this.type===f.string||this.type===f.bracketL||this.type.keyword||this.options.ecmaVersion>=9&&this.type===f.star)&&!Pt.test(this.input.slice(this.lastTokEnd,this.start))};ve.parseObj=function(e,t){var r=this.startNode(),n=!0,i={};for(r.properties=[],this.next();!this.eat(f.braceR);){if(n)n=!1;else if(this.expect(f.comma),this.options.ecmaVersion>=5&&this.afterTrailingComma(f.braceR))break;var s=this.parseProperty(e,t);e||this.checkPropClash(s,i,t),r.properties.push(s)}return this.finishNode(r,e?"ObjectPattern":"ObjectExpression")};ve.parseProperty=function(e,t){var r=this.startNode(),n,i,s,o;if(this.options.ecmaVersion>=9&&this.eat(f.ellipsis))return e?(r.argument=this.parseIdent(!1),this.type===f.comma&&this.raiseRecoverable(this.start,"Comma is not permitted after the rest element"),this.finishNode(r,"RestElement")):(r.argument=this.parseMaybeAssign(!1,t),this.type===f.comma&&t&&t.trailingComma<0&&(t.trailingComma=this.start),this.finishNode(r,"SpreadElement"));this.options.ecmaVersion>=6&&(r.method=!1,r.shorthand=!1,(e||t)&&(s=this.start,o=this.startLoc),e||(n=this.eat(f.star)));var a=this.containsEsc;return this.parsePropertyName(r),!e&&!a&&this.options.ecmaVersion>=8&&!n&&this.isAsyncProp(r)?(i=!0,n=this.options.ecmaVersion>=9&&this.eat(f.star),this.parsePropertyName(r)):i=!1,this.parsePropertyValue(r,e,n,i,s,o,t,a),this.finishNode(r,"Property")};ve.parseGetterSetter=function(e){var t=e.key.name;this.parsePropertyName(e),e.value=this.parseMethod(!1),e.kind=t;var r=e.kind==="get"?0:1;if(e.value.params.length!==r){var n=e.value.start;e.kind==="get"?this.raiseRecoverable(n,"getter should have no params"):this.raiseRecoverable(n,"setter should have exactly one param")}else e.kind==="set"&&e.value.params[0].type==="RestElement"&&this.raiseRecoverable(e.value.params[0].start,"Setter cannot use rest params")};ve.parsePropertyValue=function(e,t,r,n,i,s,o,a){(r||n)&&this.type===f.colon&&this.unexpected(),this.eat(f.colon)?(e.value=t?this.parseMaybeDefault(this.start,this.startLoc):this.parseMaybeAssign(!1,o),e.kind="init"):this.options.ecmaVersion>=6&&this.type===f.parenL?(t&&this.unexpected(),e.method=!0,e.value=this.parseMethod(r,n),e.kind="init"):!t&&!a&&this.options.ecmaVersion>=5&&!e.computed&&e.key.type==="Identifier"&&(e.key.name==="get"||e.key.name==="set")&&this.type!==f.comma&&this.type!==f.braceR&&this.type!==f.eq?((r||n)&&this.unexpected(),this.parseGetterSetter(e)):this.options.ecmaVersion>=6&&!e.computed&&e.key.type==="Identifier"?((r||n)&&this.unexpected(),this.checkUnreserved(e.key),e.key.name==="await"&&!this.awaitIdentPos&&(this.awaitIdentPos=i),t?e.value=this.parseMaybeDefault(i,s,this.copyNode(e.key)):this.type===f.eq&&o?(o.shorthandAssign<0&&(o.shorthandAssign=this.start),e.value=this.parseMaybeDefault(i,s,this.copyNode(e.key))):e.value=this.copyNode(e.key),e.kind="init",e.shorthand=!0):this.unexpected()};ve.parsePropertyName=function(e){if(this.options.ecmaVersion>=6){if(this.eat(f.bracketL))return e.computed=!0,e.key=this.parseMaybeAssign(),this.expect(f.bracketR),e.key;e.computed=!1}return e.key=this.type===f.num||this.type===f.string?this.parseExprAtom():this.parseIdent(this.options.allowReserved!=="never")};ve.initFunction=function(e){e.id=null,this.options.ecmaVersion>=6&&(e.generator=e.expression=!1),this.options.ecmaVersion>=8&&(e.async=!1)};ve.parseMethod=function(e,t,r){var n=this.startNode(),i=this.yieldPos,s=this.awaitPos,o=this.awaitIdentPos;return this.initFunction(n),this.options.ecmaVersion>=6&&(n.generator=e),this.options.ecmaVersion>=8&&(n.async=!!t),this.yieldPos=0,this.awaitPos=0,this.awaitIdentPos=0,this.enterScope(ra(t,n.generator)|ji|(r?Il:0)),this.expect(f.parenL),n.params=this.parseBindingList(f.parenR,!1,this.options.ecmaVersion>=8),this.checkYieldAwaitInDefaultParams(),this.parseFunctionBody(n,!1,!0,!1),this.yieldPos=i,this.awaitPos=s,this.awaitIdentPos=o,this.finishNode(n,"FunctionExpression")};ve.parseArrowExpression=function(e,t,r,n){var i=this.yieldPos,s=this.awaitPos,o=this.awaitIdentPos;return this.enterScope(ra(r,!1)|ta),this.initFunction(e),this.options.ecmaVersion>=8&&(e.async=!!r),this.yieldPos=0,this.awaitPos=0,this.awaitIdentPos=0,e.params=this.toAssignableList(t,!0),this.parseFunctionBody(e,!0,!1,n),this.yieldPos=i,this.awaitPos=s,this.awaitIdentPos=o,this.finishNode(e,"ArrowFunctionExpression")};ve.parseFunctionBody=function(e,t,r,n){var i=t&&this.type!==f.braceL,s=this.strict,o=!1;if(i)e.body=this.parseMaybeAssign(n),e.expression=!0,this.checkParams(e,!1);else{var a=this.options.ecmaVersion>=7&&!this.isSimpleParamList(e.params);(!s||a)&&(o=this.strictDirective(this.end),o&&a&&this.raiseRecoverable(e.start,"Illegal 'use strict' directive in function with non-simple parameter list"));var l=this.labels;this.labels=[],o&&(this.strict=!0),this.checkParams(e,!s&&!o&&!t&&!r&&this.isSimpleParamList(e.params)),this.strict&&e.id&&this.checkLValSimple(e.id,Nl),e.body=this.parseBlock(!1,void 0,o&&!s),e.expression=!1,this.adaptDirectivePrologue(e.body.body),this.labels=l}this.exitScope()};ve.isSimpleParamList=function(e){for(var t=0,r=e;t<r.length;t+=1){var n=r[t];if(n.type!=="Identifier")return!1}return!0};ve.checkParams=function(e,t){for(var r=Object.create(null),n=0,i=e.params;n<i.length;n+=1){var s=i[n];this.checkLValInnerPattern(s,na,t?null:r)}};ve.parseExprList=function(e,t,r,n){for(var i=[],s=!0;!this.eat(e);){if(s)s=!1;else if(this.expect(f.comma),t&&this.afterTrailingComma(e))break;var o=void 0;r&&this.type===f.comma?o=null:this.type===f.ellipsis?(o=this.parseSpread(n),n&&this.type===f.comma&&n.trailingComma<0&&(n.trailingComma=this.start)):o=this.parseMaybeAssign(!1,n),i.push(o)}return i};ve.checkUnreserved=function(e){var t=e.start,r=e.end,n=e.name;if(this.inGenerator&&n==="yield"&&this.raiseRecoverable(t,"Cannot use 'yield' as identifier inside a generator"),this.inAsync&&n==="await"&&this.raiseRecoverable(t,"Cannot use 'await' as identifier inside an async function"),!(this.currentThisScope().flags&zi)&&n==="arguments"&&this.raiseRecoverable(t,"Cannot use 'arguments' in class field initializer"),this.inClassStaticBlock&&(n==="arguments"||n==="await")&&this.raise(t,"Cannot use "+n+" in class static initialization block"),this.keywords.test(n)&&this.raise(t,"Unexpected keyword '"+n+"'"),!(this.options.ecmaVersion<6&&this.input.slice(t,r).indexOf("\\")!==-1)){var i=this.strict?this.reservedWordsStrict:this.reservedWords;i.test(n)&&(!this.inAsync&&n==="await"&&this.raiseRecoverable(t,"Cannot use keyword 'await' outside an async function"),this.raiseRecoverable(t,"The keyword '"+n+"' is reserved"))}};ve.parseIdent=function(e){var t=this.parseIdentNode();return this.next(!!e),this.finishNode(t,"Identifier"),e||(this.checkUnreserved(t),t.name==="await"&&!this.awaitIdentPos&&(this.awaitIdentPos=t.start)),t};ve.parseIdentNode=function(){var e=this.startNode();return this.type===f.name?e.name=this.value:this.type.keyword?(e.name=this.type.keyword,(e.name==="class"||e.name==="function")&&(this.lastTokEnd!==this.lastTokStart+1||this.input.charCodeAt(this.lastTokStart)!==46)&&this.context.pop(),this.type=f.name):this.unexpected(),e};ve.parsePrivateIdent=function(){var e=this.startNode();return this.type===f.privateId?e.name=this.value:this.unexpected(),this.next(),this.finishNode(e,"PrivateIdentifier"),this.options.checkPrivateFields&&(this.privateNameStack.length===0?this.raise(e.start,"Private field '#"+e.name+"' must be declared in an enclosing class"):this.privateNameStack[this.privateNameStack.length-1].used.push(e)),e};ve.parseYield=function(e){this.yieldPos||(this.yieldPos=this.start);var t=this.startNode();return this.next(),this.type===f.semi||this.canInsertSemicolon()||this.type!==f.star&&!this.type.startsExpr?(t.delegate=!1,t.argument=null):(t.delegate=this.eat(f.star),t.argument=this.parseMaybeAssign(e)),this.finishNode(t,"YieldExpression")};ve.parseAwait=function(e){this.awaitPos||(this.awaitPos=this.start);var t=this.startNode();return this.next(),t.argument=this.parseMaybeUnary(null,!0,!1,e),this.finishNode(t,"AwaitExpression")};Li=yt.prototype;Li.raise=function(e,t){var r=Sl(this.input,e);t+=" ("+r.line+":"+r.column+")",this.sourceFile&&(t+=" in "+this.sourceFile);var n=new SyntaxError(t);throw n.pos=e,n.loc=r,n.raisedAt=this.pos,n};Li.raiseRecoverable=Li.raise;Li.curPosition=function(){if(this.options.locations)return new Yn(this.curLine,this.pos-this.lineStart)};jr=yt.prototype,kf=function(e){this.flags=e,this.var=[],this.lexical=[],this.functions=[]};jr.enterScope=function(e){this.scopeStack.push(new kf(e))};jr.exitScope=function(){this.scopeStack.pop()};jr.treatFunctionsAsVarInScope=function(e){return e.flags&bn||!this.inModule&&e.flags&Xn};jr.declareName=function(e,t,r){var n=!1;if(t===kr){var i=this.currentScope();n=i.lexical.indexOf(e)>-1||i.functions.indexOf(e)>-1||i.var.indexOf(e)>-1,i.lexical.push(e),this.inModule&&i.flags&Xn&&delete this.undefinedExports[e]}else if(t===Bl){var s=this.currentScope();s.lexical.push(e)}else if(t===Ol){var o=this.currentScope();this.treatFunctionsAsVar?n=o.lexical.indexOf(e)>-1:n=o.lexical.indexOf(e)>-1||o.var.indexOf(e)>-1,o.functions.push(e)}else for(var a=this.scopeStack.length-1;a>=0;--a){var l=this.scopeStack[a];if(l.lexical.indexOf(e)>-1&&!(l.flags&Tl&&l.lexical[0]===e)||!this.treatFunctionsAsVarInScope(l)&&l.functions.indexOf(e)>-1){n=!0;break}if(l.var.push(e),this.inModule&&l.flags&Xn&&delete this.undefinedExports[e],l.flags&zi)break}n&&this.raiseRecoverable(r,"Identifier '"+e+"' has already been declared")};jr.checkLocalExport=function(e){this.scopeStack[0].lexical.indexOf(e.name)===-1&&this.scopeStack[0].var.indexOf(e.name)===-1&&(this.undefinedExports[e.name]=e)};jr.currentScope=function(){return this.scopeStack[this.scopeStack.length-1]};jr.currentVarScope=function(){for(var e=this.scopeStack.length-1;;e--){var t=this.scopeStack[e];if(t.flags&(zi|Qn|Xr))return t}};jr.currentThisScope=function(){for(var e=this.scopeStack.length-1;;e--){var t=this.scopeStack[e];if(t.flags&(zi|Qn|Xr)&&!(t.flags&ta))return t}};Vi=function(e,t,r){this.type="",this.start=t,this.end=0,e.options.locations&&(this.loc=new Pi(e,r)),e.options.directSourceFile&&(this.sourceFile=e.options.directSourceFile),e.options.ranges&&(this.range=[t,0])},ei=yt.prototype;ei.startNode=function(){return new Vi(this,this.start,this.startLoc)};ei.startNodeAt=function(e,t){return new Vi(this,e,t)};ei.finishNode=function(e,t){return Pl.call(this,e,t,this.lastTokEnd,this.lastTokEndLoc)};ei.finishNodeAt=function(e,t,r,n){return Pl.call(this,e,t,r,n)};ei.copyNode=function(e){var t=new Vi(this,e.start,this.startLoc);for(var r in e)t[r]=e[r];return t};Af="Gara Garay Gukh Gurung_Khema Hrkt Katakana_Or_Hiragana Kawi Kirat_Rai Krai Nag_Mundari Nagm Ol_Onal Onao Sunu Sunuwar Todhri Todr Tulu_Tigalari Tutg Unknown Zzzz",jl="ASCII ASCII_Hex_Digit AHex Alphabetic Alpha Any Assigned Bidi_Control Bidi_C Bidi_Mirrored Bidi_M Case_Ignorable CI Cased Changes_When_Casefolded CWCF Changes_When_Casemapped CWCM Changes_When_Lowercased CWL Changes_When_NFKC_Casefolded CWKCF Changes_When_Titlecased CWT Changes_When_Uppercased CWU Dash Default_Ignorable_Code_Point DI Deprecated Dep Diacritic Dia Emoji Emoji_Component Emoji_Modifier Emoji_Modifier_Base Emoji_Presentation Extender Ext Grapheme_Base Gr_Base Grapheme_Extend Gr_Ext Hex_Digit Hex IDS_Binary_Operator IDSB IDS_Trinary_Operator IDST ID_Continue IDC ID_Start IDS Ideographic Ideo Join_Control Join_C Logical_Order_Exception LOE Lowercase Lower Math Noncharacter_Code_Point NChar Pattern_Syntax Pat_Syn Pattern_White_Space Pat_WS Quotation_Mark QMark Radical Regional_Indicator RI Sentence_Terminal STerm Soft_Dotted SD Terminal_Punctuation Term Unified_Ideograph UIdeo Uppercase Upper Variation_Selector VS White_Space space XID_Continue XIDC XID_Start XIDS",zl=jl+" Extended_Pictographic",Ul=zl,Vl=Ul+" EBase EComp EMod EPres ExtPict",ql=Vl,wf=ql,Cf={9:jl,10:zl,11:Ul,12:Vl,13:ql,14:wf},Ef="Basic_Emoji Emoji_Keycap_Sequence RGI_Emoji_Modifier_Sequence RGI_Emoji_Flag_Sequence RGI_Emoji_Tag_Sequence RGI_Emoji_ZWJ_Sequence RGI_Emoji",Df={9:"",10:"",11:"",12:"",13:"",14:Ef},kl="Cased_Letter LC Close_Punctuation Pe Connector_Punctuation Pc Control Cc cntrl Currency_Symbol Sc Dash_Punctuation Pd Decimal_Number Nd digit Enclosing_Mark Me Final_Punctuation Pf Format Cf Initial_Punctuation Pi Letter L Letter_Number Nl Line_Separator Zl Lowercase_Letter Ll Mark M Combining_Mark Math_Symbol Sm Modifier_Letter Lm Modifier_Symbol Sk Nonspacing_Mark Mn Number N Open_Punctuation Ps Other C Other_Letter Lo Other_Number No Other_Punctuation Po Other_Symbol So Paragraph_Separator Zp Private_Use Co Punctuation P punct Separator Z Space_Separator Zs Spacing_Mark Mc Surrogate Cs Symbol S Titlecase_Letter Lt Unassigned Cn Uppercase_Letter Lu",$l="Adlam Adlm Ahom Anatolian_Hieroglyphs Hluw Arabic Arab Armenian Armn Avestan Avst Balinese Bali Bamum Bamu Bassa_Vah Bass Batak Batk Bengali Beng Bhaiksuki Bhks Bopomofo Bopo Brahmi Brah Braille Brai Buginese Bugi Buhid Buhd Canadian_Aboriginal Cans Carian Cari Caucasian_Albanian Aghb Chakma Cakm Cham Cham Cherokee Cher Common Zyyy Coptic Copt Qaac Cuneiform Xsux Cypriot Cprt Cyrillic Cyrl Deseret Dsrt Devanagari Deva Duployan Dupl Egyptian_Hieroglyphs Egyp Elbasan Elba Ethiopic Ethi Georgian Geor Glagolitic Glag Gothic Goth Grantha Gran Greek Grek Gujarati Gujr Gurmukhi Guru Han Hani Hangul Hang Hanunoo Hano Hatran Hatr Hebrew Hebr Hiragana Hira Imperial_Aramaic Armi Inherited Zinh Qaai Inscriptional_Pahlavi Phli Inscriptional_Parthian Prti Javanese Java Kaithi Kthi Kannada Knda Katakana Kana Kayah_Li Kali Kharoshthi Khar Khmer Khmr Khojki Khoj Khudawadi Sind Lao Laoo Latin Latn Lepcha Lepc Limbu Limb Linear_A Lina Linear_B Linb Lisu Lisu Lycian Lyci Lydian Lydi Mahajani Mahj Malayalam Mlym Mandaic Mand Manichaean Mani Marchen Marc Masaram_Gondi Gonm Meetei_Mayek Mtei Mende_Kikakui Mend Meroitic_Cursive Merc Meroitic_Hieroglyphs Mero Miao Plrd Modi Mongolian Mong Mro Mroo Multani Mult Myanmar Mymr Nabataean Nbat New_Tai_Lue Talu Newa Newa Nko Nkoo Nushu Nshu Ogham Ogam Ol_Chiki Olck Old_Hungarian Hung Old_Italic Ital Old_North_Arabian Narb Old_Permic Perm Old_Persian Xpeo Old_South_Arabian Sarb Old_Turkic Orkh Oriya Orya Osage Osge Osmanya Osma Pahawh_Hmong Hmng Palmyrene Palm Pau_Cin_Hau Pauc Phags_Pa Phag Phoenician Phnx Psalter_Pahlavi Phlp Rejang Rjng Runic Runr Samaritan Samr Saurashtra Saur Sharada Shrd Shavian Shaw Siddham Sidd SignWriting Sgnw Sinhala Sinh Sora_Sompeng Sora Soyombo Soyo Sundanese Sund Syloti_Nagri Sylo Syriac Syrc Tagalog Tglg Tagbanwa Tagb Tai_Le Tale Tai_Tham Lana Tai_Viet Tavt Takri Takr Tamil Taml Tangut Tang Telugu Telu Thaana Thaa Thai Thai Tibetan Tibt Tifinagh Tfng Tirhuta Tirh Ugaritic Ugar Vai Vaii Warang_Citi Wara Yi Yiii Zanabazar_Square Zanb",Wl=$l+" Dogra Dogr Gunjala_Gondi Gong Hanifi_Rohingya Rohg Makasar Maka Medefaidrin Medf Old_Sogdian Sogo Sogdian Sogd",Jl=Wl+" Elymaic Elym Nandinagari Nand Nyiakeng_Puachue_Hmong Hmnp Wancho Wcho",Kl=Jl+" Chorasmian Chrs Diak Dives_Akuru Khitan_Small_Script Kits Yezi Yezidi",Hl=Kl+" Cypro_Minoan Cpmn Old_Uyghur Ougr Tangsa Tnsa Toto Vithkuqi Vith",Rf=Hl+" "+Af,Sf={9:$l,10:Wl,11:Jl,12:Kl,13:Hl,14:Rf},Zl={};for(Oi=0,Hs=[9,10,11,12,13,14];Oi<Hs.length;Oi+=1)Al=Hs[Oi],Ff(Al);X=yt.prototype,Mi=function(e,t){this.parent=e,this.base=t||this};Mi.prototype.separatedFrom=function(e){for(var t=this;t;t=t.parent)for(var r=e;r;r=r.parent)if(t.base===r.base&&t!==r)return!0;return!1};Mi.prototype.sibling=function(){return new Mi(this.parent,this.base)};pr=function(e){this.parser=e,this.validFlags="gim"+(e.options.ecmaVersion>=6?"uy":"")+(e.options.ecmaVersion>=9?"s":"")+(e.options.ecmaVersion>=13?"d":"")+(e.options.ecmaVersion>=15?"v":""),this.unicodeProperties=Zl[e.options.ecmaVersion>=14?14:e.options.ecmaVersion],this.source="",this.flags="",this.start=0,this.switchU=!1,this.switchV=!1,this.switchN=!1,this.pos=0,this.lastIntValue=0,this.lastStringValue="",this.lastAssertionIsQuantifiable=!1,this.numCapturingParens=0,this.maxBackReference=0,this.groupNames=Object.create(null),this.backReferenceNames=[],this.branchID=null};pr.prototype.reset=function(e,t,r){var n=r.indexOf("v")!==-1,i=r.indexOf("u")!==-1;this.start=e|0,this.source=t+"",this.flags=r,n&&this.parser.options.ecmaVersion>=15?(this.switchU=!0,this.switchV=!0,this.switchN=!0):(this.switchU=i&&this.parser.options.ecmaVersion>=6,this.switchV=!1,this.switchN=i&&this.parser.options.ecmaVersion>=9)};pr.prototype.raise=function(e){this.parser.raiseRecoverable(this.start,"Invalid regular expression: /"+this.source+"/: "+e)};pr.prototype.at=function(e,t){t===void 0&&(t=!1);var r=this.source,n=r.length;if(e>=n)return-1;var i=r.charCodeAt(e);if(!(t||this.switchU)||i<=55295||i>=57344||e+1>=n)return i;var s=r.charCodeAt(e+1);return s>=56320&&s<=57343?(i<<10)+s-56613888:i};pr.prototype.nextIndex=function(e,t){t===void 0&&(t=!1);var r=this.source,n=r.length;if(e>=n)return n;var i=r.charCodeAt(e),s;return!(t||this.switchU)||i<=55295||i>=57344||e+1>=n||(s=r.charCodeAt(e+1))<56320||s>57343?e+1:e+2};pr.prototype.current=function(e){return e===void 0&&(e=!1),this.at(this.pos,e)};pr.prototype.lookahead=function(e){return e===void 0&&(e=!1),this.at(this.nextIndex(this.pos,e),e)};pr.prototype.advance=function(e){e===void 0&&(e=!1),this.pos=this.nextIndex(this.pos,e)};pr.prototype.eat=function(e,t){return t===void 0&&(t=!1),this.current(t)===e?(this.advance(t),!0):!1};pr.prototype.eatChars=function(e,t){t===void 0&&(t=!1);for(var r=this.pos,n=0,i=e;n<i.length;n+=1){var s=i[n],o=this.at(r,t);if(o===-1||o!==s)return!1;r=this.nextIndex(r,t)}return this.pos=r,!0};X.validateRegExpFlags=function(e){for(var t=e.validFlags,r=e.flags,n=!1,i=!1,s=0;s<r.length;s++){var o=r.charAt(s);t.indexOf(o)===-1&&this.raise(e.start,"Invalid regular expression flag"),r.indexOf(o,s+1)>-1&&this.raise(e.start,"Duplicate regular expression flag"),o==="u"&&(n=!0),o==="v"&&(i=!0)}this.options.ecmaVersion>=15&&n&&i&&this.raise(e.start,"Invalid regular expression flag")};X.validateRegExpPattern=function(e){this.regexp_pattern(e),!e.switchN&&this.options.ecmaVersion>=9&&Tf(e.groupNames)&&(e.switchN=!0,this.regexp_pattern(e))};X.regexp_pattern=function(e){e.pos=0,e.lastIntValue=0,e.lastStringValue="",e.lastAssertionIsQuantifiable=!1,e.numCapturingParens=0,e.maxBackReference=0,e.groupNames=Object.create(null),e.backReferenceNames.length=0,e.branchID=null,this.regexp_disjunction(e),e.pos!==e.source.length&&(e.eat(41)&&e.raise("Unmatched ')'"),(e.eat(93)||e.eat(125))&&e.raise("Lone quantifier brackets")),e.maxBackReference>e.numCapturingParens&&e.raise("Invalid escape");for(var t=0,r=e.backReferenceNames;t<r.length;t+=1){var n=r[t];e.groupNames[n]||e.raise("Invalid named capture referenced")}};X.regexp_disjunction=function(e){var t=this.options.ecmaVersion>=16;for(t&&(e.branchID=new Mi(e.branchID,null)),this.regexp_alternative(e);e.eat(124);)t&&(e.branchID=e.branchID.sibling()),this.regexp_alternative(e);t&&(e.branchID=e.branchID.parent),this.regexp_eatQuantifier(e,!0)&&e.raise("Nothing to repeat"),e.eat(123)&&e.raise("Lone quantifier brackets")};X.regexp_alternative=function(e){for(;e.pos<e.source.length&&this.regexp_eatTerm(e););};X.regexp_eatTerm=function(e){return this.regexp_eatAssertion(e)?(e.lastAssertionIsQuantifiable&&this.regexp_eatQuantifier(e)&&e.switchU&&e.raise("Invalid quantifier"),!0):(e.switchU?this.regexp_eatAtom(e):this.regexp_eatExtendedAtom(e))?(this.regexp_eatQuantifier(e),!0):!1};X.regexp_eatAssertion=function(e){var t=e.pos;if(e.lastAssertionIsQuantifiable=!1,e.eat(94)||e.eat(36))return!0;if(e.eat(92)){if(e.eat(66)||e.eat(98))return!0;e.pos=t}if(e.eat(40)&&e.eat(63)){var r=!1;if(this.options.ecmaVersion>=9&&(r=e.eat(60)),e.eat(61)||e.eat(33))return this.regexp_disjunction(e),e.eat(41)||e.raise("Unterminated group"),e.lastAssertionIsQuantifiable=!r,!0}return e.pos=t,!1};X.regexp_eatQuantifier=function(e,t){return t===void 0&&(t=!1),this.regexp_eatQuantifierPrefix(e,t)?(e.eat(63),!0):!1};X.regexp_eatQuantifierPrefix=function(e,t){return e.eat(42)||e.eat(43)||e.eat(63)||this.regexp_eatBracedQuantifier(e,t)};X.regexp_eatBracedQuantifier=function(e,t){var r=e.pos;if(e.eat(123)){var n=0,i=-1;if(this.regexp_eatDecimalDigits(e)&&(n=e.lastIntValue,e.eat(44)&&this.regexp_eatDecimalDigits(e)&&(i=e.lastIntValue),e.eat(125)))return i!==-1&&i<n&&!t&&e.raise("numbers out of order in {} quantifier"),!0;e.switchU&&!t&&e.raise("Incomplete quantifier"),e.pos=r}return!1};X.regexp_eatAtom=function(e){return this.regexp_eatPatternCharacters(e)||e.eat(46)||this.regexp_eatReverseSolidusAtomEscape(e)||this.regexp_eatCharacterClass(e)||this.regexp_eatUncapturingGroup(e)||this.regexp_eatCapturingGroup(e)};X.regexp_eatReverseSolidusAtomEscape=function(e){var t=e.pos;if(e.eat(92)){if(this.regexp_eatAtomEscape(e))return!0;e.pos=t}return!1};X.regexp_eatUncapturingGroup=function(e){var t=e.pos;if(e.eat(40)){if(e.eat(63)){if(this.options.ecmaVersion>=16){var r=this.regexp_eatModifiers(e),n=e.eat(45);if(r||n){for(var i=0;i<r.length;i++){var s=r.charAt(i);r.indexOf(s,i+1)>-1&&e.raise("Duplicate regular expression modifiers")}if(n){var o=this.regexp_eatModifiers(e);!r&&!o&&e.current()===58&&e.raise("Invalid regular expression modifiers");for(var a=0;a<o.length;a++){var l=o.charAt(a);(o.indexOf(l,a+1)>-1||r.indexOf(l)>-1)&&e.raise("Duplicate regular expression modifiers")}}}}if(e.eat(58)){if(this.regexp_disjunction(e),e.eat(41))return!0;e.raise("Unterminated group")}}e.pos=t}return!1};X.regexp_eatCapturingGroup=function(e){if(e.eat(40)){if(this.options.ecmaVersion>=9?this.regexp_groupSpecifier(e):e.current()===63&&e.raise("Invalid group"),this.regexp_disjunction(e),e.eat(41))return e.numCapturingParens+=1,!0;e.raise("Unterminated group")}return!1};X.regexp_eatModifiers=function(e){for(var t="",r=0;(r=e.current())!==-1&&If(r);)t+=vr(r),e.advance();return t};X.regexp_eatExtendedAtom=function(e){return e.eat(46)||this.regexp_eatReverseSolidusAtomEscape(e)||this.regexp_eatCharacterClass(e)||this.regexp_eatUncapturingGroup(e)||this.regexp_eatCapturingGroup(e)||this.regexp_eatInvalidBracedQuantifier(e)||this.regexp_eatExtendedPatternCharacter(e)};X.regexp_eatInvalidBracedQuantifier=function(e){return this.regexp_eatBracedQuantifier(e,!0)&&e.raise("Nothing to repeat"),!1};X.regexp_eatSyntaxCharacter=function(e){var t=e.current();return Gl(t)?(e.lastIntValue=t,e.advance(),!0):!1};X.regexp_eatPatternCharacters=function(e){for(var t=e.pos,r=0;(r=e.current())!==-1&&!Gl(r);)e.advance();return e.pos!==t};X.regexp_eatExtendedPatternCharacter=function(e){var t=e.current();return t!==-1&&t!==36&&!(t>=40&&t<=43)&&t!==46&&t!==63&&t!==91&&t!==94&&t!==124?(e.advance(),!0):!1};X.regexp_groupSpecifier=function(e){if(e.eat(63)){this.regexp_eatGroupName(e)||e.raise("Invalid group");var t=this.options.ecmaVersion>=16,r=e.groupNames[e.lastStringValue];if(r)if(t)for(var n=0,i=r;n<i.length;n+=1){var s=i[n];s.separatedFrom(e.branchID)||e.raise("Duplicate capture group name")}else e.raise("Duplicate capture group name");t?(r||(e.groupNames[e.lastStringValue]=[])).push(e.branchID):e.groupNames[e.lastStringValue]=!0}};X.regexp_eatGroupName=function(e){if(e.lastStringValue="",e.eat(60)){if(this.regexp_eatRegExpIdentifierName(e)&&e.eat(62))return!0;e.raise("Invalid capture group name")}return!1};X.regexp_eatRegExpIdentifierName=function(e){if(e.lastStringValue="",this.regexp_eatRegExpIdentifierStart(e)){for(e.lastStringValue+=vr(e.lastIntValue);this.regexp_eatRegExpIdentifierPart(e);)e.lastStringValue+=vr(e.lastIntValue);return!0}return!1};X.regexp_eatRegExpIdentifierStart=function(e){var t=e.pos,r=this.options.ecmaVersion>=11,n=e.current(r);return e.advance(r),n===92&&this.regexp_eatRegExpUnicodeEscapeSequence(e,r)&&(n=e.lastIntValue),Of(n)?(e.lastIntValue=n,!0):(e.pos=t,!1)};X.regexp_eatRegExpIdentifierPart=function(e){var t=e.pos,r=this.options.ecmaVersion>=11,n=e.current(r);return e.advance(r),n===92&&this.regexp_eatRegExpUnicodeEscapeSequence(e,r)&&(n=e.lastIntValue),Bf(n)?(e.lastIntValue=n,!0):(e.pos=t,!1)};X.regexp_eatAtomEscape=function(e){return this.regexp_eatBackReference(e)||this.regexp_eatCharacterClassEscape(e)||this.regexp_eatCharacterEscape(e)||e.switchN&&this.regexp_eatKGroupName(e)?!0:(e.switchU&&(e.current()===99&&e.raise("Invalid unicode escape"),e.raise("Invalid escape")),!1)};X.regexp_eatBackReference=function(e){var t=e.pos;if(this.regexp_eatDecimalEscape(e)){var r=e.lastIntValue;if(e.switchU)return r>e.maxBackReference&&(e.maxBackReference=r),!0;if(r<=e.numCapturingParens)return!0;e.pos=t}return!1};X.regexp_eatKGroupName=function(e){if(e.eat(107)){if(this.regexp_eatGroupName(e))return e.backReferenceNames.push(e.lastStringValue),!0;e.raise("Invalid named reference")}return!1};X.regexp_eatCharacterEscape=function(e){return this.regexp_eatControlEscape(e)||this.regexp_eatCControlLetter(e)||this.regexp_eatZero(e)||this.regexp_eatHexEscapeSequence(e)||this.regexp_eatRegExpUnicodeEscapeSequence(e,!1)||!e.switchU&&this.regexp_eatLegacyOctalEscapeSequence(e)||this.regexp_eatIdentityEscape(e)};X.regexp_eatCControlLetter=function(e){var t=e.pos;if(e.eat(99)){if(this.regexp_eatControlLetter(e))return!0;e.pos=t}return!1};X.regexp_eatZero=function(e){return e.current()===48&&!qi(e.lookahead())?(e.lastIntValue=0,e.advance(),!0):!1};X.regexp_eatControlEscape=function(e){var t=e.current();return t===116?(e.lastIntValue=9,e.advance(),!0):t===110?(e.lastIntValue=10,e.advance(),!0):t===118?(e.lastIntValue=11,e.advance(),!0):t===102?(e.lastIntValue=12,e.advance(),!0):t===114?(e.lastIntValue=13,e.advance(),!0):!1};X.regexp_eatControlLetter=function(e){var t=e.current();return Yl(t)?(e.lastIntValue=t%32,e.advance(),!0):!1};X.regexp_eatRegExpUnicodeEscapeSequence=function(e,t){t===void 0&&(t=!1);var r=e.pos,n=t||e.switchU;if(e.eat(117)){if(this.regexp_eatFixedHexDigits(e,4)){var i=e.lastIntValue;if(n&&i>=55296&&i<=56319){var s=e.pos;if(e.eat(92)&&e.eat(117)&&this.regexp_eatFixedHexDigits(e,4)){var o=e.lastIntValue;if(o>=56320&&o<=57343)return e.lastIntValue=(i-55296)*1024+(o-56320)+65536,!0}e.pos=s,e.lastIntValue=i}return!0}if(n&&e.eat(123)&&this.regexp_eatHexDigits(e)&&e.eat(125)&&Nf(e.lastIntValue))return!0;n&&e.raise("Invalid unicode escape"),e.pos=r}return!1};X.regexp_eatIdentityEscape=function(e){if(e.switchU)return this.regexp_eatSyntaxCharacter(e)?!0:e.eat(47)?(e.lastIntValue=47,!0):!1;var t=e.current();return t!==99&&(!e.switchN||t!==107)?(e.lastIntValue=t,e.advance(),!0):!1};X.regexp_eatDecimalEscape=function(e){e.lastIntValue=0;var t=e.current();if(t>=49&&t<=57){do e.lastIntValue=10*e.lastIntValue+(t-48),e.advance();while((t=e.current())>=48&&t<=57);return!0}return!1};Xl=0,_r=1,Zt=2;X.regexp_eatCharacterClassEscape=function(e){var t=e.current();if(Lf(t))return e.lastIntValue=-1,e.advance(),_r;var r=!1;if(e.switchU&&this.options.ecmaVersion>=9&&((r=t===80)||t===112)){e.lastIntValue=-1,e.advance();var n;if(e.eat(123)&&(n=this.regexp_eatUnicodePropertyValueExpression(e))&&e.eat(125))return r&&n===Zt&&e.raise("Invalid property name"),n;e.raise("Invalid property name")}return Xl};X.regexp_eatUnicodePropertyValueExpression=function(e){var t=e.pos;if(this.regexp_eatUnicodePropertyName(e)&&e.eat(61)){var r=e.lastStringValue;if(this.regexp_eatUnicodePropertyValue(e)){var n=e.lastStringValue;return this.regexp_validateUnicodePropertyNameAndValue(e,r,n),_r}}if(e.pos=t,this.regexp_eatLoneUnicodePropertyNameOrValue(e)){var i=e.lastStringValue;return this.regexp_validateUnicodePropertyNameOrValue(e,i)}return Xl};X.regexp_validateUnicodePropertyNameAndValue=function(e,t,r){gn(e.unicodeProperties.nonBinary,t)||e.raise("Invalid property name"),e.unicodeProperties.nonBinary[t].test(r)||e.raise("Invalid property value")};X.regexp_validateUnicodePropertyNameOrValue=function(e,t){if(e.unicodeProperties.binary.test(t))return _r;if(e.switchV&&e.unicodeProperties.binaryOfStrings.test(t))return Zt;e.raise("Invalid property name")};X.regexp_eatUnicodePropertyName=function(e){var t=0;for(e.lastStringValue="";Ql(t=e.current());)e.lastStringValue+=vr(t),e.advance();return e.lastStringValue!==""};X.regexp_eatUnicodePropertyValue=function(e){var t=0;for(e.lastStringValue="";Mf(t=e.current());)e.lastStringValue+=vr(t),e.advance();return e.lastStringValue!==""};X.regexp_eatLoneUnicodePropertyNameOrValue=function(e){return this.regexp_eatUnicodePropertyValue(e)};X.regexp_eatCharacterClass=function(e){if(e.eat(91)){var t=e.eat(94),r=this.regexp_classContents(e);return e.eat(93)||e.raise("Unterminated character class"),t&&r===Zt&&e.raise("Negated character class may contain strings"),!0}return!1};X.regexp_classContents=function(e){return e.current()===93?_r:e.switchV?this.regexp_classSetExpression(e):(this.regexp_nonEmptyClassRanges(e),_r)};X.regexp_nonEmptyClassRanges=function(e){for(;this.regexp_eatClassAtom(e);){var t=e.lastIntValue;if(e.eat(45)&&this.regexp_eatClassAtom(e)){var r=e.lastIntValue;e.switchU&&(t===-1||r===-1)&&e.raise("Invalid character class"),t!==-1&&r!==-1&&t>r&&e.raise("Range out of order in character class")}}};X.regexp_eatClassAtom=function(e){var t=e.pos;if(e.eat(92)){if(this.regexp_eatClassEscape(e))return!0;if(e.switchU){var r=e.current();(r===99||ru(r))&&e.raise("Invalid class escape"),e.raise("Invalid escape")}e.pos=t}var n=e.current();return n!==93?(e.lastIntValue=n,e.advance(),!0):!1};X.regexp_eatClassEscape=function(e){var t=e.pos;if(e.eat(98))return e.lastIntValue=8,!0;if(e.switchU&&e.eat(45))return e.lastIntValue=45,!0;if(!e.switchU&&e.eat(99)){if(this.regexp_eatClassControlLetter(e))return!0;e.pos=t}return this.regexp_eatCharacterClassEscape(e)||this.regexp_eatCharacterEscape(e)};X.regexp_classSetExpression=function(e){var t=_r,r;if(!this.regexp_eatClassSetRange(e))if(r=this.regexp_eatClassSetOperand(e)){r===Zt&&(t=Zt);for(var n=e.pos;e.eatChars([38,38]);){if(e.current()!==38&&(r=this.regexp_eatClassSetOperand(e))){r!==Zt&&(t=_r);continue}e.raise("Invalid character in character class")}if(n!==e.pos)return t;for(;e.eatChars([45,45]);)this.regexp_eatClassSetOperand(e)||e.raise("Invalid character in character class");if(n!==e.pos)return t}else e.raise("Invalid character in character class");for(;;)if(!this.regexp_eatClassSetRange(e)){if(r=this.regexp_eatClassSetOperand(e),!r)return t;r===Zt&&(t=Zt)}};X.regexp_eatClassSetRange=function(e){var t=e.pos;if(this.regexp_eatClassSetCharacter(e)){var r=e.lastIntValue;if(e.eat(45)&&this.regexp_eatClassSetCharacter(e)){var n=e.lastIntValue;return r!==-1&&n!==-1&&r>n&&e.raise("Range out of order in character class"),!0}e.pos=t}return!1};X.regexp_eatClassSetOperand=function(e){return this.regexp_eatClassSetCharacter(e)?_r:this.regexp_eatClassStringDisjunction(e)||this.regexp_eatNestedClass(e)};X.regexp_eatNestedClass=function(e){var t=e.pos;if(e.eat(91)){var r=e.eat(94),n=this.regexp_classContents(e);if(e.eat(93))return r&&n===Zt&&e.raise("Negated character class may contain strings"),n;e.pos=t}if(e.eat(92)){var i=this.regexp_eatCharacterClassEscape(e);if(i)return i;e.pos=t}return null};X.regexp_eatClassStringDisjunction=function(e){var t=e.pos;if(e.eatChars([92,113])){if(e.eat(123)){var r=this.regexp_classStringDisjunctionContents(e);if(e.eat(125))return r}else e.raise("Invalid escape");e.pos=t}return null};X.regexp_classStringDisjunctionContents=function(e){for(var t=this.regexp_classString(e);e.eat(124);)this.regexp_classString(e)===Zt&&(t=Zt);return t};X.regexp_classString=function(e){for(var t=0;this.regexp_eatClassSetCharacter(e);)t++;return t===1?_r:Zt};X.regexp_eatClassSetCharacter=function(e){var t=e.pos;if(e.eat(92))return this.regexp_eatCharacterEscape(e)||this.regexp_eatClassSetReservedPunctuator(e)?!0:e.eat(98)?(e.lastIntValue=8,!0):(e.pos=t,!1);var r=e.current();return r<0||r===e.lookahead()&&Pf(r)||jf(r)?!1:(e.advance(),e.lastIntValue=r,!0)};X.regexp_eatClassSetReservedPunctuator=function(e){var t=e.current();return zf(t)?(e.lastIntValue=t,e.advance(),!0):!1};X.regexp_eatClassControlLetter=function(e){var t=e.current();return qi(t)||t===95?(e.lastIntValue=t%32,e.advance(),!0):!1};X.regexp_eatHexEscapeSequence=function(e){var t=e.pos;if(e.eat(120)){if(this.regexp_eatFixedHexDigits(e,2))return!0;e.switchU&&e.raise("Invalid escape"),e.pos=t}return!1};X.regexp_eatDecimalDigits=function(e){var t=e.pos,r=0;for(e.lastIntValue=0;qi(r=e.current());)e.lastIntValue=10*e.lastIntValue+(r-48),e.advance();return e.pos!==t};X.regexp_eatHexDigits=function(e){var t=e.pos,r=0;for(e.lastIntValue=0;eu(r=e.current());)e.lastIntValue=16*e.lastIntValue+tu(r),e.advance();return e.pos!==t};X.regexp_eatLegacyOctalEscapeSequence=function(e){if(this.regexp_eatOctalDigit(e)){var t=e.lastIntValue;if(this.regexp_eatOctalDigit(e)){var r=e.lastIntValue;t<=3&&this.regexp_eatOctalDigit(e)?e.lastIntValue=t*64+r*8+e.lastIntValue:e.lastIntValue=t*8+r}else e.lastIntValue=t;return!0}return!1};X.regexp_eatOctalDigit=function(e){var t=e.current();return ru(t)?(e.lastIntValue=t-48,e.advance(),!0):(e.lastIntValue=0,!1)};X.regexp_eatFixedHexDigits=function(e,t){var r=e.pos;e.lastIntValue=0;for(var n=0;n<t;++n){var i=e.current();if(!eu(i))return e.pos=r,!1;e.lastIntValue=16*e.lastIntValue+tu(i),e.advance()}return!0};sa=function(e){this.type=e.type,this.value=e.value,this.start=e.start,this.end=e.end,e.options.locations&&(this.loc=new Pi(e,e.startLoc,e.endLoc)),e.options.ranges&&(this.range=[e.start,e.end])},Te=yt.prototype;Te.next=function(e){!e&&this.type.keyword&&this.containsEsc&&this.raiseRecoverable(this.start,"Escape sequence in keyword "+this.type.keyword),this.options.onToken&&this.options.onToken(new sa(this)),this.lastTokEnd=this.end,this.lastTokStart=this.start,this.lastTokEndLoc=this.endLoc,this.lastTokStartLoc=this.startLoc,this.nextToken()};Te.getToken=function(){return this.next(),new sa(this)};typeof Symbol<"u"&&(Te[Symbol.iterator]=function(){var e=this;return{next:function(){var t=e.getToken();return{done:t.type===f.eof,value:t}}}});Te.nextToken=function(){var e=this.curContext();if((!e||!e.preserveSpace)&&this.skipSpace(),this.start=this.pos,this.options.locations&&(this.startLoc=this.curPosition()),this.pos>=this.input.length)return this.finishToken(f.eof);if(e.override)return e.override(this);this.readToken(this.fullCharCodeAtPos())};Te.readToken=function(e){return cr(e,this.options.ecmaVersion>=6)||e===92?this.readWord():this.getTokenFromCode(e)};Te.fullCharCodeAtPos=function(){var e=this.input.charCodeAt(this.pos);if(e<=55295||e>=56320)return e;var t=this.input.charCodeAt(this.pos+1);return t<=56319||t>=57344?e:(e<<10)+t-56613888};Te.skipBlockComment=function(){var e=this.options.onComment&&this.curPosition(),t=this.pos,r=this.input.indexOf("*/",this.pos+=2);if(r===-1&&this.raise(this.pos-2,"Unterminated comment"),this.pos=r+2,this.options.locations)for(var n=void 0,i=t;(n=El(this.input,i,this.pos))>-1;)++this.curLine,i=this.lineStart=n;this.options.onComment&&this.options.onComment(!0,this.input.slice(t+2,r),t,this.pos,e,this.curPosition())};Te.skipLineComment=function(e){for(var t=this.pos,r=this.options.onComment&&this.curPosition(),n=this.input.charCodeAt(this.pos+=e);this.pos<this.input.length&&!mn(n);)n=this.input.charCodeAt(++this.pos);this.options.onComment&&this.options.onComment(!1,this.input.slice(t+e,this.pos),t,this.pos,r,this.curPosition())};Te.skipSpace=function(){e:for(;this.pos<this.input.length;){var e=this.input.charCodeAt(this.pos);switch(e){case 32:case 160:++this.pos;break;case 13:this.input.charCodeAt(this.pos+1)===10&&++this.pos;case 10:case 8232:case 8233:++this.pos,this.options.locations&&(++this.curLine,this.lineStart=this.pos);break;case 47:switch(this.input.charCodeAt(this.pos+1)){case 42:this.skipBlockComment();break;case 47:this.skipLineComment(2);break;default:break e}break;default:if(e>8&&e<14||e>=5760&&Dl.test(String.fromCharCode(e)))++this.pos;else break e}}};Te.finishToken=function(e,t){this.end=this.pos,this.options.locations&&(this.endLoc=this.curPosition());var r=this.type;this.type=e,this.value=t,this.updateContext(r)};Te.readToken_dot=function(){var e=this.input.charCodeAt(this.pos+1);if(e>=48&&e<=57)return this.readNumber(!0);var t=this.input.charCodeAt(this.pos+2);return this.options.ecmaVersion>=6&&e===46&&t===46?(this.pos+=3,this.finishToken(f.ellipsis)):(++this.pos,this.finishToken(f.dot))};Te.readToken_slash=function(){var e=this.input.charCodeAt(this.pos+1);return this.exprAllowed?(++this.pos,this.readRegexp()):e===61?this.finishOp(f.assign,2):this.finishOp(f.slash,1)};Te.readToken_mult_modulo_exp=function(e){var t=this.input.charCodeAt(this.pos+1),r=1,n=e===42?f.star:f.modulo;return this.options.ecmaVersion>=7&&e===42&&t===42&&(++r,n=f.starstar,t=this.input.charCodeAt(this.pos+2)),t===61?this.finishOp(f.assign,r+1):this.finishOp(n,r)};Te.readToken_pipe_amp=function(e){var t=this.input.charCodeAt(this.pos+1);if(t===e){if(this.options.ecmaVersion>=12){var r=this.input.charCodeAt(this.pos+2);if(r===61)return this.finishOp(f.assign,3)}return this.finishOp(e===124?f.logicalOR:f.logicalAND,2)}return t===61?this.finishOp(f.assign,2):this.finishOp(e===124?f.bitwiseOR:f.bitwiseAND,1)};Te.readToken_caret=function(){var e=this.input.charCodeAt(this.pos+1);return e===61?this.finishOp(f.assign,2):this.finishOp(f.bitwiseXOR,1)};Te.readToken_plus_min=function(e){var t=this.input.charCodeAt(this.pos+1);return t===e?t===45&&!this.inModule&&this.input.charCodeAt(this.pos+2)===62&&(this.lastTokEnd===0||Pt.test(this.input.slice(this.lastTokEnd,this.pos)))?(this.skipLineComment(3),this.skipSpace(),this.nextToken()):this.finishOp(f.incDec,2):t===61?this.finishOp(f.assign,2):this.finishOp(f.plusMin,1)};Te.readToken_lt_gt=function(e){var t=this.input.charCodeAt(this.pos+1),r=1;return t===e?(r=e===62&&this.input.charCodeAt(this.pos+2)===62?3:2,this.input.charCodeAt(this.pos+r)===61?this.finishOp(f.assign,r+1):this.finishOp(f.bitShift,r)):t===33&&e===60&&!this.inModule&&this.input.charCodeAt(this.pos+2)===45&&this.input.charCodeAt(this.pos+3)===45?(this.skipLineComment(4),this.skipSpace(),this.nextToken()):(t===61&&(r=2),this.finishOp(f.relational,r))};Te.readToken_eq_excl=function(e){var t=this.input.charCodeAt(this.pos+1);return t===61?this.finishOp(f.equality,this.input.charCodeAt(this.pos+2)===61?3:2):e===61&&t===62&&this.options.ecmaVersion>=6?(this.pos+=2,this.finishToken(f.arrow)):this.finishOp(e===61?f.eq:f.prefix,1)};Te.readToken_question=function(){var e=this.options.ecmaVersion;if(e>=11){var t=this.input.charCodeAt(this.pos+1);if(t===46){var r=this.input.charCodeAt(this.pos+2);if(r<48||r>57)return this.finishOp(f.questionDot,2)}if(t===63){if(e>=12){var n=this.input.charCodeAt(this.pos+2);if(n===61)return this.finishOp(f.assign,3)}return this.finishOp(f.coalesce,2)}}return this.finishOp(f.question,1)};Te.readToken_numberSign=function(){var e=this.options.ecmaVersion,t=35;if(e>=13&&(++this.pos,t=this.fullCharCodeAtPos(),cr(t,!0)||t===92))return this.finishToken(f.privateId,this.readWord1());this.raise(this.pos,"Unexpected character '"+vr(t)+"'")};Te.getTokenFromCode=function(e){switch(e){case 46:return this.readToken_dot();case 40:return++this.pos,this.finishToken(f.parenL);case 41:return++this.pos,this.finishToken(f.parenR);case 59:return++this.pos,this.finishToken(f.semi);case 44:return++this.pos,this.finishToken(f.comma);case 91:return++this.pos,this.finishToken(f.bracketL);case 93:return++this.pos,this.finishToken(f.bracketR);case 123:return++this.pos,this.finishToken(f.braceL);case 125:return++this.pos,this.finishToken(f.braceR);case 58:return++this.pos,this.finishToken(f.colon);case 96:if(this.options.ecmaVersion<6)break;return++this.pos,this.finishToken(f.backQuote);case 48:var t=this.input.charCodeAt(this.pos+1);if(t===120||t===88)return this.readRadixNumber(16);if(this.options.ecmaVersion>=6){if(t===111||t===79)return this.readRadixNumber(8);if(t===98||t===66)return this.readRadixNumber(2)}case 49:case 50:case 51:case 52:case 53:case 54:case 55:case 56:case 57:return this.readNumber(!1);case 34:case 39:return this.readString(e);case 47:return this.readToken_slash();case 37:case 42:return this.readToken_mult_modulo_exp(e);case 124:case 38:return this.readToken_pipe_amp(e);case 94:return this.readToken_caret();case 43:case 45:return this.readToken_plus_min(e);case 60:case 62:return this.readToken_lt_gt(e);case 61:case 33:return this.readToken_eq_excl(e);case 63:return this.readToken_question();case 126:return this.finishOp(f.prefix,1);case 35:return this.readToken_numberSign()}this.raise(this.pos,"Unexpected character '"+vr(e)+"'")};Te.finishOp=function(e,t){var r=this.input.slice(this.pos,this.pos+t);return this.pos+=t,this.finishToken(e,r)};Te.readRegexp=function(){for(var e,t,r=this.pos;;){this.pos>=this.input.length&&this.raise(r,"Unterminated regular expression");var n=this.input.charAt(this.pos);if(Pt.test(n)&&this.raise(r,"Unterminated regular expression"),e)e=!1;else{if(n==="[")t=!0;else if(n==="]"&&t)t=!1;else if(n==="/"&&!t)break;e=n==="\\"}++this.pos}var i=this.input.slice(r,this.pos);++this.pos;var s=this.pos,o=this.readWord1();this.containsEsc&&this.unexpected(s);var a=this.regexpState||(this.regexpState=new pr(this));a.reset(r,i,o),this.validateRegExpFlags(a),this.validateRegExpPattern(a);var l=null;try{l=new RegExp(i,o)}catch{}return this.finishToken(f.regexp,{pattern:i,flags:o,value:l})};Te.readInt=function(e,t,r){for(var n=this.options.ecmaVersion>=12&&t===void 0,i=r&&this.input.charCodeAt(this.pos)===48,s=this.pos,o=0,a=0,l=0,u=t??1/0;l<u;++l,++this.pos){var c=this.input.charCodeAt(this.pos),h=void 0;if(n&&c===95){i&&this.raiseRecoverable(this.pos,"Numeric separator is not allowed in legacy octal numeric literals"),a===95&&this.raiseRecoverable(this.pos,"Numeric separator must be exactly one underscore"),l===0&&this.raiseRecoverable(this.pos,"Numeric separator is not allowed at the first of digits"),a=c;continue}if(c>=97?h=c-97+10:c>=65?h=c-65+10:c>=48&&c<=57?h=c-48:h=1/0,h>=e)break;a=c,o=o*e+h}return n&&a===95&&this.raiseRecoverable(this.pos-1,"Numeric separator is not allowed at the last of digits"),this.pos===s||t!=null&&this.pos-s!==t?null:o};Te.readRadixNumber=function(e){var t=this.pos;this.pos+=2;var r=this.readInt(e);return r==null&&this.raise(this.start+2,"Expected number in radix "+e),this.options.ecmaVersion>=11&&this.input.charCodeAt(this.pos)===110?(r=nu(this.input.slice(t,this.pos)),++this.pos):cr(this.fullCharCodeAtPos())&&this.raise(this.pos,"Identifier directly after number"),this.finishToken(f.num,r)};Te.readNumber=function(e){var t=this.pos;!e&&this.readInt(10,void 0,!0)===null&&this.raise(t,"Invalid number");var r=this.pos-t>=2&&this.input.charCodeAt(t)===48;r&&this.strict&&this.raise(t,"Invalid number");var n=this.input.charCodeAt(this.pos);if(!r&&!e&&this.options.ecmaVersion>=11&&n===110){var i=nu(this.input.slice(t,this.pos));return++this.pos,cr(this.fullCharCodeAtPos())&&this.raise(this.pos,"Identifier directly after number"),this.finishToken(f.num,i)}r&&/[89]/.test(this.input.slice(t,this.pos))&&(r=!1),n===46&&!r&&(++this.pos,this.readInt(10),n=this.input.charCodeAt(this.pos)),(n===69||n===101)&&!r&&(n=this.input.charCodeAt(++this.pos),(n===43||n===45)&&++this.pos,this.readInt(10)===null&&this.raise(t,"Invalid number")),cr(this.fullCharCodeAtPos())&&this.raise(this.pos,"Identifier directly after number");var s=Uf(this.input.slice(t,this.pos),r);return this.finishToken(f.num,s)};Te.readCodePoint=function(){var e=this.input.charCodeAt(this.pos),t;if(e===123){this.options.ecmaVersion<6&&this.unexpected();var r=++this.pos;t=this.readHexChar(this.input.indexOf("}",this.pos)-this.pos),++this.pos,t>1114111&&this.invalidStringToken(r,"Code point out of bounds")}else t=this.readHexChar(4);return t};Te.readString=function(e){for(var t="",r=++this.pos;;){this.pos>=this.input.length&&this.raise(this.start,"Unterminated string constant");var n=this.input.charCodeAt(this.pos);if(n===e)break;n===92?(t+=this.input.slice(r,this.pos),t+=this.readEscapedChar(!1),r=this.pos):n===8232||n===8233?(this.options.ecmaVersion<10&&this.raise(this.start,"Unterminated string constant"),++this.pos,this.options.locations&&(this.curLine++,this.lineStart=this.pos)):(mn(n)&&this.raise(this.start,"Unterminated string constant"),++this.pos)}return t+=this.input.slice(r,this.pos++),this.finishToken(f.string,t)};iu={};Te.tryReadTemplateToken=function(){this.inTemplateElement=!0;try{this.readTmplToken()}catch(e){if(e===iu)this.readInvalidTemplateToken();else throw e}this.inTemplateElement=!1};Te.invalidStringToken=function(e,t){if(this.inTemplateElement&&this.options.ecmaVersion>=9)throw iu;this.raise(e,t)};Te.readTmplToken=function(){for(var e="",t=this.pos;;){this.pos>=this.input.length&&this.raise(this.start,"Unterminated template");var r=this.input.charCodeAt(this.pos);if(r===96||r===36&&this.input.charCodeAt(this.pos+1)===123)return this.pos===this.start&&(this.type===f.template||this.type===f.invalidTemplate)?r===36?(this.pos+=2,this.finishToken(f.dollarBraceL)):(++this.pos,this.finishToken(f.backQuote)):(e+=this.input.slice(t,this.pos),this.finishToken(f.template,e));if(r===92)e+=this.input.slice(t,this.pos),e+=this.readEscapedChar(!0),t=this.pos;else if(mn(r)){switch(e+=this.input.slice(t,this.pos),++this.pos,r){case 13:this.input.charCodeAt(this.pos)===10&&++this.pos;case 10:e+=`
`;break;default:e+=String.fromCharCode(r);break}this.options.locations&&(++this.curLine,this.lineStart=this.pos),t=this.pos}else++this.pos}};Te.readInvalidTemplateToken=function(){for(;this.pos<this.input.length;this.pos++)switch(this.input[this.pos]){case"\\":++this.pos;break;case"$":if(this.input[this.pos+1]!=="{")break;case"`":return this.finishToken(f.invalidTemplate,this.input.slice(this.start,this.pos));case"\r":this.input[this.pos+1]===`
`&&++this.pos;case`
`:case"\u2028":case"\u2029":++this.curLine,this.lineStart=this.pos+1;break}this.raise(this.start,"Unterminated template")};Te.readEscapedChar=function(e){var t=this.input.charCodeAt(++this.pos);switch(++this.pos,t){case 110:return`
`;case 114:return"\r";case 120:return String.fromCharCode(this.readHexChar(2));case 117:return vr(this.readCodePoint());case 116:return"	";case 98:return"\b";case 118:return"\v";case 102:return"\f";case 13:this.input.charCodeAt(this.pos)===10&&++this.pos;case 10:return this.options.locations&&(this.lineStart=this.pos,++this.curLine),"";case 56:case 57:if(this.strict&&this.invalidStringToken(this.pos-1,"Invalid escape sequence"),e){var r=this.pos-1;this.invalidStringToken(r,"Invalid escape sequence in template string")}default:if(t>=48&&t<=55){var n=this.input.substr(this.pos-1,3).match(/^[0-7]+/)[0],i=parseInt(n,8);return i>255&&(n=n.slice(0,-1),i=parseInt(n,8)),this.pos+=n.length-1,t=this.input.charCodeAt(this.pos),(n!=="0"||t===56||t===57)&&(this.strict||e)&&this.invalidStringToken(this.pos-1-n.length,e?"Octal literal in template string":"Octal literal in strict mode"),String.fromCharCode(i)}return mn(t)?(this.options.locations&&(this.lineStart=this.pos,++this.curLine),""):String.fromCharCode(t)}};Te.readHexChar=function(e){var t=this.pos,r=this.readInt(16,e);return r===null&&this.invalidStringToken(t,"Bad character escape sequence"),r};Te.readWord1=function(){this.containsEsc=!1;for(var e="",t=!0,r=this.pos,n=this.options.ecmaVersion>=6;this.pos<this.input.length;){var i=this.fullCharCodeAtPos();if(Pr(i,n))this.pos+=i<=65535?1:2;else if(i===92){this.containsEsc=!0,e+=this.input.slice(r,this.pos);var s=this.pos;this.input.charCodeAt(++this.pos)!==117&&this.invalidStringToken(this.pos,"Expecting Unicode escape sequence \\uXXXX"),++this.pos;var o=this.readCodePoint();(t?cr:Pr)(o,n)||this.invalidStringToken(s,"Invalid Unicode escape"),e+=vr(o),r=this.pos}else break;t=!1}return e+this.input.slice(r,this.pos)};Te.readWord=function(){var e=this.readWord1(),t=f.name;return this.keywords.test(e)&&(t=Qs[e]),this.finishToken(t,e)};Vf="8.15.0";yt.acorn={Parser:yt,version:Vf,defaultOptions:Gs,Position:Yn,SourceLocation:Pi,getLineInfo:Sl,Node:Vi,TokenType:Pe,tokTypes:f,keywordTypes:Qs,TokContext:er,tokContexts:st,isIdentifierChar:Pr,isIdentifierStart:cr,Token:sa,isNewLine:mn,lineBreak:Pt,lineBreakG:hf,nonASCIIwhitespace:Dl}});var ou={};ss(ou,{runExample:()=>qf});function qf(e){let t=[],r=n=>{throw new Error(n)};try{let g=function(b){o-=b,o<0&&r("\u8D85\u8FC7\u5B58\u50A8\u4E0A\u9650")},m=function(b,_,w){switch(h(_),h(w),b){case"+":{let k=_+w;return typeof k=="string"&&g(k.length),k}case"-":return _-w;case"*":return _*w;case"/":return _/w;case"%":return _%w;case"**":return _**w;case"==":return _==w;case"!=":return _!=w;case"===":return _===w;case"!==":return _!==w;case"<":return _<w;case">":return _>w;case"<=":return _<=w;case">=":return _>=w;default:r("\u4E0D\u652F\u6301\u8FD0\u7B97 "+b)}},d=function(b,_,w){if(b.type==="Identifier"){let R=c(_,b.name),S=R.get(b.name);return{get:()=>S.value,set:O=>{S.fixed&&r("\u5E38\u91CF\u4E0D\u80FD\u91CD\u65B0\u8D4B\u503C"),S.value=O}}}b.type!=="MemberExpression"&&r("\u8D4B\u503C\u76EE\u6807\u65E0\u6548");let k=C(b.object,_,w+1);!Array.isArray(k)&&typeof k!="string"&&r("\u53EA\u5141\u8BB8\u8BFB\u53D6\u6570\u7EC4\u548C\u5B57\u7B26\u4E32");let A=b.computed?C(b.property,_,w+1):b.property.name;return A==="length"?{get:()=>k.length,set:()=>r("\u957F\u5EA6\u53EA\u8BFB")}:((!Number.isInteger(A)||A<0||A>4095)&&r("\u4E0B\u6807\u8D85\u51FA\u8303\u56F4"),{get:()=>k[A],set:R=>{Array.isArray(k)||r("\u5B57\u7B26\u4E32\u53EA\u8BFB"),g(Math.max(0,A-k.length+1)),k[A]=h(R)}})},C=function(b,_,w){(--s<0||Date.now()>n||w>64)&&r("\u8FD0\u884C\u8D85\u65F6\u6216\u8D85\u8FC7\u8BA1\u7B97\u4E0A\u9650");let k=(A,R=_)=>C(A,R,w+1);switch(b.type){case"Program":case"BlockStatement":{let A=b.type==="Program"?_:[new Map,..._];for(let R of b.body){let S=k(R,A);if(S)return S}return}case"EmptyStatement":return;case"ExpressionStatement":k(b.expression);return;case"VariableDeclaration":for(let A of b.declarations)A.id.type!=="Identifier"&&r("\u53D8\u91CF\u540D\u65E0\u6548"),_[0].set(A.id.name,{value:A.init?k(A.init):void 0,fixed:b.kind==="const"});return;case"Literal":return(b.regex||b.bigint)&&r("\u4E0D\u652F\u6301\u8BE5\u5B57\u9762\u91CF"),h(b.value);case"Identifier":case"MemberExpression":return d(b,_,w).get();case"ArrayExpression":return g(b.elements.length),b.elements.map(A=>A?h(k(A)):void 0);case"UnaryExpression":{let A=h(k(b.argument));if(b.operator==="!")return!A;if(b.operator==="-")return-A;if(b.operator==="+")return+A;break}case"BinaryExpression":return m(b.operator,k(b.left),k(b.right));case"LogicalExpression":return b.operator==="&&"?k(b.left)&&k(b.right):b.operator==="||"?k(b.left)||k(b.right):k(b.left)??k(b.right);case"ConditionalExpression":return k(b.test)?k(b.consequent):k(b.alternate);case"AssignmentExpression":{let A=d(b.left,_,w),R=b.operator==="="?k(b.right):m(b.operator.slice(0,-1),A.get(),k(b.right));return A.set(R),R}case"UpdateExpression":{let A=d(b.argument,_,w),R=Number(h(A.get())),S=R+(b.operator==="++"?1:-1);return A.set(S),b.prefix?S:R}case"IfStatement":return k(b.test)?k(b.consequent):b.alternate?k(b.alternate):void 0;case"ForStatement":case"WhileStatement":{let A=[new Map,..._];for(b.init&&k(b.init,A);!b.test||k(b.test,A);){let R=k(b.body,A);if(R?.stop)return;if(R?.returned)return R;b.update&&k(b.update,A)}return}case"BreakStatement":return{stop:!0};case"ContinueStatement":return{skip:!0};case"FunctionDeclaration":(w!==1||b.async||b.generator||b.params.some(A=>A.type!=="Identifier"))&&r("\u53EA\u652F\u6301\u666E\u901A\u9876\u5C42\u51FD\u6570"),l.set(b.id.name,b);return;case"ReturnStatement":return{returned:!0,value:b.argument?k(b.argument):void 0};case"CallExpression":{let A=b.callee,R=b.arguments.map(O=>k(O));if(A.type==="Identifier"&&l.has(A.name)){let O=l.get(A.name);return k(O.body,[new Map(O.params.map((v,y)=>[v.name,{value:R[y]}])),...u])?.value}if(A.type!=="MemberExpression"||A.computed)break;let S=A.property.name;if(A.object.type==="Identifier"&&A.object.name==="console"&&["log","warn","error"].includes(S)){let O=[];for(let v of R){if(Array.isArray(v)){let E=v.length;for(let B of v)(E+=String(B).length)>8192&&r("\u8F93\u51FA\u8FC7\u591A")}let y=Array.isArray(v)?JSON.stringify(v):String(v);a+=y.length+1,(a>8192||t.length>=100)&&r("\u8F93\u51FA\u8FC7\u591A"),O.push(y)}t.push(O.join(" "));return}if(A.object.type==="Identifier"&&A.object.name==="Math"&&["abs","round","floor","ceil","pow","max","min","sqrt","sin","cos"].includes(S))return Math[S](...R.map(h));if(S==="push"){let O=k(A.object);if(Array.isArray(O)&&O.length+R.length<=4096)return g(R.length),O.push(...R.map(h))}break}}r("\u6559\u5B66\u6A21\u5F0F\u4E0D\u652F\u6301 "+b.type)};(typeof e!="string"||e.length>12e3)&&r("\u793A\u4F8B\u8FC7\u957F");let n=Date.now()+350,i=su(e,{ecmaVersion:2020}),s=2e4,o=25e4,a=0,l=new Map,u=[new Map],c=(b,_)=>b.find(w=>w.has(_))||r("\u672A\u77E5\u540D\u79F0 "+_),h=b=>(b!==null&&!["number","string","boolean","undefined"].includes(typeof b)&&r("\u53EA\u5141\u8BB8\u57FA\u672C\u6570\u503C"),b);return C(i,u,0),t.join(`
`)||"\u6267\u884C\u5B8C\u6210\uFF08\u65E0\u8F93\u51FA\uFF09"}catch(n){return"\u8FD0\u884C\u9519\u8BEF\uFF1A"+String(n.message).slice(0,240)}}var lu=is(()=>{au()});var gu={};ss(gu,{default:()=>km});function em(e){let t=e.regex,r=e.COMMENT("//","$",{contains:[{begin:/\\\n/}]}),n="decltype\\(auto\\)",i="[a-zA-Z_]\\w*::",s="("+n+"|"+t.optional(i)+"[a-zA-Z_]\\w*"+t.optional("<[^<>]+>")+")",o=t.concat(/\batomic_/,t.either("bool","char","schar","uchar","short","ushort","int","uint","long","ulong","llong","ullong","char16_t","char32_t","wchar_t","int_least8_t","uint_least8_t","int_least16_t","uint_least16_t","int_least32_t","uint_least32_t","int_least64_t","uint_least64_t","int_fast8_t","uint_fast8_t","int_fast16_t","uint_fast16_t","int_fast32_t","uint_fast32_t","int_fast64_t","uint_fast64_t","intptr_t","uintptr_t","size_t","ptrdiff_t","intmax_t","uintmax_t"),/\b/),a={className:"type",variants:[{begin:"\\b[a-z\\d_]*_t\\b"},{match:o}]},l={className:"string",variants:[{begin:'(u8?|U|L)?"',end:'"',illegal:"\\n",contains:[e.BACKSLASH_ESCAPE]},{begin:"(u8?|U|L)?'(\\\\(x[0-9A-Fa-f]{2}|u[0-9A-Fa-f]{4,8}|[0-7]{3}|\\S)|.)",end:"'",illegal:"."},e.END_SAME_AS_BEGIN({begin:/(?:u8?|U|L)?R"([^()\\\s"]{0,16})\(/,end:/\)([^()\\\s"]{0,16})"/})]},u={className:"number",variants:[{match:/\b(0b[01']+)/},{match:/(-?)\b([\d']+(\.[\d']*)?|\.[\d']+)((ll|LL|l|L)(u|U)?|(u|U)(ll|LL|l|L)?|f|F|b|B)/},{match:/(-?)\b(0[xX][a-fA-F0-9]+(?:'[a-fA-F0-9]+)*(?:\.[a-fA-F0-9]*(?:'[a-fA-F0-9]*)*)?(?:[pP][-+]?[0-9]+)?(l|L)?(u|U)?)/},{match:/(-?)\b\d+(?:'\d+)*(?:\.\d*(?:'\d*)*)?(?:[eE][-+]?\d+)?/}],relevance:0},c={scope:"meta",begin:/#\s*include\b/,end:/$/,keywords:{keyword:"include"},contains:[{begin:/\\\n/},l,{scope:"string",begin:/<.*?>/},r,e.C_BLOCK_COMMENT_MODE]},h={className:"meta",begin:/#\s*[a-z]+\b/,end:/$/,keywords:{keyword:"if else elif endif define undef warning error line pragma _Pragma ifdef ifndef elifdef elifndef include"},contains:[{begin:/\\\n/,relevance:0},e.inherit(l,{className:"string"}),r,e.C_BLOCK_COMMENT_MODE]},g=[c,h],m={className:"title",begin:t.optional(i)+e.IDENT_RE,relevance:0},d=t.optional(i)+e.IDENT_RE+"\\s*\\(",C=12,b={keyword:["asm","auto","break","case","continue","default","do","else","enum","extern","for","fortran","goto","if","inline","register","restrict","return","sizeof","typeof","typeof_unqual","struct","switch","typedef","union","volatile","while","_Alignas","_Alignof","_Atomic","_Generic","_Noreturn","_Static_assert","_Thread_local","alignas","alignof","noreturn","static_assert","thread_local","_Pragma"],type:["float","double","signed","unsigned","int","short","long","char","void","_Bool","_BitInt","_Complex","_Imaginary","_Decimal32","_Decimal64","_Decimal96","_Decimal128","_Decimal64x","_Decimal128x","_Float16","_Float32","_Float64","_Float128","_Float32x","_Float64x","_Float128x","const","static","constexpr","complex","bool","imaginary"],literal:"true false NULL",built_in:"std string wstring cin cout cerr clog stdin stdout stderr stringstream istringstream ostringstream auto_ptr deque list queue stack vector map set pair bitset multiset multimap unordered_set unordered_map unordered_multiset unordered_multimap priority_queue make_pair array shared_ptr abort terminate abs acos asin atan2 atan calloc ceil cosh cos exit exp fabs floor fmod fprintf fputs free frexp fscanf future isalnum isalpha iscntrl isdigit isgraph islower isprint ispunct isspace isupper isxdigit tolower toupper labs ldexp log10 log malloc realloc memchr memcmp memcpy memset modf pow printf putchar puts scanf sinh sin snprintf sprintf sqrt sscanf strcat strchr strcmp strcpy strcspn strlen strncat strncmp strncpy strpbrk strrchr strspn strstr tanh tan vfprintf vprintf vsprintf endl initializer_list unique_ptr"},_=[...g,a,r,e.C_BLOCK_COMMENT_MODE,u,l],w={variants:[{begin:/=/,end:/;/},{begin:/\(/,end:/\)/},{beginKeywords:"new throw return else",end:/;/}],keywords:b,contains:_.concat([{begin:/\(/,end:/\)/,keywords:b,contains:_.concat(["self"]),relevance:0}]),relevance:0},k={begin:"("+s+"[\\*&\\s]+){1,"+C+"}"+d,returnBegin:!0,end:/[{;=]/,excludeEnd:!0,keywords:b,illegal:/[^\w\s\*&:<>.]/,contains:[{begin:n,keywords:b,relevance:0},{begin:d,returnBegin:!0,contains:[e.inherit(m,{className:"title.function"})],relevance:0},{relevance:0,match:/,/},{className:"params",begin:/\(/,end:/\)/,keywords:b,relevance:0,contains:[r,e.C_BLOCK_COMMENT_MODE,l,u,a,{begin:/\(/,end:/\)/,keywords:b,relevance:0,contains:["self",r,e.C_BLOCK_COMMENT_MODE,l,u,a]}]},a,r,e.C_BLOCK_COMMENT_MODE,...g]};return{name:"C",aliases:["h"],keywords:b,disableAutodetect:!0,illegal:"</",contains:[].concat(w,k,_,[...g,{begin:e.IDENT_RE+"::",keywords:b},{className:"class",beginKeywords:"enum class struct union",end:/[{;:<>=]/,contains:[{beginKeywords:"final class struct"},e.TITLE_MODE]}]),exports:{preprocessor:h,strings:l,keywords:b}}}function tm(e){let t=e.regex,r=e.COMMENT("//","$",{contains:[{begin:/\\\n/}]}),n="decltype\\(auto\\)",i="[a-zA-Z_]\\w*::",s="(?!struct)("+n+"|"+t.optional(i)+"[a-zA-Z_]\\w*"+t.optional("<[^<>]+>")+")",o={className:"type",begin:"\\b[a-z\\d_]*_t\\b"},a={className:"string",variants:[{begin:'(u8?|U|L)?"',end:'"',illegal:"\\n",contains:[e.BACKSLASH_ESCAPE]},{begin:"(u8?|U|L)?'(\\\\(x[0-9A-Fa-f]{2}|u[0-9A-Fa-f]{4,8}|[0-7]{3}|\\S)|.)",end:"'",illegal:"."},e.END_SAME_AS_BEGIN({begin:/(?:u8?|U|L)?R"([^()\\\s"]{0,16})\(/,end:/\)([^()\\\s"]{0,16})"/})]},l={className:"number",variants:[{begin:"[+-]?(?:(?:\\b[0-9](?:'?[0-9])*\\.(?:[0-9](?:'?[0-9])*)?|\\.[0-9](?:'?[0-9])*)(?:[Ee][+-]?[0-9](?:'?[0-9])*)?|\\b[0-9](?:'?[0-9])*[Ee][+-]?[0-9](?:'?[0-9])*|\\b0[Xx](?:[0-9A-Fa-f](?:'?[0-9A-Fa-f])*(?:\\.(?:[0-9A-Fa-f](?:'?[0-9A-Fa-f])*)?)?|\\.[0-9A-Fa-f](?:'?[0-9A-Fa-f])*)[Pp][+-]?[0-9](?:'?[0-9])*)(?:[Ff](?:16|32|64|128)?|(BF|bf)16|[Ll]|)"},{begin:"[+-]?\\b(?:0[Bb][01](?:'?[01])*|0[Xx][0-9A-Fa-f](?:'?[0-9A-Fa-f])*|0(?:'?[0-7])*|[1-9](?:'?[0-9])*)(?:[Uu](?:LL?|ll?)|[Uu][Zz]?|(?:LL?|ll?)[Uu]?|[Zz][Uu]|)"}],relevance:0},u={scope:"meta",begin:/#\s*include\b/,end:/$/,keywords:{keyword:"include"},contains:[{begin:/\\\n/},a,{scope:"string",begin:/<.*?>/},r,e.C_BLOCK_COMMENT_MODE]},c={className:"meta",begin:/#\s*[a-z]+\b/,end:/$/,keywords:{keyword:"if else elif endif define undef warning error line pragma _Pragma ifdef ifndef include"},contains:[{begin:/\\\n/,relevance:0},e.inherit(a,{className:"string"}),r,e.C_BLOCK_COMMENT_MODE]},h=[u,c],g={className:"title",begin:t.optional(i)+e.IDENT_RE,relevance:0},m=t.optional(i)+e.IDENT_RE+"\\s*\\(",d=12,C=["alignas","alignof","and","and_eq","asm","atomic_cancel","atomic_commit","atomic_noexcept","auto","bitand","bitor","break","case","catch","class","co_await","co_return","co_yield","compl","concept","const_cast|10","consteval","constexpr","constinit","continue","decltype","default","delete","do","dynamic_cast|10","else","enum","explicit","export","extern","false","final","for","friend","goto","if","import","inline","module","mutable","namespace","new","noexcept","not","not_eq","nullptr","operator","or","or_eq","override","private","protected","public","reflexpr","register","reinterpret_cast|10","requires","return","sizeof","static_assert","static_cast|10","struct","switch","synchronized","template","this","thread_local","throw","transaction_safe","transaction_safe_dynamic","true","try","typedef","typeid","typename","union","using","virtual","volatile","while","xor","xor_eq"],b=["bool","char","char16_t","char32_t","char8_t","double","float","int","long","short","void","wchar_t","unsigned","signed","const","static"],_=["any","auto_ptr","barrier","binary_semaphore","bitset","complex","condition_variable","condition_variable_any","counting_semaphore","deque","false_type","flat_map","flat_set","future","imaginary","initializer_list","istringstream","jthread","latch","lock_guard","multimap","multiset","mutex","optional","ostringstream","packaged_task","pair","promise","priority_queue","queue","recursive_mutex","recursive_timed_mutex","scoped_lock","set","shared_future","shared_lock","shared_mutex","shared_timed_mutex","shared_ptr","stack","string_view","stringstream","timed_mutex","thread","true_type","tuple","unique_lock","unique_ptr","unordered_map","unordered_multimap","unordered_multiset","unordered_set","variant","vector","weak_ptr","wstring","wstring_view"],w=["abort","abs","acos","apply","as_const","asin","atan","atan2","calloc","ceil","cerr","cin","clog","cos","cosh","cout","declval","endl","exchange","exit","exp","fabs","floor","fmod","forward","fprintf","fputs","free","frexp","fscanf","future","invoke","isalnum","isalpha","iscntrl","isdigit","isgraph","islower","isprint","ispunct","isspace","isupper","isxdigit","labs","launder","ldexp","log","log10","make_pair","make_shared","make_shared_for_overwrite","make_tuple","make_unique","malloc","memchr","memcmp","memcpy","memset","modf","move","pow","printf","putchar","puts","realloc","scanf","sin","sinh","snprintf","sprintf","sqrt","sscanf","std","stderr","stdin","stdout","strcat","strchr","strcmp","strcpy","strcspn","strlen","strncat","strncmp","strncpy","strpbrk","strrchr","strspn","strstr","swap","tan","tanh","terminate","to_underlying","tolower","toupper","vfprintf","visit","vprintf","vsprintf"],k={type:b,keyword:C,literal:["NULL","false","nullopt","nullptr","true"],built_in:["_Pragma"],_type_hints:_},A={className:"function.dispatch",relevance:0,keywords:{_hint:w},begin:t.concat(/\b/,`(?!${C.join("|")})`,e.IDENT_RE,t.lookahead(/(<[^<>]+>|)\s*\(/))},R=[A,...h,o,r,e.C_BLOCK_COMMENT_MODE,l,a],S={variants:[{begin:/=/,end:/;/},{begin:/\(/,end:/\)/},{beginKeywords:"new throw return else",end:/;/}],keywords:k,contains:R.concat([{begin:/\(/,end:/\)/,keywords:k,contains:R.concat(["self"]),relevance:0}]),relevance:0},O={className:"function",begin:"("+s+"[\\*&\\s]+){1,"+d+"}"+m,returnBegin:!0,end:/[{;=]/,excludeEnd:!0,keywords:k,illegal:/[^\w\s\*&:<>.]/,contains:[{begin:n,keywords:k,relevance:0},{begin:m,returnBegin:!0,contains:[g],relevance:0},{begin:/::/,relevance:0},{begin:/:/,endsWithParent:!0,contains:[a,l]},{relevance:0,match:/,/},{className:"params",begin:/\(/,end:/\)/,keywords:k,relevance:0,contains:[r,e.C_BLOCK_COMMENT_MODE,a,l,o,{begin:/\(/,end:/\)/,keywords:k,relevance:0,contains:["self",r,e.C_BLOCK_COMMENT_MODE,a,l,o]}]},o,r,e.C_BLOCK_COMMENT_MODE,...h]};return{name:"C++",aliases:["cc","c++","h++","hpp","hh","hxx","cxx"],keywords:k,illegal:"</",classNameAliases:{"function.dispatch":"built_in"},contains:[].concat(S,O,A,R,[...h,{begin:"\\b(deque|list|queue|priority_queue|pair|stack|vector|map|set|bitset|multiset|multimap|unordered_map|unordered_set|unordered_multiset|unordered_multimap|array|tuple|optional|variant|function|flat_map|flat_set)\\s*<(?!<)",end:">",keywords:k,contains:["self",o]},{begin:e.IDENT_RE+"::",keywords:k},{match:[/\b(?:enum(?:\s+(?:class|struct))?|class|struct|union)/,/\s+/,/\w+/],className:{1:"keyword",3:"title.class"}}])}}function am(e){let t=e.regex,r=(se,{after:Re})=>{let K="</"+se[0].slice(1);return se.input.indexOf(K,Re)!==-1},n=uu,i={begin:"<>",end:"</>"},s=/<[A-Za-z0-9\\._:-]+\s*\/>/,o={begin:/<[A-Za-z0-9\\._:-]+/,end:/\/[A-Za-z0-9\\._:-]+>|\/>/,isTrulyOpeningTag:(se,Re)=>{let K=se[0].length+se.index,Ce=se.input[K];if(Ce==="<"||Ce===","){Re.ignoreMatch();return}Ce===">"&&(r(se,{after:K})||Re.ignoreMatch());let ie,le=se.input.substring(K);if(ie=le.match(/^\s*=/)){Re.ignoreMatch();return}if((ie=le.match(/^\s+extends\s+/))&&ie.index===0){Re.ignoreMatch();return}}},a={$pattern:uu,keyword:rm,literal:nm,built_in:sm,"variable.language":im},l="[0-9](_?[0-9])*",u=`\\.(${l})`,c="0|[1-9](_?[0-9])*|0[0-7]*[89][0-9]*",h={className:"number",variants:[{begin:`(\\b(${c})((${u})|\\.)?|(${u}))[eE][+-]?(${l})\\b`},{begin:`\\b(${c})\\b((${u})\\b|\\.)?|(${u})\\b`},{begin:"\\b(0|[1-9](_?[0-9])*)n\\b"},{begin:"\\b0[xX][0-9a-fA-F](_?[0-9a-fA-F])*n?\\b"},{begin:"\\b0[bB][0-1](_?[0-1])*n?\\b"},{begin:"\\b0[oO][0-7](_?[0-7])*n?\\b"},{begin:"\\b0[0-7]+n?\\b"}],relevance:0},g={className:"subst",begin:"\\$\\{",end:"\\}",keywords:a,contains:[]},m={begin:".?html`",end:"",starts:{end:"`",returnEnd:!1,contains:[e.BACKSLASH_ESCAPE,g],subLanguage:"xml"}},d={begin:".?css`",end:"",starts:{end:"`",returnEnd:!1,contains:[e.BACKSLASH_ESCAPE,g],subLanguage:"css"}},C={begin:".?gql`",end:"",starts:{end:"`",returnEnd:!1,contains:[e.BACKSLASH_ESCAPE,g],subLanguage:"graphql"}},b={className:"string",begin:"`",end:"`",contains:[e.BACKSLASH_ESCAPE,g]},_={className:"comment",variants:[e.COMMENT(/\/\*\*(?!\/)/,"\\*/",{relevance:0,contains:[{begin:"(?=@[A-Za-z]+)",relevance:0,contains:[{className:"doctag",begin:"@[A-Za-z]+"},{className:"type",begin:"\\{",end:"\\}",excludeEnd:!0,excludeBegin:!0,relevance:0},{className:"variable",begin:n+"(?=\\s*(-)|$)",endsParent:!0,relevance:0},{begin:/(?=[^\n])\s/,relevance:0}]}]}),e.C_BLOCK_COMMENT_MODE,e.C_LINE_COMMENT_MODE]},w=[e.APOS_STRING_MODE,e.QUOTE_STRING_MODE,m,d,C,b,{match:/\$\d+/},h];g.contains=w.concat({begin:/\{/,end:/\}/,keywords:a,contains:["self"].concat(w)});let k=[].concat(_,g.contains),A=k.concat([{begin:/(\s*)\(/,end:/\)/,keywords:a,contains:["self"].concat(k)}]),R={className:"params",begin:/(\s*)\(/,end:/\)/,excludeBegin:!0,excludeEnd:!0,keywords:a,contains:A},S={variants:[{match:[/class/,/\s+/,n,/\s+/,/extends/,/\s+/,t.concat(n,"(",t.concat(/\./,n),")*")],scope:{1:"keyword",3:"title.class",5:"keyword",7:"title.class.inherited"}},{match:[/class/,/\s+/,n],scope:{1:"keyword",3:"title.class"}}]},O={relevance:0,match:t.either(/\bJSON/,/\b[A-Z][a-z]+([A-Z][a-z]*|\d)*/,/\b[A-Z]{2,}([A-Z][a-z]+|\d)+([A-Z][a-z]*)*/,/\b[A-Z]{2,}[a-z]+([A-Z][a-z]+|\d)*([A-Z][a-z]*)*/),className:"title.class",keywords:{_:[...du,...fu]}},v={label:"use_strict",className:"meta",relevance:10,begin:/^\s*['"]use (strict|asm)['"]/},y={variants:[{match:[/function/,/\s+/,n,/(?=\s*\()/]},{match:[/function/,/\s*(?=\()/]}],className:{1:"keyword",3:"title.function"},label:"func.def",contains:[R],illegal:/%/},E={relevance:0,match:/\b[A-Z][A-Z_0-9]+\b/,className:"variable.constant"};function B(se){return t.concat("(?!",se.join("|"),")")}let P={match:t.concat(/\b/,B([...mu,"super","import","await"].map(se=>`${se}\\s*\\(`)),n,t.lookahead(/\s*\(/)),className:"title.function",relevance:0},V={begin:t.concat(/\./,t.lookahead(t.concat(n,/(?![0-9A-Za-z$_(])/))),end:n,excludeBegin:!0,keywords:"prototype",className:"property",relevance:0},he={match:[/get|set/,/\s+/,n,/(?=\()/],className:{1:"keyword",3:"title.function"},contains:[{begin:/\(\)/},R]},ke="(\\([^()]*(\\([^()]*(\\([^()]*\\)[^()]*)*\\)[^()]*)*\\)|"+e.UNDERSCORE_IDENT_RE+")\\s*=>",je={match:[/const|var|let/,/\s+/,n,/\s*/,/=\s*/,/(async\s*)?/,t.lookahead(ke)],keywords:"async",className:{1:"keyword",3:"title.function"},contains:[R]};return{name:"JavaScript",aliases:["js","jsx","mjs","cjs"],keywords:a,exports:{PARAMS_CONTAINS:A,CLASS_REFERENCE:O},illegal:/#(?![$_A-Za-z])/,contains:[e.SHEBANG({label:"shebang",binary:"node",relevance:5}),v,e.APOS_STRING_MODE,e.QUOTE_STRING_MODE,m,d,C,b,_,{match:/\$\d+/},h,O,{scope:"attr",match:n+t.lookahead(":"),relevance:0},je,{begin:"("+e.RE_STARTERS_RE+"|\\b(case|return|throw)\\b)\\s*",keywords:"return throw case",relevance:0,contains:[_,e.REGEXP_MODE,{className:"function",begin:ke,returnBegin:!0,end:"\\s*=>",contains:[{className:"params",variants:[{begin:e.UNDERSCORE_IDENT_RE,relevance:0},{className:null,begin:/\(\s*\)/,skip:!0},{begin:/(\s*)\(/,end:/\)/,excludeBegin:!0,excludeEnd:!0,keywords:a,contains:A}]}]},{begin:/,/,relevance:0},{match:/\s+/,relevance:0},{variants:[{begin:i.begin,end:i.end},{match:s},{begin:o.begin,"on:begin":o.isTrulyOpeningTag,end:o.end}],subLanguage:"xml",contains:[{begin:o.begin,end:o.end,skip:!0,contains:["self"]}]}]},y,{beginKeywords:"while if switch catch for"},{begin:"\\b(?!function)"+e.UNDERSCORE_IDENT_RE+"\\([^()]*(\\([^()]*(\\([^()]*\\)[^()]*)*\\)[^()]*)*\\)\\s*\\{",returnBegin:!0,label:"func.def",contains:[R,e.inherit(e.TITLE_MODE,{begin:n,className:"title.function"})]},{match:/\.\.\./,relevance:0},V,{match:"\\$"+n,relevance:0},{match:[/\bconstructor(?=\s*\()/],className:{1:"title.function"},contains:[R]},P,E,S,he,{match:/\$[(.]/}]}}function om(e){let t=e.regex,r=/[\p{XID_Start}_]\p{XID_Continue}*/u,n=["and","as","assert","async","await","break","case","class","continue","def","del","elif","else","except","finally","for","from","global","if","import","in","is","lambda","lazy","match","nonlocal|10","not","or","pass","raise","return","try","while","with","yield"],i={$pattern:/[A-Za-z]\w+|__\w+__/,keyword:n,built_in:["__import__","abs","aiter","all","anext","any","ascii","bin","bool","breakpoint","bytearray","bytes","callable","chr","classmethod","compile","complex","delattr","dict","dir","divmod","enumerate","eval","exec","filter","float","format","frozendict","frozenset","getattr","globals","hasattr","hash","help","hex","id","input","int","isinstance","issubclass","iter","len","list","locals","map","max","memoryview","min","next","object","oct","open","ord","pow","print","property","range","repr","reversed","round","sentinel","set","setattr","slice","sorted","staticmethod","str","sum","super","tuple","type","vars","zip"],literal:["__debug__","Ellipsis","False","None","NotImplemented","True"],type:["Any","Callable","Coroutine","Dict","List","Literal","Generic","Optional","Sequence","Set","Tuple","Type","Union"]},s={className:"meta",begin:/^(>>>|\.\.\.) /},o={className:"subst",begin:/\{/,end:/\}/,keywords:i,illegal:/#/},a={begin:/\{\{/,relevance:0},l={className:"string",contains:[e.BACKSLASH_ESCAPE],variants:[{begin:/([uU]|[bB]|[rR]|[bB][rR]|[rR][bB])?'''/,end:/'''/,contains:[e.BACKSLASH_ESCAPE,s],relevance:10},{begin:/([uU]|[bB]|[rR]|[bB][rR]|[rR][bB])?"""/,end:/"""/,contains:[e.BACKSLASH_ESCAPE,s],relevance:10},{begin:/([fFtT][rR]|[rR][fFtT]|[fFtT])'''/,end:/'''/,contains:[e.BACKSLASH_ESCAPE,s,a,o]},{begin:/([fFtT][rR]|[rR][fFtT]|[fFtT])"""/,end:/"""/,contains:[e.BACKSLASH_ESCAPE,s,a,o]},{begin:/([uU]|[rR])'/,end:/'/,relevance:10},{begin:/([uU]|[rR])"/,end:/"/,relevance:10},{begin:/([bB]|[bB][rR]|[rR][bB])'/,end:/'/},{begin:/([bB]|[bB][rR]|[rR][bB])"/,end:/"/},{begin:/([fFtT][rR]|[rR][fFtT]|[fFtT])'/,end:/'/,contains:[e.BACKSLASH_ESCAPE,a,o]},{begin:/([fFtT][rR]|[rR][fFtT]|[fFtT])"/,end:/"/,contains:[e.BACKSLASH_ESCAPE,a,o]},e.APOS_STRING_MODE,e.QUOTE_STRING_MODE]},u="[0-9](_?[0-9])*",c=`(\\b(${u}))?\\.(${u})|\\b(${u})\\.`,h=`\\b|${n.join("|")}`,g={className:"number",relevance:0,variants:[{begin:`(\\b(${u})|(${c}))[eE][+-]?(${u})[jJ]?(?=${h})`},{begin:`(${c})[jJ]?`},{begin:`\\b([1-9](_?[0-9])*|0+(_?0)*)[lLjJ]?(?=${h})`},{begin:`\\b0[bB](_?[01])+[lL]?(?=${h})`},{begin:`\\b0[oO](_?[0-7])+[lL]?(?=${h})`},{begin:`\\b0[xX](_?[0-9a-fA-F])+[lL]?(?=${h})`},{begin:`\\b(${u})[jJ](?=${h})`}]},m={className:"comment",begin:t.lookahead(/# type:/),end:/$/,keywords:i,contains:[{begin:/# type:/},{begin:/#/,end:/\b\B/,endsWithParent:!0}]},d={className:"params",variants:[{className:"",begin:/\(\s*\)/,skip:!0},{begin:/\(/,end:/\)/,excludeBegin:!0,excludeEnd:!0,keywords:i,contains:["self",s,g,l,e.HASH_COMMENT_MODE]}]};return o.contains=[l,g,s],{name:"Python",aliases:["py","gyp","ipython"],unicodeRegex:!0,keywords:i,illegal:/(<\/|\?)|=>/,contains:[s,g,{scope:"variable.language",match:/\bself\b/},{beginKeywords:"if",relevance:0},{match:/\bor\b/,scope:"keyword"},l,m,e.HASH_COMMENT_MODE,{match:[/\bdef/,/\s+/,r],scope:{1:"keyword",3:"title.function"},contains:[d]},{variants:[{match:[/\bclass/,/\s+/,r,/\s*/,/\(\s*/,r,/\s*\)/]},{match:[/\bclass/,/\s+/,r]}],scope:{1:"keyword",3:"title.class",6:"title.class.inherited"}},{className:"meta",begin:/^[\t ]*@/,end:/(?=#)|$/,contains:[g,d,l]}]}}function cm(e){let t={className:"attr",begin:/(("(\\.|[^\\"\r\n])*")|('(\\.|[^\\'\r\n])*'))(?=\s*:)/,relevance:1.01},r={match:/[{}[\],:]/,className:"punctuation",relevance:0},n=["true","false","null"],i={scope:"literal",beginKeywords:n.join(" ")};return{name:"JSON",aliases:["jsonc","json5"],keywords:{literal:n},contains:[t,r,e.APOS_STRING_MODE,e.QUOTE_STRING_MODE,i,um,e.C_LINE_COMMENT_MODE,e.C_BLOCK_COMMENT_MODE],illegal:"\\S"}}function hm(e){let t=e.regex,r=e.COMMENT("--","$"),n={scope:"string",variants:[{begin:/'/,end:/'/,contains:[{match:/''/}]}]},i={begin:/"/,end:/"/,contains:[{match:/""/}]},s=["true","false","unknown"],o=["double precision","large object","with timezone","without timezone"],a=["bigint","binary","blob","boolean","char","character","clob","date","dec","decfloat","decimal","float","int","integer","interval","nchar","nclob","national","numeric","real","row","smallint","time","timestamp","varchar","varying","varbinary"],l=["add","asc","collation","desc","final","first","last","view"],u=["abs","acos","all","allocate","alter","and","any","are","array","array_agg","array_max_cardinality","as","asensitive","asin","asymmetric","at","atan","atomic","authorization","avg","begin","begin_frame","begin_partition","between","bigint","binary","blob","boolean","both","by","call","called","cardinality","cascaded","case","cast","ceil","ceiling","char","char_length","character","character_length","check","classifier","clob","close","coalesce","collate","collect","column","commit","condition","connect","constraint","contains","convert","copy","corr","corresponding","cos","cosh","count","covar_pop","covar_samp","create","cross","cube","cume_dist","current","current_catalog","current_date","current_default_transform_group","current_path","current_role","current_row","current_schema","current_time","current_timestamp","current_path","current_role","current_transform_group_for_type","current_user","cursor","cycle","date","day","deallocate","dec","decimal","decfloat","declare","default","define","delete","dense_rank","deref","describe","deterministic","disconnect","distinct","double","drop","dynamic","each","element","else","empty","end","end_frame","end_partition","end-exec","equals","escape","every","except","exec","execute","exists","exp","external","extract","false","fetch","filter","first_value","float","floor","for","foreign","frame_row","free","from","full","function","fusion","get","global","grant","group","grouping","groups","having","hold","hour","identity","in","indicator","initial","inner","inout","insensitive","insert","int","integer","intersect","intersection","interval","into","is","join","json_array","json_arrayagg","json_exists","json_object","json_objectagg","json_query","json_table","json_table_primitive","json_value","lag","language","large","last_value","lateral","lead","leading","left","like","like_regex","listagg","ln","local","localtime","localtimestamp","log","log10","lower","match","match_number","match_recognize","matches","max","member","merge","method","min","minute","mod","modifies","module","month","multiset","national","natural","nchar","nclob","new","no","none","normalize","not","nth_value","ntile","null","nullif","numeric","octet_length","occurrences_regex","of","offset","old","omit","on","one","only","open","or","order","out","outer","over","overlaps","overlay","parameter","partition","pattern","per","percent","percent_rank","percentile_cont","percentile_disc","period","portion","position","position_regex","power","precedes","precision","prepare","primary","procedure","ptf","range","rank","reads","real","recursive","ref","references","referencing","regr_avgx","regr_avgy","regr_count","regr_intercept","regr_r2","regr_slope","regr_sxx","regr_sxy","regr_syy","release","result","return","returns","revoke","right","rollback","rollup","row","row_number","rows","running","savepoint","scope","scroll","search","second","seek","select","sensitive","session_user","set","show","similar","sin","sinh","skip","smallint","some","specific","specifictype","sql","sqlexception","sqlstate","sqlwarning","sqrt","start","static","stddev_pop","stddev_samp","submultiset","subset","substring","substring_regex","succeeds","sum","symmetric","system","system_time","system_user","table","tablesample","tan","tanh","then","time","timestamp","timezone_hour","timezone_minute","to","trailing","translate","translate_regex","translation","treat","trigger","trim","trim_array","true","truncate","uescape","union","unique","unknown","unnest","update","upper","user","using","value","values","value_of","var_pop","var_samp","varbinary","varchar","varying","versioning","when","whenever","where","width_bucket","window","with","within","without","year"],c=["abs","acos","array_agg","asin","atan","avg","cast","ceil","ceiling","coalesce","corr","cos","cosh","count","covar_pop","covar_samp","cume_dist","dense_rank","deref","element","exp","extract","first_value","floor","json_array","json_arrayagg","json_exists","json_object","json_objectagg","json_query","json_table","json_table_primitive","json_value","lag","last_value","lead","listagg","ln","log","log10","lower","max","min","mod","nth_value","ntile","nullif","percent_rank","percentile_cont","percentile_disc","position","position_regex","power","rank","regr_avgx","regr_avgy","regr_count","regr_intercept","regr_r2","regr_slope","regr_sxx","regr_sxy","regr_syy","row_number","sin","sinh","sqrt","stddev_pop","stddev_samp","substring","substring_regex","sum","tan","tanh","translate","translate_regex","treat","trim","trim_array","unnest","upper","value_of","var_pop","var_samp","width_bucket"],h=["current_catalog","current_date","current_default_transform_group","current_path","current_role","current_schema","current_transform_group_for_type","current_user","session_user","system_time","system_user","current_time","localtime","current_timestamp","localtimestamp"],g=["create table","insert into","primary key","foreign key","not null","alter table","add constraint","grouping sets","on overflow","character set","respect nulls","ignore nulls","nulls first","nulls last","depth first","breadth first"],m=c,d=[...u,...l].filter(R=>!c.includes(R)),C={scope:"variable",match:/@[a-z0-9][a-z0-9_]*/},b={scope:"operator",match:/[-+*/=%^~]|&&?|\|\|?|!=?|<(?:=>?|<|>)?|>[>=]?/,relevance:0},_={match:t.concat(/\b/,t.either(...m),/\s*\(/),relevance:0,keywords:{built_in:m}};function w(R){return t.concat(/\b/,t.either(...R.map(S=>S.replace(/\s+/,"\\s+"))),/\b/)}let k={scope:"keyword",match:w(g),relevance:0};function A(R,{exceptions:S,when:O}={}){let v=O;return S=S||[],R.map(y=>y.match(/\|\d+$/)||S.includes(y)?y:v(y)?`${y}|0`:y)}return{name:"SQL",case_insensitive:!0,illegal:/[{}]|<\//,keywords:{$pattern:/\b[\w\.]+/,keyword:A(d,{when:R=>R.length<3}),literal:s,type:a,built_in:h},contains:[{scope:"type",match:w(o)},k,_,C,n,i,e.C_NUMBER_MODE,e.C_BLOCK_COMMENT_MODE,r,b]}}function pm(e){let t=e.regex,r=t.concat(/[\p{L}_]/u,t.optional(/[\p{L}0-9_.-]*:/u),/[\p{L}0-9_.-]*/u),n=/[\p{L}0-9._:-]+/u,i={className:"symbol",begin:/&[a-z]+;|&#[0-9]+;|&#x[a-f0-9]+;/},s={begin:/\s/,contains:[{className:"keyword",begin:/#?[a-z_][a-z1-9_-]+/,illegal:/\n/}]},o=e.inherit(s,{begin:/\(/,end:/\)/}),a=e.inherit(e.APOS_STRING_MODE,{className:"string"}),l=e.inherit(e.QUOTE_STRING_MODE,{className:"string"}),u={endsWithParent:!0,illegal:/</,relevance:0,contains:[{className:"attr",begin:n,relevance:0},{begin:/=\s*/,relevance:0,contains:[{className:"string",endsParent:!0,variants:[{begin:/"/,end:/"/,contains:[i]},{begin:/'/,end:/'/,contains:[i]},{begin:/[^\s"'=<>`]+/}]}]}]};return{name:"HTML, XML",aliases:["html","xhtml","rss","atom","xjb","xsd","xsl","plist","wsf","svg"],case_insensitive:!0,unicodeRegex:!0,contains:[{className:"meta",begin:/<![a-z]/,end:/>/,relevance:10,contains:[s,l,a,o,{begin:/\[/,end:/\]/,contains:[{className:"meta",begin:/<![a-z]/,end:/>/,contains:[s,o,l,a]}]}]},e.COMMENT(/<!--/,/-->/,{relevance:10}),{begin:/<!\[CDATA\[/,end:/\]\]>/,relevance:10},i,{className:"meta",end:/\?>/,variants:[{begin:/<\?xml/,relevance:10,contains:[l]},{begin:/<\?[a-z][a-z0-9]+/}]},{className:"tag",begin:/<style(?=\s|>)/,end:/>/,keywords:{name:"style"},contains:[u],starts:{end:/<\/style>/,returnEnd:!0,subLanguage:"css"}},{className:"tag",begin:/<script(?=\s|>)/,end:/>/,keywords:{name:"script"},contains:[u],starts:{end:/<\/script>/,returnEnd:!0,subLanguage:"javascript"}},{className:"tag",begin:/<>|<\/>/},{className:"tag",begin:t.concat(/</,t.lookahead(t.concat(r,t.either(/\/>/,/>/,/\s/)))),end:/\/?>/,contains:[{className:"name",begin:r,relevance:0,starts:u}]},{className:"tag",begin:t.concat(/<\//,t.lookahead(t.concat(r,/>/))),contains:[{className:"name",begin:r,relevance:0},{begin:/>/,relevance:0,endsParent:!0}]}]}}function _m(e){let t=e.regex,r=dm(e),n={begin:/-(webkit|moz|ms|o)-(?=[a-z])/},i="and or not only",s=/@-?\w[\w]*(-\w+)*/,o="[a-zA-Z-][a-zA-Z0-9_-]*",a=[e.APOS_STRING_MODE,e.QUOTE_STRING_MODE];return{name:"CSS",case_insensitive:!0,illegal:/[=|'\$]/,keywords:{keyframePosition:"from to"},classNameAliases:{keyframePosition:"selector-tag"},contains:[r.BLOCK_COMMENT,n,r.CSS_NUMBER_MODE,{className:"selector-id",begin:/#[A-Za-z0-9_-]+/,relevance:0},{className:"selector-class",begin:"\\."+o,relevance:0},r.ATTRIBUTE_SELECTOR_MODE,{className:"selector-pseudo",variants:[{begin:":("+ym.join("|")+")"},{begin:":(:)?("+xm.join("|")+")"}]},r.CSS_VARIABLE,{className:"attribute",begin:"\\b("+vm.join("|")+")\\b"},{begin:/:/,end:/[;}{]/,contains:[r.BLOCK_COMMENT,r.HEXCOLOR,r.IMPORTANT,r.CSS_NUMBER_MODE,r.UNICODE_RANGE,...a,{begin:/(url|data-uri)\(/,end:/\)/,relevance:0,keywords:{built_in:"url data-uri"},contains:[...a,{className:"string",begin:/[^)]/,endsWithParent:!0,excludeEnd:!0}]},r.FUNCTION_DISPATCH]},{begin:t.lookahead(/@/),end:"[{;]",relevance:0,illegal:/:/,contains:[{className:"keyword",begin:s},{begin:/\s/,endsWithParent:!0,excludeEnd:!0,relevance:0,keywords:{$pattern:/[a-z-]+/,keyword:i,attribute:bm.join(" ")},contains:[{begin:/[a-z-]+(?=:)/,className:"attribute"},...a,r.CSS_NUMBER_MODE]}]},{className:"selector-tag",begin:"\\b("+gm.join("|")+")\\b"}]}}var $f,cu,Wf,Jf,Kf,Hf,Zf,Gf,Yf,Xf,Qf,pu,uu,rm,nm,du,fu,mu,im,sm,lm,um,dm,fm,mm,gm,bm,ym,xm,vm,km,bu=is(()=>{$f=Object.create,cu=Object.defineProperty,Wf=Object.getOwnPropertyDescriptor,Jf=Object.getOwnPropertyNames,Kf=Object.getPrototypeOf,Hf=Object.prototype.hasOwnProperty,Zf=(e,t)=>()=>{try{return t||e((t={exports:{}}).exports,t),t.exports}catch(r){throw t=0,r}},Gf=(e,t,r,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of Jf(t))!Hf.call(e,i)&&i!==r&&cu(e,i,{get:()=>t[i],enumerable:!(n=Wf(t,i))||n.enumerable});return e},Yf=(e,t,r)=>(r=e!=null?$f(Kf(e)):{},Gf(t||!e||!e.__esModule?cu(r,"default",{value:e,enumerable:!0}):r,e)),Xf=Zf((e,t)=>{function r(x){return x instanceof Map?x.clear=x.delete=x.set=function(){throw new Error("map is read-only")}:x instanceof Set&&(x.add=x.clear=x.delete=function(){throw new Error("set is read-only")}),Object.freeze(x),Object.getOwnPropertyNames(x).forEach(L=>{let J=x[L],ge=typeof J;(ge==="object"||ge==="function")&&!Object.isFrozen(J)&&r(J)}),x}var n=class{constructor(x){x.data===void 0&&(x.data={}),this.data=x.data,this.isMatchIgnored=!1}ignoreMatch(){this.isMatchIgnored=!0}};function i(x){return x.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#x27;")}function s(x,...L){let J=Object.create(null);for(let ge in x)J[ge]=x[ge];return L.forEach(function(ge){for(let nt in ge)J[nt]=ge[nt]}),J}var o="</span>",a=x=>!!x.scope,l=(x,{prefix:L})=>{if(x.startsWith("language:"))return x.replace("language:","language-");if(x.includes(".")){let J=x.split(".");return[`${L}${J.shift()}`,...J.map((ge,nt)=>`${ge}${"_".repeat(nt+1)}`)].join(" ")}return`${L}${x}`},u=class{constructor(x,L){this.buffer="",this.classPrefix=L.classPrefix,x.walk(this)}addText(x){this.buffer+=i(x)}openNode(x){if(!a(x))return;let L=l(x.scope,{prefix:this.classPrefix});this.span(L)}closeNode(x){a(x)&&(this.buffer+=o)}value(){return this.buffer}span(x){this.buffer+=`<span class="${x}">`}},c=(x={})=>{let L={children:[]};return Object.assign(L,x),L},h=class hu{constructor(){this.rootNode=c(),this.stack=[this.rootNode]}get top(){return this.stack[this.stack.length-1]}get root(){return this.rootNode}add(L){this.top.children.push(L)}openNode(L){let J=c({scope:L});this.add(J),this.stack.push(J)}closeNode(){if(this.stack.length>1)return this.stack.pop()}closeAllNodes(){for(;this.closeNode(););}toJSON(){return JSON.stringify(this.rootNode,null,4)}walk(L){return this.constructor._walk(L,this.rootNode)}static _walk(L,J){return typeof J=="string"?L.addText(J):J.children&&(L.openNode(J),J.children.forEach(ge=>this._walk(L,ge)),L.closeNode(J)),L}static _collapse(L){typeof L!="string"&&L.children&&(L.children.every(J=>typeof J=="string")?L.children=[L.children.join("")]:L.children.forEach(J=>{hu._collapse(J)}))}},g=class extends h{constructor(x){super(),this.options=x}addText(x){x!==""&&this.add(x)}startScope(x){this.openNode(x)}endScope(){this.closeNode()}__addSublanguage(x,L){let J=x.root;L&&(J.scope=`language:${L}`),this.add(J)}toHTML(){return new u(this,this.options).value()}finalize(){return this.closeAllNodes(),!0}};function m(x){return x?typeof x=="string"?x:x.source:null}function d(x){return _("(?=",x,")")}function C(x){return _("(?:",x,")*")}function b(x){return _("(?:",x,")?")}function _(...x){return x.map(L=>m(L)).join("")}function w(x){let L=x[x.length-1];return typeof L=="object"&&L.constructor===Object?(x.splice(x.length-1,1),L):{}}function k(...x){return"("+(w(x).capture?"":"?:")+x.map(L=>m(L)).join("|")+")"}function A(x){return new RegExp(x.toString()+"|").exec("").length-1}function R(x,L){let J=x&&x.exec(L);return J&&J.index===0}var S=new RegExp(k(/\[(?:[^\\\]]|\\.)*\]/,/\(\?<(?![=!])[^>]+>/,/\(\?'[^']+'/,/\(\??/,/\\([1-9][0-9]*)/,/\\./));function O(x,{joinWith:L}){let J=0;return x.map(ge=>{J+=1;let nt=J,it=m(ge),Q="";for(;it.length>0;){let Z=S.exec(it);if(!Z){Q+=it;break}Q+=it.substring(0,Z.index),it=it.substring(Z.index+Z[0].length),Z[0][0]==="\\"&&Z[1]?Q+="\\"+String(Number(Z[1])+nt):(Q+=Z[0],(Z[0]==="("||/^\(\?[<']/.test(Z[0]))&&J++)}return Q}).map(ge=>`(${ge})`).join(L)}var v=/\b\B/,y="[a-zA-Z]\\w*",E="[a-zA-Z_]\\w*",B="\\b\\d+(\\.\\d+)?",P="(-?)(\\b0[xX][a-fA-F0-9]+|(\\b\\d+(\\.\\d*)?|\\.\\d+)([eE][-+]?\\d+)?)",V="\\b(0b[01]+)",he="!|!=|!==|%|%=|&|&&|&=|\\*|\\*=|\\+|\\+=|,|-|-=|/=|/|:|;|<<|<<=|<=|<|===|==|=|>>>=|>>=|>=|>>>|>>|>|\\?|\\[|\\{|\\(|\\^|\\^=|\\||\\|=|\\|\\||~",ke=(x={})=>{let L=/^#![ ]*\//;return x.binary&&(x.begin=_(L,/.*\b/,x.binary,/\b.*/)),s({scope:"meta",begin:L,end:/$/,relevance:0,"on:begin":(J,ge)=>{J.index!==0&&ge.ignoreMatch()}},x)},je={begin:"\\\\[\\s\\S]",relevance:0},se={scope:"string",begin:"'",end:"'",illegal:"\\n",contains:[je]},Re={scope:"string",begin:'"',end:'"',illegal:"\\n",contains:[je]},K={begin:/\b(a|an|the|are|I'm|isn't|don't|doesn't|won't|but|just|should|pretty|simply|enough|gonna|going|wtf|so|such|will|you|your|they|like|more)\b/},Ce=function(x,L,J={}){let ge=s({scope:"comment",begin:x,end:L,contains:[]},J);ge.contains.push({scope:"doctag",begin:"[ ]*(?=(TODO|FIXME|NOTE|BUG|OPTIMIZE|HACK|XXX):)",end:/(TODO|FIXME|NOTE|BUG|OPTIMIZE|HACK|XXX):/,excludeBegin:!0,relevance:0});let nt=k("I","a","is","so","us","to","at","if","in","it","on",/[A-Za-z]+['](d|ve|re|ll|t|s|n)/,/[A-Za-z]+[-][a-z]+/,/[A-Za-z][a-z]{2,}/);return ge.contains.push({begin:_(/[ ]+/,"(",nt,/[.]?[:]?([.][ ]|[ ])/,"){3}")}),ge},ie=Ce("//","$"),le=Ce("/\\*","\\*/"),H=Ce("#","$"),Ve={scope:"number",begin:B,relevance:0},Ie={scope:"number",begin:P,relevance:0},ze={scope:"number",begin:V,relevance:0},At={scope:"regexp",begin:/\/(?=[^/\n]*\/)/,end:/\/[gimuy]*/,contains:[je,{begin:/\[/,end:/\]/,relevance:0,contains:[je]}]},we={scope:"title",begin:y,relevance:0},Y={scope:"title",begin:E,relevance:0},Ke={begin:"\\.\\s*"+E,relevance:0},fe=function(x){return Object.assign(x,{"on:begin":(L,J)=>{J.data._beginMatch=L[1]},"on:end":(L,J)=>{J.data._beginMatch!==L[1]&&J.ignoreMatch()}})},Se=Object.freeze({__proto__:null,APOS_STRING_MODE:se,BACKSLASH_ESCAPE:je,BINARY_NUMBER_MODE:ze,BINARY_NUMBER_RE:V,COMMENT:Ce,C_BLOCK_COMMENT_MODE:le,C_LINE_COMMENT_MODE:ie,C_NUMBER_MODE:Ie,C_NUMBER_RE:P,END_SAME_AS_BEGIN:fe,HASH_COMMENT_MODE:H,IDENT_RE:y,MATCH_NOTHING_RE:v,METHOD_GUARD:Ke,NUMBER_MODE:Ve,NUMBER_RE:B,PHRASAL_WORDS_MODE:K,QUOTE_STRING_MODE:Re,REGEXP_MODE:At,RE_STARTERS_RE:he,SHEBANG:ke,TITLE_MODE:we,UNDERSCORE_IDENT_RE:E,UNDERSCORE_TITLE_MODE:Y});function rt(x,L){x.input[x.index-1]==="."&&L.ignoreMatch()}function Ne(x,L){x.className!==void 0&&(x.scope=x.className,delete x.className)}function pe(x,L){L&&x.beginKeywords&&(x.begin="\\b("+x.beginKeywords.split(" ").join("|")+")(?!\\.)(?=\\b|\\s)",x.__beforeBegin=rt,x.keywords=x.keywords||x.beginKeywords,delete x.beginKeywords,x.relevance===void 0&&(x.relevance=0))}function be(x,L){Array.isArray(x.illegal)&&(x.illegal=k(...x.illegal))}function We(x,L){if(x.match){if(x.begin||x.end)throw new Error("begin & end are not supported with match");x.begin=x.match,delete x.match}}function Ae(x,L){x.relevance===void 0&&(x.relevance=1)}var ue=(x,L)=>{if(!x.beforeMatch)return;if(x.starts)throw new Error("beforeMatch cannot be used with starts");let J=Object.assign({},x);Object.keys(x).forEach(ge=>{delete x[ge]}),x.keywords=J.keywords,x.begin=_(J.beforeMatch,d(J.begin)),x.starts={relevance:0,contains:[Object.assign(J,{endsParent:!0})]},x.relevance=0,delete J.beforeMatch},He=["of","and","for","in","not","or","if","then","parent","list","value"],me="keyword";function lt(x,L,J=me){let ge=Object.create(null);return typeof x=="string"?nt(J,x.split(" ")):Array.isArray(x)?nt(J,x):Object.keys(x).forEach(function(it){Object.assign(ge,lt(x[it],L,it))}),ge;function nt(it,Q){L&&(Q=Q.map(Z=>Z.toLowerCase())),Q.forEach(function(Z){let de=Z.split("|");ge[de[0]]=[it,M(de[0],de[1])]})}}function M(x,L){return L?Number(L):z(x)?0:1}function z(x){return He.includes(x.toLowerCase())}var U={},$=x=>{console.error(x)},q=(x,...L)=>{console.log(`WARN: ${x}`,...L)},ne=(x,L)=>{U[`${x}/${L}`]||(console.log(`Deprecated as of ${x}. ${L}`),U[`${x}/${L}`]=!0)},Be=new Error;function Fe(x,L,{key:J}){let ge=0,nt=x[J],it={},Q={};for(let Z=1;Z<=L.length;Z++)Q[Z+ge]=nt[Z],it[Z+ge]=!0,ge+=A(L[Z-1]);x[J]=Q,x[J]._emit=it,x[J]._multi=!0}function Ue(x){if(Array.isArray(x.begin)){if(x.skip||x.excludeBegin||x.returnBegin)throw $("skip, excludeBegin, returnBegin not compatible with beginScope: {}"),Be;if(typeof x.beginScope!="object"||x.beginScope===null)throw $("beginScope must be object"),Be;Fe(x,x.begin,{key:"beginScope"}),x.begin=O(x.begin,{joinWith:""})}}function qe(x){if(Array.isArray(x.end)){if(x.skip||x.excludeEnd||x.returnEnd)throw $("skip, excludeEnd, returnEnd not compatible with endScope: {}"),Be;if(typeof x.endScope!="object"||x.endScope===null)throw $("endScope must be object"),Be;Fe(x,x.end,{key:"endScope"}),x.end=O(x.end,{joinWith:""})}}function xt(x){x.scope&&typeof x.scope=="object"&&x.scope!==null&&(x.beginScope=x.scope,delete x.scope)}function jt(x){xt(x),typeof x.beginScope=="string"&&(x.beginScope={_wrap:x.beginScope}),typeof x.endScope=="string"&&(x.endScope={_wrap:x.endScope}),Ue(x),qe(x)}function fr(x){function L(Q,Z){return new RegExp(m(Q),"m"+(x.case_insensitive?"i":"")+(x.unicodeRegex?"u":"")+(Z?"g":""))}class J{constructor(){this.matchIndexes={},this.regexes=[],this.matchAt=1,this.position=0}addRule(Z,de){de.position=this.position++,this.matchIndexes[this.matchAt]=de,this.regexes.push([de,Z]),this.matchAt+=A(Z)+1}compile(){this.regexes.length===0&&(this.exec=()=>null);let Z=this.regexes.map(de=>de[1]);this.matcherRe=L(O(Z,{joinWith:"|"}),!0),this.lastIndex=0}exec(Z){this.matcherRe.lastIndex=this.lastIndex;let de=this.matcherRe.exec(Z);if(!de)return null;let at=de.findIndex((wt,rr)=>rr>0&&wt!==void 0),et=this.matchIndexes[at];return de.splice(0,at),Object.assign(de,et)}}class ge{constructor(){this.rules=[],this.multiRegexes=[],this.count=0,this.lastIndex=0,this.regexIndex=0}getMatcher(Z){if(this.multiRegexes[Z])return this.multiRegexes[Z];let de=new J;return this.rules.slice(Z).forEach(([at,et])=>de.addRule(at,et)),de.compile(),this.multiRegexes[Z]=de,de}resumingScanAtSamePosition(){return this.regexIndex!==0}considerAll(){this.regexIndex=0}addRule(Z,de){this.rules.push([Z,de]),de.type==="begin"&&this.count++}exec(Z){let de=this.getMatcher(this.regexIndex);de.lastIndex=this.lastIndex;let at=de.exec(Z);if(this.resumingScanAtSamePosition()&&!(at&&at.index===this.lastIndex)){let et=this.getMatcher(0);et.lastIndex=this.lastIndex+1,at=et.exec(Z)}return at&&(this.regexIndex+=at.position+1,this.regexIndex===this.count&&this.considerAll()),at}}function nt(Q){let Z=new ge;return Q.contains.forEach(de=>Z.addRule(de.begin,{rule:de,type:"begin"})),Q.terminatorEnd&&Z.addRule(Q.terminatorEnd,{type:"end"}),Q.illegal&&Z.addRule(Q.illegal,{type:"illegal"}),Z}function it(Q,Z){let de=Q;if(Q.isCompiled)return de;[Ne,We,jt,ue].forEach(et=>et(Q,Z)),x.compilerExtensions.forEach(et=>et(Q,Z)),Q.__beforeBegin=null,[pe,be,Ae].forEach(et=>et(Q,Z)),Q.isCompiled=!0;let at=null;return typeof Q.keywords=="object"&&Q.keywords.$pattern&&(Q.keywords=Object.assign({},Q.keywords),at=Q.keywords.$pattern,delete Q.keywords.$pattern),at=at||/\w+/,Q.keywords&&(Q.keywords=lt(Q.keywords,x.case_insensitive)),de.keywordPatternRe=L(at,!0),Z&&(Q.begin||(Q.begin=/\B|\b/),de.beginRe=L(de.begin),!Q.end&&!Q.endsWithParent&&(Q.end=/\B|\b/),Q.end&&(de.endRe=L(de.end)),de.terminatorEnd=m(de.end)||"",Q.endsWithParent&&Z.terminatorEnd&&(de.terminatorEnd+=(Q.end?"|":"")+Z.terminatorEnd)),Q.illegal&&(de.illegalRe=L(Q.illegal)),Q.contains||(Q.contains=[]),Q.contains=[].concat(...Q.contains.map(function(et){return vn(et==="self"?Q:et)})),Q.contains.forEach(function(et){it(et,de)}),Q.starts&&it(Q.starts,Z),de.matcher=nt(de),de}if(x.compilerExtensions||(x.compilerExtensions=[]),x.contains&&x.contains.includes("self"))throw new Error("ERR: contains `self` is not supported at the top-level of a language.  See documentation.");return x.classNameAliases=s(x.classNameAliases||{}),it(x)}function zt(x){return x?x.endsWithParent||zt(x.starts):!1}function vn(x){return x.variants&&!x.cachedVariants&&(x.cachedVariants=x.variants.map(function(L){return s(x,{variants:null},L)})),x.cachedVariants?x.cachedVariants:zt(x)?s(x,{starts:x.starts?s(x.starts):null}):Object.isFrozen(x)?s(x):x}var Ar="11.12.0",Qr=class extends Error{constructor(x,L){super(x),this.name="HTMLInjectionError",this.html=L}},Ur=i,_n=s,kn=Symbol("nomatch"),ti=7,en=function(x){let L=Object.create(null),J=Object.create(null),ge=[],nt=!0,it="Could not find the language '{}', did you forget to load/include a language module?",Q={disableAutodetect:!0,name:"Plain text",contains:[]},Z={ignoreUnescapedHTML:!1,throwUnescapedHTML:!1,noHighlightRe:/^(no-?highlight)$/i,languageDetectRe:/\blang(?:uage)?-([\w-]+)\b/i,classPrefix:"hljs-",cssSelector:"pre code",languages:null,__emitter:g};function de(j){return Z.noHighlightRe.test(j)}function at(j){let ae=j.className+" ";ae+=j.parentNode?j.parentNode.className:"";let Ee=Z.languageDetectRe.exec(ae);if(Ee){let Je=nr(Ee[1]);return Je||(q(it.replace("{}",Ee[1])),q("Falling back to no-highlight mode for this block.",j)),Je?Ee[1]:"no-highlight"}return ae.split(/\s+/).find(Je=>de(Je)||nr(Je))}function et(j,ae,Ee){let Je="",ut="";typeof ae=="object"?(Je=j,Ee=ae.ignoreIllegals,ut=ae.language):(ne("10.7.0","highlight(lang, code, ...args) has been deprecated."),ne("10.7.0",`Please use highlight(code, options) instead.
https://github.com/highlightjs/highlight.js/issues/2277`),ut=j,Je=ae),Ee===void 0&&(Ee=!0);let vt={code:Je,language:ut};mr("before:highlight",vt);let Yt=vt.result?vt.result:wt(vt.language,vt.code,Ee);return Yt.code=vt.code,mr("after:highlight",Yt),Yt}function wt(j,ae,Ee,Je){let ut=Object.create(null);function vt(W,re){return W.keywords[re]}function Yt(){if(!ye.keywords){mt.addText($e);return}let W=0;ye.keywordPatternRe.lastIndex=0;let re=ye.keywordPatternRe.exec($e),_e="";for(;re;){_e+=$e.substring(W,re.index);let Le=Ut.case_insensitive?re[0].toLowerCase():re[0],gt=vt(ye,Le);if(gt){let[Rt,$r]=gt;if(mt.addText(_e),_e="",ut[Le]=(ut[Le]||0)+1,ut[Le]<=ti&&(gr+=$r),Rt.startsWith("_"))_e+=re[0];else{let qt=Ut.classNameAliases[Rt]||Rt;Lt(re[0],qt)}}else _e+=re[0];W=ye.keywordPatternRe.lastIndex,re=ye.keywordPatternRe.exec($e)}_e+=$e.substring(W),mt.addText(_e)}function sn(){if($e==="")return;let W=null;if(typeof ye.subLanguage=="string"){if(!L[ye.subLanguage]){mt.addText($e);return}W=wt(ye.subLanguage,$e,!0,Dn[ye.subLanguage]),Dn[ye.subLanguage]=W._top}else W=Vr($e,ye.subLanguage.length?ye.subLanguage:null);ye.relevance>0&&(gr+=W.relevance),mt.__addSublanguage(W._emitter,W.language)}function pt(){ye.subLanguage!=null?sn():Yt(),$e=""}function Lt(W,re){W!==""&&(mt.startScope(re),mt.addText(W),mt.endScope())}function an(W,re){let _e=1,Le=re.length-1;for(;_e<=Le;){if(!W._emit[_e]){_e++;continue}let gt=Ut.classNameAliases[W[_e]]||W[_e],Rt=re[_e];gt?Lt(Rt,gt):($e=Rt,Yt(),$e=""),_e++}}function Er(W,re){return W.scope&&typeof W.scope=="string"&&mt.openNode(Ut.classNameAliases[W.scope]||W.scope),W.beginScope&&(W.beginScope._wrap?(Lt($e,Ut.classNameAliases[W.beginScope._wrap]||W.beginScope._wrap),$e=""):W.beginScope._multi&&(an(W.beginScope,re),$e="")),ye=Object.create(W,{parent:{value:ye}}),ye}function on(W,re,_e){let Le=R(W.endRe,_e);if(Le){if(W["on:end"]){let gt=new n(W);W["on:end"](re,gt),gt.isMatchIgnored&&(Le=!1)}if(Le){for(;W.endsParent&&W.parent;)W=W.parent;return W}}if(W.endsWithParent)return on(W.parent,re,_e)}function Gi(W){return ye.matcher.regexIndex===0?($e+=W[0],1):(Rn=!0,0)}function Yi(W){let re=W[0],_e=W.rule,Le=new n(_e),gt=[_e.__beforeBegin,_e["on:begin"]];for(let Rt of gt)if(Rt&&(Rt(W,Le),Le.isMatchIgnored))return Gi(re);return _e.skip?$e+=re:(_e.excludeBegin&&($e+=re),pt(),!_e.returnBegin&&!_e.excludeBegin&&($e=re)),Er(_e,W),_e.returnBegin?0:re.length}function Xi(W){let re=W[0],_e=ae.substring(W.index),Le=on(ye,W,_e);if(!Le)return kn;let gt=ye;ye.endScope&&ye.endScope._wrap?(pt(),Lt(re,ye.endScope._wrap)):ye.endScope&&ye.endScope._multi?(pt(),an(ye.endScope,W)):gt.skip?$e+=re:(gt.returnEnd||gt.excludeEnd||($e+=re),pt(),gt.excludeEnd&&($e=re));do ye.scope&&mt.closeNode(),!ye.skip&&!ye.subLanguage&&(gr+=ye.relevance),ye=ye.parent;while(ye!==Le.parent);return Le.starts&&Er(Le.starts,W),gt.returnEnd?0:re.length}function si(){let W=[];for(let re=ye;re!==Ut;re=re.parent)re.scope&&W.unshift(re.scope);W.forEach(re=>mt.openNode(re))}let Dr={};function Cn(W,re){let _e=re&&re[0];if($e+=W,_e==null)return pt(),0;if(Dr.type==="begin"&&re.type==="end"&&Dr.index===re.index&&_e===""){if($e+=ae.slice(re.index,re.index+1),!nt){let Le=new Error(`0 width match regex (${j})`);throw Le.languageName=j,Le.badRule=Dr.rule,Le}return 1}if(Dr=re,re.type==="begin")return Yi(re);if(re.type==="illegal"&&!Ee){let Le=new Error('Illegal lexeme "'+_e+'" for mode "'+(ye.scope||"<unnamed>")+'"');throw Le.mode=ye,Le}else if(re.type==="end"){let Le=Xi(re);if(Le!==kn)return Le}if(re.type==="illegal"&&_e==="")return re.index===ae.length||($e+=`
`),1;if(qr>1e5&&qr>re.index*3)throw new Error("potential infinite loop, way more iterations than matches");return $e+=_e,_e.length}let Ut=nr(j);if(!Ut)throw $(it.replace("{}",j)),new Error('Unknown language: "'+j+'"');let Qi=fr(Ut),En="",ye=Je||Qi,Dn={},mt=new Z.__emitter(Z);si();let $e="",gr=0,Vt=0,qr=0,Rn=!1;try{if(Ut.__emitTokens)Ut.__emitTokens(ae,mt);else{for(ye.matcher.considerAll();;){qr++,Rn?Rn=!1:ye.matcher.considerAll(),ye.matcher.lastIndex=Vt;let W=ye.matcher.exec(ae);if(!W)break;let re=ae.substring(Vt,W.index),_e=Cn(re,W);Vt=W.index+_e}Cn(ae.substring(Vt))}return mt.finalize(),En=mt.toHTML(),{language:j,value:En,relevance:gr,illegal:!1,_emitter:mt,_top:ye}}catch(W){if(W.message&&W.message.includes("Illegal"))return{language:j,value:Ur(ae),illegal:!0,relevance:0,_illegalBy:{message:W.message,index:Vt,context:ae.slice(Vt-100,Vt+100),mode:W.mode,resultSoFar:En},_emitter:mt};if(nt)return{language:j,value:Ur(ae),illegal:!1,relevance:0,errorRaised:W,_emitter:mt,_top:ye};throw W}}function rr(j){let ae={value:Ur(j),illegal:!1,relevance:0,_top:Q,_emitter:new Z.__emitter(Z)};return ae._emitter.addText(j),ae}function Vr(j,ae){ae=ae||Z.languages||Object.keys(L);let Ee=rr(j),Je=ae.filter(nr).filter(Cr).map(pt=>wt(pt,j,!1));Je.unshift(Ee);let ut=Je.sort((pt,Lt)=>{if(pt.relevance!==Lt.relevance)return Lt.relevance-pt.relevance;if(pt.language&&Lt.language){if(nr(pt.language).supersetOf===Lt.language)return 1;if(nr(Lt.language).supersetOf===pt.language)return-1}return 0}),[vt,Yt]=ut,sn=vt;return sn.secondBest=Yt,sn}function ri(j,ae,Ee){let Je=ae&&J[ae]||Ee;j.classList.add("hljs"),j.classList.add(`language-${Je}`)}function An(j){let ae=null,Ee=at(j);if(de(Ee))return;if(mr("before:highlightElement",{el:j,language:Ee}),j.dataset.highlighted){console.log("Element previously highlighted. To highlight again, first unset `dataset.highlighted`.",j);return}if(j.children.length>0&&(Z.ignoreUnescapedHTML||(console.warn("One of your code blocks includes unescaped HTML. This is a potentially serious security risk."),console.warn("https://github.com/highlightjs/highlight.js/wiki/security"),console.warn("The element with unescaped HTML:"),console.warn(j)),Z.throwUnescapedHTML))throw new Qr("One of your code blocks includes unescaped HTML.",j.innerHTML);ae=j;let Je=ae.textContent,ut=Ee?et(Je,{language:Ee,ignoreIllegals:!0}):Vr(Je);j.innerHTML=ut.value,j.dataset.highlighted="yes",ri(j,Ee,ut.language),j.result={language:ut.language,re:ut.relevance,relevance:ut.relevance},ut.secondBest&&(j.secondBest={language:ut.secondBest.language,relevance:ut.secondBest.relevance}),mr("after:highlightElement",{el:j,result:ut,text:Je})}function Wi(j){Z=_n(Z,j)}let wn=()=>{rn(),ne("10.6.0","initHighlighting() deprecated.  Use highlightAll() now.")};function Ji(){rn(),ne("10.6.0","initHighlightingOnLoad() deprecated.  Use highlightAll() now.")}let tn=!1;function rn(){function j(){rn()}if(document.readyState==="loading"){tn||window.addEventListener("DOMContentLoaded",j,!1),tn=!0;return}document.querySelectorAll(Z.cssSelector).forEach(An)}function Ki(j,ae){let Ee=null;try{Ee=ae(x)}catch(Je){if($("Language definition for '{}' could not be registered.".replace("{}",j)),nt)$(Je);else throw Je;Ee=Q}Ee.name||(Ee.name=j),L[j]=Ee,Ee.rawDefinition=ae.bind(null,x),Ee.aliases&&tt(Ee.aliases,{languageName:j})}function wr(j){delete L[j];for(let ae of Object.keys(J))J[ae]===j&&delete J[ae]}function Hi(){return Object.keys(L)}function nr(j){return j=(j||"").toLowerCase(),L[j]||L[J[j]]}function tt(j,{languageName:ae}){typeof j=="string"&&(j=[j]),j.forEach(Ee=>{J[Ee.toLowerCase()]=ae})}function Cr(j){let ae=nr(j);return ae&&!ae.disableAutodetect}function nn(j){j["before:highlightBlock"]&&!j["before:highlightElement"]&&(j["before:highlightElement"]=ae=>{j["before:highlightBlock"](Object.assign({block:ae.el},ae))}),j["after:highlightBlock"]&&!j["after:highlightElement"]&&(j["after:highlightElement"]=ae=>{j["after:highlightBlock"](Object.assign({block:ae.el},ae))})}function Zi(j){nn(j),ge.push(j)}function ni(j){let ae=ge.indexOf(j);ae!==-1&&ge.splice(ae,1)}function mr(j,ae){let Ee=j;ge.forEach(function(Je){Je[Ee]&&Je[Ee](ae)})}function ii(j){return ne("10.7.0","highlightBlock will be removed entirely in v12.0"),ne("10.7.0","Please use highlightElement now."),An(j)}Object.assign(x,{highlight:et,highlightAuto:Vr,highlightAll:rn,highlightElement:An,highlightBlock:ii,configure:Wi,initHighlighting:wn,initHighlightingOnLoad:Ji,registerLanguage:Ki,unregisterLanguage:wr,listLanguages:Hi,getLanguage:nr,registerAliases:tt,autoDetection:Cr,inherit:_n,addPlugin:Zi,removePlugin:ni}),x.debugMode=function(){nt=!1},x.safeMode=function(){nt=!0},x.versionString=Ar,x.regex={concat:_,lookahead:d,either:k,optional:b,anyNumberOfTimes:C};for(let j in Se)typeof Se[j]=="object"&&r(Se[j]);return Object.assign(x,Se),x},tr=en({});tr.newInstance=()=>en({}),t.exports=tr,tr.HighlightJS=tr,tr.default=tr}),Qf=Yf(Xf(),1),pu=Qf.default;uu="[A-Za-z$_][0-9A-Za-z$_]*",rm=["as","in","of","if","for","while","finally","var","new","function","do","return","void","else","break","catch","instanceof","with","throw","case","default","try","switch","continue","typeof","delete","let","yield","const","class","debugger","async","await","static","import","from","export","extends","using"],nm=["true","false","null","undefined","NaN","Infinity"],du=["Object","Function","Boolean","Symbol","Math","Date","Number","BigInt","String","RegExp","Array","Float32Array","Float64Array","Int8Array","Uint8Array","Uint8ClampedArray","Int16Array","Int32Array","Uint16Array","Uint32Array","BigInt64Array","BigUint64Array","Set","Map","WeakSet","WeakMap","ArrayBuffer","SharedArrayBuffer","Atomics","DataView","JSON","Promise","Generator","GeneratorFunction","AsyncFunction","Reflect","Proxy","Intl","WebAssembly"],fu=["Error","EvalError","InternalError","RangeError","ReferenceError","SyntaxError","TypeError","URIError"],mu=["setInterval","setTimeout","clearInterval","clearTimeout","require","exports","eval","isFinite","isNaN","parseFloat","parseInt","decodeURI","decodeURIComponent","encodeURI","encodeURIComponent","escape","unescape"],im=["arguments","this","super","console","window","document","localStorage","sessionStorage","module","self","global"],sm=[].concat(mu,du,fu);lm="([-+]?)(\\b0[xX][a-fA-F0-9]+|(\\b\\d+(\\.\\d*)?|\\.\\d+)([eE][-+]?\\d+)?)|NaN|[-+]?Infinity",um={scope:"number",match:lm,relevance:0};dm=e=>({IMPORTANT:{scope:"meta",begin:"!important"},BLOCK_COMMENT:e.C_BLOCK_COMMENT_MODE,HEXCOLOR:{scope:"number",begin:/#(([0-9a-fA-F]{3,4})|(([0-9a-fA-F]{2}){3,4}))\b/},UNICODE_RANGE:{scope:"number",begin:/\b[Uu]\+[0-9A-Fa-f][0-9A-Fa-f?]{0,5}(-[0-9A-Fa-f][0-9A-Fa-f]{0,5})?/},FUNCTION_DISPATCH:{className:"built_in",begin:/[\w-]+(?=\()/},ATTRIBUTE_SELECTOR_MODE:{scope:"selector-attr",begin:/\[/,end:/\]/,illegal:"$",contains:[e.APOS_STRING_MODE,e.QUOTE_STRING_MODE]},CSS_NUMBER_MODE:{scope:"number",begin:e.NUMBER_RE+"(%|em|ex|ch|rem|vw|vh|vmin|vmax|cm|mm|in|pt|pc|px|deg|grad|rad|turn|s|ms|Hz|kHz|dpi|dpcm|dppx)?",relevance:0},CSS_VARIABLE:{className:"attr",begin:/--[A-Za-z_][A-Za-z0-9_-]*/}}),fm=["a","abbr","address","article","aside","audio","b","blockquote","body","button","canvas","caption","cite","code","dd","del","details","dfn","div","dl","dt","em","fieldset","figcaption","figure","footer","form","h1","h2","h3","h4","h5","h6","header","hgroup","html","i","iframe","img","input","ins","kbd","label","legend","li","main","mark","menu","nav","object","ol","optgroup","option","p","picture","q","quote","samp","section","select","source","span","strong","summary","sup","table","tbody","td","textarea","tfoot","th","thead","time","tr","ul","var","video"],mm=["defs","g","marker","mask","pattern","svg","switch","symbol","feBlend","feColorMatrix","feComponentTransfer","feComposite","feConvolveMatrix","feDiffuseLighting","feDisplacementMap","feFlood","feGaussianBlur","feImage","feMerge","feMorphology","feOffset","feSpecularLighting","feTile","feTurbulence","linearGradient","radialGradient","stop","circle","ellipse","image","line","path","polygon","polyline","rect","text","use","textPath","tspan","foreignObject","clipPath"],gm=[...fm,...mm],bm=["any-hover","any-pointer","aspect-ratio","color","color-gamut","color-index","device-aspect-ratio","device-height","device-width","display-mode","forced-colors","grid","height","hover","inverted-colors","monochrome","orientation","overflow-block","overflow-inline","pointer","prefers-color-scheme","prefers-contrast","prefers-reduced-motion","prefers-reduced-transparency","resolution","scan","scripting","update","width","min-width","max-width","min-height","max-height"].sort().reverse(),ym=["active","any-link","blank","checked","current","default","defined","dir","disabled","drop","empty","enabled","first","first-child","first-of-type","fullscreen","future","focus","focus-visible","focus-within","has","host","host-context","hover","indeterminate","in-range","invalid","is","lang","last-child","last-of-type","left","link","local-link","not","nth-child","nth-col","nth-last-child","nth-last-col","nth-last-of-type","nth-of-type","only-child","only-of-type","optional","out-of-range","past","placeholder-shown","read-only","read-write","required","right","root","scope","target","target-within","user-invalid","valid","visited","where"].sort().reverse(),xm=["after","backdrop","before","cue","cue-region","first-letter","first-line","grammar-error","marker","part","placeholder","selection","slotted","spelling-error"].sort().reverse(),vm=["accent-color","align-content","align-items","align-self","alignment-baseline","all","anchor-name","animation","animation-composition","animation-delay","animation-direction","animation-duration","animation-fill-mode","animation-iteration-count","animation-name","animation-play-state","animation-range","animation-range-end","animation-range-start","animation-timeline","animation-timing-function","appearance","aspect-ratio","backdrop-filter","backface-visibility","background","background-attachment","background-blend-mode","background-clip","background-color","background-image","background-origin","background-position","background-position-x","background-position-y","background-repeat","background-size","baseline-shift","block-size","border","border-block","border-block-color","border-block-end","border-block-end-color","border-block-end-style","border-block-end-width","border-block-start","border-block-start-color","border-block-start-style","border-block-start-width","border-block-style","border-block-width","border-bottom","border-bottom-color","border-bottom-left-radius","border-bottom-right-radius","border-bottom-style","border-bottom-width","border-collapse","border-color","border-end-end-radius","border-end-start-radius","border-image","border-image-outset","border-image-repeat","border-image-slice","border-image-source","border-image-width","border-inline","border-inline-color","border-inline-end","border-inline-end-color","border-inline-end-style","border-inline-end-width","border-inline-start","border-inline-start-color","border-inline-start-style","border-inline-start-width","border-inline-style","border-inline-width","border-left","border-left-color","border-left-style","border-left-width","border-radius","border-right","border-right-color","border-right-style","border-right-width","border-spacing","border-start-end-radius","border-start-start-radius","border-style","border-top","border-top-color","border-top-left-radius","border-top-right-radius","border-top-style","border-top-width","border-width","bottom","box-align","box-decoration-break","box-direction","box-flex","box-flex-group","box-lines","box-ordinal-group","box-orient","box-pack","box-shadow","box-sizing","break-after","break-before","break-inside","caption-side","caret-color","clear","clip","clip-path","clip-rule","color","color-interpolation","color-interpolation-filters","color-profile","color-rendering","color-scheme","column-count","column-fill","column-gap","column-rule","column-rule-color","column-rule-style","column-rule-width","column-span","column-width","columns","contain","contain-intrinsic-block-size","contain-intrinsic-height","contain-intrinsic-inline-size","contain-intrinsic-size","contain-intrinsic-width","container","container-name","container-type","content","content-visibility","corner-bottom-left-shape","corner-bottom-right-shape","corner-shape","corner-top-left-shape","corner-top-right-shape","counter-increment","counter-reset","counter-set","cue","cue-after","cue-before","cursor","cx","cy","direction","display","dominant-baseline","empty-cells","enable-background","field-sizing","fill","fill-opacity","fill-rule","filter","flex","flex-basis","flex-direction","flex-flow","flex-grow","flex-shrink","flex-wrap","float","flood-color","flood-opacity","flow","font","font-display","font-family","font-feature-settings","font-kerning","font-language-override","font-optical-sizing","font-palette","font-size","font-size-adjust","font-smooth","font-smoothing","font-stretch","font-style","font-synthesis","font-synthesis-position","font-synthesis-small-caps","font-synthesis-style","font-synthesis-weight","font-variant","font-variant-alternates","font-variant-caps","font-variant-east-asian","font-variant-emoji","font-variant-ligatures","font-variant-numeric","font-variant-position","font-variation-settings","font-weight","forced-color-adjust","gap","glyph-orientation-horizontal","glyph-orientation-vertical","grid","grid-area","grid-auto-columns","grid-auto-flow","grid-auto-rows","grid-column","grid-column-end","grid-column-start","grid-gap","grid-row","grid-row-end","grid-row-start","grid-template","grid-template-areas","grid-template-columns","grid-template-rows","hanging-punctuation","height","hyphenate-character","hyphenate-limit-chars","hyphens","icon","image-orientation","image-rendering","image-resolution","ime-mode","initial-letter","initial-letter-align","inline-size","inset","inset-area","inset-block","inset-block-end","inset-block-start","inset-inline","inset-inline-end","inset-inline-start","isolation","justify-content","justify-items","justify-self","kerning","left","letter-spacing","lighting-color","line-break","line-height","line-height-step","list-style","list-style-image","list-style-position","list-style-type","margin","margin-block","margin-block-end","margin-block-start","margin-bottom","margin-inline","margin-inline-end","margin-inline-start","margin-left","margin-right","margin-top","margin-trim","marker","marker-end","marker-mid","marker-start","marks","mask","mask-border","mask-border-mode","mask-border-outset","mask-border-repeat","mask-border-slice","mask-border-source","mask-border-width","mask-clip","mask-composite","mask-image","mask-mode","mask-origin","mask-position","mask-repeat","mask-size","mask-type","masonry-auto-flow","math-depth","math-shift","math-style","max-block-size","max-height","max-inline-size","max-width","min-block-size","min-height","min-inline-size","min-width","mix-blend-mode","nav-down","nav-index","nav-left","nav-right","nav-up","none","normal","object-fit","object-position","offset","offset-anchor","offset-distance","offset-path","offset-position","offset-rotate","opacity","order","orphans","outline","outline-color","outline-offset","outline-style","outline-width","overflow","overflow-anchor","overflow-block","overflow-clip-margin","overflow-inline","overflow-wrap","overflow-x","overflow-y","overlay","overscroll-behavior","overscroll-behavior-block","overscroll-behavior-inline","overscroll-behavior-x","overscroll-behavior-y","padding","padding-block","padding-block-end","padding-block-start","padding-bottom","padding-inline","padding-inline-end","padding-inline-start","padding-left","padding-right","padding-top","page","page-break-after","page-break-before","page-break-inside","paint-order","pause","pause-after","pause-before","perspective","perspective-origin","place-content","place-items","place-self","pointer-events","position","position-anchor","position-visibility","print-color-adjust","quotes","r","resize","rest","rest-after","rest-before","right","rotate","row-gap","ruby-align","ruby-position","scale","scroll-behavior","scroll-margin","scroll-margin-block","scroll-margin-block-end","scroll-margin-block-start","scroll-margin-bottom","scroll-margin-inline","scroll-margin-inline-end","scroll-margin-inline-start","scroll-margin-left","scroll-margin-right","scroll-margin-top","scroll-padding","scroll-padding-block","scroll-padding-block-end","scroll-padding-block-start","scroll-padding-bottom","scroll-padding-inline","scroll-padding-inline-end","scroll-padding-inline-start","scroll-padding-left","scroll-padding-right","scroll-padding-top","scroll-snap-align","scroll-snap-stop","scroll-snap-type","scroll-timeline","scroll-timeline-axis","scroll-timeline-name","scrollbar-color","scrollbar-gutter","scrollbar-width","shape-image-threshold","shape-margin","shape-outside","shape-rendering","speak","speak-as","src","stop-color","stop-opacity","stroke","stroke-dasharray","stroke-dashoffset","stroke-linecap","stroke-linejoin","stroke-miterlimit","stroke-opacity","stroke-width","tab-size","table-layout","text-align","text-align-all","text-align-last","text-anchor","text-combine-upright","text-decoration","text-decoration-color","text-decoration-line","text-decoration-skip","text-decoration-skip-ink","text-decoration-style","text-decoration-thickness","text-emphasis","text-emphasis-color","text-emphasis-position","text-emphasis-style","text-indent","text-justify","text-orientation","text-overflow","text-rendering","text-shadow","text-size-adjust","text-transform","text-underline-offset","text-underline-position","text-wrap","text-wrap-mode","text-wrap-style","timeline-scope","top","touch-action","transform","transform-box","transform-origin","transform-style","transition","transition-behavior","transition-delay","transition-duration","transition-property","transition-timing-function","translate","unicode-bidi","unicode-range","user-modify","user-select","vector-effect","vertical-align","view-timeline","view-timeline-axis","view-timeline-inset","view-timeline-name","view-transition-name","visibility","voice-balance","voice-duration","voice-family","voice-pitch","voice-range","voice-rate","voice-stress","voice-volume","white-space","white-space-collapse","widows","width","will-change","word-break","word-spacing","word-wrap","writing-mode","x","y","z-index","zoom"].sort().reverse();for(let[e,t]of Object.entries({c:em,cpp:tm,javascript:am,python:om,json:cm,sql:hm,xml:pm,css:_m}))pu.registerLanguage(e,t);km=pu});var Cm={};ss(Cm,{canRender:()=>Cu,dispose:()=>la,render:()=>wm});var kt={type:"string",minLength:1,maxLength:1200},Tn={type:"number",minimum:-1e12,maximum:1e12},as={type:"string",pattern:"^[A-Za-z][A-Za-z0-9_-]{0,39}$"},Ot=e=>({type:"object",properties:e,required:Object.keys(e),additionalProperties:!1}),Sr=(e,t=1,r=48)=>({type:"array",items:e,minItems:t,maxItems:r}),ln={length:{mm:[.001,0],cm:[.01,0],m:[1,0],km:[1e3,0]},mass:{mg:[1e-6,0],g:[.001,0],kg:[1,0]},time:{s:[1,0],min:[60,0],h:[3600,0]},temperature:{"\xB0C":[1,273.15],K:[1,0],"\xB0F":[5/9,255.3722222222222]}},da={enum:Object.values(ln).flatMap(Object.keys)},oi=[["flashcards","\u8BB0\u5FC6\u5361",Ot({cards:Sr(Ot({front:kt,back:kt}))}),{cards:[{front:"\u901F\u5EA6\u7684\u56FD\u9645\u5355\u4F4D\u662F\u4EC0\u4E48\uFF1F",back:"\u7C73\u6BCF\u79D2\uFF0C\u8BB0\u4F5C m/s\u3002"},{front:"\u5300\u901F\u8FD0\u52A8\u4E2D\uFF0C\u600E\u6837\u6C42\u8DEF\u7A0B\uFF1F",back:"\u8DEF\u7A0B\u7B49\u4E8E\u901F\u5EA6\u4E58\u65F6\u95F4\u3002"}]},"\u6BCF\u5F20\u5361\u53EA\u95EE\u4E00\u4E2A\u53EF\u56DE\u5FC6\u7684\u95EE\u9898\uFF0C\u80CC\u9762\u7ED9\u51FA\u7B54\u6848\u548C\u7B80\u77ED\u89E3\u91CA\u3002"],["glossary","\u672F\u8BED\u8868",Ot({entries:Sr(Ot({term:kt,definition:kt}))}),{entries:[{term:"\u659C\u7387",definition:"\u6A2A\u5750\u6807\u6BCF\u589E\u52A0\u4E00\u4E2A\u5355\u4F4D\u65F6\uFF0C\u76F4\u7EBF\u4E0A\u7EB5\u5750\u6807\u7684\u6539\u53D8\u91CF\u3002"}]},"\u672F\u8BED\u53EF\u68C0\u7D22\uFF0C\u6BCF\u6761\u5B9A\u4E49\u5E94\u80FD\u72EC\u7ACB\u9605\u8BFB\u3002"],["source-card","\u8D44\u6599\u6765\u6E90",Ot({sources:Sr(Ot({title:kt,publisher:kt,url:{type:"string",maxLength:2048,pattern:"^https?://"},note:kt}),1,24)}),{sources:[{title:"\u56FD\u9645\u5355\u4F4D\u5236",publisher:"\u56FD\u9645\u8BA1\u91CF\u5C40",url:"https://www.bipm.org/en/measurement-units",note:"\u7528\u4E8E\u6838\u5BF9\u5355\u4F4D\u540D\u79F0\u3001\u7B26\u53F7\u548C\u91CF\u7EB2\u3002"}]},"\u8BF4\u660E\u6BCF\u6761\u6765\u6E90\u652F\u6301\u54EA\u4E2A\u7ED3\u8BBA\uFF0C\u586B\u5199\u53EF\u6838\u9A8C\u7684\u8D44\u6599\u540D\u3001\u53D1\u5E03\u65B9\u548C HTTP(S) \u5730\u5740\u3002"],["order-practice","\u6392\u5E8F\u7EC3\u4E60",Ot({prompt:kt,steps:Sr(kt,2,20)}),{prompt:"\u6309\u6D4B\u91CF\u6D41\u7A0B\u6392\u5217\u64CD\u4F5C",steps:["\u68C0\u67E5\u96F6\u70B9","\u8FDB\u884C\u6D4B\u91CF","\u8BB0\u5F55\u8BFB\u6570\u4E0E\u5355\u4F4D"]},"steps \u6309\u6B63\u786E\u987A\u5E8F\u5199\u5165\uFF0C\u9605\u8BFB\u5668\u6253\u4E71\u5C55\u793A\u3002\u6BCF\u4E00\u6B65\u987B\u53EF\u533A\u5206\u3002"],["branching","\u5206\u652F\u63A8\u6F14",Ot({start:as,nodes:Sr(Ot({id:as,text:kt,choices:Sr(Ot({label:kt,to:as}),0,8)}),1,32)}),{start:"start",nodes:[{id:"start",text:"\u4E24\u7EC4\u6D4B\u91CF\u76F8\u5DEE\u8F83\u5927\uFF0C\u53EF\u4EE5\u5148\u68C0\u67E5\u4EC0\u4E48\uFF1F",choices:[{label:"\u91CF\u7A0B\u548C\u5355\u4F4D",to:"units"},{label:"\u6D4B\u91CF\u6761\u4EF6",to:"condition"}]},{id:"units",text:"\u7EDF\u4E00\u91CF\u7A0B\u4E0E\u5355\u4F4D\u540E\u518D\u6BD4\u8F83\u8BFB\u6570\u3002",choices:[]},{id:"condition",text:"\u8BB0\u5F55\u73AF\u5883\u4E0E\u64CD\u4F5C\u5DEE\u5F02\uFF0C\u63A7\u5236\u6761\u4EF6\u540E\u91CD\u590D\u6D4B\u91CF\u3002",choices:[]}]},"\u8282\u70B9 id \u552F\u4E00\uFF0C\u6240\u6709\u5206\u652F\u4ECE start \u53EF\u8FBE\u5E76\u5230\u8FBE\u7EC8\u70B9\u3002\u7EC8\u70B9 choices \u4E3A\u7A7A\u3002"],["parameter-sweep","\u53C2\u6570\u626B\u63CF",Ot({expression:{...kt,maxLength:256},from:Tn,to:Tn,samples:{type:"integer",minimum:2,maximum:64},xLabel:kt,yLabel:kt}),{expression:"x^2",from:-2,to:2,samples:5,xLabel:"x",yLabel:"x\xB2"},"\u53EA\u4F7F\u7528\u767D\u540D\u5355\u6570\u5B66\u8868\u8FBE\u5F0F\u548C\u81EA\u53D8\u91CF x\u3002\u8BF4\u660E\u8F93\u5165\u3001\u8F93\u51FA\u548C\u5355\u4F4D\uFF0C\u533A\u95F4\u542B\u4E24\u4E2A\u7AEF\u70B9\u3002"],["linear-fit","\u7EBF\u6027\u62DF\u5408",Ot({xLabel:kt,yLabel:kt,points:Sr(Ot({x:Tn,y:Tn}),2,64)}),{xLabel:"\u65F6\u95F4 (s)",yLabel:"\u8DEF\u7A0B (m)",points:[{x:0,y:.1},{x:1,y:2},{x:2,y:4.1}]},"\u5199\u660E\u5750\u6807\u5355\u4F4D\uFF0C\u81F3\u5C11\u4F7F\u7528\u4E24\u4E2A\u4E0D\u540C\u7684\u6A2A\u5750\u6807\u3002\u68C0\u67E5\u659C\u7387\u3001\u622A\u8DDD\u3001\u6B8B\u5DEE\u4E0E\u51B3\u5B9A\u7CFB\u6570\u3002"],["unit-converter","\u5355\u4F4D\u6362\u7B97",Ot({dimension:{enum:Object.keys(ln)},from:da,to:da,value:Tn}),{dimension:"length",from:"cm",to:"m",value:125},"\u4EC5\u6BD4\u8F83\u540C\u4E00\u91CF\u7EB2\u7684\u5355\u4F4D\u3002\u6E29\u5EA6\u91C7\u7528\u542B\u504F\u79FB\u91CF\u7684\u6362\u7B97\u3002"],["lab-notebook","\u5B9E\u9A8C\u8BB0\u5F55",Ot({prompt:kt,prompts:Sr(kt,1,8)}),{prompt:"\u8BB0\u5F55\u5C0F\u8F66\u8FD0\u52A8\u5B9E\u9A8C",prompts:["\u5199\u4E0B\u5B9E\u9A8C\u5047\u8BBE\u548C\u5355\u4F4D\u3002","\u8BB0\u5F55\u4E00\u6B21\u6D4B\u91CF\u548C\u53EF\u80FD\u7684\u8BEF\u5DEE\u3002","\u6BD4\u8F83\u89C2\u5BDF\u7ED3\u679C\u4E0E\u9884\u6D4B\u3002"]},"\u53EA\u5199\u5B9E\u9A8C\u8981\u6C42\u548C\u8BB0\u5F55\u63D0\u7EB2\u3002\u6210\u5458\u7684\u4F5C\u7B54\u4FDD\u5B58\u5728\u4E2A\u4EBA\u5B9E\u9A8C\u8BB0\u5F55\u4E2D\u3002"]],$t=Object.create(null);for(let[e,t]of oi)$t[e]=t;function Fr(e,t){switch(e){case"flashcards":return t.cards.map(r=>r.front+" \u2014 "+r.back);case"glossary":return t.entries.map(r=>r.term+" \xB7 "+r.definition);case"source-card":return t.sources.map(r=>r.title+"\uFF08"+r.publisher+"\uFF09 "+r.note+" "+r.url);case"order-practice":return[t.prompt,...t.steps.map((r,n)=>n+1+". "+r)];case"branching":return t.nodes.map(r=>r.text+(r.choices.length?" \u2192 "+r.choices.map(n=>n.label).join(" / "):""));case"parameter-sweep":return[t.yLabel+" = "+t.expression,t.xLabel+" \u2208 ["+t.from+", "+t.to+"]"];case"linear-fit":return[t.xLabel+" / "+t.yLabel,...t.points.map(r=>r.x+", "+r.y)];case"unit-converter":return[t.value+" "+t.from+" \u2192 "+t.to];case"lab-notebook":return[t.prompt,...t.prompts];default:return[]}}var xe={type:"string",maxLength:65536},bt={type:"number"},zu={type:"boolean"},fa={},In={type:"array",items:xe,maxItems:512},ct=(e,t=256)=>({type:"array",items:e,maxItems:t}),Ze=(e,t=[])=>({type:"object",properties:e,required:t}),un=(...e)=>({enum:e}),li=Ze({source:xe},["source"]),On={type:"string",pattern:"^[A-Za-z][A-Za-z0-9_]{0,31}$"},os={type:["string","number","boolean","null"]},Tr={type:["number","string"]},Uu=Ze({key:On,label:xe,kind:un("range","number","text","switch","select","radio","multi","segment","button"),min:bt,max:bt,step:bt,value:fa,options:In},["key","label","kind","value"]),Vu=Ze({kind:un("line","circle","text","rect","polyline","arrow"),x:Tr,y:Tr,x2:Tr,y2:Tr,r:Tr,w:Tr,h:Tr,text:xe,points:ct(ct(Tr,2)),color:xe,when:xe,dragX:On,dragY:On},["kind"]),qu=ct(Uu,24),$u=Ze({label:xe,expr:xe,xExpr:xe,from:bt,to:bt,color:xe,fill:zu},["expr"]),ma=Ze({kind:un("bar","line","area","pie","scatter","radar","heatmap","histogram","boxplot","graph","sankey","metric"),labels:In,series:ct(Ze({name:xe,values:ct(fa,2e3)},["name","values"]),32),links:ct(Ze({source:xe,target:xe,value:bt},["source","target"])),source:xe,xLabel:xe,yLabel:xe},["kind","series"]),ls=Ze({columns:In,rows:ct(ct(os,64),2e3),source:xe},["columns","rows"]),ui={type:"integer",minimum:0,maximum:63},Wu=Ze({...ls.properties,leftColumn:ui,rightColumn:ui},["columns","rows","leftColumn","rightColumn"]),Ju=Ze({groupColumn:ui,operation:un("count","sum"),valueColumn:ui},["groupColumn","operation"]),Ku=Ze({domain:ct(bt,4),controls:qu,derived:{type:"object",additionalProperties:xe},curves:ct($u,12),marks:ct(Vu,128),outputs:ct(Ze({label:xe,expr:xe},["label","expr"]),32),svg:xe,bindings:ct(Ze({id:xe,attribute:xe,expr:xe},["id","attribute","expr"]),64),onSelect:Ze({key:On}),table:Ze({...ls.properties,filter:xe,join:Wu},["columns","rows"]),chart:Ze({...ma.properties,aggregate:Ju},["kind","series"]),clock:Ze({key:On,min:bt,max:bt,step:bt,ms:bt},["key","max","step"])}),Hu=Ze({title:xe,text:xe,line:{type:"integer",minimum:1},variables:{type:"object",additionalProperties:os},array:ct(os,256),active:ct({type:"integer",minimum:0},256),bars:ct(bt,256),svg:xe},["title"]),Zu=Ze({source:xe,language:xe,steps:ct(Hu,256)},["steps"]),Gu=Ze({questions:ct(Ze({kind:un("single","multiple","boolean","text"),prompt:xe,choices:In,answer:{type:["array","string","boolean"]},explanation:xe,hints:In,svg:xe},["kind","prompt","answer"]),32)},["questions"]),Yu=Ze({items:ct(Ze({title:xe,blocks:ct({type:"object"},64)},["title","blocks"]),24)},["items"]),Xu=Ze({width:bt,height:bt,background:xe,shapes:ct(Ze({id:xe,kind:un("rect","circle","line","arrow","text"),x:bt,y:bt,w:bt,h:bt,angle:bt,text:xe,fill:xe,stroke:xe,group:xe,from:xe,to:xe},["id","kind","x","y","w","h"]),256),backdrop:xe},["shapes"]),Qu={key:"a",label:"\u7CFB\u6570 a",kind:"range",min:-3,max:3,step:.1,value:1},ec={domain:[-5,5,-5,5],controls:[Qu],derived:{},curves:[{label:"y = ax",expr:"a*x"}],marks:[],outputs:[{label:"\u5F53\u524D\u7CFB\u6570",expr:"a"}]},tc={steps:[{title:"\u7B2C\u4E00\u6B65",text:"\u8BF4\u660E\u672C\u6B65\u89C2\u5BDF\u5230\u7684\u53D8\u5316\u3002"}]},rc={items:[{title:"\u7B2C\u4E00\u90E8\u5206",blocks:[]}]},nc=[...oi,["markdown","\u6B63\u6587",li,{source:""},"\u6587\u6863\u94FE\u63A5\u3001\u516C\u5F0F\u3001\u8868\u683C\u4E0E\u811A\u6CE8"],["svg","SVG \u56FE\u5F62",li,{source:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80"><circle cx="60" cy="40" r="24" fill="steelblue"/></svg>'},"\u7F29\u653E\u3001\u5168\u5C4F\u4E0E\u5BFC\u51FA"],["mermaid","\u7ED3\u6784\u56FE",li,{source:`flowchart LR
  A[\u5F00\u59CB] --> B[\u7ED3\u675F]`},"\u6E90\u7801\u3001\u7F29\u653E\u4E0E\u5BFC\u51FA"],["math","\u6570\u5B66\u516C\u5F0F",li,{source:"y=ax^2+bx+c"},"\u653E\u5927\u516C\u5F0F"],["code","\u4EE3\u7801",Ze({source:xe,language:xe},["source"]),{language:"text",source:""},"\u884C\u53F7\u3001\u8BED\u6CD5\u9AD8\u4EAE\u3001\u590D\u5236"],["chart","\u6570\u636E\u56FE\u8868",ma,{kind:"bar",labels:["\u7532","\u4E59"],series:[{name:"\u6B21\u6570",values:[1,2]}]},"\u56FE\u4F8B\u3001\u7F29\u653E\u3001\u67E5\u770B\u6570\u636E\u3001\u4E0B\u8F7D"],["data-table","\u6570\u636E\u8868\u683C",ls,{columns:["\u9879\u76EE","\u6570\u91CF"],rows:[["\u7532",1],["\u4E59",2]]},"\u641C\u7D22\u3001\u6392\u5E8F\u3001CSV \u5BFC\u51FA"],...[["function","\u51FD\u6570\u5B9E\u9A8C"],["geometry","\u51E0\u4F55\u5B9E\u9A8C"],["interactive","\u4EA4\u4E92\u5B9E\u9A8C"],["controls","\u53C2\u6570\u63A7\u5236\u5668"]].map(([e,t])=>[e,t,Ku,ec,"\u53C2\u6570\u3001\u66F2\u7EBF\u3001\u56FE\u5143\u3001\u6570\u636E\u3001\u91CD\u7F6E"]),...[["steps","\u5206\u6B65\u8BB2\u89E3"],["animation","\u52A8\u753B\u6F14\u793A"],["code-trace","\u4EE3\u7801\u8FFD\u8E2A"]].map(([e,t])=>[e,t,Zu,tc,"\u6B65\u8FDB\u3001\u56DE\u653E\u3001\u901F\u5EA6"]),["quiz","\u81EA\u6D4B",Gu,{questions:[{kind:"single",prompt:"\u8BF7\u9009\u62E9\u7B54\u6848",choices:["\u9009\u9879\u4E00","\u9009\u9879\u4E8C"],answer:"\u9009\u9879\u4E00",hints:[],explanation:""}]},"\u4F5C\u7B54\u3001\u63D0\u793A\u3001\u89E3\u6790\u3001\u91CD\u8BD5"],...[["tabs","\u6807\u7B7E\u9875"],["collapse","\u6298\u53E0"],["comparison","\u5BF9\u6BD4"],["columns","\u591A\u5217"],["cards","\u5361\u7247\u7EC4\u5408"],["callout","\u63D0\u793A\u8BF4\u660E"]].map(([e,t])=>[e,t,Yu,rc,"\u5D4C\u5957\u7EC4\u4EF6"]),["drawing","\u81EA\u7531\u7ED8\u56FE",Xu,{width:640,height:360,shapes:[]},"\u56FE\u5143\u7F16\u8F91\u4E0E SVG \u5BFC\u51FA"],["sandbox","\u9AD8\u7EA7\u5B9E\u9A8C\u9759\u6001\u8BF4\u660E",Ze({source:xe}),{source:""},"\u9759\u6001\u964D\u7EA7"]],Jr=Object.freeze(Object.fromEntries(nc.map(([e,t,r,n,i])=>[e,{type:e,label:t,schema:r,defaults:n,interaction:i,version:1,editor:oi.some(([s])=>s===e)?"learning":e==="drawing"?"drawing":"properties",reader:e,theme:"inherit",security:e==="sandbox"?"disabled":"declarative",fallback:"text",export:"static"}])));var ic=Object.create,xi=Object.defineProperty,sc=Object.getOwnPropertyDescriptor,ac=Object.getOwnPropertyNames,oc=Object.getPrototypeOf,lc=Object.prototype.hasOwnProperty,uc=(e,t,r)=>t in e?xi(e,t,{enumerable:!0,configurable:!0,writable:!0,value:r}):e[t]=r,cc=(e,t)=>()=>{try{return t||e((t={exports:{}}).exports,t),t.exports}catch(r){throw t=0,r}},ao=(e,t)=>{for(var r in t)xi(e,r,{get:t[r],enumerable:!0})},hc=(e,t,r,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of ac(t))!lc.call(e,i)&&i!==r&&xi(e,i,{get:()=>t[i],enumerable:!(n=sc(t,i))||n.enumerable});return e},pc=(e,t,r)=>(r=e!=null?ic(oc(e)):{},hc(t||!e||!e.__esModule?xi(r,"default",{value:e,enumerable:!0}):r,e)),Ct=(e,t,r)=>uc(e,typeof t!="symbol"?t+"":t,r),dc=cc((e,t)=>{((r,n)=>{typeof define=="function"&&define.amd?define([],n):typeof t=="object"&&typeof e<"u"?t.exports=n():r.Papa=n()})(e,function r(){var n=typeof self<"u"?self:typeof window<"u"?window:n!==void 0?n:{},i=!n.document&&!!n.postMessage,s=n.IS_PAPA_WORKER||!1,o={},a=0,l={};function u(v){return v.charCodeAt(0)===65279?v.slice(1):v}function c(v){this._handle=null,this._finished=!1,this._completed=!1,this._halted=!1,this._input=null,this._baseIndex=0,this._partialLine="",this._rowCount=0,this._start=0,this._nextChunk=null,this.isFirstChunk=!0,this._completeResults={data:[],errors:[],meta:{}},function(y){var E=R(y);E.chunkSize=parseInt(E.chunkSize),y.step||y.chunk||(E.chunkSize=null),this._handle=new C(E),(this._handle.streamer=this)._config=E}.call(this,v),this.parseChunk=function(y,E){var B=parseInt(this._config.skipFirstNLines)||0;if(this.isFirstChunk&&0<B){let V=this._config.newline;V||(P=this._config.quoteChar||'"',V=this._handle.guessLineEndings(y,P)),y=[...y.split(V).slice(B)].join(V)}this.isFirstChunk&&O(this._config.beforeFirstChunk)&&(P=this._config.beforeFirstChunk(y))!==void 0&&(y=P),this.isFirstChunk=!1,this._halted=!1;var B=this._partialLine+y,P=(this._partialLine="",this._handle.parse(B,this._baseIndex,!this._finished));if(!this._handle.paused()&&!this._handle.aborted()){if(y=P.meta.cursor,B=(this._finished||(this._partialLine=B.substring(y-this._baseIndex),this._baseIndex=y),P&&P.data&&(this._rowCount+=P.data.length),this._finished||this._config.preview&&this._rowCount>=this._config.preview),s)n.postMessage({results:P,workerId:l.WORKER_ID,finished:B});else if(O(this._config.chunk)&&!E){if(this._config.chunk(P,this._handle),this._handle.paused()||this._handle.aborted())return void(this._halted=!0);this._completeResults=P=void 0}return this._config.step||this._config.chunk||(this._completeResults.data=this._completeResults.data.concat(P.data),this._completeResults.errors=this._completeResults.errors.concat(P.errors),this._completeResults.meta=P.meta),this._completed||!B||!O(this._config.complete)||P&&P.meta.aborted||(this._config.complete(this._completeResults,this._input),this._completed=!0),B||P&&P.meta.paused||this._nextChunk(),P}this._halted=!0},this._sendError=function(y){O(this._config.error)?this._config.error(y):s&&this._config.error&&n.postMessage({workerId:l.WORKER_ID,error:y,finished:!1})}}function h(v){var y;(v=v||{}).chunkSize||(v.chunkSize=l.RemoteChunkSize),c.call(this,v),this._nextChunk=i?function(){this._readChunk(),this._chunkLoaded()}:function(){this._readChunk()},this.stream=function(E){this._input=E,this._nextChunk()},this._readChunk=function(){if(this._finished)this._chunkLoaded();else{if(y=new XMLHttpRequest,this._config.withCredentials&&(y.withCredentials=this._config.withCredentials),i||(y.onload=S(this._chunkLoaded,this),y.onerror=S(this._chunkError,this)),y.ontimeout=S(this._chunkTimeout,this),y.open(this._config.downloadRequestBody?"POST":"GET",this._input,!i),this._config.downloadTimeout&&!i&&(y.timeout=this._config.downloadTimeout),this._config.downloadRequestHeaders){var E,B=this._config.downloadRequestHeaders;for(E in B)y.setRequestHeader(E,B[E])}var P;this._config.chunkSize&&(P=this._start+this._config.chunkSize-1,y.setRequestHeader("Range","bytes="+this._start+"-"+P));try{y.send(this._config.downloadRequestBody)}catch(V){this._chunkError(V.message)}i&&y.status===0&&this._chunkError()}},this._chunkLoaded=function(){y.readyState===4&&(y.status<200||400<=y.status?this._chunkError():(this._start+=this._config.chunkSize||y.responseText.length,this._finished=!this._config.chunkSize||this._start>=(E=>(E=E.getResponseHeader("Content-Range"))!==null?parseInt(E.substring(E.lastIndexOf("/")+1)):-1)(y),this.parseChunk(y.responseText)))},this._chunkError=function(E){E=y.statusText||E,this._sendError(new Error(E))},this._chunkTimeout=function(){this._chunkError("Request timed out after "+this._config.downloadTimeout+"ms")}}function g(v){(v=v||{}).chunkSize||(v.chunkSize=l.LocalChunkSize),c.call(this,v);var y,E,B=typeof FileReader<"u";this.stream=function(P){this._input=P,E=P.slice||P.webkitSlice||P.mozSlice,B?((y=new FileReader).onload=S(this._chunkLoaded,this),y.onerror=S(this._chunkError,this)):y=new FileReaderSync,this._nextChunk()},this._nextChunk=function(){this._finished||this._config.preview&&!(this._rowCount<this._config.preview)||this._readChunk()},this._readChunk=function(){var P=this._input,V=(this._config.chunkSize&&(V=Math.min(this._start+this._config.chunkSize,this._input.size),P=E.call(P,this._start,V)),y.readAsText(P,this._config.encoding));B||this._chunkLoaded({target:{result:V}})},this._chunkLoaded=function(P){this._start+=this._config.chunkSize,this._finished=!this._config.chunkSize||this._start>=this._input.size,this.parseChunk(P.target.result)},this._chunkError=function(){this._sendError(y.error)}}function m(v){var y;c.call(this,v=v||{}),this.stream=function(E){return y=E,this._nextChunk()},this._nextChunk=function(){var E,B;if(!this._finished)return E=this._config.chunkSize,y=E?(B=y.substring(0,E),y.substring(E)):(B=y,""),this._finished=!y,this.parseChunk(B)}}function d(v){c.call(this,v=v||{});var y=[],E=!0,B=!1;this.pause=function(){c.prototype.pause.apply(this,arguments),this._input.pause()},this.resume=function(){c.prototype.resume.apply(this,arguments),this._input.resume()},this.stream=function(P){this._input=P,this._input.on("data",this._streamData),this._input.on("end",this._streamEnd),this._input.on("error",this._streamError)},this._checkIsFinished=function(){B&&y.length===1&&(this._finished=!0)},this._nextChunk=function(){this._checkIsFinished(),y.length?this.parseChunk(y.shift()):E=!0},this._streamData=S(function(P){try{y.push(typeof P=="string"?P:P.toString(this._config.encoding)),E&&(E=!1,this._checkIsFinished(),this.parseChunk(y.shift()))}catch(V){this._streamError(V)}},this),this._streamError=S(function(P){this._streamCleanUp(),this._sendError(P)},this),this._streamEnd=S(function(){this._streamCleanUp(),B=!0,this._streamData("")},this),this._streamCleanUp=S(function(){this._input.removeListener("data",this._streamData),this._input.removeListener("end",this._streamEnd),this._input.removeListener("error",this._streamError)},this)}function C(v){var y,E,B,P,V=Math.pow(2,53),he=-V,ke=/^\s*-?(\d+\.?|\.\d+|\d+\.\d+)([eE][-+]?\d+)?\s*$/,je=/^((\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d:[0-5]\d\.\d+([+-][0-2]\d:[0-5]\d|Z))|(\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d:[0-5]\d([+-][0-2]\d:[0-5]\d|Z))|(\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d([+-][0-2]\d:[0-5]\d|Z)))$/,se=this,Re=0,K=0,Ce=!1,ie=!1,le=[],H={data:[],errors:[],meta:{}};function Ve(we){return v.skipEmptyLines==="greedy"?we.join("").trim()==="":we.length===1&&we[0].length===0}function Ie(){if(H&&B&&(At("Delimiter","UndetectableDelimiter","Unable to auto-detect delimiting character; defaulted to '"+l.DefaultDelimiter+"'"),B=!1),v.skipEmptyLines&&(H.data=H.data.filter(function(Se){return!Ve(Se)})),ze()){let Se=function(rt){le.push(rt)};var we=Se;if(H)if(Array.isArray(H.data[0])){for(var Y=0;ze()&&Y<H.data.length;Y++)H.data[Y].forEach(Se);H.data.splice(0,1)}else H.data.forEach(Se)}function Ke(Se,rt){for(var Ne=v.header?{}:[],pe=0;pe<Se.length;pe++){var be=pe,We=Se[pe],We=((Ae,ue)=>(He=>(v.dynamicTypingFunction&&v.dynamicTyping[He]===void 0&&(v.dynamicTyping[He]=v.dynamicTypingFunction(He)),(v.dynamicTyping[He]||v.dynamicTyping)===!0))(Ae)?ue==="true"||ue==="TRUE"||ue!=="false"&&ue!=="FALSE"&&((He=>{if(ke.test(He)&&(He=parseFloat(He),he<He&&He<V))return 1})(ue)?parseFloat(ue):je.test(ue)?new Date(ue):ue===""?null:ue):ue)(be=v.header?pe>=le.length?"__parsed_extra":le[pe]:be,We=v.transform?v.transform(We,be):We);be==="__parsed_extra"?(Ne[be]=Ne[be]||[],Ne[be].push(We)):Ne[be]=We}return v.header&&(pe>le.length?At("FieldMismatch","TooManyFields","Too many fields: expected "+le.length+" fields but parsed "+pe,K+rt):pe<le.length&&At("FieldMismatch","TooFewFields","Too few fields: expected "+le.length+" fields but parsed "+pe,K+rt)),Ne}var fe;H&&(v.header||v.dynamicTyping||v.transform)&&(fe=1,!H.data.length||Array.isArray(H.data[0])?(H.data=H.data.map(Ke),fe=H.data.length):H.data=Ke(H.data,0),v.header&&H.meta&&(H.meta.fields=le),K+=fe)}function ze(){return v.header&&le.length===0}function At(we,Y,Ke,fe){we={type:we,code:Y,message:Ke},fe!==void 0&&(we.row=fe),H.errors.push(we)}O(v.step)&&(P=v.step,v.step=function(we){H=we,ze()?Ie():(Ie(),H.data.length!==0&&(Re+=we.data.length,v.preview&&Re>v.preview?E.abort():(H.data=H.data[0],P(H,se))))}),this.parse=function(we,Y,Ke){var fe=v.quoteChar||'"',fe=(v.newline||(v.newline=this.guessLineEndings(we,fe)),B=!1,v.delimiter?O(v.delimiter)&&(v.delimiter=v.delimiter(we),H.meta.delimiter=v.delimiter):((fe=((Se,rt,Ne,pe,be)=>{var We,Ae,ue,He;be=be||[",","	","|",";",l.RECORD_SEP,l.UNIT_SEP];for(var me=0;me<be.length;me++){for(var lt,M=be[me],z=0,U=0,$=0,q=(ue=void 0,new _({comments:pe,delimiter:M,newline:rt,preview:10}).parse(Se)),ne=0;ne<q.data.length;ne++)Ne&&Ve(q.data[ne])?$++:(lt=q.data[ne].length,U+=lt,ue===void 0?ue=lt:0<lt&&(z+=Math.abs(lt-ue),ue=lt));0<q.data.length&&(U/=q.data.length-$),1.99<U&&(Ae===void 0||z<Ae||z===Ae&&He<U)&&(Ae=z,We=M,He=U)}return{successful:!!(v.delimiter=We),bestDelimiter:We}})(we,v.newline,v.skipEmptyLines,v.comments,v.delimitersToGuess)).successful?v.delimiter=fe.bestDelimiter:(B=!0,v.delimiter=l.DefaultDelimiter),H.meta.delimiter=v.delimiter),R(v));return fe.header=ze(),v.preview&&v.header&&fe.preview++,y=we,E=new _(fe),H=E.parse(y,Y,Ke),Ie(),Ce?{meta:{paused:!0}}:H||{meta:{paused:!1}}},this.paused=function(){return Ce},this.pause=function(){Ce=!0,E.abort(),y=O(v.chunk)?"":y.substring(E.getCharIndex())},this.resume=function(){se.streamer._halted?(Ce=!1,se.streamer.parseChunk(y,!0)):setTimeout(se.resume,3)},this.aborted=function(){return ie},this.abort=function(){ie=!0,E.abort(),H.meta.aborted=!0,O(v.complete)&&v.complete(H),y=""},this.guessLineEndings=function(Se,fe){Se=Se.substring(0,1048576);var fe=new RegExp(b(fe)+"([^]*?)"+b(fe),"gm"),Ke=(Se=Se.replace(fe,"")).split("\r"),fe=Se.split(`
`),Se=1<fe.length&&fe[0].length<Ke[0].length;if(Ke.length===1||Se)return`
`;for(var rt=0,Ne=0;Ne<Ke.length;Ne++)Ke[Ne][0]===`
`&&rt++;return rt>=Ke.length/2?`\r
`:"\r"}}function b(v){return v.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}function _(v){var y=(v=v||{}).delimiter,E=v.newline,B=v.comments,P=v.step,V=v.preview,he=v.fastMode,ke=null,je=!1,se=v.quoteChar==null?'"':v.quoteChar,Re=se;if(v.escapeChar!==void 0&&(Re=v.escapeChar),(typeof y!="string"||-1<l.BAD_DELIMITERS.indexOf(y))&&(y=","),B===y)throw new Error("Comment character same as delimiter");B===!0?B="#":(typeof B!="string"||-1<l.BAD_DELIMITERS.indexOf(B))&&(B=!1),E!==`
`&&E!=="\r"&&E!==`\r
`&&(E=`
`);var K=0,Ce=!1;this.parse=function(ie,le,H){if(typeof ie!="string")throw new Error("Input must be a string");var Ve=ie.length,Ie=y.length,ze=E.length,At=B.length,we=O(P),Y=[],Ke=[],fe=[],Se=K=0;if(!ie)return z();if(he||he!==!1&&ie.indexOf(se)===-1){for(var rt=ie.split(E),Ne=0;Ne<rt.length;Ne++){if(fe=rt[Ne],K+=fe.length,Ne!==rt.length-1)K+=E.length;else if(H)return z();if(!B||fe.substring(0,At)!==B){if(we){if(Y=[],He(fe.split(y)),U(),Ce)return z()}else He(fe.split(y));if(V&&V<=Ne)return Y=Y.slice(0,V),z(!0)}}return z()}for(var pe=ie.indexOf(y,K),be=ie.indexOf(E,K),We=new RegExp(b(Re)+b(se),"g"),Ae=ie.indexOf(se,K);;)if(ie[K]===se)for(Ae=K,K++;;){if((Ae=ie.indexOf(se,Ae+1))===-1)return H||Ke.push({type:"Quotes",code:"MissingQuotes",message:"Quoted field unterminated",row:Y.length,index:K}),lt();if(Ae===Ve-1)return lt(ie.substring(K,Ae).replace(We,se));if(se===Re&&ie[Ae+1]===Re)Ae++;else if(se===Re||Ae===0||ie[Ae-1]!==Re){pe!==-1&&pe<Ae+1&&(pe=ie.indexOf(y,Ae+1));var ue=me((be=be!==-1&&be<Ae+1?ie.indexOf(E,Ae+1):be)===-1?pe:Math.min(pe,be));if(ie.substr(Ae+1+ue,Ie)===y){fe.push(ie.substring(K,Ae).replace(We,se)),ie[K=Ae+1+ue+Ie]!==se&&(Ae=ie.indexOf(se,K)),pe!==-1&&pe<K&&(pe=ie.indexOf(y,K)),be!==-1&&be<K&&(be=ie.indexOf(E,K));break}if(ue=me(be),ie.substring(Ae+1+ue,Ae+1+ue+ze)===E){if(fe.push(ie.substring(K,Ae).replace(We,se)),M(Ae+1+ue+ze),pe!==-1&&pe<K&&(pe=ie.indexOf(y,K)),Ae=ie.indexOf(se,K),we&&(U(),Ce))return z();if(V&&Y.length>=V)return z(!0);break}Ke.push({type:"Quotes",code:"InvalidQuotes",message:"Trailing quote on quoted field is malformed",row:Y.length,index:K}),Ae++}}else if(B&&fe.length===0&&ie.substring(K,K+At)===B){if(be===-1)return z();K=be+ze,be=ie.indexOf(E,K),pe!==-1&&pe<K&&(pe=ie.indexOf(y,K))}else if(pe!==-1&&(pe<be||be===-1))fe.push(ie.substring(K,pe)),K=pe+Ie,pe=ie.indexOf(y,K);else{if(be===-1)break;if(fe.push(ie.substring(K,be)),M(be+ze),we&&(U(),Ce))return z();if(V&&Y.length>=V)return z(!0)}return lt();function He($){Y.push($),Se=K}function me($){var q=0;return q=$!==-1&&($=ie.substring(Ae+1,$))&&$.trim()===""?$.length:q}function lt($){return H||($===void 0&&($=ie.substring(K)),fe.push($),K=Ve,He(fe),we&&U()),z()}function M($){K=$,He(fe),fe=[],be=ie.indexOf(E,K)}function z($){if(v.header&&!le&&Y.length&&!je){var q=Y[0],ne=Object.create(null),Be=new Set(q);let Fe=!1;for(let Ue=0;Ue<q.length;Ue++){let qe=u(q[Ue]);if(ne[qe=O(v.transformHeader)?v.transformHeader(qe,Ue):qe]){let xt,jt=ne[qe];for(;xt=qe+"_"+jt,jt++,Be.has(xt););Be.add(xt),q[Ue]=xt,ne[qe]++,Fe=!0,(ke=ke===null?{}:ke)[xt]=qe}else ne[qe]=1,q[Ue]=qe;Be.add(qe)}Fe&&console.warn("Duplicate headers found and renamed."),je=!0}return{data:Y,errors:Ke,meta:{delimiter:y,linebreak:E,aborted:Ce,truncated:!!$,cursor:Se+(le||0),renamedHeaders:ke}}}function U(){P(z()),Y=[],Ke=[]}},this.abort=function(){Ce=!0},this.getCharIndex=function(){return K}}function w(v){var y=v.data,E=o[y.workerId],B=!1;if(y.error)E.userError(y.error,y.file);else if(y.results&&y.results.data){var P={abort:function(){B=!0,k(y.workerId,{data:[],errors:[],meta:{aborted:!0}})},pause:A,resume:A};if(O(E.userStep)){for(var V=0;V<y.results.data.length&&(E.userStep({data:y.results.data[V],errors:y.results.errors,meta:y.results.meta},P),!B);V++);delete y.results}else O(E.userChunk)&&(E.userChunk(y.results,P,y.file),delete y.results)}y.finished&&!B&&k(y.workerId,y.results)}function k(v,y){var E=o[v];O(E.userComplete)&&E.userComplete(y),E.terminate(),delete o[v]}function A(){throw new Error("Not implemented.")}function R(v){if(typeof v!="object"||v===null)return v;var y,E=Array.isArray(v)?[]:{};for(y in v)E[y]=R(v[y]);return E}function S(v,y){return function(){v.apply(y,arguments)}}function O(v){return typeof v=="function"}return l.parse=function(v,y){var E=(y=y||{}).dynamicTyping||!1;if(O(E)&&(y.dynamicTypingFunction=E,E={}),y.dynamicTyping=E,y.transform=!!O(y.transform)&&y.transform,y.downloadTimeout!==void 0){var E=parseInt(y.downloadTimeout);if(isNaN(E))throw new Error("Config downloadTimeout value ("+y.downloadTimeout+") not parsable by parseInt(val).");y.downloadTimeout=E}if(!y.worker||!l.WORKERS_SUPPORTED)return E=null,l.NODE_STREAM_INPUT,typeof v=="string"?(v=u(v),E=new(y.download?h:m)(y)):v.readable===!0&&O(v.read)&&O(v.on)?E=new d(y):(n.File&&v instanceof File||v instanceof Object)&&(E=new g(y)),E.stream(v);(E=(()=>{var B;return!!l.WORKERS_SUPPORTED&&(B=(()=>{var P=n.URL||n.webkitURL||null,V=r.toString();return l.BLOB_URL||(l.BLOB_URL=P.createObjectURL(new Blob(["var global = (function() { if (typeof self !== 'undefined') { return self; } if (typeof window !== 'undefined') { return window; } if (typeof global !== 'undefined') { return global; } return {}; })(); global.IS_PAPA_WORKER=true; ","(",V,")();"],{type:"text/javascript"})))})(),(B=new n.Worker(B)).onmessage=w,B.id=a++,o[B.id]=B)})()).userStep=y.step,E.userChunk=y.chunk,E.userComplete=y.complete,E.userError=y.error,y.step=O(y.step),y.chunk=O(y.chunk),y.complete=O(y.complete),y.error=O(y.error),delete y.worker,E.postMessage({input:v,config:y,workerId:E.id})},l.unparse=function(v,y){var E=!1,B=!0,P=",",V=`\r
`,he='"',ke=he+he,je=!1,se=null,Re=!1,K=((()=>{if(typeof y=="object"){if(typeof y.delimiter!="string"||l.BAD_DELIMITERS.filter(function(le){return y.delimiter.indexOf(le)!==-1}).length||(P=y.delimiter),typeof y.quotes!="boolean"&&typeof y.quotes!="function"&&!Array.isArray(y.quotes)||(E=y.quotes),typeof y.skipEmptyLines!="boolean"&&typeof y.skipEmptyLines!="string"||(je=y.skipEmptyLines),typeof y.newline=="string"&&(V=y.newline),typeof y.quoteChar=="string"&&(he=y.quoteChar,ke=he+he),typeof y.header=="boolean"&&(B=y.header),Array.isArray(y.columns)){if(y.columns.length===0)throw new Error("Option columns is empty");se=y.columns}y.escapeChar!==void 0&&(ke=y.escapeChar+he),y.escapeFormulae instanceof RegExp?Re=y.escapeFormulae:typeof y.escapeFormulae=="boolean"&&y.escapeFormulae&&(Re=/^[=+\-@\t\r].*$/)}})(),new RegExp(b(he),"g"));if(typeof v=="string"&&(v=JSON.parse(v)),Array.isArray(v)){if(!v.length)return Ce(se,v,je);if(Array.isArray(v[0]))return Ce(null,v,je);if(typeof v[0]=="object")return Ce(se||Object.keys(v[0]),v,je)}else if(typeof v=="object")return typeof v.data=="string"&&(v.data=JSON.parse(v.data)),Array.isArray(v.data)&&(v.fields||(v.fields=v.meta&&v.meta.fields||se),v.fields||(v.fields=Array.isArray(v.data[0])?v.fields:typeof v.data[0]=="object"?Object.keys(v.data[0]):[]),Array.isArray(v.data[0])||typeof v.data[0]=="object"||(v.data=[v.data])),Ce(v.fields||[],v.data||[],je);throw new Error("Unable to serialize unrecognized input");function Ce(le,H,Ve){var Ie="",ze=(typeof le=="string"&&(le=JSON.parse(le)),typeof H=="string"&&(H=JSON.parse(H)),Array.isArray(le)&&0<le.length),At=!Array.isArray(H[0]);if(ze&&B){for(var we=0;we<le.length;we++)0<we&&(Ie+=P),Ie+=ie(le[we],we);0<H.length&&(Ie+=V)}for(var Y=0;Y<H.length;Y++){var Ke=(ze?le:H[Y]).length,fe=!1,Se=ze?Object.keys(H[Y]).length===0:H[Y].length===0;if(Ve&&!ze&&(fe=Ve==="greedy"?H[Y].join("").trim()==="":H[Y].length===1&&(H[Y][0]==null||H[Y][0].length===0)),Ve==="greedy"&&ze){for(var rt=[],Ne=0;Ne<Ke;Ne++){var pe=At?le[Ne]:Ne;rt.push(H[Y][pe])}fe=rt.join("").trim()===""}if(!fe){for(var be=0;be<Ke;be++){0<be&&!Se&&(Ie+=P);var We=ze&&At?le[be]:be;Ie+=ie(H[Y][We],be)}Y<H.length-1&&(!Ve||0<Ke&&!Se)&&(Ie+=V)}}return Ie}function ie(le,H){var Ve,Ie,ze;return le==null?"":le.constructor===Date?isNaN(le.getTime())?"":le.toISOString():(ze=!1,Ve=le.toString(),Re&&typeof le!="number"&&typeof le!="bigint"&&typeof le!="boolean"&&Re.test(Ve)&&(le=Ve="'"+Ve,ze=!0),Ie=Ve.replace(K,ke),(ze=ze||E===!0||typeof E=="function"&&E(le,H)||Array.isArray(E)&&E[H]||((At,we)=>{for(var Y=0;Y<we.length;Y++)if(-1<At.indexOf(we[Y]))return!0;return!1})(Ie,l.BAD_DELIMITERS)||-1<Ie.indexOf(P)||-1<Ve.indexOf(he)||Ie.charAt(0)===" "||Ie.charAt(Ie.length-1)===" ")?he+Ie+he:Ie)}},l.RECORD_SEP="",l.UNIT_SEP="",l.BYTE_ORDER_MARK="\uFEFF",l.BAD_DELIMITERS=["\r",`
`,'"',l.BYTE_ORDER_MARK],l.WORKERS_SUPPORTED=!i&&!!n.Worker,l.NODE_STREAM_INPUT=1,l.LocalChunkSize=10485760,l.RemoteChunkSize=5242880,l.DefaultDelimiter=",",l.Parser=_,l.ParserHandle=C,l.NetworkStreamer=h,l.FileStreamer=g,l.StringStreamer=m,l.ReadableStreamStreamer=d,s&&(n.onmessage=function(v){v=v.data,l.WORKER_ID===void 0&&v&&(l.WORKER_ID=v.workerId),typeof v.input=="string"?n.postMessage({workerId:l.WORKER_ID,results:l.parse(v.input,v.config),finished:!0}):(n.File&&v.input instanceof File||v.input instanceof Object)&&(v=l.parse(v.input,v.config))&&n.postMessage({workerId:l.WORKER_ID,results:v,finished:!0})}),(h.prototype=Object.create(c.prototype)).constructor=h,(g.prototype=Object.create(c.prototype)).constructor=g,(m.prototype=Object.create(m.prototype)).constructor=m,(d.prototype=Object.create(c.prototype)).constructor=d,l})}),oo={};ao(oo,{decode:()=>Ds,encode:()=>cn,format:()=>Rs,parse:()=>Ss});var ga={};function fc(e){let t=ga[e];if(t)return t;t=ga[e]=[];for(let r=0;r<128;r++){let n=String.fromCharCode(r);t.push(n)}for(let r=0;r<e.length;r++){let n=e.charCodeAt(r);t[n]="%"+("0"+n.toString(16).toUpperCase()).slice(-2)}return t}function vi(e,t){typeof t!="string"&&(t=vi.defaultChars);let r=fc(t);return e.replace(/(%[a-f0-9]{2})+/gi,function(n){let i="";for(let s=0,o=n.length;s<o;s+=3){let a=parseInt(n.slice(s+1,s+3),16);if(a<128){i+=r[a];continue}if((a&224)===192&&s+3<o){let l=parseInt(n.slice(s+4,s+6),16);if((l&192)===128){let u=a<<6&1984|l&63;u<128?i+="\uFFFD\uFFFD":i+=String.fromCharCode(u),s+=3;continue}}if((a&240)===224&&s+6<o){let l=parseInt(n.slice(s+4,s+6),16),u=parseInt(n.slice(s+7,s+9),16);if((l&192)===128&&(u&192)===128){let c=a<<12&61440|l<<6&4032|u&63;c<2048||c>=55296&&c<=57343?i+="\uFFFD\uFFFD\uFFFD":i+=String.fromCharCode(c),s+=6;continue}}if((a&248)===240&&s+9<o){let l=parseInt(n.slice(s+4,s+6),16),u=parseInt(n.slice(s+7,s+9),16),c=parseInt(n.slice(s+10,s+12),16);if((l&192)===128&&(u&192)===128&&(c&192)===128){let h=a<<18&1835008|l<<12&258048|u<<6&4032|c&63;h<65536||h>1114111?i+="\uFFFD\uFFFD\uFFFD\uFFFD":(h-=65536,i+=String.fromCharCode(55296+(h>>10),56320+(h&1023))),s+=9;continue}}i+="\uFFFD"}return i})}vi.defaultChars=";/?:@&=+$,#";vi.componentChars="";var Ds=vi,ba={};function mc(e){let t=ba[e];if(t)return t;t=ba[e]=[];for(let r=0;r<128;r++){let n=String.fromCharCode(r);/^[0-9a-z]$/i.test(n)?t.push(n):t.push("%"+("0"+r.toString(16).toUpperCase()).slice(-2))}for(let r=0;r<e.length;r++)t[e.charCodeAt(r)]=e[r];return t}function _i(e,t,r){typeof t!="string"&&(r=t,t=_i.defaultChars),typeof r>"u"&&(r=!0);let n=mc(t),i="";for(let s=0,o=e.length;s<o;s++){let a=e.charCodeAt(s);if(r&&a===37&&s+2<o&&/^[0-9a-f]{2}$/i.test(e.slice(s+1,s+3))){i+=e.slice(s,s+3),s+=2;continue}if(a<128){i+=n[a];continue}if(a>=55296&&a<=57343){if(a>=55296&&a<=56319&&s+1<o){let l=e.charCodeAt(s+1);if(l>=56320&&l<=57343){i+=encodeURIComponent(e[s]+e[s+1]),s++;continue}}i+="%EF%BF%BD";continue}i+=encodeURIComponent(e[s])}return i}_i.defaultChars=";/?:@&=+$,-_.!~*'()#";_i.componentChars="-_.!~*'()";var cn=_i;function Rs(e){let t="";return t+=e.protocol||"",t+=e.slashes?"//":"",t+=e.auth?e.auth+"@":"",e.hostname&&e.hostname.indexOf(":")!==-1?t+="["+e.hostname+"]":t+=e.hostname||"",t+=e.port?":"+e.port:"",t+=e.pathname||"",t+=e.search||"",t+=e.hash||"",t}function mi(){this.protocol=null,this.slashes=null,this.auth=null,this.port=null,this.hostname=null,this.hash=null,this.search=null,this.pathname=null}var gc=/^([a-z0-9.+-]+:)/i,bc=/:[0-9]*$/,yc=/^(\/\/?(?!\/)[^\?\s]*)(\?[^\s]*)?$/,xc=["<",">",'"',"`"," ","\r",`
`,"	"],vc=["{","}","|","\\","^","`"].concat(xc),_c=["'"].concat(vc),ya=["%","/","?",";","#"].concat(_c),xa=["/","?","#"],kc=255,va=/^[+a-z0-9A-Z_-]{0,63}$/,Ac=/^([+a-z0-9A-Z_-]{0,63})(.*)$/,_a={javascript:!0,"javascript:":!0},ka={http:!0,https:!0,ftp:!0,gopher:!0,file:!0,"http:":!0,"https:":!0,"ftp:":!0,"gopher:":!0,"file:":!0};function wc(e,t){if(e&&e instanceof mi)return e;let r=new mi;return r.parse(e,t),r}mi.prototype.parse=function(e,t){let r,n,i,s=e;if(s=s.trim(),!t&&e.split("#").length===1){let u=yc.exec(s);if(u)return this.pathname=u[1],u[2]&&(this.search=u[2]),this}let o=gc.exec(s);if(o&&(o=o[0],r=o.toLowerCase(),this.protocol=o,s=s.substr(o.length)),(t||o||s.match(/^\/\/[^@\/]+@[^@\/]+/))&&(i=s.substr(0,2)==="//",i&&!(o&&_a[o])&&(s=s.substr(2),this.slashes=!0)),!_a[o]&&(i||o&&!ka[o])){let u=-1;for(let d=0;d<xa.length;d++)n=s.indexOf(xa[d]),n!==-1&&(u===-1||n<u)&&(u=n);let c,h;u===-1?h=s.lastIndexOf("@"):h=s.lastIndexOf("@",u),h!==-1&&(c=s.slice(0,h),s=s.slice(h+1),this.auth=c),u=-1;for(let d=0;d<ya.length;d++)n=s.indexOf(ya[d]),n!==-1&&(u===-1||n<u)&&(u=n);u===-1&&(u=s.length),s[u-1]===":"&&u--;let g=s.slice(0,u);s=s.slice(u),this.parseHost(g),this.hostname=this.hostname||"";let m=this.hostname[0]==="["&&this.hostname[this.hostname.length-1]==="]";if(!m){let d=this.hostname.split(/\./);for(let C=0,b=d.length;C<b;C++){let _=d[C];if(_&&!_.match(va)){let w="";for(let k=0,A=_.length;k<A;k++)_.charCodeAt(k)>127?w+="x":w+=_[k];if(!w.match(va)){let k=d.slice(0,C),A=d.slice(C+1),R=_.match(Ac);R&&(k.push(R[1]),A.unshift(R[2])),A.length&&(s=A.join(".")+s),this.hostname=k.join(".");break}}}}this.hostname.length>kc&&(this.hostname=""),m&&(this.hostname=this.hostname.substr(1,this.hostname.length-2))}let a=s.indexOf("#");a!==-1&&(this.hash=s.substr(a),s=s.slice(0,a));let l=s.indexOf("?");return l!==-1&&(this.search=s.substr(l),s=s.slice(0,l)),s&&(this.pathname=s),ka[r]&&this.hostname&&!this.pathname&&(this.pathname=""),this};mi.prototype.parseHost=function(e){let t=bc.exec(e);t&&(t=t[0],t!==":"&&(this.port=t.substr(1)),e=e.substr(0,e.length-t.length)),e&&(this.hostname=e)};var Ss=wc,lo={};ao(lo,{Any:()=>uo,Cc:()=>co,Cf:()=>Cc,P:()=>Is,S:()=>ho,Z:()=>po});var uo=/[\0-\uD7FF\uE000-\uFFFF]|[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/,co=/[\0-\x1F\x7F-\x9F]/,Cc=/[\xAD\u0600-\u0605\u061C\u06DD\u070F\u0890\u0891\u08E2\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF\uFFF9-\uFFFB]|\uD804[\uDCBD\uDCCD]|\uD80D[\uDC30-\uDC3F]|\uD82F[\uDCA0-\uDCA3]|\uD834[\uDD73-\uDD7A]|\uDB40[\uDC01\uDC20-\uDC7F]/,Is=/[!-#%-\*,-\/:;\?@\[-\]_\{\}\xA1\xA7\xAB\xB6\xB7\xBB\xBF\u037E\u0387\u055A-\u055F\u0589\u058A\u05BE\u05C0\u05C3\u05C6\u05F3\u05F4\u0609\u060A\u060C\u060D\u061B\u061D-\u061F\u066A-\u066D\u06D4\u0700-\u070D\u07F7-\u07F9\u0830-\u083E\u085E\u0964\u0965\u0970\u09FD\u0A76\u0AF0\u0C77\u0C84\u0DF4\u0E4F\u0E5A\u0E5B\u0F04-\u0F12\u0F14\u0F3A-\u0F3D\u0F85\u0FD0-\u0FD4\u0FD9\u0FDA\u104A-\u104F\u10FB\u1360-\u1368\u1400\u166E\u169B\u169C\u16EB-\u16ED\u1735\u1736\u17D4-\u17D6\u17D8-\u17DA\u1800-\u180A\u1944\u1945\u1A1E\u1A1F\u1AA0-\u1AA6\u1AA8-\u1AAD\u1B4E\u1B4F\u1B5A-\u1B60\u1B7D-\u1B7F\u1BFC-\u1BFF\u1C3B-\u1C3F\u1C7E\u1C7F\u1CC0-\u1CC7\u1CD3\u2010-\u2027\u2030-\u2043\u2045-\u2051\u2053-\u205E\u207D\u207E\u208D\u208E\u2308-\u230B\u2329\u232A\u2768-\u2775\u27C5\u27C6\u27E6-\u27EF\u2983-\u2998\u29D8-\u29DB\u29FC\u29FD\u2CF9-\u2CFC\u2CFE\u2CFF\u2D70\u2E00-\u2E2E\u2E30-\u2E4F\u2E52-\u2E5D\u3001-\u3003\u3008-\u3011\u3014-\u301F\u3030\u303D\u30A0\u30FB\uA4FE\uA4FF\uA60D-\uA60F\uA673\uA67E\uA6F2-\uA6F7\uA874-\uA877\uA8CE\uA8CF\uA8F8-\uA8FA\uA8FC\uA92E\uA92F\uA95F\uA9C1-\uA9CD\uA9DE\uA9DF\uAA5C-\uAA5F\uAADE\uAADF\uAAF0\uAAF1\uABEB\uFD3E\uFD3F\uFE10-\uFE19\uFE30-\uFE52\uFE54-\uFE61\uFE63\uFE68\uFE6A\uFE6B\uFF01-\uFF03\uFF05-\uFF0A\uFF0C-\uFF0F\uFF1A\uFF1B\uFF1F\uFF20\uFF3B-\uFF3D\uFF3F\uFF5B\uFF5D\uFF5F-\uFF65]|\uD800[\uDD00-\uDD02\uDF9F\uDFD0]|\uD801\uDD6F|\uD802[\uDC57\uDD1F\uDD3F\uDE50-\uDE58\uDE7F\uDEF0-\uDEF6\uDF39-\uDF3F\uDF99-\uDF9C]|\uD803[\uDD6E\uDEAD\uDED0\uDF55-\uDF59\uDF86-\uDF89]|\uD804[\uDC47-\uDC4D\uDCBB\uDCBC\uDCBE-\uDCC1\uDD40-\uDD43\uDD74\uDD75\uDDC5-\uDDC8\uDDCD\uDDDB\uDDDD-\uDDDF\uDE38-\uDE3D\uDEA9\uDFD4\uDFD5\uDFD7\uDFD8]|\uD805[\uDC4B-\uDC4F\uDC5A\uDC5B\uDC5D\uDCC6\uDDC1-\uDDD7\uDE41-\uDE43\uDE60-\uDE6C\uDEB9\uDF3C-\uDF3E]|\uD806[\uDC3B\uDD44-\uDD46\uDDE2\uDE3F-\uDE46\uDE9A-\uDE9C\uDE9E-\uDEA2\uDF00-\uDF09\uDFE1]|\uD807[\uDC41-\uDC45\uDC70\uDC71\uDEF7\uDEF8\uDF43-\uDF4F\uDFFF]|\uD809[\uDC70-\uDC74]|\uD80B[\uDFF1\uDFF2]|\uD81A[\uDE6E\uDE6F\uDEF5\uDF37-\uDF3B\uDF44]|\uD81B[\uDD6D-\uDD6F\uDE97-\uDE9A\uDFE2]|\uD82F\uDC9F|\uD836[\uDE87-\uDE8B]|\uD839\uDDFF|\uD83A[\uDD5E\uDD5F]/,ho=/[\$\+<->\^`\|~\xA2-\xA6\xA8\xA9\xAC\xAE-\xB1\xB4\xB8\xD7\xF7\u02C2-\u02C5\u02D2-\u02DF\u02E5-\u02EB\u02ED\u02EF-\u02FF\u0375\u0384\u0385\u03F6\u0482\u058D-\u058F\u0606-\u0608\u060B\u060E\u060F\u06DE\u06E9\u06FD\u06FE\u07F6\u07FE\u07FF\u0888\u09F2\u09F3\u09FA\u09FB\u0AF1\u0B70\u0BF3-\u0BFA\u0C7F\u0D4F\u0D79\u0E3F\u0F01-\u0F03\u0F13\u0F15-\u0F17\u0F1A-\u0F1F\u0F34\u0F36\u0F38\u0FBE-\u0FC5\u0FC7-\u0FCC\u0FCE\u0FCF\u0FD5-\u0FD8\u109E\u109F\u1390-\u1399\u166D\u17DB\u1940\u19DE-\u19FF\u1B61-\u1B6A\u1B74-\u1B7C\u1FBD\u1FBF-\u1FC1\u1FCD-\u1FCF\u1FDD-\u1FDF\u1FED-\u1FEF\u1FFD\u1FFE\u2044\u2052\u207A-\u207C\u208A-\u208C\u20A0-\u20C1\u2100\u2101\u2103-\u2106\u2108\u2109\u2114\u2116-\u2118\u211E-\u2123\u2125\u2127\u2129\u212E\u213A\u213B\u2140-\u2144\u214A-\u214D\u214F\u218A\u218B\u2190-\u2307\u230C-\u2328\u232B-\u2429\u2440-\u244A\u249C-\u24E9\u2500-\u2767\u2794-\u27C4\u27C7-\u27E5\u27F0-\u2982\u2999-\u29D7\u29DC-\u29FB\u29FE-\u2B73\u2B76-\u2BFF\u2CE5-\u2CEA\u2E50\u2E51\u2E80-\u2E99\u2E9B-\u2EF3\u2F00-\u2FD5\u2FF0-\u2FFF\u3004\u3012\u3013\u3020\u3036\u3037\u303E\u303F\u309B\u309C\u3190\u3191\u3196-\u319F\u31C0-\u31E5\u31EF\u3200-\u321E\u322A-\u3247\u3250\u3260-\u327F\u328A-\u32B0\u32C0-\u33FF\u4DC0-\u4DFF\uA490-\uA4C6\uA700-\uA716\uA720\uA721\uA789\uA78A\uA828-\uA82B\uA836-\uA839\uAA77-\uAA79\uAB5B\uAB6A\uAB6B\uFB29\uFBB2-\uFBD2\uFD40-\uFD4F\uFD90\uFD91\uFDC8-\uFDCF\uFDFC-\uFDFF\uFE62\uFE64-\uFE66\uFE69\uFF04\uFF0B\uFF1C-\uFF1E\uFF3E\uFF40\uFF5C\uFF5E\uFFE0-\uFFE6\uFFE8-\uFFEE\uFFFC\uFFFD]|\uD800[\uDD37-\uDD3F\uDD79-\uDD89\uDD8C-\uDD8E\uDD90-\uDD9C\uDDA0\uDDD0-\uDDFC]|\uD802[\uDC77\uDC78\uDEC8]|\uD803[\uDD8E\uDD8F\uDED1-\uDED8]|\uD805\uDF3F|\uD807[\uDFD5-\uDFF1]|\uD81A[\uDF3C-\uDF3F\uDF45]|\uD82F\uDC9C|\uD833[\uDC00-\uDCEF\uDCFA-\uDCFC\uDD00-\uDEB3\uDEBA-\uDED0\uDEE0-\uDEF0\uDF50-\uDFC3]|\uD834[\uDC00-\uDCF5\uDD00-\uDD26\uDD29-\uDD64\uDD6A-\uDD6C\uDD83\uDD84\uDD8C-\uDDA9\uDDAE-\uDDEA\uDE00-\uDE41\uDE45\uDF00-\uDF56]|\uD835[\uDEC1\uDEDB\uDEFB\uDF15\uDF35\uDF4F\uDF6F\uDF89\uDFA9\uDFC3]|\uD836[\uDC00-\uDDFF\uDE37-\uDE3A\uDE6D-\uDE74\uDE76-\uDE83\uDE85\uDE86]|\uD838[\uDD4F\uDEFF]|\uD83B[\uDCAC\uDCB0\uDD2E\uDEF0\uDEF1]|\uD83C[\uDC00-\uDC2B\uDC30-\uDC93\uDCA0-\uDCAE\uDCB1-\uDCBF\uDCC1-\uDCCF\uDCD1-\uDCF5\uDD0D-\uDDAD\uDDE6-\uDE02\uDE10-\uDE3B\uDE40-\uDE48\uDE50\uDE51\uDE60-\uDE65\uDF00-\uDFFF]|\uD83D[\uDC00-\uDED8\uDEDC-\uDEEC\uDEF0-\uDEFC\uDF00-\uDFD9\uDFE0-\uDFEB\uDFF0]|\uD83E[\uDC00-\uDC0B\uDC10-\uDC47\uDC50-\uDC59\uDC60-\uDC87\uDC90-\uDCAD\uDCB0-\uDCBB\uDCC0\uDCC1\uDCD0-\uDCD8\uDD00-\uDE57\uDE60-\uDE6D\uDE70-\uDE7C\uDE80-\uDE8A\uDE8E-\uDEC6\uDEC8\uDECD-\uDEDC\uDEDF-\uDEEA\uDEEF-\uDEF8\uDF00-\uDF92\uDF94-\uDFEF\uDFFA]/,po=/[ \xA0\u1680\u2000-\u200A\u2028\u2029\u202F\u205F\u3000]/,Ec=[8364,0,8218,402,8222,8230,8224,8225,710,8240,352,8249,338,0,381,0,0,8216,8217,8220,8221,8226,8211,8212,732,8482,353,8250,339,0,382,376];function Dc(e){return e===0||e>=55296&&e<=57343||e>1114111}function Rc(e){return Dc(e)?65533:e>=128&&e<=159&&Ec[e-128]||e}function Sc(e){return e-1>>>0<127||e-160>>>0<55136?String.fromCharCode(e):String.fromCodePoint(Rc(e))}var Xt=(()=>{let e=new Uint8Array(127),t=0;for(let r=33;r<=126;r++)r!==34&&r!==36&&r!==92&&(e[r]=t++);return e})();function Fc(e,t,r,n,i,s){let o=e.length,a=s*90,l=0,u=()=>{let v=Xt[e.charCodeAt(l++)];return v<s?v:v*91-a+Xt[e.charCodeAt(l++)]},c=r-n,h=r+i,g=new Int32Array(h);g.fill(-1,n,s),g.fill(-1,s+c,h);let m=new Int32Array(h),d=new Int32Array(h);function C(v,y){let E=0,B=y,P=y+v;for(;B<P;){let V=Xt[e.charCodeAt(l++)];if(V<89)E+=V,g[B++]=E;else if(V===89){let he=Xt[e.charCodeAt(l++)]+2;for(;he--;)g[B++]=++E}else{let he=Xt[e.charCodeAt(l++)];E+=89+(he<90?he*91+Xt[e.charCodeAt(l++)]:Xt[e.charCodeAt(l++)]*8281+Xt[e.charCodeAt(l++)]*91+Xt[e.charCodeAt(l++)]),g[B++]=E}}}C(n,0),C(c,s);let b=new Int32Array(i*2),_=0,w=0;function k(v,y){for(let E=0;E<v;E++){let B=y+E,P=u(),V=u();b[w*2]=P,b[w*2+1]=V,w+=1,m[B]=_;let he=(g[P]<0?d[P]:1)+(g[V]<0?d[V]:1);d[B]=he,_+=he}}k(i-s+n,s+c),k(s-n,n);let A=new Uint16Array(_),R=0;for(let v=0;v<w;v++)for(let y=0;y<2;y++){let E=b[v*2+y],B=g[E];if(B<0){let P=m[E],V=P+d[E];for(;P<V;)A[R++]=A[P++]}else A[R++]=B}let S=new Uint16Array(t),O=0;for(;l<o;){let v=Xt[e.charCodeAt(l++)];v>=s&&(v=v*91-a+Xt[e.charCodeAt(l++)]);let y=g[v];if(y<0){let E=m[v],B=E+d[v];for(;E<B;)S[O++]=A[E++]}else S[O++]=y}return S}var Tc=Fc("!}.&u%}'&}*'~!6*)%&,~!J~!J~%L~y<~!R,~~%Lu~~#GD~~#|)1#%}^%}2%+#.##%##%}&%##%'#%##&%#%#'%#&#%#&#'#%%#&#%##%#)%''%&%#%#'%#%%#%%}%%%#%#&(23#%%#&-%0%('1#(##%#'##+%'*.:1}#%#6-+(%'%%#%%%}#L'2351&('%}&/N'(0(/*-%(%%}#'+&T%7.2}#&%&#%#36/5##%&%%#&#%%#))2%%##%&&'0~!#*+&'%1~!%).'3q?&%'1~!.##%6(~!+%%%(Gw'rT~!E#<nA%#jZ~!H%(~!42##~!*31&~!G%U~#)5~#`3~!J~!Z~%]~%Y~%C~!q~!u~#kz~%#~!6'~!D~!U~!?~#T~!c%~!G#'~%7|~!G~!J~!G&~#pb~(Df}#%}*&}#%##%##%##&#-}&'#'&%#.++}%mI,#,@&(}*%}*'%&##&#%##%}&0}#.},U},%}+%}&%}#%##&}B%(}(%}+%)})%##%#&}&%##%&}<%}>%#%&}*%}(%}9%}/%})%}*%}*%}?&}&%}3%}&*#%})%#%#)}#&#-#+*%E%%'%'#%}#*V##&##I}#&&##%&%#&&Qf%%))w/0+&%#(#.%-''''++++7}>%4'',##1,#%#&%##&#'##&#*#9)%&%}#*}%,#+P(%A&%#'&##wSD',9E00#y#@}(+}&%&>~!#~!X}#*}(&&}(&}(,%}%&#+&}#&}I%#%}%)#(},'%#*}4%%#%}(''}#/##(##),%-##%%)#&}(.}&%#&}%%}*&#%},&&}&%}#%*'#%})%}D&}&%}-&}6&#&}-,%}#%})-(~+`~,=?~I9'9%~!,#%})%})%}@%}?%}(~!?~#<~#pP~#BG~#=1#%K+~#?#~%;)~#A~#mF1~#A'~'X%'~#lR~#N~'N~#r~#m#-~#i'?%#'%~#B%##%,%#~#_%#0%~#]732~,w~2+#:&#%&'0%&>%}#>##F+)#%&&#(+_}4&}-%}(&}@&}O7Fdf0@+/v4}&WU##&/0#&'('B#%}.%}'+#%}#%%&#&%#%##+#&#)#6#'#.},%}c%},%#%##%&#&%#&~#>'*-.%##%##%}#%%}%'~#)D1}#%*&~#_%%'(~#S2%'.}#~#=##*'*-%}&'%'##&&~'E%.#&~#M4}%%##&'%#~#O1##%&#'+~#<B%##%%'%+~#;#@%}#&%#&&%#(~#H1}'%'##&&~#?A}&'~#D#%32}'&&&&~#[}'(#%}'~#;C})&}%%#%~#=&%,3}%'(#%%~#^'#&&)#%'~#Y%-~#d-%'~#^%%&#&&&}#~#b~2t*&'~&(~&@~0%~e~3}%*''0})&}+~!9##-}#%-hD*)1fC#%/&/fB#40~!+#)*4~!+~!K'&:~!/*7~!.#~!H~!L':~%x&~!H#~!*~%1~!I#~!+A~#p'~!F~~#-#~,,(~.Z~!V~%;'B'mq-W~!N~%I%#&&#&}#%},%%}'%}+X#%}#&}(%}'%}<%}#%}%%'}'%}:~![)9@~%>~#UA%-%##&~!C%~!-.9:~!1~!-^2/:a~!y,D*J#-5)/4~%23,~#G~!L1~!0X3`~!2+~!!0-~&E~!W~!o,>Y&]~%cZx_&~#O*9#A#'#+I'%#)~!0B*-5A+-((F&*M#)(-7-5+'-3a5Vi~!Y~!?+[)%3),ERHm~!+:D,VG.+)?fB%%*(%)'(#&80%1'8`K8?`+'Z#&O&'H5#*9)A%%5&3))0%39+.*7#()&&*=4@**L)<'_&*+..;(#*+)./&0#3)%')-8(4ixD(&.}%,('aI:,)%,k2231T)I'#/-W7,/'Q#.'Y24+h')37</31&83##&0#),H(?'&?/1##%#&&#%''-%&&&#(&''&#.-'%#%%(,')*'&#&#'##%(%(#%('#&##%%%%('%#%#%%#%#&%##h>w+v<ayvyvcg.uuhKr}g/v|g>u9i[~>g5uI~=RvdwEg;v/g;uk!!TTSx]@RT!U!#!@VBRUU!'UTe-d0c`e&gSdicedFcrdTaqb.kYcAohdYd@a3e+d}dMdtd.aJ#bqcK`dle/e.e'dwdPdodddjbEb}ogd^ofdpduc6j?l%d{drdqc)d7bacOdQ%T#Y)X.sR[yH>6Vyv3[xwLu>vo'!*.[yBacahoj>6Rew3[xqdZa#!a&#^(X-[yG>6Vyu3[xvg3sEr|g.u/Ri9db0T#^(Xa)!-[y;>6Vylg4wKs{JwNZt3@3r=c4Z([xlg;wKt!cpq's@v7A'*a(a+!-a#[y<3Dt?3Dt'>6Vym3[xmg9rxsNJwLZt4~?r?db1T#`-!(Xa,!0[yS>6Vz%NuQs.g4wKtnJwNZtS@3r>c4Z([y%g;wKtrdga8!a(!#&T*Y-Xa#!a0<or[yc3Dtq>6Vz43[y3JwNZtf@3s!Ju}!%Dti:pm3c_%X#tjB5pkd6q!r]u?voC'*-a.a2!0a&a+[yI3DtI3Ds~3DtH>6Vyw3[xx;:s#~<5pKJwNZtE@3r~d`a)!a2T#a.(!+U.X1[yT3Dt`3Dtv>6Vz&3[y&g9rxwzcxstPu.<rAJwLZtT~?r@dZa%!a.&^*Za(/Reu[ya>6Vz23[y1g3sEr}wkg{NuQRg{ci(U#5@b`~,cg#U(2WnH5wugcRh7dX#T(Y,a'Ta!!a,[yZ<]mj>6Vz,3[y+Pv#5ReZKu+=,%!H}7ABwkaS?Rh:BcW(X#<]mrj:ubv/ARekdg%!(!a.*Ta(Y.X1!#sP>Rl*Dt6[y>>6Vyo3Wf*jOvuumvuRgRJuq*!:9<B@bX~3jVv&v@s@5Re[d/rQt{uAvo&a&a*)a2!,0Wf!3Dt0=Bs'>6Re}3[xy~<5s%JwJZt1~Gs)c;&!#2sJkNuXvzq7rxu,Re8dka4!a8(aEZ+a@Y.X1Xa)[yd=Bs(3DtP>6Vz53[y4cX#X&Re:avRe9~<5s&JwJZtQ~Gs*i^rzvdRg+Jv{%!2sbB@bX}kdga,!Za?&^*T1/!a'Dt+[y6>6Vyf3Wf%g/u;s4hGu6?Rh-JvZ,!c%#&RoX54Rivj7uyvf8RgTKvZB%*!2sGh<vu5Rgq<=C::9bb~#dZ#T&Ta6Y.X*Dt>[y93Wf)coZ(T,6VyifluvRgC@95@B@bX~/hFu34cC#T,k/unq8w8Q5RkUklwQuzunq8w8Q5Rk8d/rJu?v8w9)-&!a0a;a&aIWejg3sEr/h1s<DtDJvyZqY5aws3Jvy!&Wei~Hr1:au5@Bag>23E~5c:Z&bX};kKv?w&unuVu5Rjc;>bs)#~@:Rh.=ay<a]C;b`}Vd6s/t{uAvoaxa()!a,a7%-a#a2Dt,[yF2Wo[>6Vyt3[xuNuPRi&NuPwpi#RoWh?vf8Ri%Jv]!%Ri:KvxD!.'2WeAjZu`q9rxu,Re7woeAg-unLq(qA_/*2Wg_g3u5q^9:4E}/jTrxrzv=Wkkd~0UX#^^Xa-a1a5T&a=U1a'*aEa]!a*aPaA-adok[y54Rn>;:p3~Dp5g9rpsFNvZqjg3uJp4~<5p0Pw;5qlJwNZt*@3p1Pw:5p/Ou!5p2JvG'!6Vye=<qnJvh_[xhg3v,Rh3kOwOw-sDuev/Re^dha[a%!%!a+#Ta7)-5TaCaO!aka!a)sf[yb2>Rl!9ARiq5E}Qg=ucRkBE|oJrJ_@Wk~@Wk{JrJ_@Wk|@WkyJrJ_@Wk}@WkzJvO_[y2g-vMRmiKuYC!)&>Ri;>Ri<@3RkNc](X#@9Rk=g5vuRmhKvDB!+'=]meg3u4Rmgd)#Y'Vz3CARmfd`a+!%T'!+#Ta1Ta6TaM-sTDt9[yA9sYd'%Y#s[[xpj:ueunaXRgEjRq,v-vuqdd2'`#6Rev<32@5>:2<E}5xIo9a*X#Y(;5RePJvD_g>vyRgNj8w)v8<wggs:RgXiZt|vjx,hSq3ah!-(~@:Ro/Ou!5RhWj^v(pyw8unRhUdx-UY#^Ua.a3a70!)%UX1TaDa)'omRiRRhE[y:3Dsz=Br,>6Vyj3[xkg6ruwjcqsrPw;5r*Ku]D'Zt-@3r(~?r.i[vwv]dU1a--U#`a4(g/vsRhPOu!5RhLj:rmu9Wo!~@:wdh@g/vsRiTjXuvvNr}:RhBj^v(pyw8unRn]dz1UYa'a+^Y(!aETZalaRY.Ta?a4[yDJw1!#qLsW>6Vyrfzq-pLflpwRe|Js>%!Dt@3Dt&Jvy_[xs~HrnjMuwpsw'RecKu+D#'!t<~Grl~?rjg5u-x,gwp{ah!-(~@:Rg~Ou!5Rh'jXuvvNr}:Rh#cW#X/c;&!#2sLi[v7u7RgpJv)(!iLrxu,Re6j7v@s@5Se[e7d`aW!Za(a`T.a#!a3!&aDa-!9)Dt_=6s+3[x~~DR|h~DS6avhGun5RkZj3w)v-]mkKunB!&*]kb97R|i<ARk<c:Z(6Vy}Juh'!wziMRoS:F|vkLuauJv5vtvQRh1d='T+Y#VyO~DR|jcF#T'7R|g97R|kJv3'!ay<Rj,Jvh&!:ReXcsa6*a+#a#_aIRf9aLRf?c,Z&Rf5Rf7c.Z&Rf;Rf>cQ#%T'p-Rf8Rf=ct#%'(*!,p,Rf4p+Rf6Rf:Rf<d~'Ua%U*^UYa(!a,-!#a4YaTalaEX0a8a<Weo3Dt/3Dsx=Br93Wen~Dr;~<5p<JwNZt2@3p=Pw:5p;Ou!5r3c7&!#:p>3Ds}KvGB)_6Vyk2sM=<r7x'eovA(!hFu1ARf}cV#X&@r5j6rvwQa^Rf3c=Za'wkghJv__g;unRggA53B9=b^}%j6uduo5Jq;!(hIv%2Re`Ou4ARe_e%a#^^^Xa&!a*a2!&a6YaP!*ad!#a:aE/5Rn?[y@>6Vyp;:pE~DrY~<5pBJwNZt8@3pCh=rt3rWPw:5pAJup_[xoNuPpF9c!#'45pD5ARn)d8#X'X*3@rU72s]h>v<<sSjJpqvewOJq/(!hNw'5ReBk0s2u3w/w'5ReE5@Jq.!a+JQ!&WeU23d(#Y&RjG5]jBk!u7w&u0udARjEe#+^^^Ub#!a2/a`Z(agT1!a-a;|@TaG!aS[yV=Re~fow'RguNuPRe?bz#'>RoUWeL>:Cbb|?JwPZtVg6ruRmzJvD'!6Vz(g/vmRh~Jvy_[y(g9voRgyx*cy(#2>Ri2B9b]~9kIw9u7rluJu3Rg]dI#a%UY'@=p%CAx.gQZ&RhwwygtRm{x5g_Z'+ABqR9Woa=Bp&dV#^*Xa'!&@o{g4v]Rk;Jv{!%Rk[wkkiA5RkiwwfUB=x,fUuqC&*!>RfTg8v0RfV~ARfSd;rJsAuAv9wR'ae+/aO!a@aza/a#[yQ@Wg!2Wemg3sEr0JvB_g>uvReWg2v+Re=KupB_+[y!2AbY~-~Hr2AJwD!(h<~El>h<~El?Kun@+_:9b`}Kg-v/Ri3g;vtwyk_9]k_d=&T#*U.6qh@Ab`|K9:H|CJv[!&3Dtex'fDwC%!Rf[9WlMd[(^X,!a%Z06Vz!@WgBg=v~Rgvg,QRe@awd,#Y+jTv|Q~EfWj]uNr|~FRfXdy#Y&^Ua%!aO.!(a)Ua;=!a@aKap!a-,a!Ta]a[rSa]p?[y82sK=Bq~;:p:~<5p8Pw:5p7d'#Y'Wf(;RnRi[u4w&RgJJvG'!6Vyh=<r#ijuuv/sIKuYD'ZtG@3p9~Gr&d2#`(g<vtRgFj`u5w&rqpxRf2CJuY!+:wfnTOu!5Rg}jNs1ucv&RfwJvA!&3@q|BDcC#T,k/unq8w8Q5RkTklwQuzunq8w8Q5Rk9dga#!a'!a=#a0!:+Tb*b@aO.a4!aba8aFJv^}?!VyR~Dr<g;u%Rn.~<5p[x'e`wNZtR@3p]Pw:5pZhNvjBp.woe_g5u-r4JwF!%DtO3:ooc7&!#:p^3DtpLuGw(!+%)Dtk6Vz#2sd=<r8d'#Y([y#<x3gJt`w@!)%}MRiowzikRij=]ilxAf3,U(#B2Rf#g0v-Rm[ck{`U#]giKv3>)!&6Ri154s,KuGB_%@r68r:dJ|t`#X(9<E|u2@H|rx3gJu?w'!+'1Nu7Reg4=H~+9<wxgY95Rm]xLggZ-`(X}U2:Ri4h<uOawRmsJv__5@bb{jbV~3dka#a'a]!,#a+U=a>b6a3b%!/aKa/)!arwve^VyJ;:pR~DpTg3uJpS~<5pOPw;5qmPw:5pNOu!5pQJvG'!6Vyx=<qoJvA!{~Jup!%@qk7Rn/KvyD!}''[xz;>wkh'?Rh,x8gyt`w5D!&),(SgyccRgztJ@3pPB5p#d'(Y#<]mmifubw&RgoJvE&!82s^JvF&!8Rf,ADb]~;x=h'rNu]vK!,%'*0RnORh)4Rh*AqQg-vaRnNg;wHwkh'ba~4cE#Ta*x3gctyw@'!+%RnFRnD<4Rn@hFvK5RnCxWg[#`&a0Ua()`1Rm75Rg[c]%X#qi8Rg^NvdRj>BwzgZauwji7Rm6A4wgg]d1#&(*,.0a#Rm;Rm<Rm=Rm>Rm?Rm@RmARmBe%#^^^Xaea?aC/b+(,!a+a#!a/!>a&Ta<aKbD!2wphBRnk[yPw}hE|.=Br-3Dtm>6Vy~g6urRf.x,hPrNav!%'RnqRo%Ro#Nu;q[Pw;5r+JwNZtM@3r)d'#Y'Weh;xChL#`&RnmRnoKu}>%(!Rne~Bs-;2wjcussJv+'!aYSO}6@B<5?ba~8LrNvj!.%*ROwungw~ng~:9;Ri^>wtnig;wHRnixDh@|(UZ.x1h@|)!#:2<H|*xHn]#-UX'3Ro)z=iT}6ARns=Bwsn_wpnaRncw]aR(#UXa&Ua*a/=]iPd'#Y&Ro'WnXf{QRm2hNvj]nZd`'T~&1`{|`#9b]{}c:'!#Wl{>@=be}]?cl{{U#:5Abb}Jds#^YaF!a*b4a#a3aPa>&Tb!bH!*a_!Eau?/a&RjY<]gj>6Vz*;:pe~DrZg,QRj1JwNZtX@wihspcJvZ&!VyX9WmOJu|!|N2WmHJvh&!]ht~Bpbcn&T(!#RmQ<s7Nu;padH#X'`+WmJ@>RmKCARhnKup=!)&Wf+:RhqNuPpf9c!#'45pd5AwghpARn(Ls@w!%,)!RmP@Wfe<E|IJva!&WmNg8vsRmLd`*.`#Y'Xa!axRn*]hrA8Rhug5s@rXg8u!RmMd8#X'X*3@rV72smdI*#UY&RmICARho~GsgxVgd)Ta'U-Y&Xa!T#RnEWnA@Wffg1uDRi0hFvK5RnBxGnG&#`%owp)@wsf+bX}Ze-*1!a*^^^Ua|!#a.aq&Ya2!a>.a6!a:aO`aJDtL[y`@Wg#>6Vz12@wzoYRoZNuPRi!NuPRhzg=ucRi,@=b`{Yg=ucRi-ACJvB!&Sh[ebSh]ebi`wUuFRm4Jw2_[y0JvB!.<Ju(!&SoG}6Shd}6<Ju(!&SoH}6She}6Kur@._g5vHRieJvx!{L2G{Kx6gd'T#?Rh82Wi5cZ#X(g1w)Rm5dW-Y(Ta#!a)!#aYa=wnfE=su2>>bU{0j9udv:<svj8uQv-7RgHdE%#^'sq9sp=>Bb_{TJv`!&g/r|snj6v(us5d,#Y(56H}[978H}]Jw5!&g1rushJvB!+j;v{u5?zDhd}6}bj;v{u5?zDhe}6}ce*#`(^^^a[aea!=!a6a*aoXb1a.!aAbL!b>,b'aL!aV@Wf|2Wlg3[y/JwNZt^@3piPw:5pgJunZou3@rsJva&!Vy_g<v~Rm#JvG'!6Vz0=<r{Ju{%!:pj@WfsiXuJu3Rm:JvZ&!WfA~Bph@c4Z&Dtwax5rubx(#:awRk1@d,#Y&RfjRfid1#,Y(@Wfp2Wlrg5s@ryKu[@!,'=]ig9wlk?Rk>g5u-rqJvy'!@9RkQcH(T#=>Ri~@<wkj(Wj(KuZB*!&<7rw@9RkRcH(T#=>Ri}@<wkj)Wj)dg(Ta2Xa9X#`-!a*CARhg@@=I}d9x;c~#X%so=<sj>2@@=aybb}XjWv0Q~EfEj3vLv;<d,#Y(56H}`978H}_dgaPaFa'a/!#a3Y0a_a;a|!1(a7-[yE3[xt;:pJNvZrrg3uJrvJwNZt=@3pIh=rt3rxPw:5pGOu!5rpJvG'!6Vys=<rz@c4Z&Dt(ax5rtJvZ!&~BpH@wsfNg-vaRlNci*U#=<wei<F}a5@Jq.!a*JQ!%@qZ23d(#Y&RjH5]jCk!u7w&u0udARjFd/prq=tyvpaEa(a:.!a1aZ(@@=I}:9wpd%=<sX55w_h}@@=I{t=ay<aU@@=I}T=ay<2@@=I})?C9:9au@9Cb]}DP~=x-fAZ(2Wl1=ay<aU@@=I}>5@d##Y+jTv|vV~EfFj]uNpn~FRfGdgaK!Z2&!a8a-Tb({E!acTbM*!a(DtY[yYd'%Y#sl[y*hHvh>Re5x2c{Z}.j4uCvcawRiMd+#X+_x&d!},<5RkX;2Hzw@x,gavfB-!{CcF&T#Roe;RodwWbBg5urRgaKvHC*_6Vz+<4opieuew&Rmq@d]&Y)X,T#X0Rh}<BqP=4qS9:ReMg/ujReNJw0!/<Jui%!bd{kawwnemRelAxUa?a3#*.&UX(Ya+a/RhvRnQ<o}9Wmtd-#Y&RgSRmw9;Rmxay=Rmyg-vaRmuxEhSrNu,v-voC!%(aR.a(a7+1Ro1>Ro5CE{A9b]{@;5x#eO{:g;urRi+KrNA!%(Ro3>Ro79;Ri_Ku@>{;&!x%gX|{KunA_+g5QRj/g3u5Rj#g>uERj%wio/xRhS&!,!#^1U}wba{8>>@=be}qC@:D5ba{7Ku+A&!}x?ba}t>>@=be}se(aA^^^Uat!b0#{pa+awUazbGa#aLb9bgaWac'a5TbS=Br!d1#`%scp_Jvl!#rT>Re0JvX&!VyN=H{Fcm#U&:pY=ReaJv2&!]h0=]nUJvG'!6Vy|=<r%JrM_=]h2@Wlud'#)U'Wf'b]{i=]h/Jvh!&~BpWg=v]RnMx+ny#'Nu;pVwjnu=]nwxJnx,T#`&Reqwjnt=]nvieu9vrRjLLuYwP(#+!th@wih5pX~Gr'g5v/Rh4KunA'!-CARnP@wwiN:Rm_9x'cvw>!|l=<saKvAA!0&3@q}>w^e1bp#&Re2Re3BDx7gH#T|f5H|eKuZ>!%(:qNAH{]Jv6!+3B2B9=b^{X<5<B92:E{ZLvhwA(a;a%!igQuyRmad+#Y}m@3Rh5d8#X'X*:AqUAHzmaxwbh<aXRnVcF}RT#Nw&cj#U(BWnug/vsRntdka)(a3+.Zb7aYYan1!bVa@Xa}[y^@b[{G=H{+hFu73Rj&Pv#5ReQcK%T#sig1v{Rj'Ku+D#'!t]~Grm~?rkKuMB!01d5#`'Vy.ta3Dtu~Hroc8#'{^45s85AwZbP&!#Rn!wghxWn#KvEA!)&2RlA2RlBx:h|#(T,=]j09Wobz>x]z/@awRoTd+#Y(az]hFhCrm4d,#Y+jTv|Q~EfMj]uNr|~FRfOdCa!Xa9_X#@<plJvf!%b`{(9;Rgwc;.!#2x7cw#T|UDb]|T5Ju={(!=@E{&Jv)&!Ab`{'awJvf!~*>>@=be{#KuY>!+&4Ezyi[ugv&RjIdea+T)#UXa&T-T&a!Rh9auRmW=]kLg5vuRn+g3u4Rn-Ow6ARn,hHus5xNk?#UX(U~)/g8v0RkD~AwkkF?Ri.OuNBwkkA?Ri/d|a2`a*^UYa.!aBTZaTa'Xa;!(!2!-a#b2[yC>6Vyq3[xr2Wi?g1rusVh%s?DtF~<5rbJs;%!DtBfswKtCj[uvuSsEu3RgVx3o:u+wN'*Zt;@3rd~Grh~?rfg8w)Lq)qE&-a%!>bI|`jWv0vV~EfCjTv|vV~Ef@j]uNpn~FRfBcK#T']gWNu7x,k7q4ai(0!hHv8<RhmkMu9vrsBuev/RhlCJvB!,g<v{wchh~@:Rhji[vrv{wchi~@:RhkdS&a5UY#Ta!RgPwwiI5BwciI~@:Rh`x'iJvj'!5]iJPu8Bwch]~@:Rhach)U#h3rp]gLh@t|Ax,hTq3ah!-(~@:Ro0Ou!5RhXj^v(pyw8unRhVd|)`,^UYas!a?/a2Z'a^Ta{Tb7Ta(a#!a,Wf&9sZ3DtAadamov=Bqt3[xig8vsRm~>waiL2b`{QJv*_Ouv2qgj<v]v2BqfdR'X*X#Y-@3qr~Gqv~?p6hHv-]glPup5Lq+q?_%*b_{qF{n9b^{rOu4ARhpKvCD!+&~Bqp:5Dbb}nwoiKl&unuTuBv]v+ueunaXRf0=Jvh!0nKufu8v1w&w7q%w&uHrz:Rgnj5w,uxDJq/(!hNw'5ReCk0s2u3w/w'5ReFd>Za&!*UaA=<wkgsRnSJv^!%Refifw3vyRgOKu_B'!,<]gkiiu:w&Rh<=C@a^<B57@2F{[<B5@aW:=3away9A5aW=<B=C@a^<B57@2F{Ie-#`(^^^bCara.b8aza6!/bZ,!adTbnTbOb+aFaS!aAT9@Wf~2Wli3Dtl2@d,#Y&RfnRfmJwJZtN~GqyJva&!VyMg<v~Rm%iXuJu3Rm9Jv[_=]ih9wlkDRkCd1#`(@Wg>2Wls3cH#T(@<Rj*=>Ri|b~'#23s9h<~El.d'#Y&Dtxi^rzvdRl#d*#U%(o|B2s`hJwSaxRmDKv4B&!1:Rmdd5#`'Vx}to~Hq{x'f1v3(!BA5ba|bJv_&!Wfug1v]ReIdO+U/Y#&G}-8wze=Rh{g1v]ReHg/uQRf/by#)ibQwERl/cH#T(@<Rj+=>Ri{cNu+vlax-!(#a0qa9<Rii2;;bU{H;x<i=&X#Rk`<4wwi=C9H~8xAI(Y#<azRi@45wXI<B9;5bb~7dL(X#Xa(+!aL6Vy{g5QqOau:5au2@ay547EzbxOcU(UX-T#Ta#:Cbb|A?wjh/b_|SOw6ARgtihr}u7Rhy<d1#T)X1@@=I|~=ay<2@@=aybb}Sj3vLv;<d,#Y(56H}A978H}@dGpvs@uAu`vcw9*!aFa+ai%(b!aXa8.a?a[ozWey=sU2@G}Nch&U#Rf_WexKu+D#'!t:~Gr`~?r^j]uNr|~FRg*j^psurwJt|RmcKv)@&!)7Rkv~Br[@wxfO:Rl3co#U'6Rezj_q#vIuavjRltwzeyh@vr5JqD0!>aY?C9:9au@9Cb]}9cl#U*5;5<H||jbuus1ucv&Rfvg1v~d/pppzqFr^a--a~!aMat1(hFv;Wiz@@=Izoj5uuv-7Rix~Cw`fk2WlVcZ#X,k)u3vWs@u2]ktg;wEx'fBq(_2Wg/jTv|vV~EfoJv]!15x'hzqG!(P~EfU~CRl_j6v(us5x4i-#T(2WmZ?C2F|d>Kq<aj1!*jTqIsBv=Wl`~Cw`fi2WlWj`v0u*~>RlR=c>Z,k#u3vWs@u2]kr<c1Z+jTqIsBv=Wla~Cw`fm2WlXdmb3!a{(arZa`bkTa%TbQTa-a9+c'!aM!/[yL=Bqug.w'RifhFvyDRj.g>vgwyk^9]k^Jv3_@WfbAARkhJw2_[x|JvB_wkoIRoKwkoJRoLd'(Y#<]gm=<9<H|yd'%_X#skDtb3awwqkgNulRkgdB#^',9:p'hJwSaxRmEBwVb8@4=H|qLu+w50&!)@3qs~?pU>Awwn;;Rn=c:Z'ARn<=<qwKvC@!/&~BqqJv6!&]eVb^z^xRge'/a%+^`#Sge}6<4Rn3=]n0Pw2>Rn8Jw0!&>Rn:>Rn6cY#a7+!a&=<wkaNw~h3z_c5Z{=wjh#=]nLKv^D!&)Vyz=bW|swYb<WetcG#T(2wxa@qVx@gD#Y&b^|V5JwG&!5bb|pg/w&RgD@x=kHs=uAvn!a%%/'+RmSRh694Ro`g-vaRmRhHv-]mlxCcS#`&ba~.5cD#Ta)P~=d,#Y(56H{>978H{Dd_#{2^Y%_+qbbb{6g3sERhsbU{?dfa.,`a(Xa<!aiX#(55RiG54RiHcI#T'WiU3RiVNvdwtfcRlKNvdd,#Y&RlHRlExQgf.1*^T'X#Sgf}6Wn4=]hfPrk>Rn7Jw0!&>Rn5>Rn9Lunw?&a2!,5<oq@@wqfdRlJj5Q~=d,#Y(~ARfcOuN]fdDKw;ay(}i!547E}j?cI#T(@5bV}iCbV}hdv(^^Tb?a40,b##Tbo!a*bR!a<b|a/!aKai!aU[yK=]o^g:v>ReGJwPZtK<7Rh+h<~El,Pv#5ReR@awwxjCg,ulRjDJv6&!]j!z?aQeeg>w=Sh<eeJw;!&axEzOg,Qosc!#*:wkeJ]eJ>x'h-u(!%Ro.w~h.zPdNZ(X,Ya![x{;9ReY;wkgxRiF:x?ap#Y&RmUg<s2Rkod]+UY0TZ'!a&A9sw<=bczLNvuw{gqzNhJwSaxRmCKuLay!#&s_Rf-55b^{uJvZa!!c%#(55Ri654wmiu5RiuawLu,vp!+}^%b_}Y9;wkgxba}o>A9:=b^}zKuh=a''!3awRk3c*'!#aHRk6c+Z&Rk5Rk4Jv)&!awRjSawd9*`#0?C2@EzMj8u<uJ5RmbjQrquJu3x,k>uq@_+=ayb^|W~ARkEOuN]k@7dhzV^X/X&a-#zRzSb`zXcJzTT#2WkVKvDBzW!%FzY9;5bbzWjQrquJu3Jw3%!b`zU=ayb^zQd:#X(T-a!6Vyywxh}=b]{Jg=u1RiAdGp~qHtzv!w(wA+a+a;<!aJaYai'anasb(=azRmV:Cbb{MLq2vb!%')RjuRjrRjtRjqx3jnqCw3!%')Rk(Rk+Rk&Rk)Lq2vb!%')Rj{RjxRjzRjwLq2vb!%')RjsRjpRjfRjex3jcqCw3!%')Rk'Rk*RjkRjl9<CbbzfOu4ARhxLq2vb!%')RjyRjvRjhRjgx=joq*uKvb!%')+-Rk.Rk%Rj~Rk-Rk#Rj}x=jdq*uKvb!%')+-Rk,Rk!Rj|RjmRjjRjidAq&qKs@uAv8Aa.'*-a@a&0!aM@a5[y73Dsy3Ds|3Dt):wxgI2sHJwJZt.~Gqxwsf0ikrzt}Rl0Jvy_[xj~HqzKv_A|D!&WfP8axRoVcf,U#k(v]v+ueunaXRf1Ju}'!g8u#Ri=jQw!sCunLprq>!,')~<5qeGzq9F{W=c##%s5au:5aU3CBE|;d4#X(D!a&6Vygx(b;#(=]ed?C2F{N<capoq2r[a&!aPa9,'Pw;5s:@@=I|,55w_h|@@=IzcP~=x'fCqB_2Wl2>aU@@=I|1OuNBc1Z+jTqIsBv=Wlc~Cw`fl2WlZ~AcTa%!Z+jTqIsBv=Wlb~Cw`fh2WlYk+uNqJsBv=WlSg,u3dca3#UXaMYa)TaB-=cM|7T#<bI}l5@B932:aV2G{BOuNBJq:|M!5Ezt=<B=C@a^<B57@2F{v>cB{/T#=ay<bI{3Jv6!a.6BKq0ah&+!5E}HP~Ef{978BaU@@=Iza<7d#.Y#978BaU@@=IzH~AJq0!(@@=IzG978BaU@@=IzFe,aU*Y&^^^bvJb,b:bFad!a,c2Ta>aL.bo6!a#CbTa'T#Re{2Wlh2@G{yg6t~Ro_NvdRfticuRQRllJv3&!x&c|zs@Jw3!%RflwpfkRlpKuL;%(!Re<@G|C2GzdhIvuBwgjAg-u0RjAKQB%!(GzZ@G|5NuuRl7d='T+Y#Vy[g<v~Rm!==G|>JvA!)@wma=]m1ifuaw&RmnLs@vT'!|/+[y,g:v>ReTJw1!#qX=x!eC{bLu+wT&)ZtZauq_~Graci&U#F|89:r_Lupvq!.)&2RlG8RfaC=x!eF{_h?rpWlmd&'!#X|&]k::xJey#`'T|+<E|&2@H|%dE#(^,g;u.RiEg6vjRiC9xCkA{O|zY#g=ucRmXKs0@!&*@G|m@awRknJuh!,3d(}gY}eJvj!%Rm):Jw3!%Rm+Rm-Ls0w(&!a(a#@b[|6cZ#X'7RkxWgAOu4ARn'dH'U#Y*Vz-Wm'CARm}d]*#a%^a*T'aK!a<9bV{PC=p*Jw4!&SgxcbB5r]idw(wBRmF7xFkt#&`(Rm/Rm8E|!JuY_9:Rl5=wrgr2:bbxd@xXfB(a*#T+!.X0X1Ta/a'T&RlDRfL>RlyARl9b[z[>RfZ:RlL:RfRwlg/ARl;9;RlxKv,A/!%7s69<74=BA5ba{-8Bde#`a<XaKYa1,a'P~=wxfB2bZ}}?C972@@=I}r8@55B9;5bb}G978B2@@=aybb}3j3vLv;<Jw3&!>Rfk=ayb^}4~Ad1#`*@@=aybb{w2@>==<bbz]dx+UY#^UaF!a9!bB'Ya1.!ajXa#%olRhD[y=3Dt#Ov5BrHKuMB%!(Rf^Wep~HrJwkiQjKr|~FRg)Ku+D#'!t5~GrF~?rDdV)UY,Z/_7RkuG{<~BrBg,rlsO:235B@bX}|d?a1!#`(6Vyn5@d##Y+jTv|vV~EfIj]uNpn~FRfH7Lq2vb1!a9-978BaU@@=Iz9978BbU}#~AJq0!(@@=Iz8978BaU@@=Iz7~AJQ|}!978BbU}!JvkaK!AdUa21-U#`a+(g/vsRn~Ou!5RPj:rmu9WhOjXuvvNr}:RhAj^v(pyw8unRn[kPr}p|u7vwv]RiSBd;pppzq@qHQa?(b.!a.a`@.|xa(hFv;Wiyj5uuv-7Riw~Cw`fg2WlU978BbU|wOuNBJqG!(P~EfD~CRlQcZ#X,k)u3vWs@u2]ksg;wEx'f@q1_2Wg.j]uNpn~FRfqJv]!15x'h{qG!(@@=IzK~CRl^j6v(us5x4i,#T(2WmY?C2F{1>Kq<aj1!*jTqIsBv=Wld~Cw`fj2Wl[j`v0u*~>RlT=c>Z,k#u3vWs@u2]kq<c1Z+jTqIsBv=Wle~Cw`fn2Wl]dn1#c(a(b^a2!b/bAT(bj!aDa7bu,a_a{c0!2T0g:v>ReD2@G{42@G{5~DpM~<5rc=Bx6i>{RT#RnI@zCx]y]z:2Jv[!zr5Awyk]9]k]dD(Y+X#6Vz.g=wKtgwhaCwgmTWj2Lu,w%_+/[y-B;b^xeg3u3Rj-2@bX{*KrJ<!+'@Wg(g?QRlC@Jv`!%b[zIwsfII}8JQ_@w|kW|=Jv(%!AqcOuNBJvEzh!bYzjLs@wP#(0!oy@>RkdJwMZtc3Dtd@BcG#T'9bWxg2@2Fznd*#Y+;2x'c}w<zizixNgwa#Z'U+!/!a'!a+w~g~z6wcn{Rn}wcnzRn|5Rh%=]nJg5vuRmvNvdRlvcprJu}w*az*a#!%.a.'Bot9qT]kj@Wg'ay2Gzv@Jv`!%b[zEwsfHI}1;ck#Ux`<Cbbx_Lu+w!a&0*!wko*wwo,So,}6Juqxf!E}PigQuyRm`d3(`#8>Rn%:A5B;bZ~%KvhCa!a2!x>k7#Uxb@b{#xaRk7Jw0!)>wwhlShl}6>wwhmShm}6CJvB!.x'hhvj{!!5Bwkhhbaz}x'hivjz~!5Bwkhibaz|xEhTrNu,v-vpD!a%&/)a3a.,%Ro2t[CE{)@3re9b]{%wjo09:rgc:Z&Ro6=<riifuaw&RmoKrNA!%(Ro4>Ro89;Ri`dSaL'UYzxZb)7Rka3xRhT&!,!#^1U}vbaz{>>@=be}yC@:D5bazzKu+A&!}{?ba}y>>@=be}wxBh[t`u~vJvr!%a!a()a,a0a4RoC=]o;Ju(!%RoGRhdwjh`=]oAg>w#Ro?g5vuRo=NvdRl|Ku]C.!&;RoEJvB!%RoORoMBx'h[v+_?w~h`}~5?w~hd~!xKh]oiptu-utv.vp!#%&a30a@a'a+(a/aOp(o~p!RoDJu(!%RoHRhewjha=]oBNvdRl}g>w#Ro@g5vuRo>c[#X']o<CauRoRAd-#Y':RkpauRoQKu]C.!&;RoFJvB!%RoNRoPBx'h]v+_?w~ha}t5?w~he}ue!/UbhYacXaW^Tc&a;b:a-c/#b&aja1(!cL+!bKbt!bmcRc9aIc?8[yW3Dtt94Rg`Jv}!&SiRMzBhEebShEMNuPRe>x7gL#TzuwjirRipc<Z&>on;>z=h-MSh.Mwqczx'a7vj&!>Re4@=ResJt__NuPRi*NuPRi)j]uNr|~FRfzKrJ>_+@Wfy@Wf]2WocKrJ<!+'@Wg%g/QRl@@Jv`!&awRl<wsfFIzgLu(w*!.*&ShBMwvhIRhI9;RhNx1hK'!#Sn]Mx1hK~0!#:2<H~7cNu+w7D*'1ZtW>Rn1~?rOc:Z&Rn2=<rQ<7wjh&=BSnLMc]#X(6Vz)w[b=a!U#9wzgMc3#&(RgMRitRis<x,gKt`ax!&+SioM=BSilMc3#&(RgKRinRimKurB,!&SiQMzBhDebShDM6BJQ!(P~Efx978B2@@=I}WLrJw!!,a*&@G}O@9wkibRid@@x'fKwC!&SlDMSfLMjUv~Q~EfKKv3@a+!(hFv-]mpx/hYZ(C5RiWz<o/MwkhY?So/M@x,gbvfB*&!SgEM:SoeeehFu3:Rgbda(,^TZa)X/7Sg[eb:2RgI~BrMC@wgkc:wwkcRerx3h(uUvK!&*,SnOM4Sh*MArRg;wHRh(x=h;rJvPwI!a4',a'0@Wg&=BSh/Mg>w=Rh=g3w*wwgGRgGcW(X#;Sg}M2Gzk@Jv`!&awRl=wsfGIz`dKZ*T'Y-:RhR7RhQg5u-p`j6v(us5d,#Y+~Awkia?RicOuNBwkibba}Ld6p~tyu_vbAa'a+!a/'a3aEa8a!>Sh,ebJv{!&Sh@ebSaReb9;SgwebNuPRi(NvdRl)NuPRi'hHu^<Rm^Jvv_@Wl(g;u1Si/ebKu'B&!*Sh?eb@Wl'z@aPeb95Si.ebcpputyvjB)!,&a+0a%ShAMWeK@G}C@WfJ9;RhMwvhH9w{ia}ix,hJvRA1(!zAn[MRhHx1hJ~*!#hFv(BSn[MBJQ!(@@=I~'978B2@@=I}2db.Ua<'X}+T#a0XaG2G}E;wkg|wuh!Rh!x,hZu,@)!&So0MVy)C5RiXACJvB!&5RiY5RiZg8w)cG}*T#2@bU}=KsA>(!a.3wkhZba~(x,h^u(A!&(SoCMRhb5Bz=h[eb?w~hb~6x,h_u(A!&(SoDMRhc5Bz=h]eb?w~hc~6e)aA1T#T,^^^c-bMb&blcPaP(a/!0!bA=b5c@a(!bfbrc#2afwmhARnjwchORnp2Wlf3DtsNvdRl-2@wpa<]m0bx(#:awRk2@Jw3!%RfhwpfgRlnKQB%!(G{V@G|'NuuRl6d='T+Y#VyUg<v~Rl~==G|<Jv+'!aYShC}6@B<5?ba~8@Jw3'!g2QRljhLrpWlOd+#Y'g.w'rIg>w*wgj@g-u0Rj@Lu+wT&)ZtUauq]~GrGci&U#F|39:rELrNvj!.%*RhCwunfw~nf~:9;Ri]>wtnhg;wHRnhx3hDs@v~!/+'@Wfr@9RkSNu&Rlo=@<5GzoKs0@_+@Wl+@awRkmJuh!-3d(}pY#qWJvj!%Rm(:Jw3!%Rm,Rm*de&!1U-U#`)Re;@G|.@9Ri82@wjfvRlq=@<5GzpLvOvr!).&2RlF8Rf`C=x!eE{.Jw3_g2QRlkhLrpWlPde(!#U{s,UXa*Ta'[y'g:v>ReS;x0PZ&RnlRnn~HrKJw1}f!=x!eB|2w]aP(#Xa&a*Ta.Ua2a7=]iOd'#Y&Ro&WnWg;u.RiDg6vjRiBNvdRlzhNvj]nYJuW_2Wm3x)kFze{9d])!a.!,Y01!#&aC!a3RndC=ox~BrC@2b^{pg,rlse7x'ksuq!%Rm.E{xidw(wBRmGx9o+)X#wwo-So-}69:Rl4@xSf@a#XZ'X)X,Ta(/ARl8b[xc>RfY:RlI:RfQwlg.ARl:9;Rlwdn'#^XafaQa1X1TaHTa)@b[{zcZ#X'7RkwWg@Ou4ARn&x)kG#{,g7u/RkGdH'U#Y*Vz'Wm&CARm|bx#(A]gUbUzJj9Q~=d,#Y(56H}l978H{U7d,0#U*2>ABb_xZ978BbU{e~AJQ{g!978BbU{hxMh?ad{oUYZ.x1h?{l!#:2<H{mx3n[t{vl!,&a%3Ro(z=iS}6ARnr=Bwsn^wvn`Rnbd`*T}B0!#^X'BG{c9b]{a>>@=be}F?JvS!&BG{d7BG}(Bde#`a1X,Ya@!a'P~=wxf@2bZ}I56B2@@=aybb}08@55B9;5bb}<j3vLv;<Jw3&!>Rfg=ayb^}&OuNBKuLA!)a!P~=x#fD{f2@>==<bbzl?C972@@=Ix^d6rSu,v7w*C(0a)a6#B+a%!sQ[y?3Dt%3[xn~<5rLOu!5p@Ku+D#'!t7~GrP~?rNKvlaya7'!h+v-5qMg=t|cd,U#5AAaa5Abb{S@52B5@a[@52B5Gx[iXueu;d<#`a(!/549C;ag>23ExY5@Dah89b^~689Jv)!~2b[~1Lv'w(%*!a#bX|aPrmawRe]keu7uhv-q6rxu,q`xTo]/a5aU!bNaDXbi!b-!ao!b<bwA!#5@B932:aV2G|:d-)Y#hJrL>RhG<7@C5<H|_=Cau:5aj5@B932:bJ|ng>vIbs)#?C2F|9jPv0w.vISh-MKvUaz(.!9ABbb|[5;5<H|Eg>unwfh;9:4E|YjQsBt|vjx'hYq3!(?C2F|J:2<BaY?C2F|GOu!5x,g|p{ah!-(?C2F|c9:4E|OjXuvvNr}:Rh&i[w*t|cd+U#jJvsu)vsSn~Mkfrmu9p}u7vwv]So!McW#Xa!ax5@A5aY:5;5<H|>kJv~vYrquJu3x4ib#T)2@SmZM?C2F|Bj:rmu9@xPhI(a*a#U#`a3-5Abb|L~@:RhK9:4E|0@52B5G|#C::aY?C2F|-:2<BaY?C2F|.5Jvk!a)javYrquJu3x4ia#T)2@SmYM?C2F|HAxPhH(!a#U#`a*-5Abb|4~@:RhJ9:4E|R@52B5G|F:2<BaY?C2F|Sc^#Xa2j=Qq5CJvB!-g<v{z;hhM?C2F|Zi[vrv{z;hiM?C2F|XKsA>!a)-g<v{z;h[eb?C2F|]i[vrv{z;h]eb?C2F|^iZu.vix,hZq3ah!.(?C2F|QOu!5ShXM:2<BaY?C2F|P",13494,2713,49,25,61),dt;(function(e){e[e.VALUE_LENGTH=49152]="VALUE_LENGTH",e[e.FLAG13=8192]="FLAG13",e[e.BRANCH_LENGTH=8064]="BRANCH_LENGTH",e[e.JUMP_TABLE=127]="JUMP_TABLE",e[e.VALUE_MASK=8191]="VALUE_MASK"})(dt||(dt={}));var Et;(function(e){e[e.AMP=38]="AMP",e[e.NUM=35]="NUM",e[e.SEMI=59]="SEMI",e[e.EQUALS=61]="EQUALS",e[e.ZERO=48]="ZERO",e[e.NINE=57]="NINE",e[e.LOWER_A=97]="LOWER_A",e[e.LOWER_X=120]="LOWER_X"})(Et||(Et={}));var gi=32,fo=21,Ic=2097151,Fs=2047,mo=0;function Oc(e){let t=e>>>fo;return t===Fs?mo:t}function go(e){return e-Et.ZERO>>>0<=9}function Bc(e){return(e|gi)-Et.LOWER_A>>>0<=5}function bo(e){return(e|gi)-Et.LOWER_A>>>0<=25}function Nc(e){return e===Et.EQUALS||bo(e)||go(e)}var Aa;(function(e){e[e.EntityStart=0]="EntityStart",e[e.NumericStart=1]="NumericStart",e[e.NumericDecimal=2]="NumericDecimal",e[e.NumericHex=3]="NumericHex",e[e.NamedEntity=4]="NamedEntity"})(Aa||(Aa={}));var wa;(function(e){e[e.Legacy=0]="Legacy",e[e.Strict=1]="Strict",e[e.Attribute=2]="Attribute"})(wa||(wa={}));function Lc(e,t,r,n){let i=(t&dt.BRANCH_LENGTH)>>7,s=t&dt.JUMP_TABLE;if(s){if(i===0)return n===s?r:-1;let l=n-s;if(l>>>0>=i)return-1;let u=e[r+l];return u===0?-1:r+i+u-1&65535}if(i===0)return-1;let o=i+1>>1,a=r+o+i;for(let l=0;l<i;l++){let u=e[r+(l>>1)]>>((l&1)<<3)&255;if(u===n){let c=r+o+l;return a+e[c]&65535}if(u>n)return-1}return-1}function Ca(e,t,r){return r===1?String.fromCharCode(e[t]&dt.VALUE_MASK):r===2?String.fromCharCode(e[t+1]):String.fromCharCode(e[t+1],e[t+2])}function Mc(e,t,r){let n=t+1,i=0,s=n;if(n<r&&(e.charCodeAt(n)|gi)===Et.LOWER_X)for(n+=1,s=n;n<r;){let a=e.charCodeAt(n);if(go(a))i=i*16+(a-Et.ZERO);else if(Bc(a))i=i*16+((a|gi)-Et.LOWER_A+10);else break;n+=1}else for(;n<r;){let a=e.charCodeAt(n)-Et.ZERO;if(a>>>0>9)break;i=i*10+a,n+=1}if(n===s)return 0;n<r&&e.charCodeAt(n)===Et.SEMI&&(n+=1),i>1114111&&(i=1114112);let o=n-t;return o>=Fs&&(mo=o,o=Fs),o<<fo|i}function Pc(e,t,r){let n=Tc,i=e.indexOf("&");if(i<0)return e;let s=e.length,o=0,a="",l=n[0],u=l&dt.JUMP_TABLE,c=(l&dt.BRANCH_LENGTH)>>7;do{let h=i+1,g=e.charCodeAt(h),m,d;if(g===Et.NUM){let C=Mc(e,h,s);m=Oc(C),t&&m>0&&e.charCodeAt(h+m-1)!==Et.SEMI&&(m=0),d=m===0?"":Sc(C&Ic)}else if(bo(g)){m=0,d="";let C=g-u,b;if(C>>>0<c){let R=n[1+C];b=R===0?-1:c+R&65535}else b=-1;let _=0,w=0,k=b<0?0:n[b],A=h+1;e:for(;A<s;){for(;(k&(dt.VALUE_LENGTH|dt.FLAG13))===0&&(k&dt.JUMP_TABLE)!==0;){let v=k&dt.JUMP_TABLE,y=(k&dt.BRANCH_LENGTH)>>7;if(y===0){if(e.charCodeAt(A)!==v)break e;b+=1}else{let E=e.charCodeAt(A)-v;if(E>>>0>=y)break e;let B=n[b+1+E];if(B===0)break e;b=b+y+B&65535}if(k=n[b],A+=1,A>=s)break e}if((k&(dt.VALUE_LENGTH|dt.FLAG13))===dt.FLAG13){let v=(k&dt.BRANCH_LENGTH)>>7;if(e.charCodeAt(A)!==(k&dt.JUMP_TABLE))break;A+=1;let y=v-1,E=b+1,B=0;for(;B+1<y;B+=2){let P=n[E];if(e.charCodeAt(A)!==(P&255)||(A+=1,e.charCodeAt(A)!==(P>>8&255)))break e;A+=1,E+=1}if(B<y){if(e.charCodeAt(A)!==(n[E]&255))break;A+=1}b+=1+(v>>1),k=n[b];continue}let R=k>>>14,S=e.charCodeAt(A);if(R!==0){if(S===Et.SEMI){m=A-h+1,d=R===1?String.fromCharCode(k&dt.VALUE_MASK):Ca(n,b,R);break}if(!t&&(k&dt.FLAG13)===0&&(m=A-h,_=b,w=R),R===1)break}let O=Lc(n,k,b+(R||1),S);if(O<0)break;b=O,k=n[b],A+=1}if(d===""){let R=k>>>14;R!==0&&!t&&(k&dt.FLAG13)===0&&(m=A-h,_=b,w=R),m>0&&(d=Ca(n,_,w))}}else m=0,d="";m===0||r&&g!==Et.NUM&&e.charCodeAt(h+m-1)!==Et.SEMI&&h+m<s&&Nc(e.charCodeAt(h+m))?i=h:(o<i&&(a+=e.slice(o,i)),a+=d,i=o=h+m),e.charCodeAt(i)!==Et.AMP&&(i=e.indexOf("&",i))}while(i>=0);return a+e.slice(o)}function yo(e){return Pc(e,!0,!1)}var Ea;(function(e){e[e.XML=0]="XML",e[e.HTML=1]="HTML"})(Ea||(Ea={}));var Da;(function(e){e[e.UTF8=0]="UTF8",e[e.ASCII=1]="ASCII",e[e.Extensive=2]="Extensive",e[e.Attribute=3]="Attribute",e[e.Text=4]="Text"})(Da||(Da={}));var jc=class{constructor(e={}){Ct(this,"src_Any",uo.source),Ct(this,"src_Cc",co.source),Ct(this,"src_Z",po.source),Ct(this,"src_P",Is.source),Ct(this,"src_ZPCc",[this.src_Z,this.src_P,this.src_Cc].join("|")),Ct(this,"src_ZCc",[this.src_Z,this.src_Cc].join("|")),Ct(this,"cache",{}),Ct(this,"opts",{maxLength:1e4,urlAuth:!1,schema_names:[]}),this.opts={...this.opts,...e}}set(e={}){return this.opts={...this.opts,...e},this.cache={},this}escapeRE(e){return e.replace(/[.?*+^$[\]\\(){}|-]/g,"\\$&")}nestedPairRE(e,t,r=4){let n=this.escapeRE(e),i=this.escapeRE(t),s=`(?:(?!${this.src_ZCc}|${n}|${i}).)`,o=`${n}${s}{0,1000}${i}`;for(let a=2;a<=r;a++)o=`${n}(?:${s}|${o}){0,1000}${i}`;return o}get_text_separators(){var e;return(e=this.cache).text_separators??(e.text_separators=/[><\uff5c]/)}get_pseudo_letter(){var e;return(e=this.cache).src_pseudo_letter??(e.src_pseudo_letter=new RegExp(`(?:(?!${this.get_text_separators().source}|${this.src_ZPCc})${this.src_Any})`))}get_ipv4_addr(){var e;return(e=this.cache).src_ip4??(e.src_ip4=new RegExp("(?:(?:25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9][0-9]|[0-9])[.]){3}(?:25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9][0-9]|[0-9])"))}get_ipv6_addr(){var e;let t="[0-9A-Fa-f]{1,4}",r=`(?:(?:${t}:${t})|${this.get_ipv4_addr().source})`;return(e=this.cache).src_ip6_addr??(e.src_ip6_addr=new RegExp(`(?:(?:${t}:){6}${r}|::(?:${t}:){5}${r}|(?:${t})?::(?:${t}:){4}${r}|(?:(?:${t}:){0,1}${t})?::(?:${t}:){3}${r}|(?:(?:${t}:){0,2}${t})?::(?:${t}:){2}${r}|(?:(?:${t}:){0,3}${t})?::${t}:${r}|(?:(?:${t}:){0,4}${t})?::${r}|(?:(?:${t}:){0,5}${t})?::${t}|(?:(?:${t}:){0,6}${t})?::)`))}get_ipv6_url_host(){var e;return(e=this.cache).src_ip6_host??(e.src_ip6_host=new RegExp(`\\[${this.get_ipv6_addr().source}\\]`))}get_ipv6_mail_host(){var e;return(e=this.cache).src_ipv6_mail_host??(e.src_ipv6_mail_host=new RegExp(`\\[IPv6:${this.get_ipv6_addr().source}\\]`))}get_auth(){var e;return(e=this.cache).src_auth??(e.src_auth=new RegExp(`(?:(?:(?!${this.src_ZCc}|[@/\\[\\]()]).){1,50}@)?`))}get_port(){var e;return(e=this.cache).src_port??(e.src_port=new RegExp("(?::(?:6(?:[0-4]\\d{3}|5(?:[0-4]\\d{2}|5(?:[0-2]\\d|3[0-5])))|[1-5]?\\d{1,4}))?"))}get_host_terminator(){var e;return(e=this.cache).src_host_terminator??(e.src_host_terminator=new RegExp(`(?=$|${this.get_text_separators().source}|${this.src_ZPCc})(?!${this.opts["---"]?"-(?!--)|":"-|"}_|:\\d|\\.-|\\.(?!$|${this.src_ZPCc}))`))}get_path_terminator(){var e;return(e=this.cache).src_path_terminator??(e.src_path_terminator=new RegExp(`${this.src_ZPCc}|${this.get_text_separators().source}`))}get_path(){var e;return(e=this.cache).src_path??(e.src_path=new RegExp(`(?:[/?#](?:${this.nestedPairRE("[","]")}|${this.nestedPairRE("(",")")}|${this.nestedPairRE("{","}")}|\\"(?:(?!${this.src_ZCc}|["]).){1,100}\\"|\\'(?:(?!${this.src_ZCc}|[']).){1,100}\\'|\\'(?=${this.get_pseudo_letter().source}|[-])|\\.{2,20}[:]?[a-zA-Z0-9%/&]|\\.(?!${this.src_ZCc}|[.]|$)|`+(this.opts["---"]?"\\-(?!--(?:[^-]|$))(?:-{0,19})|":"\\-{1,20}|")+`,(?!${this.src_ZCc}|$)|;(?!${this.src_ZCc}|$)|\\!{1,20}(?!${this.src_ZCc}|[!]|$)|\\?(?!${this.src_ZCc}|[?]|$)|`+this.get_path_extra().source+`[\\\\/:%@#&=_~*]|(?!${this.get_path_terminator().source}).){1,${this.opts.maxLength}}|\\/)?`))}get_mail_name(){var e;return(e=this.cache).src_mail_name??(e.src_mail_name=new RegExp("[-!#$%&'*+/=?^_`{|}~a-zA-Z0-9](?:[-!#$%&'*+/=?^_`{|}~a-zA-Z0-9]|[.](?=[-!#$%&'*+/=?^_`{|}~a-zA-Z0-9])){0,63}"))}get_xn(){var e;return(e=this.cache).src_xn??(e.src_xn=new RegExp("xn--[a-z0-9\\-]{1,59}"))}get_tld(){if(this.cache.tld)return this.cache.tld;let e=[...new Set(this.opts.tlds||[])].sort().reverse().join("|");return this.cache.tld=new RegExp(`${e||"$#none#$"}|${this.get_xn().source}`),this.cache.tld}get_domain_root(){var e;return(e=this.cache).src_domain_root??(e.src_domain_root=new RegExp("(?:"+this.get_xn().source+`|${this.get_pseudo_letter().source}{1,63})`))}get_domain(){var e;return(e=this.cache).src_domain??(e.src_domain=new RegExp("(?:"+this.get_xn().source+`|(?:${this.get_pseudo_letter().source})|(?:${this.get_pseudo_letter().source}(?:-|${this.get_pseudo_letter().source}){0,61}${this.get_pseudo_letter().source}))`))}get_url_host_port(){var e;return(e=this.cache).url_host_port??(e.url_host_port=new RegExp("(?:"+this.get_ipv6_url_host().source+`|(?:(?:(?:${this.get_domain().source})\\.){0,10}${this.get_domain().source}))`+this.get_port().source+this.get_host_terminator().source))}get_fuzzy_url_host_port(){var e;return(e=this.cache).fuzzy_url_host_port??(e.fuzzy_url_host_port=new RegExp("(?:"+(this.opts.fuzzyIP?this.get_ipv4_addr().source+"|":"")+`(?:(?:(?:${this.get_domain().source})\\.){1,10}(?:${this.get_tld().source})))`+this.get_host_terminator().source))}get_mail_host(){var e;return(e=this.cache).src_mail_host??(e.src_mail_host=new RegExp("(?:"+this.get_ipv6_mail_host().source+`|(?:(?:(?:${this.get_domain().source})\\.){0,4}${this.get_domain().source}))`+this.get_host_terminator().source))}get_fuzzy_mail_host(){var e;return(e=this.cache).src_fuzzy_mail_host??(e.src_fuzzy_mail_host=new RegExp("(?:"+this.get_ipv6_mail_host().source+`|(?:(?:(?:${this.get_domain().source})[.]){1,4}${this.get_domain_root().source}))`+this.get_host_terminator().source))}get_path_extra(){var e;return(e=this.cache).src_path_extra??(e.src_path_extra=new RegExp(""))}get_fuzzy_mail_host_search(){var e;return(e=this.cache).mail_fuzzy_host_search??(e.mail_fuzzy_host_search=new RegExp(`@${this.get_fuzzy_mail_host().source}`,"ig"))}get_fuzzy_link_search(){var e;return(e=this.cache).link_fuzzy_search??(e.link_fuzzy_search=new RegExp(`(^|(?![.:/\\-_@])(?:[$+<=>^\`|\uFF5C]|${this.src_ZPCc}))(?:(?![$+<=>^\`|\uFF5C])${this.get_fuzzy_url_host_port().source}${this.get_path().source})`,"ig"))}get_http_validator(){var e;return(e=this.cache).http_validator??(e.http_validator=new RegExp("\\/\\/"+(this.opts.urlAuth?this.get_auth().source:"")+this.get_url_host_port().source+this.get_path().source,"iy"))}get_relative_proto_validator(){var e;return(e=this.cache).relative_proto_validator??(e.relative_proto_validator=new RegExp((this.opts.urlAuth?this.get_auth().source:"")+`(?:localhost|${this.get_ipv6_url_host().source}|(?:(?:${this.get_domain().source})[.]){1,10}${this.get_domain_root().source})`+this.get_port().source+this.get_host_terminator().source+this.get_path().source,"iy"))}get_mail_name_validator(){var e;return(e=this.cache).mail_name_validator??(e.mail_name_validator=new RegExp(`(?:^|${this.get_text_separators().source}|"|\\(|${this.src_ZCc})(${this.get_mail_name().source})$`))}get_mailto_validator(){var e;return(e=this.cache).mailto_validator??(e.mailto_validator=new RegExp(`${this.get_mail_name().source}@${this.get_mail_host().source}`,"iy"))}get_schema_names(){var e;return(e=this.cache).schema_names??(e.schema_names=new RegExp((this.opts.schema_names||[]).map(t=>this.escapeRE(t)).join("|")))}get_schema_search(){var e;return(e=this.cache).schema_search??(e.schema_search=new RegExp(`(^|(?!_)(?:[><\uFF5C]|${this.src_ZPCc}))(${this.get_schema_names().source})`,"ig"))}get_schema_at_start(){var e;return(e=this.cache).schema_at_start??(e.schema_at_start=new RegExp(`^${this.get_schema_search().source}`,"i"))}},us={validate:(e,t,r)=>{let n=r.re.get_http_validator();n.lastIndex=t;let i=n.exec(e);return i?i[0].length:0},normalize:(e,t)=>t.normalize(e)},zc={"http:":us,"https:":us,"ftp:":us,"//":{validate:function(e,t,r){let n=r.re.get_relative_proto_validator();n.lastIndex=t;let i=n.exec(e);return i?t>=3&&e[t-3]===":"||t>=3&&e[t-3]==="/"?0:i[0].length:0},normalize:(e,t)=>t.normalize(e)},"mailto:":{validate:function(e,t,r){let n=r.re.get_mailto_validator();n.lastIndex=t;let i=n.exec(e);return i?i[0].length:0},normalize:(e,t)=>t.normalize(e)}},Uc="a:cdefgilmnoqrstuwxz|b:abdefghijmnorstvwyz|c:acdfghiklmnoruvwxyz|d:ejkmoz|e:cegrstu|f:ijkmor|g:abdefghilmnpqrstuwy|h:kmnrtu|i:delmnoqrst|j:emop|k:eghimnprwyz|l:abcikrstuvy|m:acdeghklmnopqrstuvwxyz|n:acefgilopruz|o:m|p:aefghklmnrstwy|q:a|r:eosuw|s:abcdeghijklmnortuvxyz|t:cdfghjklmnortvwz|u:agksyz|v:aceginu|w:fs|y:et|z:amw",Vc="biz|com|edu|gov|net|org|pro|web|xxx|aero|asia|coop|info|museum|name|shop|\u0440\u0444";function qc(){let e=Vc.split("|");return Uc.split("|").forEach(t=>{let r=t.indexOf(":"),n=t.slice(0,r);for(let i of t.slice(r+1))e.push(n+i)}),e}var $c={fuzzyLink:!1,fuzzyEmail:!0,fuzzyIP:!1,"---":!1,tlds:qc(),urlAuth:!1,maxLength:1e4},Ra=class{constructor(e,t,r,n){Ct(this,"schema"),Ct(this,"index"),Ct(this,"lastIndex"),Ct(this,"raw"),Ct(this,"text"),Ct(this,"url");let i=e.slice(r,n);this.schema=t.toLowerCase(),this.index=r,this.lastIndex=n,this.raw=i,this.text=i,this.url=i}},Wc=class{constructor(e={}){Ct(this,"__opts__"),Ct(this,"__schemas__"),Ct(this,"re");let{rebuilder:t,...r}=e;this.__opts__={...$c,...r},this.__schemas__={...zc},this.re=t||new jc,this.re.set({...this.__opts__,schema_names:Object.keys(this.__schemas__)})}add(e,t=null){if(!t)delete this.__schemas__[e];else{let r={normalize:(n,i)=>i.normalize(n),...t};this.__schemas__[e]=r}return this.re.set({...this.__opts__,schema_names:Object.keys(this.__schemas__)}),this}set(e={}){return this.__opts__={...this.__opts__,...e},this.re.set({...this.__opts__,schema_names:Object.keys(this.__schemas__)}),this}test(e){if(!e.length)return!1;let t,r;for(r=this.re.get_schema_search(),r.lastIndex=0;(t=r.exec(e))!==null;)if(this.testSchemaAt(e,t[2],r.lastIndex))return!0;if(this.__opts__.fuzzyLink&&this.__schemas__["http:"]&&(r=this.re.get_fuzzy_link_search(),r.lastIndex=0,r.exec(e)!==null))return!0;if(this.__opts__.fuzzyEmail&&this.__schemas__["mailto:"]&&e.indexOf("@")>=0){let n=this.re.get_fuzzy_mail_host_search(),i=this.re.get_mail_name_validator();for(n.lastIndex=0;(t=n.exec(e))!==null;){let s=e.slice(Math.max(0,t.index-65),t.index);if(i.test(s))return!0}}return!1}testSchemaAt(e,t,r){return this.__schemas__[t.toLowerCase()]?this.__schemas__[t.toLowerCase()].validate(e.slice(0,r+this.__opts__.maxLength),r,this):0}match(e){let t=[],r=this.re.get_schema_search(),n,i,s,o,a,l,u=!1,c=!1,h=!1,g=0;if(!e.length)return null;for(r.lastIndex=0,this.__opts__.fuzzyLink&&this.__schemas__["http:"]&&(n=this.re.get_fuzzy_link_search(),n.lastIndex=0),this.__opts__.fuzzyEmail&&this.__schemas__["mailto:"]&&(i=this.re.get_fuzzy_mail_host_search(),i.lastIndex=0,s=this.re.get_mail_name_validator());;){let m=Math.max(g-1,0);if(i&&s&&!h&&(!a||a.index<g))for(i.lastIndex<m&&(i.lastIndex=m);;){let w=i.exec(e);if(!w){h=!0,a=void 0;break}let k=s.exec(e.slice(Math.max(0,w.index-65),w.index));if(k){if(a={schema:"mailto:",index:w.index-k[1].length,lastIndex:w.index+w[0].length},a.index>=g)break;i.lastIndex<m&&(i.lastIndex=m)}}if(n&&!c&&(!o||o.index<g))for(n.lastIndex<m&&(n.lastIndex=m);;){let w=n.exec(e);if(!w){c=!0,o=void 0;break}if(o={schema:"",index:w.index+w[1].length,lastIndex:w.index+w[0].length},o.index>=g)break;n.lastIndex<m&&(n.lastIndex=m)}let d=a;(!d||o&&(o.index<d.index||o.index===d.index&&o.lastIndex>d.lastIndex))&&(d=o);let C;if(!u)for(;;){if(!l){r.lastIndex<m&&(r.lastIndex=m);let A=r.exec(e);if(!A){u=!0;break}l={schema:A[2],index:A.index+A[1].length,lastIndex:A.index+A[0].length}}if(l.index<g){l=void 0;continue}if(d&&l.index>d.index)break;let w=l;l=void 0;let k=this.testSchemaAt(e,w.schema,w.lastIndex);if(k){C={schema:w.schema,index:w.index,lastIndex:w.lastIndex+k};break}}let b=C;if((!b||a&&(a.index<b.index||a.index===b.index&&a.lastIndex>b.lastIndex))&&(b=a),(!b||o&&(o.index<b.index||o.index===b.index&&o.lastIndex>b.lastIndex))&&(b=o),!b)break;b===a?a=void 0:b===o&&(o=void 0);let _=new Ra(e,b.schema,b.index,b.lastIndex);_.schema?this.__schemas__[_.schema].normalize(_,this):this.normalize(_),t.push(_),g=b.lastIndex}return t.length?t:null}matchAtStart(e){if(!e.length)return null;let t=this.re.get_schema_at_start().exec(e);if(!t)return null;let r=this.testSchemaAt(e,t[2],t[0].length);if(!r)return null;let n=new Ra(e,t[2],t.index+t[1].length,t.index+t[0].length+r);return this.__schemas__[n.schema].normalize(n,this),n}tlds(e,t=!1){return e=Array.isArray(e)?e:[e],t?this.__opts__.tlds=this.__opts__.tlds.concat(e):this.__opts__.tlds=e,this.re.set({...this.__opts__,schema_names:Object.keys(this.__schemas__)}),this}normalize(e){e.schema||(e.url=`http://${e.url}`),e.schema==="mailto:"&&!/^mailto:/i.test(e.url)&&(e.url=`mailto:${e.url}`)}},Jc=/^xn--/,Kc=/[^\0-\x7F]/,Hc=/[\x2E\u3002\uFF0E\uFF61]/g,Zc={overflow:"Overflow: input needs wider integers to process","not-basic":"Illegal input >= 0x80 (not a basic code point)","invalid-input":"Invalid input"},cs=35,or=Math.floor,hs=String.fromCharCode;function Or(e){throw new RangeError(Zc[e])}function Gc(e,t){let r=[],n=e.length;for(;n--;)r[n]=t(e[n]);return r}function xo(e,t){let r=e.split("@"),n="";r.length>1&&(n=r[0]+"@",e=r[1]),e=e.replace(Hc,".");let i=e.split("."),s=Gc(i,t).join(".");return n+s}function vo(e){let t=[],r=0,n=e.length;for(;r<n;){let i=e.charCodeAt(r++);if(i>=55296&&i<=56319&&r<n){let s=e.charCodeAt(r++);(s&64512)==56320?t.push(((i&1023)<<10)+(s&1023)+65536):(t.push(i),r--)}else t.push(i)}return t}var Yc=e=>String.fromCodePoint(...e),Xc=function(e){return e>=48&&e<58?26+(e-48):e>=65&&e<91?e-65:e>=97&&e<123?e-97:36},Sa=function(e,t){return e+22+75*(e<26)-((t!=0)<<5)},_o=function(e,t,r){let n=0;for(e=r?or(e/700):e>>1,e+=or(e/t);e>cs*26>>1;n+=36)e=or(e/cs);return or(n+(cs+1)*e/(e+38))},ko=function(e){let t=[],r=e.length,n=0,i=128,s=72,o=e.lastIndexOf("-");o<0&&(o=0);for(let a=0;a<o;++a)e.charCodeAt(a)>=128&&Or("not-basic"),t.push(e.charCodeAt(a));for(let a=o>0?o+1:0;a<r;){let l=n;for(let c=1,h=36;;h+=36){a>=r&&Or("invalid-input");let g=Xc(e.charCodeAt(a++));g>=36&&Or("invalid-input"),g>or((2147483647-n)/c)&&Or("overflow"),n+=g*c;let m=h<=s?1:h>=s+26?26:h-s;if(g<m)break;let d=36-m;c>or(2147483647/d)&&Or("overflow"),c*=d}let u=t.length+1;s=_o(n-l,u,l==0),or(n/u)>2147483647-i&&Or("overflow"),i+=or(n/u),n%=u,t.splice(n++,0,i)}return String.fromCodePoint(...t)},Ao=function(e){let t=[];e=vo(e);let r=e.length,n=128,i=0,s=72;for(let l of e)l<128&&t.push(hs(l));let o=t.length,a=o;for(o&&t.push("-");a<r;){let l=2147483647;for(let c of e)c>=n&&c<l&&(l=c);let u=a+1;l-n>or((2147483647-i)/u)&&Or("overflow"),i+=(l-n)*u,n=l;for(let c of e)if(c<n&&++i>2147483647&&Or("overflow"),c===n){let h=i;for(let g=36;;g+=36){let m=g<=s?1:g>=s+26?26:g-s;if(h<m)break;let d=h-m,C=36-m;t.push(hs(Sa(m+d%C,0))),h=or(d/C)}t.push(hs(Sa(h,0))),s=_o(i,u,a===o),i=0,++a}++i,++n}return t.join("")},Qc=function(e){return xo(e,function(t){return Jc.test(t)?ko(t.slice(4).toLowerCase()):t})},eh=function(e){return xo(e,function(t){return Kc.test(t)?"xn--"+Ao(t):t})},th={version:"2.3.1",ucs2:{decode:vo,encode:Yc},decode:ko,encode:Ao,toASCII:eh,toUnicode:Qc},Fa=th,Ta=Object.defineProperty,wo=(e,t)=>{let r={};for(var n in e)Ta(r,n,{get:e[n],enumerable:!0});return t||Ta(r,Symbol.toStringTag,{value:"Module"}),r},rh=wo({arrayReplaceAt:()=>nh,asciiTrim:()=>Ai,callable:()=>Co,escapeHtml:()=>Nr,escapeRE:()=>dh,fromCodePoint:()=>zn,isMdAsciiPunct:()=>qn,isPunctChar:()=>Do,isPunctCharCode:()=>Vn,isSpace:()=>Xe,isValidEntityCode:()=>Os,isWhiteSpace:()=>Un,lib:()=>fh,normalizeReference:()=>ki,unescapeAll:()=>pn,unescapeMd:()=>oh});function Co(e){let t=function(...r){return Reflect.construct(e,r,new.target&&new.target!==t?new.target:e)};return Object.defineProperty(t,"name",{value:e.name}),Object.setPrototypeOf(t,e),t.prototype=e.prototype,t}function nh(e,t,r){return[].concat(e.slice(0,t),r,e.slice(t+1))}function Os(e){return!(e>=55296&&e<=57343||e>=64976&&e<=65007||(e&65535)===65535||(e&65535)===65534||e>=0&&e<=8||e===11||e>=14&&e<=31||e>=127&&e<=159||e>1114111)}function zn(e){if(e>65535){e-=65536;let t=55296+(e>>10),r=56320+(e&1023);return String.fromCharCode(t,r)}return String.fromCharCode(e)}var Eo=/\\([!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~])/g,ih=new RegExp(`${Eo.source}|${/&([a-z#][a-z0-9]{1,31});/gi.source}`,"gi"),sh=/^#((?:x[a-f0-9]{1,8}|[0-9]{1,8}))$/i;function ah(e,t){if(t.charCodeAt(0)===35&&sh.test(t)){let n=t[1].toLowerCase()==="x"?parseInt(t.slice(2),16):parseInt(t.slice(1),10);return Os(n)?zn(n):e}let r=yo(e);return r!==e?r:e}function oh(e){return e.indexOf("\\")<0?e:e.replace(Eo,"$1")}function pn(e){return e.indexOf("\\")<0&&e.indexOf("&")<0?e:e.replace(ih,function(t,r,n){return r||ah(t,n)})}var lh=/[&<>"]/,uh=/[&<>"]/g,ch={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"};function hh(e){return ch[e]}function Nr(e){return lh.test(e)?e.replace(uh,hh):e}var ph=/[.?*+^$[\]\\(){}|-]/g;function dh(e){return e.replace(ph,"\\$&")}function Xe(e){switch(e){case 9:case 32:return!0}return!1}function Un(e){if(e>=8192&&e<=8202)return!0;switch(e){case 9:case 10:case 11:case 12:case 13:case 32:case 160:case 5760:case 8239:case 8287:case 12288:return!0}return!1}function Do(e){return Is.test(e)||ho.test(e)}function Vn(e){return Do(zn(e))}function qn(e){switch(e){case 33:case 34:case 35:case 36:case 37:case 38:case 39:case 40:case 41:case 42:case 43:case 44:case 45:case 46:case 47:case 58:case 59:case 60:case 61:case 62:case 63:case 64:case 91:case 92:case 93:case 94:case 95:case 96:case 123:case 124:case 125:case 126:return!0;default:return!1}}function ki(e){return e=e.trim().replace(/\s+/g," "),e.toLowerCase().toUpperCase()}function Ia(e){return e===32||e===9||e===10||e===13}function Ai(e){let t=0;for(;t<e.length&&Ia(e.charCodeAt(t));t++);let r=e.length-1;for(;r>=t&&Ia(e.charCodeAt(r));r--);return e.slice(t,r+1)}var fh={mdurl:oo,ucmicro:lo};function mh(e,t,r){let n,i,s,o,a=e.posMax,l=e.pos;for(e.pos=t+1,n=1;e.pos<a;){if(s=e.src.charCodeAt(e.pos),s===93&&(n--,n===0)){i=!0;break}if(o=e.pos,e.md.inline.skipToken(e),s===91){if(o===e.pos-1)n++;else if(r)return e.pos=l,-1}}let u=-1;return i&&(u=e.pos),e.pos=l,u}function gh(e,t,r){let n,i=t,s={ok:!1,pos:0,str:""};if(e.charCodeAt(i)===60){for(i++;i<r;){if(n=e.charCodeAt(i),n===10||n===60)return s;if(n===62)return s.pos=i+1,s.str=pn(e.slice(t+1,i)),s.ok=!0,s;if(n===92&&i+1<r){i+=2;continue}i++}return s}let o=0;for(;i<r&&(n=e.charCodeAt(i),!(n===32||n<32||n===127));){if(n===92&&i+1<r){if(e.charCodeAt(i+1)===32){i++;continue}i+=2;continue}if(n===40&&(o++,o>32))return s;if(n===41){if(o===0)break;o--}i++}return t===i||o!==0||(s.str=pn(e.slice(t,i)),s.pos=i,s.ok=!0),s}function bh(e,t,r,n){let i,s=t,o={ok:!1,can_continue:!1,pos:0,str:"",marker:0};if(n)o.str=n.str,o.marker=n.marker;else{if(s>=r)return o;let a=e.charCodeAt(s);if(a!==34&&a!==39&&a!==40)return o;t++,s++,a===40&&(a=41),o.marker=a}for(;s<r;){if(i=e.charCodeAt(s),i===o.marker)return o.pos=s+1,o.str+=pn(e.slice(t,s)),o.ok=!0,o;if(i===40&&o.marker===41)return o;i===92&&s+1<r&&s++,s++}return o.can_continue=!0,o.str+=pn(e.slice(t,s)),o}var yh=wo({parseLinkDestination:()=>gh,parseLinkLabel:()=>mh,parseLinkTitle:()=>bh});function $n(e){"@babel/helpers - typeof";return $n=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(t){return typeof t}:function(t){return t&&typeof Symbol=="function"&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},$n(e)}function xh(e,t){if($n(e)!="object"||!e)return e;var r=e[Symbol.toPrimitive];if(r!==void 0){var n=r.call(e,t||"default");if($n(n)!="object")return n;throw new TypeError("@@toPrimitive must return a primitive value.")}return(t==="string"?String:Number)(e)}function vh(e){var t=xh(e,"string");return $n(t)=="symbol"?t:t+""}function te(e,t,r){return(t=vh(t))in e?Object.defineProperty(e,t,{value:r,enumerable:!0,configurable:!0,writable:!0}):e[t]=r,e}var Hr=class{constructor(e,t,r){te(this,"map",null),te(this,"level",0),te(this,"children",null),te(this,"content",""),te(this,"markup",""),te(this,"info",""),te(this,"block",!1),te(this,"hidden",!1),this.type=e,this.tag=t,this.attrs=null,this.nesting=r,this.meta=null}attrIndex(e){if(!this.attrs)return-1;let t=this.attrs;for(let r=0,n=t.length;r<n;r++)if(t[r][0]===e)return r;return-1}attrPush(e){this.attrs?this.attrs.push(e):this.attrs=[e]}attrSet(e,t){let r=this.attrIndex(e),n=[e,t];r<0?this.attrPush(n):this.attrs[r]=n}attrGet(e){let t=this.attrIndex(e),r=null;return t>=0&&(r=this.attrs[t][1]),r}attrJoin(e,t){let r=this.attrIndex(e);r<0?this.attrPush([e,t]):this.attrs[r][1]=`${this.attrs[r][1]} ${t}`}},Wn=class{constructor(){te(this,"__rules__",[]),te(this,"__cache__",null)}__find__(e){for(let t=0;t<this.__rules__.length;t++)if(this.__rules__[t].name===e)return t;return-1}__compile__(){let e=new Set;this.__rules__.forEach(t=>{t.enabled&&t.alt.forEach(r=>{r&&e.add(r)})}),this.__cache__=Object.create(null),this.__cache__[""]=[],this.__rules__.forEach(t=>{t.enabled&&this.__cache__[""].push(t.fn)}),e.forEach(t=>{this.__cache__[t]=[],this.__rules__.forEach(r=>{r.enabled&&r.alt.indexOf(t)>=0&&this.__cache__[t].push(r.fn)})})}at(e,t,r={}){let n=this.__find__(e);if(n===-1)throw new Error(`Parser rule not found: ${e}`);this.__rules__[n].fn=t,this.__rules__[n].alt=r.alt||[],this.__cache__=null}before(e,t,r,n={}){let i=this.__find__(e);if(i===-1)throw new Error(`Parser rule not found: ${e}`);this.__rules__.splice(i,0,{name:t,enabled:!0,fn:r,alt:n.alt||[]}),this.__cache__=null}after(e,t,r,n={}){let i=this.__find__(e);if(i===-1)throw new Error(`Parser rule not found: ${e}`);this.__rules__.splice(i+1,0,{name:t,enabled:!0,fn:r,alt:n.alt||[]}),this.__cache__=null}push(e,t,r={}){this.__rules__.push({name:e,enabled:!0,fn:t,alt:r.alt||[]}),this.__cache__=null}enable(e,t=!1){Array.isArray(e)||(e=[e]);let r=[];return e.forEach(n=>{let i=this.__find__(n);if(i<0){if(t)return;throw new Error(`Rules manager: invalid rule name ${n}`)}this.__rules__[i].enabled=!0,r.push(n)}),this.__cache__=null,r}enableOnly(e,t=!1){Array.isArray(e)||(e=[e]),this.__rules__.forEach(r=>{r.enabled=!1}),this.enable(e,t)}disable(e,t=!1){Array.isArray(e)||(e=[e]);let r=[];return e.forEach(n=>{let i=this.__find__(n);if(i<0){if(t)return;throw new Error(`Rules manager: invalid rule name ${n}`)}this.__rules__[i].enabled=!1,r.push(n)}),this.__cache__=null,r}getRules(e){return this.__cache__||this.__compile__(),this.__cache__[e]||[]}},lr={};lr.code_inline=function(e,t,r,n,i){let s=e[t];return`<code${i.renderAttrs(s)}>${Nr(s.content)}</code>`};lr.code_block=function(e,t,r,n,i){let s=e[t];return`<pre${i.renderAttrs(s)}><code>${Nr(e[t].content)}</code></pre>
`};lr.fence=function(e,t,r,n,i){let s=e[t],o=s.info?pn(s.info).trim():"",a="",l="";if(o){let c=o.split(/(\s+)/g);a=c[0],l=c.slice(2).join("")}let u;if(r.highlight?u=r.highlight(s.content,a,l)||Nr(s.content):u=Nr(s.content),u.indexOf("<pre")===0)return u+`
`;if(o){let c=s.attrIndex("class"),h=s.attrs?s.attrs.slice():[];c<0?h.push(["class",`${r.langPrefix}${a}`]):(h[c]=[h[c][0],h[c][1]],h[c][1]+=` ${r.langPrefix}${a}`);let g={attrs:h};return`<pre><code${i.renderAttrs(g)}>${u}</code></pre>
`}return`<pre><code${i.renderAttrs(s)}>${u}</code></pre>
`};lr.image=function(e,t,r,n,i){let s=e[t];return s.attrs[s.attrIndex("alt")][1]=i.renderInlineAsText(s.children,r,n),i.renderToken(e,t,r)};lr.hardbreak=function(e,t,r){return r.xhtmlOut?`<br />
`:`<br>
`};lr.softbreak=function(e,t,r){return r.breaks?r.xhtmlOut?`<br />
`:`<br>
`:`
`};lr.text=function(e,t){return Nr(e[t].content)};lr.html_block=function(e,t){return e[t].content};lr.html_inline=function(e,t){return e[t].content};var Ro=class{constructor(){te(this,"rules",Object.assign({},lr))}renderAttrs(e){let t,r,n;if(!e.attrs)return"";for(n="",t=0,r=e.attrs.length;t<r;t++)n+=` ${Nr(e.attrs[t][0])}="${Nr(String(e.attrs[t][1]))}"`;return n}renderToken(e,t,r){let n=e[t],i="";if(n.hidden)return"";let s=t-1;for(;s>=0&&e[s].hidden&&e[s].nesting===0;)s--;n.block&&n.nesting!==-1&&s>=0&&e[s].hidden&&e[s].nesting===-1&&(i+=`
`),i+=(n.nesting===-1?"</":"<")+n.tag,i+=this.renderAttrs(n),n.nesting===0&&r.xhtmlOut&&(i+=" /");let o=!1;if(n.block&&(o=!0,n.nesting===1)){let a=t+1;for(;a<e.length&&e[a].hidden&&e[a].nesting===0;)a++;if(a<e.length){let l=e[a];(l.type==="inline"||l.hidden||l.nesting===-1&&l.tag===n.tag)&&(o=!1)}}return i+=o?`>
`:">",i}renderInline(e,t,r){let n="",i=this.rules;for(let s=0,o=e.length;s<o;s++){let a=e[s].type;typeof i[a]<"u"?n+=i[a](e,s,t,r,this):n+=this.renderToken(e,s,t)}return n}renderInlineAsText(e,t,r){let n="";for(let i=0,s=e.length;i<s;i++)switch(e[i].type){case"text":case"code_inline":n+=e[i].content;break;case"image":n+=this.renderInlineAsText(e[i].children,t,r);break;case"html_inline":case"html_block":n+=e[i].content;break;case"softbreak":case"hardbreak":n+=`
`}return n}render(e,t,r){let n="",i=this.rules;for(let s=0,o=e.length;s<o;s++){let a=e[s].type;a==="inline"?n+=this.renderInline(e[s].children,t,r):typeof i[a]<"u"?n+=i[a](e,s,t,r,this):n+=this.renderToken(e,s,t)}return n}},So=class{constructor(e,t,r){te(this,"tokens",[]),te(this,"inlineMode",!1),te(this,"Token",Hr),this.src=e,this.env=r,this.md=t}},_h=/\r\n?/g,kh=/\0/g;function Ah(e){let t;t=e.src.replace(_h,`
`),t=t.replace(kh,"\uFFFD"),e.src=t}function wh(e){let t;e.inlineMode?(t=new e.Token("inline","",0),t.content=e.src,t.map=[0,1],t.children=[],e.tokens.push(t)):e.md.block.parse(e.src,e.md,e.env,e.tokens)}function Ch(e){let t=e.tokens,r=0;for(let n=0;n<t.length;n++)t[n].type!=="reference_definition"&&(n!==r&&(t[r]=t[n]),r++);t.length!==r&&(t.length=r)}function Eh(e){let t=e.tokens;for(let r=0,n=t.length;r<n;r++){let i=t[r];i.type==="inline"&&e.md.inline.parse(i.content,e.md,e.env,i.children)}}function Dh(e){return/^<a[>\s]/i.test(e)}function Rh(e){return/^<\/a\s*>/i.test(e)}function Sh(e){let t=e.tokens;if(e.md.options.linkify)for(let r=0,n=t.length;r<n;r++){if(t[r].type!=="inline"||!e.md.linkify.test(t[r].content))continue;let i=t[r].children,s=[],o=0;for(let a=i.length-1;a>=0;a--){let l=i[a];if(l.type==="link_close"){for(a--;i[a].level!==l.level&&i[a].type!=="link_open";)a--;continue}if(l.type==="html_inline"&&(Dh(l.content)&&o>0&&o--,Rh(l.content)&&o++),!(o>0)&&l.type==="text"&&e.md.linkify.test(l.content)){let u=l.content,c=e.md.linkify.match(u),h=[],g=l.level,m=0;c.length>0&&c[0].index===0&&a>0&&i[a-1].type==="text_special"&&(c=c.slice(1));for(let d=0;d<c.length;d++){let C=c[d].url,b=e.md.normalizeLink(C);if(!e.md.validateLink(b))continue;let _=c[d].text;c[d].schema?c[d].schema==="mailto:"&&!/^mailto:/i.test(_)?_=e.md.normalizeLinkText(`mailto:${_}`).replace(/^mailto:/,""):_=e.md.normalizeLinkText(_):_=e.md.normalizeLinkText(`http://${_}`).replace(/^http:\/\//,"");let w=c[d].index;if(w>m){let S=new e.Token("text","",0);S.content=u.slice(m,w),S.level=g,h.push(S)}let k=new e.Token("link_open","a",1);k.attrs=[["href",b]],k.level=g++,k.markup="linkify",k.info="auto",h.push(k);let A=new e.Token("text","",0);A.content=_,A.level=g,h.push(A);let R=new e.Token("link_close","a",-1);R.level=--g,R.markup="linkify",R.info="auto",h.push(R),m=c[d].lastIndex}if(m<u.length){let d=new e.Token("text","",0);d.content=u.slice(m),d.level=g,h.push(d)}s.push({index:a,nodes:h})}}if(s.length>0){let a=i.length;for(let h of s)a+=h.nodes.length-1;let l=new Array(a),u=0,c=0;s.reverse();for(let h=0;h<i.length;h++){let g=s[u];if(g?.index===h){for(let m of g.nodes)l[c++]=m;u++}else l[c++]=i[h]}t[r].children=l}}}var Fo=/\+-|\.\.|\?\?\?\?|!!!!|,,|--/,Fh=/\((c|tm|r)\)/i,Th=/\((c|tm|r)\)/gi,Ih={c:"\xA9",r:"\xAE",tm:"\u2122"};function Oh(e,t){return Ih[t.toLowerCase()]}function Bh(e){let t=0;for(let r=e.length-1;r>=0;r--){let n=e[r];n.type==="text"&&!t&&(n.content=n.content.replace(Th,Oh)),n.type==="link_open"&&n.info==="auto"&&t--,n.type==="link_close"&&n.info==="auto"&&t++}}function Nh(e){let t=0;for(let r=e.length-1;r>=0;r--){let n=e[r];n.type==="text"&&!t&&Fo.test(n.content)&&(n.content=n.content.replace(/\+-/g,"\xB1").replace(/\.{2,}/g,"\u2026").replace(/([?!])…/g,"$1..").replace(/([?!]){4,}/g,"$1$1$1").replace(/,{2,}/g,",").replace(/(^|[^-])---(?=[^-]|$)/gm,"$1\u2014").replace(/(^|\s)--(?=\s|$)/gm,"$1\u2013").replace(/(^|[^-\s])--(?=[^-\s]|$)/gm,"$1\u2013")),n.type==="link_open"&&n.info==="auto"&&t--,n.type==="link_close"&&n.info==="auto"&&t++}}function Lh(e){let t;if(e.md.options.typographer)for(t=e.tokens.length-1;t>=0;t--)e.tokens[t].type==="inline"&&(Fh.test(e.tokens[t].content)&&Bh(e.tokens[t].children),Fo.test(e.tokens[t].content)&&Nh(e.tokens[t].children))}var Mh=/['"]/,Oa=/['"]/g,Ba="\u2019",Ph=1e3;function Na(e,t,r){for(;e.length>r;){let n=e.pop();n.isSingleQuote?t.single=n.prevSameQuoteIdx:t.double=n.prevSameQuoteIdx}}function ci(e,t,r,n){e[t]||(e[t]=[]),e[t].push({pos:r,ch:n})}function jh(e,t){let r="",n=0;t.sort((i,s)=>i.pos-s.pos);for(let i=0;i<t.length;i++){let s=t[i];r+=e.slice(n,s.pos)+s.ch,n=s.pos+1}return r+e.slice(n)}function zh(e,t){let r,n=[],i={single:-1,double:-1},s={};for(let o=0;o<e.length;o++){let a=e[o],l=e[o].level;for(r=n.length-1;r>=0&&!(n[r].level<=l);r--);if(Na(n,i,r+1),a.type!=="text")continue;let u=a.content,c=0,h=u.length;e:for(;c<h;){Oa.lastIndex=c;let g=Oa.exec(u);if(!g)break;let m=!0,d=!0;c=g.index+1;let C=g[0]==="'",b=32;if(g.index-1>=0)b=u.charCodeAt(g.index-1);else for(r=o-1;r>=0&&!(e[r].type==="softbreak"||e[r].type==="hardbreak");r--)if(e[r].content){b=e[r].content.charCodeAt(e[r].content.length-1);break}let _=32;if(c<h)_=u.charCodeAt(c);else for(r=o+1;r<e.length&&!(e[r].type==="softbreak"||e[r].type==="hardbreak");r++)if(e[r].content){_=e[r].content.charCodeAt(0);break}let w=qn(b)||Vn(b),k=qn(_)||Vn(_),A=Un(b),R=Un(_);if(R?m=!1:k&&(A||w||(m=!1)),A?d=!1:w&&(R||k||(d=!1)),_===34&&g[0]==='"'&&b>=48&&b<=57&&(d=m=!1),m&&d&&(m=w,d=k),!m&&!d){C&&ci(s,o,g.index,Ba);continue}if(d&&(r=C?i.single:i.double,r>=0&&n[r].level===l)){let S=n[r],O,v;C?(O=t.md.options.quotes[2],v=t.md.options.quotes[3]):(O=t.md.options.quotes[0],v=t.md.options.quotes[1]),ci(s,o,g.index,v),ci(s,S.tokenIdx,S.contentPos,O),Na(n,i,r);continue e}if(m){if(n.length>=Ph)return;n.push({tokenIdx:o,contentPos:g.index,isSingleQuote:C,level:l,prevSameQuoteIdx:C?i.single:i.double}),C?i.single=n.length-1:i.double=n.length-1}else d&&C&&ci(s,o,g.index,Ba)}}Object.keys(s).forEach(function(o){let a=Number(o);e[a].content=jh(e[a].content,s[o])})}function Uh(e){if(e.md.options.typographer)for(let t=e.tokens.length-1;t>=0;t--)e.tokens[t].type!=="inline"||!Mh.test(e.tokens[t].content)||zh(e.tokens[t].children,e)}function Vh(e){let t,r,n=e.length;for(t=0;t<n;t++)e[t].type==="text_special"&&(e[t].type="text");for(t=r=0;t<n;t++)e[t].type==="text"&&t+1<n&&e[t+1].type==="text"?e[t+1].content=e[t].content+e[t+1].content:(t!==r&&(e[r]=e[t]),r++);t!==r&&(e.length=r)}function qh(e){let t,r,n=e.tokens,i=n.length;for(let s=0;s<i;s++){if(n[s].type!=="inline")continue;let o=n[s].children,a=o.length;for(t=0;t<a;t++)o[t].type==="text_special"&&(o[t].type="text"),o[t].children&&Vh(o[t].children);for(t=r=0;t<a;t++)o[t].type==="text"&&t+1<a&&o[t+1].type==="text"?o[t+1].content=o[t].content+o[t+1].content:(t!==r&&(o[r]=o[t]),r++);t!==r&&(o.length=r)}}var ps=[["normalize",Ah],["block",wh],["strip_references",Ch],["inline",Eh],["linkify",Sh],["replacements",Lh],["smartquotes",Uh],["text_join",qh]],To=class{constructor(){te(this,"ruler",new Wn),te(this,"State",So);for(let e=0;e<ps.length;e++)this.ruler.push(ps[e][0],ps[e][1])}process(e){let t=this.ruler.getRules("");for(let r=0,n=t.length;r<n;r++)t[r](e)}},Io=class{constructor(e,t,r,n){te(this,"bMarks",[]),te(this,"eMarks",[]),te(this,"tShift",[]),te(this,"sCount",[]),te(this,"bsCount",[]),te(this,"blkIndent",0),te(this,"line",0),te(this,"lineMax",0),te(this,"tight",!1),te(this,"listIndent",-1),te(this,"parentType","root"),te(this,"level",0),te(this,"Token",Hr),this.src=e,this.md=t,this.env=r,this.tokens=n;let i=this.src;for(let s=0,o=0,a=0,l=0,u=i.length,c=!1;o<u;o++){let h=i.charCodeAt(o);if(!c)if(Xe(h)){a++,h===9?l+=4-l%4:l++;continue}else c=!0;(h===10||o===u-1)&&(h!==10&&o++,this.bMarks.push(s),this.eMarks.push(o),this.tShift.push(a),this.sCount.push(l),this.bsCount.push(0),c=!1,a=0,l=0,s=o+1)}this.bMarks.push(i.length),this.eMarks.push(i.length),this.tShift.push(0),this.sCount.push(0),this.bsCount.push(0),this.lineMax=this.bMarks.length-1}push(e,t,r){let n=new Hr(e,t,r);return n.block=!0,r<0&&this.level--,n.level=this.level,r>0&&this.level++,this.tokens.push(n),n}isEmpty(e){return this.bMarks[e]+this.tShift[e]>=this.eMarks[e]}skipEmptyLines(e){for(let t=this.lineMax;e<t&&!(this.bMarks[e]+this.tShift[e]<this.eMarks[e]);e++);return e}skipSpaces(e){for(let t=this.src.length;e<t&&Xe(this.src.charCodeAt(e));e++);return e}skipSpacesBack(e,t){if(e<=t)return e;for(;e>t;)if(!Xe(this.src.charCodeAt(--e)))return e+1;return e}skipChars(e,t){for(let r=this.src.length;e<r&&this.src.charCodeAt(e)===t;e++);return e}skipCharsBack(e,t,r){if(e<=r)return e;for(;e>r;)if(t!==this.src.charCodeAt(--e))return e+1;return e}getLines(e,t,r,n){if(e>=t)return"";let i=new Array(t-e);for(let s=0,o=e;o<t;o++,s++){let a=0,l=this.bMarks[o],u=l,c;for(o+1<t||n?c=this.eMarks[o]+1:c=this.eMarks[o];u<c&&a<r;){let h=this.src.charCodeAt(u);if(Xe(h))h===9?a+=4-(a+this.bsCount[o])%4:a++;else if(u-l<this.tShift[o])a++;else break;u++}a>r?i[s]=new Array(a-r+1).join(" ")+this.src.slice(u,c):i[s]=this.src.slice(u,c)}return i.join("")}},$h=65536;function ds(e,t){let r=e.bMarks[t]+e.tShift[t],n=e.eMarks[t];return e.src.slice(r,n)}function La(e){let t=[],r=e.length,n=0,i=e.charCodeAt(n),s=!1,o=0,a="";for(;n<r;)i===124&&(s?(a+=e.substring(o,n-1),o=n):(t.push(a+e.substring(o,n)),a="",o=n+1)),s=i===92,n++,i=e.charCodeAt(n);return t.push(a+e.substring(o)),t}function Wh(e,t,r,n){if(t+2>r)return!1;let i=t+1;if(e.sCount[i]<e.blkIndent||e.sCount[i]-e.blkIndent>=4)return!1;let s=e.bMarks[i]+e.tShift[i];if(s>=e.eMarks[i])return!1;let o=e.src.charCodeAt(s++);if(o!==124&&o!==45&&o!==58||s>=e.eMarks[i])return!1;let a=e.src.charCodeAt(s++);if(a!==124&&a!==45&&a!==58&&!Xe(a)||o===45&&Xe(a))return!1;for(;s<e.eMarks[i];){let A=e.src.charCodeAt(s);if(A!==124&&A!==45&&A!==58&&!Xe(A))return!1;s++}let l=ds(e,t+1),u=l.split("|"),c=[];for(let A=0;A<u.length;A++){let R=u[A].trim();if(!R){if(A===0||A===u.length-1)continue;return!1}if(!/^:?-+:?$/.test(R))return!1;R.charCodeAt(R.length-1)===58?c.push(R.charCodeAt(0)===58?"center":"right"):R.charCodeAt(0)===58?c.push("left"):c.push("")}if(l=ds(e,t).trim(),l.indexOf("|")===-1||e.sCount[t]-e.blkIndent>=4)return!1;u=La(l),u.length&&u[0]===""&&u.shift(),u.length&&u[u.length-1]===""&&u.pop();let h=u.length;if(h===0||h!==c.length)return!1;if(n)return!0;let g=e.parentType;e.parentType="table";let m=e.md.block.ruler.getRules("blockquote"),d=e.push("table_open","table",1),C=[t,0];d.map=C;let b=e.push("thead_open","thead",1);b.map=[t,t+1];let _=e.push("tr_open","tr",1);_.map=[t,t+1];for(let A=0;A<u.length;A++){let R=e.push("th_open","th",1);c[A]&&(R.attrs=[["style",`text-align:${c[A]}`]]);let S=e.push("inline","",0);S.content=u[A].trim(),S.children=[],e.push("th_close","th",-1)}e.push("tr_close","tr",-1),e.push("thead_close","thead",-1);let w,k=0;for(i=t+2;i<r&&!(e.sCount[i]<e.blkIndent);i++){let A=!1;for(let S=0,O=m.length;S<O;S++)if(m[S](e,i,r,!0)){A=!0;break}if(A||(l=ds(e,i).trim(),!l)||e.sCount[i]-e.blkIndent>=4||(u=La(l),u.length&&u[0]===""&&u.shift(),u.length&&u[u.length-1]===""&&u.pop(),k+=h-u.length,k>$h))break;if(i===t+2){let S=e.push("tbody_open","tbody",1);S.map=w=[t+2,0]}let R=e.push("tr_open","tr",1);R.map=[i,i+1];for(let S=0;S<h;S++){let O=e.push("td_open","td",1);c[S]&&(O.attrs=[["style",`text-align:${c[S]}`]]);let v=e.push("inline","",0);v.content=u[S]?u[S].trim():"",v.children=[],e.push("td_close","td",-1)}e.push("tr_close","tr",-1)}return w&&(e.push("tbody_close","tbody",-1),w[1]=i),e.push("table_close","table",-1),C[1]=i,e.parentType=g,e.line=i,!0}function Jh(e,t,r){if(e.sCount[t]-e.blkIndent<4)return!1;let n=t+1,i=n;for(;n<r;){if(e.isEmpty(n)){n++;continue}if(e.sCount[n]-e.blkIndent>=4){n++,i=n;continue}break}e.line=i;let s=e.push("code_block","code",0);return s.content=e.getLines(t,i,4+e.blkIndent,!1)+`
`,s.map=[t,e.line],!0}function Kh(e,t,r,n){let i=e.bMarks[t]+e.tShift[t],s=e.eMarks[t];if(e.sCount[t]-e.blkIndent>=4||i+3>s)return!1;let o=e.src.charCodeAt(i);if(o!==126&&o!==96)return!1;let a=i;i=e.skipChars(i,o);let l=i-a;if(l<3)return!1;let u=e.src.slice(a,i),c=e.src.slice(i,s);if(o===96&&c.indexOf(String.fromCharCode(o))>=0)return!1;if(n)return!0;let h=t,g=!1;for(;h++,!(h>=r||(i=a=e.bMarks[h]+e.tShift[h],s=e.eMarks[h],i<s&&e.sCount[h]<e.blkIndent));)if(e.src.charCodeAt(i)===o&&!(e.sCount[h]-e.blkIndent>=4)&&(i=e.skipChars(i,o),!(i-a<l)&&(i=e.skipSpaces(i),!(i<s)))){g=!0;break}l=e.sCount[t],e.line=h+(g?1:0);let m=e.push("fence","code",0);return m.info=c,m.content=e.getLines(t+1,h,l,!0),m.markup=u,m.map=[t,e.line],!0}function Hh(e,t,r,n){let i=e.bMarks[t]+e.tShift[t],s=e.eMarks[t],o=e.lineMax;if(e.sCount[t]-e.blkIndent>=4||e.src.charCodeAt(i)!==62)return!1;if(n)return!0;let a=[],l=[],u=[],c=[],h=e.md.block.ruler.getRules("blockquote"),g=e.parentType;e.parentType="blockquote";let m=!1,d;for(d=t;d<r;d++){let k=e.sCount[d]<e.blkIndent;if(i=e.bMarks[d]+e.tShift[d],s=e.eMarks[d],i>=s)break;if(e.src.charCodeAt(i++)===62&&!k){let R=e.sCount[d]+1,S,O;e.src.charCodeAt(i)===32?(i++,R++,O=!1,S=!0):e.src.charCodeAt(i)===9?(S=!0,(e.bsCount[d]+R)%4===3?(i++,R++,O=!1):O=!0):S=!1;let v=R;for(a.push(e.bMarks[d]),e.bMarks[d]=i;i<s;){let y=e.src.charCodeAt(i);if(Xe(y))y===9?v+=4-(v+e.bsCount[d]+(O?1:0))%4:v++;else break;i++}m=i>=s,l.push(e.bsCount[d]),e.bsCount[d]=e.sCount[d]+1+(S?1:0),u.push(e.sCount[d]),e.sCount[d]=v-R,c.push(e.tShift[d]),e.tShift[d]=i-e.bMarks[d];continue}if(m)break;let A=!1;for(let R=0,S=h.length;R<S;R++)if(h[R](e,d,r,!0)){A=!0;break}if(A){e.lineMax=d,e.blkIndent!==0&&(a.push(e.bMarks[d]),l.push(e.bsCount[d]),c.push(e.tShift[d]),u.push(e.sCount[d]),e.sCount[d]-=e.blkIndent);break}a.push(e.bMarks[d]),l.push(e.bsCount[d]),c.push(e.tShift[d]),u.push(e.sCount[d]),e.sCount[d]=-1}let C=e.blkIndent;e.blkIndent=0;let b=e.push("blockquote_open","blockquote",1);b.markup=">";let _=[t,0];b.map=_,e.md.block.tokenize(e,t,d);let w=e.push("blockquote_close","blockquote",-1);w.markup=">",e.lineMax=o,e.parentType=g,_[1]=e.line;for(let k=0;k<c.length;k++)e.bMarks[k+t]=a[k],e.tShift[k+t]=c[k],e.sCount[k+t]=u[k],e.bsCount[k+t]=l[k];return e.blkIndent=C,!0}function Zh(e,t,r,n){let i=e.eMarks[t];if(e.sCount[t]-e.blkIndent>=4)return!1;let s=e.bMarks[t]+e.tShift[t],o=e.src.charCodeAt(s++);if(o!==42&&o!==45&&o!==95)return!1;let a=1;for(;s<i;){let u=e.src.charCodeAt(s++);if(u!==o&&!Xe(u))return!1;u===o&&a++}if(a<3)return!1;if(n)return!0;e.line=t+1;let l=e.push("hr","hr",0);return l.map=[t,e.line],l.markup=Array(a+1).join(String.fromCharCode(o)),!0}function Ma(e,t){let r=e.eMarks[t],n=e.bMarks[t]+e.tShift[t],i=e.src.charCodeAt(n++);return i!==42&&i!==45&&i!==43||n<r&&!Xe(e.src.charCodeAt(n))?-1:n}function Pa(e,t){let r=e.bMarks[t]+e.tShift[t],n=e.eMarks[t],i=r;if(i+1>=n)return-1;let s=e.src.charCodeAt(i++);if(s<48||s>57)return-1;for(;;){if(i>=n)return-1;if(s=e.src.charCodeAt(i++),s>=48&&s<=57){if(i-r>=10)return-1;continue}if(s===41||s===46)break;return-1}return i<n&&(s=e.src.charCodeAt(i),!Xe(s))?-1:i}function Gh(e,t){let r=e.level+2;for(let n=t+2,i=e.tokens.length-2;n<i;n++)e.tokens[n].level===r&&e.tokens[n].type==="paragraph_open"&&(e.tokens[n+2].hidden=!0,e.tokens[n].hidden=!0,n+=2)}function Yh(e,t,r,n){let i,s,o,a,l=t,u=!0;if(e.sCount[l]-e.blkIndent>=4||e.listIndent>=0&&e.sCount[l]-e.listIndent>=4&&e.sCount[l]<e.blkIndent)return!1;let c=!1;n&&e.parentType==="paragraph"&&e.sCount[l]>=e.blkIndent&&(c=!0);let h,g,m;if((m=Pa(e,l))>=0){if(h=!0,o=e.bMarks[l]+e.tShift[l],g=Number(e.src.slice(o,m-1)),c&&g!==1)return!1}else if((m=Ma(e,l))>=0)h=!1;else return!1;if(c&&e.skipSpaces(m)>=e.eMarks[l])return!1;if(n)return!0;let d=e.src.charCodeAt(m-1),C=e.tokens.length;h?(a=e.push("ordered_list_open","ol",1),g!==1&&(a.attrs=[["start",g]])):a=e.push("bullet_list_open","ul",1);let b=[l,0];a.map=b,a.markup=String.fromCharCode(d);let _=!1,w=e.md.block.ruler.getRules("list"),k=e.parentType;for(e.parentType="list";l<r;){s=m,i=e.eMarks[l];let A=e.sCount[l]+m-(e.bMarks[l]+e.tShift[l]),R=A;for(;s<i;){let ke=e.src.charCodeAt(s);if(ke===9)R+=4-(R+e.bsCount[l])%4;else if(ke===32)R++;else break;s++}let S=s,O;S>=i?O=1:O=R-A,O>4&&(O=1);let v=A+O;a=e.push("list_item_open","li",1),a.markup=String.fromCharCode(d);let y=[l,0];a.map=y,h&&(a.info=e.src.slice(o,m-1));let E=e.tight,B=e.tShift[l],P=e.sCount[l],V=e.listIndent;if(e.listIndent=e.blkIndent,e.blkIndent=v,e.tight=!0,e.tShift[l]=S-e.bMarks[l],e.sCount[l]=R,S>=i&&e.isEmpty(l+1)?e.line=Math.min(e.line+2,r):e.md.block.tokenize(e,l,r),(!e.tight||_)&&(u=!1),_=e.line-l>1&&e.isEmpty(e.line-1),e.blkIndent=e.listIndent,e.listIndent=V,e.tShift[l]=B,e.sCount[l]=P,e.tight=E,a=e.push("list_item_close","li",-1),a.markup=String.fromCharCode(d),l=e.line,y[1]=l,l>=r||e.sCount[l]<e.blkIndent||e.sCount[l]-e.blkIndent>=4)break;let he=!1;for(let ke=0,je=w.length;ke<je;ke++)if(w[ke](e,l,r,!0)){he=!0;break}if(he)break;if(h){if(m=Pa(e,l),m<0)break;o=e.bMarks[l]+e.tShift[l]}else if(m=Ma(e,l),m<0)break;if(d!==e.src.charCodeAt(m-1))break}return h?a=e.push("ordered_list_close","ol",-1):a=e.push("bullet_list_close","ul",-1),a.markup=String.fromCharCode(d),b[1]=l,e.line=l,e.parentType=k,u&&Gh(e,C),!0}var fs=999;function Xh(e){let t=e.length;for(let r=0;r<e.length-1;r++){let n=e.charCodeAt(r);if(n<55296||n>56319)continue;let i=e.charCodeAt(r+1);i>=56320&&i<=57343&&(t--,r++)}return t}function Bn(e,t){return Math.min(e.eMarks[t]+1,e.src.length)}function hi(e,t){let r=e.lineMax;if(t>=r||e.isEmpty(t))return-1;let n=!1;if(e.sCount[t]-e.blkIndent>3&&(n=!0),e.sCount[t]<0&&(n=!0),!n){let i=e.md.block.ruler.getRules("reference"),s=e.parentType;e.parentType="reference";let o=!1;for(let a=0,l=i.length;a<l;a++)if(i[a](e,t,r,!0)){o=!0;break}if(e.parentType=s,o)return-1}return e.bMarks[t]+e.tShift[t]}function Qh(e,t,r,n){let i=e.src,s=e.bMarks[t]+e.tShift[t],o=t+1;if(e.sCount[t]-e.blkIndent>=4||i.charCodeAt(s)!==91)return!1;let a=Bn(e,t),l="",u=-1,c=++s;for(;s<a;){if(l.length+s-c>fs*2)return!1;let S=i.charCodeAt(s);if(S===91)return!1;if(S===93){u=s;break}if(S===92&&(S=i.charCodeAt(++s)),S===10&&s<a){let O=hi(e,o);if(O<0)return!1;l+=i.slice(c,a),s=c=O,a=Bn(e,o++);continue}s++}if(u<0||i.charCodeAt(u+1)!==58||(l+=i.slice(c,u),l.length>fs&&Xh(l)>fs))return!1;for(s=u+2;s<a;){let S=i.charCodeAt(s);if(S===10){let O=hi(e,o);if(O<0)break;s=O,a=Bn(e,o++)}else if(Xe(S))s++;else break}let h=e.md.helpers.parseLinkDestination(i,s,a);if(!h.ok)return!1;let g=e.md.normalizeLink(h.str);if(!e.md.validateLink(g))return!1;s=h.pos;let m=s,d=a,C=o;for(;s<a;){let S=i.charCodeAt(s);if(S===10){let O=hi(e,o);if(O<0)break;s=O,a=Bn(e,o++)}else if(Xe(S))s++;else break}let b=s,_=e.md.helpers.parseLinkTitle(i,s,a);for(;_.can_continue;){let S=hi(e,o);if(S<0)break;s=S,a=Bn(e,o++),_=e.md.helpers.parseLinkTitle(i,s,a,_)}let w;for(b!==m&&_.ok?(w=_.str,s=_.pos):(w="",s=m,a=d,o=C);s<a&&Xe(i.charCodeAt(s));)s++;if(s<a&&i.charCodeAt(s)!==10&&w)for(w="",s=m,a=d,o=C;s<a&&Xe(i.charCodeAt(s));)s++;if(s<a&&i.charCodeAt(s)!==10)return!1;let k=ki(l);if(!k)return!1;if(n)return!0;typeof e.env.references>"u"&&(e.env.references={}),typeof e.env.references[k]>"u"&&(e.env.references[k]={title:w,href:g});let A=e.push("reference_definition","",0);A.map=[t,o],A.hidden=!0;let R=Object.create(null);return R.label=k,A.meta=R,e.line=o,!0}var ep=["address","article","aside","base","basefont","blockquote","body","caption","center","col","colgroup","dd","details","dialog","dir","div","dl","dt","fieldset","figcaption","figure","footer","form","frame","frameset","h1","h2","h3","h4","h5","h6","head","header","hr","html","iframe","legend","li","link","main","menu","menuitem","nav","noframes","ol","optgroup","option","p","param","search","section","summary","table","tbody","td","tfoot","th","thead","title","tr","track","ul"],Oo=`<[A-Za-z][A-Za-z0-9\\-]*(?:\\s+[a-zA-Z_:][a-zA-Z0-9:._-]*(?:\\s*=\\s*(?:[^"'=<>\`\\x00-\\x20]+|'[^']*'|"[^"]*"))?)*\\s*\\/?>`,Bo="<\\/[A-Za-z][A-Za-z0-9\\-]*\\s*>";new RegExp(`^(?:${Oo}|${Bo}|<!---?>|<!--(?:[^-]|-[^-]|--[^>])*-->|<[?][\\s\\S]*?[?]>|<![A-Za-z][^>]*>|<!\\[CDATA\\[[\\s\\S]*?\\]\\]>)`);var No=new RegExp(`^(?:${Oo}|${Bo})`),Kr=[[/^<(script|pre|style|textarea)(?=(\s|>|$))/i,/<\/(script|pre|style|textarea)>/i,!0],[/^<!--/,/-->/,!0],[/^<\?/,/\?>/,!0],[/^<![A-Za-z]/,/>/,!0],[/^<!\[CDATA\[/,/\]\]>/,!0],[new RegExp(`^</?(${ep.join("|")})(?=(\\s|/?>|$))`,"i"),/^$/,!0],[new RegExp(`${No.source}\\s*$`),/^$/,!1]];function tp(e,t,r,n){let i=e.bMarks[t]+e.tShift[t],s=e.eMarks[t];if(e.sCount[t]-e.blkIndent>=4||!e.md.options.html||e.src.charCodeAt(i)!==60)return!1;let o=e.src.slice(i,s),a=0;for(;a<Kr.length&&!Kr[a][0].test(o);a++);if(a===Kr.length)return!1;if(n)return Kr[a][2];let l=t+1,u=Kr[a][1].test("");if(!Kr[a][1].test(o)){for(;l<r&&!(e.sCount[l]<e.blkIndent&&(u||!e.isEmpty(l)));l++)if(i=e.bMarks[l]+e.tShift[l],s=e.eMarks[l],o=e.src.slice(i,s),Kr[a][1].test(o)){o.length!==0&&l++;break}}e.line=l;let c=e.push("html_block","",0);return c.map=[t,l],c.content=e.getLines(t,l,e.blkIndent,!0),!0}function rp(e,t,r,n){let i=e.bMarks[t]+e.tShift[t],s=e.eMarks[t];if(e.sCount[t]-e.blkIndent>=4)return!1;let o=e.src.charCodeAt(i);if(o!==35||i>=s)return!1;let a=1;for(o=e.src.charCodeAt(++i);o===35&&i<s&&a<=6;)a++,o=e.src.charCodeAt(++i);if(a>6||i<s&&!Xe(o))return!1;if(n)return!0;s=e.skipSpacesBack(s,i);let l=e.skipCharsBack(s,35,i);l>i&&Xe(e.src.charCodeAt(l-1))&&(s=l),e.line=t+1;let u=e.push("heading_open",`h${a}`,1);u.markup="########".slice(0,a),u.map=[t,e.line];let c=e.push("inline","",0);c.content=Ai(e.src.slice(i,s)),c.map=[t,e.line],c.children=[];let h=e.push("heading_close",`h${a}`,-1);return h.markup="########".slice(0,a),!0}function np(e,t,r){let n=e.md.block.ruler.getRules("paragraph");if(e.sCount[t]-e.blkIndent>=4)return!1;let i=e.parentType;e.parentType="paragraph";let s=0,o,a=t+1;for(;a<r&&!e.isEmpty(a);a++){if(e.sCount[a]-e.blkIndent>3)continue;if(e.sCount[a]>=e.blkIndent){let m=e.bMarks[a]+e.tShift[a],d=e.eMarks[a];if(m<d&&(o=e.src.charCodeAt(m),(o===45||o===61)&&(m=e.skipChars(m,o),m=e.skipSpaces(m),m>=d))){s=o===61?1:2;break}}if(e.sCount[a]<0)continue;let g=!1;for(let m=0,d=n.length;m<d;m++)if(n[m](e,a,r,!0)){g=!0;break}if(g)break}if(!s)return e.parentType=i,!1;let l=Ai(e.getLines(t,a,e.blkIndent,!1));e.line=a+1;let u=e.push("heading_open",`h${s}`,1);u.markup=String.fromCharCode(o),u.map=[t,e.line];let c=e.push("inline","",0);c.content=l,c.map=[t,e.line-1],c.children=[];let h=e.push("heading_close",`h${s}`,-1);return h.markup=String.fromCharCode(o),e.parentType=i,!0}function ip(e,t,r){let n=e.md.block.ruler.getRules("paragraph"),i=e.parentType,s=t+1;for(e.parentType="paragraph";s<r&&!e.isEmpty(s);s++){if(e.sCount[s]-e.blkIndent>3||e.sCount[s]<0)continue;let u=!1;for(let c=0,h=n.length;c<h;c++)if(n[c](e,s,r,!0)){u=!0;break}if(u)break}let o=Ai(e.getLines(t,s,e.blkIndent,!1));e.line=s;let a=e.push("paragraph_open","p",1);a.map=[t,e.line];let l=e.push("inline","",0);return l.content=o,l.map=[t,e.line],l.children=[],e.push("paragraph_close","p",-1),e.parentType=i,!0}var pi=[["table",Wh,["paragraph","reference"]],["code",Jh],["fence",Kh,["paragraph","reference","blockquote","list"]],["blockquote",Hh,["paragraph","reference","blockquote","list"]],["hr",Zh,["paragraph","reference","blockquote","list"]],["list",Yh,["paragraph","reference","blockquote"]],["reference",Qh],["html_block",tp,["paragraph","reference","blockquote"]],["heading",rp,["paragraph","reference","blockquote"]],["lheading",np],["paragraph",ip]],Lo=class{constructor(){te(this,"ruler",new Wn),te(this,"State",Io);for(let e=0;e<pi.length;e++)this.ruler.push(pi[e][0],pi[e][1],{alt:(pi[e][2]||[]).slice()})}tokenize(e,t,r){let n=this.ruler.getRules(""),i=n.length,s=e.md.options.maxNesting,o=t,a=!1;for(;o<r&&(e.line=o=e.skipEmptyLines(o),!(o>=r||e.sCount[o]<e.blkIndent));){if(e.level>=s){e.line=r;break}let l=e.line,u=!1;for(let c=0;c<i;c++)if(u=n[c](e,o,r,!1),u){if(l>=e.line)throw new Error("block rule didn't increment state.line");break}if(!u)throw new Error("none of the block rules matched");e.tight=!a,e.isEmpty(e.line-1)&&(a=!0),o=e.line,o<r&&e.isEmpty(o)&&(a=!0,o++,e.line=o)}}parse(e,t,r,n){if(!e)return;let i=new this.State(e,t,r,n);this.tokenize(i,i.line,i.lineMax)}},Mo=class{constructor(e,t,r,n){te(this,"pos",0),te(this,"level",0),te(this,"pending",""),te(this,"pendingLevel",0),te(this,"cache",{}),te(this,"backticks",{}),te(this,"backticksScanned",!1),te(this,"skipHtmlSpecial",!1),te(this,"linkLevel",0),te(this,"delimiters",[]),te(this,"_prev_delimiters",[]),te(this,"Token",Hr),this.src=e,this.env=r,this.md=t,this.tokens=n,this.tokens_meta=Array(n.length),this.posMax=this.src.length}pushPending(){let e=new Hr("text","",0);return e.content=this.pending,e.level=this.pendingLevel,this.tokens.push(e),this.pending="",e}push(e,t,r){this.pending&&this.pushPending();let n=new Hr(e,t,r),i;return r<0&&(this.level--,this.delimiters=this._prev_delimiters.pop()),n.level=this.level,r>0&&(this.level++,this._prev_delimiters.push(this.delimiters),this.delimiters=[],i={delimiters:this.delimiters}),this.pendingLevel=this.level,this.tokens.push(n),this.tokens_meta.push(i),n}scanDelims(e,t){let r=this.posMax,n=this.src.charCodeAt(e),i;if(e===0)i=32;else if(e===1)i=this.src.charCodeAt(0),(i&63488)===55296&&(i=65533);else if(i=this.src.charCodeAt(e-1),(i&64512)===56320){let d=this.src.charCodeAt(e-2);i=(d&64512)===55296?65536+(d-55296<<10)+(i-56320):65533}else(i&64512)===55296&&(i=65533);let s=e;for(;s<r&&this.src.charCodeAt(s)===n;)s++;let o=s-e,a=s<r?this.src.charCodeAt(s):32;if((a&64512)===55296){let d=this.src.charCodeAt(s+1);a=(d&64512)===56320?65536+(a-55296<<10)+(d-56320):65533}else(a&64512)===56320&&(a=65533);let l=qn(i)||Vn(i),u=qn(a)||Vn(a),c=Un(i),h=Un(a),g=!h&&(!u||c||l),m=!c&&(!l||h||u);return{can_open:g&&(t||!m||l),can_close:m&&(t||!g||u),length:o}}};function sp(e){switch(e){case 10:case 33:case 35:case 36:case 37:case 38:case 42:case 43:case 45:case 58:case 60:case 61:case 62:case 64:case 91:case 92:case 93:case 94:case 95:case 96:case 123:case 125:case 126:return!0;default:return!1}}function ap(e,t){let r=e.pos;for(;r<e.posMax&&!sp(e.src.charCodeAt(r));)r++;return r===e.pos?!1:(t||(e.pending+=e.src.slice(e.pos,r)),e.pos=r,!0)}function op(e){return e>=65&&e<=90||e>=97&&e<=122}function lp(e){return e>=65&&e<=90||e>=97&&e<=122||e>=48&&e<=57||e===43||e===45||e===46}function up(e,t){if(!e.md.options.linkify||e.linkLevel>0)return!1;let r=e.pos,n=e.posMax;if(r+3>n||e.src.charCodeAt(r)!==58||e.src.charCodeAt(r+1)!==47||e.src.charCodeAt(r+2)!==47)return!1;let i=r-Math.min(10,e.pending.length,r),s=r;for(;s>i&&lp(e.src.charCodeAt(s-1));)s--;if(s===r||!op(e.src.charCodeAt(s)))return!1;let o=r-s,a=e.md.linkify.matchAtStart(e.src.slice(s));if(!a)return!1;let l=a.url;if(l.length<=o)return!1;let u=l.length;for(;u>0&&l.charCodeAt(u-1)===42;)u--;u!==l.length&&(l=l.slice(0,u));let c=e.md.normalizeLink(l);if(!e.md.validateLink(c))return!1;if(!t){e.pending=e.pending.slice(0,-o);let h=e.push("link_open","a",1);h.attrs=[["href",c]],h.markup="linkify",h.info="auto";let g=e.push("text","",0);g.content=e.md.normalizeLinkText(l);let m=e.push("link_close","a",-1);m.markup="linkify",m.info="auto"}return e.pos+=l.length-o,!0}function cp(e,t){let r=e.pos;if(e.src.charCodeAt(r)!==10)return!1;let n=e.pending.length-1,i=e.posMax;if(!t)if(n>=0&&e.pending.charCodeAt(n)===32)if(n>=1&&e.pending.charCodeAt(n-1)===32){let s=n-1;for(;s>=1&&e.pending.charCodeAt(s-1)===32;)s--;e.pending=e.pending.slice(0,s),e.push("hardbreak","br",0)}else e.pending=e.pending.slice(0,-1),e.push("softbreak","br",0);else e.push("softbreak","br",0);for(r++;r<i&&Xe(e.src.charCodeAt(r));)r++;return e.pos=r,!0}var Bs=[];for(let e=0;e<256;e++)Bs.push(0);"\\!\"#$%&'()*+,./:;<=>?@[]^_`{|}~-".split("").forEach(function(e){Bs[e.charCodeAt(0)]=1});function hp(e,t){let r=e.pos,n=e.posMax;if(e.src.charCodeAt(r)!==92||(r++,r>=n))return!1;let i=e.src.charCodeAt(r);if(i===10){for(t||e.push("hardbreak","br",0),r++;r<n&&(i=e.src.charCodeAt(r),!!Xe(i));)r++;return e.pos=r,!0}if(i===32){if(!t){let a=e.push("text_special","",0);a.content="\\",a.markup="\\",a.info="escape"}return e.pos=r,!0}let s=e.src[r];if(i>=55296&&i<=56319&&r+1<n){let a=e.src.charCodeAt(r+1);a>=56320&&a<=57343&&(s+=e.src[r+1],r++)}let o="\\"+s;if(!t){let a=e.push("text_special","",0);i<256&&Bs[i]!==0?a.content=s:a.content=o,a.markup=o,a.info="escape"}return e.pos=r+1,!0}function pp(e){let t={},r=0;for(;(r=e.indexOf("`",r))!==-1;){let n=r;for(;e.charCodeAt(++r)===96;);t[r-n]=n}return t}function dp(e,t){var r;let n=e.pos;if(e.src.charCodeAt(n)!==96)return!1;let i=e.posMax,s=n+1;for(;s<i&&e.src.charCodeAt(s)===96;)s++;let o=e.src.slice(n,s),a=o.length;if(e.backticksScanned||(e.backticks=pp(e.src),e.backticksScanned=!0),((r=e.backticks[a])!==null&&r!==void 0?r:-1)>=s){let l=s,u;for(;(u=e.src.indexOf("`",l))!==-1&&u<i;){for(l=u+1;e.src.charCodeAt(l)===96;)l++;if(l>i)break;if(l-u===a){if(!t){let c=e.push("code_inline","code",0);c.markup=o;let h=e.src.slice(s,u).replace(/\n/g," ");h.startsWith(" ")&&h.endsWith(" ")&&/[^ ]/.test(h)&&(h=h.slice(1,-1)),c.content=h}return e.pos=l,!0}}}return t||(e.pending+=o),e.pos=s,!0}function fp(e,t){let r=e.pos,n=e.src.charCodeAt(r);if(t||n!==126)return!1;let i=e.scanDelims(e.pos,!0),s=i.length,o=String.fromCharCode(n);if(s<2)return!1;let a;s%2&&(a=e.push("text","",0),a.content=o,s--);for(let l=0;l<s;l+=2)a=e.push("text","",0),a.content=o+o,e.delimiters.push({marker:n,length:0,token:e.tokens.length-1,end:-1,open:i.can_open,close:i.can_close});return e.pos+=i.length,!0}function ja(e,t){let r,n=[],i=t.length;for(let s=0;s<i;s++){let o=t[s];if(o.marker!==126||o.end===-1)continue;let a=t[o.end];r=e.tokens[o.token],r.type="s_open",r.tag="s",r.nesting=1,r.markup="~~",r.content="",r=e.tokens[a.token],r.type="s_close",r.tag="s",r.nesting=-1,r.markup="~~",r.content="",e.tokens[a.token-1].type==="text"&&e.tokens[a.token-1].content==="~"&&n.push(a.token-1)}for(;n.length;){let s=n.pop(),o=s+1;for(;o<e.tokens.length&&e.tokens[o].type==="s_close";)o++;o--,s!==o&&(r=e.tokens[o],e.tokens[o]=e.tokens[s],e.tokens[s]=r)}}function mp(e){let t=e.tokens_meta,r=e.tokens_meta.length;ja(e,e.delimiters);for(let i=0;i<r;i++){var n;let s=(n=t[i])===null||n===void 0?void 0:n.delimiters;s&&ja(e,s)}}var Po={tokenize:fp,postProcess:mp};function gp(e,t){let r=e.pos,n=e.src.charCodeAt(r);if(t||n!==95&&n!==42)return!1;let i=e.scanDelims(e.pos,n===42);for(let s=0;s<i.length;s++){let o=e.push("text","",0);o.content=String.fromCharCode(n),e.delimiters.push({marker:n,length:i.length,token:e.tokens.length-1,end:-1,open:i.can_open,close:i.can_close})}return e.pos+=i.length,!0}function za(e,t){let r=t.length;for(let n=r-1;n>=0;n--){let i=t[n];if(i.marker!==95&&i.marker!==42||i.end===-1)continue;let s=t[i.end],o=n>0&&t[n-1].end===i.end+1&&t[n-1].marker===i.marker&&t[n-1].token===i.token-1&&t[i.end+1].token===s.token+1,a=String.fromCharCode(i.marker),l=e.tokens[i.token];l.type=o?"strong_open":"em_open",l.tag=o?"strong":"em",l.nesting=1,l.markup=o?a+a:a,l.content="";let u=e.tokens[s.token];u.type=o?"strong_close":"em_close",u.tag=o?"strong":"em",u.nesting=-1,u.markup=o?a+a:a,u.content="",o&&(e.tokens[t[n-1].token].content="",e.tokens[t[i.end+1].token].content="",n--)}}function bp(e){let t=e.tokens_meta,r=e.tokens_meta.length;za(e,e.delimiters);for(let i=0;i<r;i++){var n;let s=(n=t[i])===null||n===void 0?void 0:n.delimiters;s&&za(e,s)}}var jo={tokenize:gp,postProcess:bp};function yp(e,t){let r,n,i,s,o="",a="",l=e.pos,u=!0;if(e.src.charCodeAt(e.pos)!==91)return!1;let c=e.pos,h=e.posMax,g=e.pos+1,m=e.md.helpers.parseLinkLabel(e,e.pos,!0);if(m<0)return!1;let d=m+1;if(d<h&&e.src.charCodeAt(d)===40){for(u=!1,d++;d<h&&(r=e.src.charCodeAt(d),!(!Xe(r)&&r!==10));d++);if(d>=h)return!1;if(l=d,i=e.md.helpers.parseLinkDestination(e.src,d,e.posMax),i.ok){for(o=e.md.normalizeLink(i.str),e.md.validateLink(o)?d=i.pos:o="",l=d;d<h&&(r=e.src.charCodeAt(d),!(!Xe(r)&&r!==10));d++);if(i=e.md.helpers.parseLinkTitle(e.src,d,e.posMax),d<h&&l!==d&&i.ok)for(a=i.str,d=i.pos;d<h&&(r=e.src.charCodeAt(d),!(!Xe(r)&&r!==10));d++);}(d>=h||e.src.charCodeAt(d)!==41)&&(u=!0),d++}if(u){if(typeof e.env.references>"u")return!1;if(d<h&&e.src.charCodeAt(d)===91?(l=d+1,d=e.md.helpers.parseLinkLabel(e,d),d>=0?n=e.src.slice(l,d++):d=m+1):d=m+1,n||(n=e.src.slice(g,m)),n=ki(n),s=e.env.references[n],!s)return e.pos=c,!1;o=s.href,a=s.title}if(!t){e.pos=g,e.posMax=m;let C=e.push("link_open","a",1),b=[["href",o]];if(C.attrs=b,a&&b.push(["title",a]),n){let _=Object.create(null);_.label=n,C.meta=_}e.linkLevel++,e.md.inline.tokenize(e),e.linkLevel--,e.push("link_close","a",-1)}return e.pos=d,e.posMax=h,!0}function xp(e,t){let r,n,i,s,o,a,l,u,c="",h=e.pos,g=e.posMax;if(e.src.charCodeAt(e.pos)!==33||e.src.charCodeAt(e.pos+1)!==91)return!1;let m=e.pos+2,d=e.md.helpers.parseLinkLabel(e,e.pos+1,!1);if(d<0)return!1;if(s=d+1,s<g&&e.src.charCodeAt(s)===40){for(s++;s<g&&(r=e.src.charCodeAt(s),!(!Xe(r)&&r!==10));s++);if(s>=g)return!1;for(u=s,a=e.md.helpers.parseLinkDestination(e.src,s,e.posMax),a.ok&&(c=e.md.normalizeLink(a.str),e.md.validateLink(c)?s=a.pos:c=""),u=s;s<g&&(r=e.src.charCodeAt(s),!(!Xe(r)&&r!==10));s++);if(a=e.md.helpers.parseLinkTitle(e.src,s,e.posMax),s<g&&u!==s&&a.ok)for(l=a.str,s=a.pos;s<g&&(r=e.src.charCodeAt(s),!(!Xe(r)&&r!==10));s++);else l="";if(s>=g||e.src.charCodeAt(s)!==41)return e.pos=h,!1;s++}else{if(typeof e.env.references>"u")return!1;if(s<g&&e.src.charCodeAt(s)===91?(u=s+1,s=e.md.helpers.parseLinkLabel(e,s),s>=0?i=e.src.slice(u,s++):s=d+1):s=d+1,i||(i=e.src.slice(m,d)),i=ki(i),o=e.env.references[i],!o)return e.pos=h,!1;c=o.href,l=o.title}if(!t){n=e.src.slice(m,d);let C=[];e.md.inline.parse(n,e.md,e.env,C);let b=e.push("image","img",0),_=[["src",c],["alt",""]];if(b.attrs=_,b.children=C,b.content=n,l&&_.push(["title",l]),i){let w=Object.create(null);w.label=i,b.meta=w}}return e.pos=s,e.posMax=g,!0}var vp=/^([a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*)$/,_p=/^([a-zA-Z][a-zA-Z0-9+.-]{1,31}):([^<>\x00-\x20]*)$/;function kp(e,t){let r=e.pos;if(e.src.charCodeAt(r)!==60)return!1;let n=e.pos,i=e.posMax;for(;;){if(++r>=i)return!1;let o=e.src.charCodeAt(r);if(o===60)return!1;if(o===62)break}let s=e.src.slice(n+1,r);if(_p.test(s)){let o=e.md.normalizeLink(s);if(!e.md.validateLink(o))return!1;if(!t){let a=e.push("link_open","a",1);a.attrs=[["href",o]],a.markup="autolink",a.info="auto";let l=e.push("text","",0);l.content=e.md.normalizeLinkText(s);let u=e.push("link_close","a",-1);u.markup="autolink",u.info="auto"}return e.pos+=s.length+2,!0}if(vp.test(s)){let o=e.md.normalizeLink(`mailto:${s}`);if(!e.md.validateLink(o))return!1;if(!t){let a=e.push("link_open","a",1);a.attrs=[["href",o]],a.markup="autolink",a.info="auto";let l=e.push("text","",0);l.content=e.md.normalizeLinkText(s);let u=e.push("link_close","a",-1);u.markup="autolink",u.info="auto"}return e.pos+=s.length+2,!0}return!1}function Ap(e){return/^<a[>\s]/i.test(e)}function wp(e){return/^<\/a\s*>/i.test(e)}function zo(e){let t=e|32;return t>=97&&t<=122}function Cp(e,t){let r=e.src,n,i;if(r.startsWith("<!--",t)){if(r.startsWith(">",t+4))return t+5;if(r.startsWith("->",t+4))return t+6;n=t+4,i="-->"}else if(r.startsWith("<![CDATA[",t))n=t+9,i="]]>";else if(r.charCodeAt(t+1)===63)n=t+2,i="?>";else if(zo(r.charCodeAt(t+2)))n=t+3,i=">";else return-1;if(e.skipHtmlSpecial)return-1;let s=r.indexOf(i,n);return s<0?(e.skipHtmlSpecial=!0,-1):s+i.length}function Ep(e,t){if(!e.md.options.html)return!1;let r=e.posMax,n=e.pos;if(e.src.charCodeAt(n)!==60||n+2>=r)return!1;let i,s=e.src.charCodeAt(n+1);if(s===33||s===63)i=Cp(e,n);else if(s===47||zo(s)){let o=e.src.slice(n).match(No);i=o?n+o[0].length:-1}else return!1;if(i<0)return!1;if(!t){let o=e.push("html_inline","",0);o.content=e.src.slice(n,i),Ap(o.content)&&e.linkLevel++,wp(o.content)&&e.linkLevel--}return e.pos=i,!0}var Dp=/^&#((?:x[a-f0-9]{1,6}|[0-9]{1,7}));/i,Rp=/^&([a-z][a-z0-9]{1,31});/i;function Sp(e,t){let r=e.pos,n=e.posMax;if(e.src.charCodeAt(r)!==38||r+1>=n)return!1;if(e.src.charCodeAt(r+1)===35){let i=e.src.slice(r).match(Dp);if(i){if(!t){let s=i[1][0].toLowerCase()==="x"?parseInt(i[1].slice(1),16):parseInt(i[1],10),o=e.push("text_special","",0);o.content=Os(s)?zn(s):zn(65533),o.markup=i[0],o.info="entity"}return e.pos+=i[0].length,!0}}else{let i=e.src.slice(r).match(Rp);if(i){let s=yo(i[0]);if(s!==i[0]){if(!t){let o=e.push("text_special","",0);o.content=s,o.markup=i[0],o.info="entity"}return e.pos+=i[0].length,!0}}}return!1}function Ua(e){let t={},r=e.length;if(!r)return;let n=0,i=-2,s=[];for(let o=0;o<r;o++){let a=e[o];if(s.push(0),(e[n].marker!==a.marker||i!==a.token-1)&&(n=o),i=a.token,a.length=a.length||0,!a.close)continue;t.hasOwnProperty(a.marker)||(t[a.marker]=[-1,-1,-1,-1,-1,-1]);let l=t[a.marker][(a.open?3:0)+a.length%3],u=n-s[n]-1,c=u;for(;u>l;u-=s[u]+1){let h=e[u];if(h.marker===a.marker&&h.open&&h.end<0){let g=!1;if((h.close||a.open)&&(h.length+a.length)%3===0&&(h.length%3!==0||a.length%3!==0)&&(g=!0),!g){let m=u>0&&!e[u-1].open?s[u-1]+1:0;s[o]=o-u+m,s[u]=m,a.open=!1,h.end=o,h.close=!1,c=-1,i=-2;break}}}c!==-1&&(t[a.marker][(a.open?3:0)+(a.length||0)%3]=c)}}function Fp(e){let t=e.tokens_meta,r=e.tokens_meta.length;Ua(e.delimiters);for(let i=0;i<r;i++){var n;let s=(n=t[i])===null||n===void 0?void 0:n.delimiters;s&&Ua(s)}}function Tp(e){let t,r,n=0,i=e.tokens,s=e.tokens.length;for(t=r=0;t<s;t++)i[t].nesting<0&&n--,i[t].level=n,i[t].nesting>0&&n++,i[t].type==="text"&&t+1<s&&i[t+1].type==="text"?i[t+1].content=i[t].content+i[t+1].content:(t!==r&&(i[r]=i[t]),r++);t!==r&&(i.length=r)}var ms=[["text",ap],["linkify",up],["newline",cp],["escape",hp],["backticks",dp],["strikethrough",Po.tokenize],["emphasis",jo.tokenize],["link",yp],["image",xp],["autolink",kp],["html_inline",Ep],["entity",Sp]],gs=[["balance_pairs",Fp],["strikethrough",Po.postProcess],["emphasis",jo.postProcess],["fragments_join",Tp]],Uo=class{constructor(){te(this,"ruler",new Wn),te(this,"ruler2",new Wn),te(this,"State",Mo);for(let e=0;e<ms.length;e++)this.ruler.push(ms[e][0],ms[e][1]);for(let e=0;e<gs.length;e++)this.ruler2.push(gs[e][0],gs[e][1])}skipToken(e){let t=e.pos,r=this.ruler.getRules(""),n=r.length,i=e.md.options.maxNesting,s=e.cache;if(typeof s[t]<"u"){e.pos=s[t];return}let o=!1;if(e.level<i){for(let a=0;a<n;a++)if(e.level++,o=r[a](e,!0),e.level--,o){if(t>=e.pos)throw new Error("inline rule didn't increment state.pos");break}}else e.pos=e.posMax;o||e.pos++,s[t]=e.pos}tokenize(e){let t=this.ruler.getRules(""),r=t.length,n=e.posMax,i=e.md.options.maxNesting;for(;e.pos<n;){let s=e.pos,o=!1;if(e.level<i){for(let a=0;a<r;a++)if(o=t[a](e,!1),o){if(s>=e.pos)throw new Error("inline rule didn't increment state.pos");break}}if(o){if(e.pos>=n)break;continue}e.pending+=e.src[e.pos++]}e.pending&&e.pushPending()}parse(e,t,r,n){let i=new this.State(e,t,r,n);this.tokenize(i);let s=this.ruler2.getRules(""),o=s.length;for(let a=0;a<o;a++)s[a](i)}},Ip={default:{options:{html:!1,xhtmlOut:!1,breaks:!1,langPrefix:"language-",linkify:!1,typographer:!1,quotes:"\u201C\u201D\u2018\u2019",highlight:null,maxNesting:100},components:{core:{},block:{},inline:{}}},zero:{options:{html:!1,xhtmlOut:!1,breaks:!1,langPrefix:"language-",linkify:!1,typographer:!1,quotes:"\u201C\u201D\u2018\u2019",highlight:null,maxNesting:20},components:{core:{rules:["normalize","block","strip_references","inline","text_join"]},block:{rules:["paragraph"]},inline:{rules:["text"],rules2:["balance_pairs","fragments_join"]}}},commonmark:{options:{html:!0,xhtmlOut:!0,breaks:!1,langPrefix:"language-",linkify:!1,typographer:!1,quotes:"\u201C\u201D\u2018\u2019",highlight:null,maxNesting:20},components:{core:{rules:["normalize","block","strip_references","inline","text_join"]},block:{rules:["blockquote","code","fence","heading","hr","html_block","lheading","list","reference","paragraph"]},inline:{rules:["autolink","backticks","emphasis","entity","escape","html_inline","image","link","newline","text"],rules2:["balance_pairs","emphasis","fragments_join"]}}}},Op=/^(vbscript|javascript|file|data):/,Bp=/^data:image\/(gif|png|jpeg|webp);/,Va=["http:","https:","mailto:"],ur=class{validateLink(e){let t=e.trim().toLowerCase();return Op.test(t)?Bp.test(t):!0}normalizeLink(e){let t=Ss(e,!0);if(t.hostname&&(!t.protocol||Va.indexOf(t.protocol)>=0))try{t.hostname=Fa.toASCII(t.hostname)}catch{}return t.auth&&(t.auth=cn(t.auth)),t.hostname&&(t.hostname=cn(t.hostname)),t.pathname&&(t.pathname=cn(t.pathname)),t.search&&(t.search=cn(t.search)),t.hash&&(t.hash=cn(t.hash)),Rs(t)}normalizeLinkText(e){let t=Ss(e,!0);if(t.hostname&&(!t.protocol||Va.indexOf(t.protocol)>=0))try{t.hostname=Fa.toUnicode(t.hostname)}catch{}return Ds(Rs(t),Ds.defaultChars+"%")}constructor(...e){te(this,"inline",new Uo),te(this,"block",new Lo),te(this,"core",new To),te(this,"renderer",new Ro),te(this,"linkify",new Wc),te(this,"utils",rh),te(this,"helpers",Object.assign({},yh));let[t,r]=e;typeof t=="string"?(this.configure(t),r&&this.set(r)):(this.configure("default"),this.set(t||{}))}set(e){return Object.assign(this.options,e),this}configure(e){let t;if(typeof e=="string"){let i=e;if(t=Ip[i],!t)throw new Error(`Wrong 'markdown-it' preset "${i}", check name`)}else t=e;if(!t)throw new Error("Wrong `markdown-it` preset, can't be empty");t.options&&(this.options={...t.options});let r=t.components;if(r){var n;["core","block","inline"].forEach(s=>{var o;let a=(o=r[s])===null||o===void 0?void 0:o.rules;a&&this[s].ruler.enableOnly(a)});let i=(n=r.inline)===null||n===void 0?void 0:n.rules2;i&&this.inline.ruler2.enableOnly(i)}return this}enable(e,t=!1){let r=[];Array.isArray(e)||(e=[e]),["core","block","inline"].forEach(i=>{r=r.concat(this[i].ruler.enable(e,!0))}),r=r.concat(this.inline.ruler2.enable(e,!0));let n=e.filter(i=>r.indexOf(i)<0);if(n.length&&!t)throw new Error(`MarkdownIt. Failed to enable unknown rule(s): ${n}`);return this}disable(e,t=!1){let r=[];Array.isArray(e)||(e=[e]),["core","block","inline"].forEach(i=>{r=r.concat(this[i].ruler.disable(e,!0))}),r=r.concat(this.inline.ruler2.disable(e,!0));let n=e.filter(i=>r.indexOf(i)<0);if(n.length&&!t)throw new Error(`MarkdownIt. Failed to disable unknown rule(s): ${n}`);return this}use(e,...t){return e.apply(e,[this,...t]),this}parse(e,t){if(typeof e!="string")throw new Error("Input data should be a String");let r=new this.core.State(e,this,t);return this.core.process(r),r.tokens}render(e,t={}){return this.renderer.render(this.parse(e,t),this.options,t)}parseInline(e,t){let r=new this.core.State(e,this,t);return r.inlineMode=!0,this.core.process(r),r.tokens}renderInline(e,t={}){return this.renderer.render(this.parseInline(e,t),this.options,t)}};te(ur,"Token",Hr);te(ur,"Ruler",Wn);te(ur,"Renderer",Ro);te(ur,"ParserCore",To);te(ur,"StateCore",So);te(ur,"ParserBlock",Lo);te(ur,"StateBlock",Io);te(ur,"ParserInline",Uo);te(ur,"StateInline",Mo);var Np=Co(ur);function Lp(e,t,r,n){let i=Number(e[t].meta.id+1).toString(),s="";return typeof n.docId=="string"&&(s=`-${n.docId}-`),s+i}function Mp(e,t){let r=Number(e[t].meta.id+1).toString();return e[t].meta.subId>0&&(r+=`:${e[t].meta.subId}`),`[${r}]`}function Pp(e,t,r,n,i){let s=i.rules.footnote_anchor_name(e,t,r,n,i),o=i.rules.footnote_caption(e,t,r,n,i),a=s;return e[t].meta.subId>0&&(a+=`:${e[t].meta.subId}`),`<sup class="footnote-ref"><a href="#fn${s}" id="fnref${a}">${o}</a></sup>`}function jp(e,t,r){return(r.xhtmlOut?`<hr class="footnotes-sep" />
`:`<hr class="footnotes-sep">
`)+`<section class="footnotes">
<ol class="footnotes-list">
`}function zp(){return`</ol>
</section>
`}function Up(e,t,r,n,i){let s=i.rules.footnote_anchor_name(e,t,r,n,i);return e[t].meta.subId>0&&(s+=`:${e[t].meta.subId}`),`<li id="fn${s}" class="footnote-item">`}function Vp(){return`</li>
`}function qp(e,t,r,n,i){let s=i.rules.footnote_anchor_name(e,t,r,n,i);return e[t].meta.subId>0&&(s+=`:${e[t].meta.subId}`),` <a href="#fnref${s}" class="footnote-backref">\u21A9\uFE0E</a>`}function $p(e){let t=e.helpers.parseLinkLabel,r=e.utils.isSpace;e.renderer.rules.footnote_ref=Pp,e.renderer.rules.footnote_block_open=jp,e.renderer.rules.footnote_block_close=zp,e.renderer.rules.footnote_open=Up,e.renderer.rules.footnote_close=Vp,e.renderer.rules.footnote_anchor=qp,e.renderer.rules.footnote_caption=Mp,e.renderer.rules.footnote_anchor_name=Lp;function n(a,l,u,c){let h=a.bMarks[l]+a.tShift[l],g=a.eMarks[l];if(h+4>g||a.src.charCodeAt(h)!==91||a.src.charCodeAt(h+1)!==94)return!1;let m;for(m=h+2;m<g;m++){if(a.src.charCodeAt(m)===32)return!1;if(a.src.charCodeAt(m)===93)break}if(m===h+2||m+1>=g||a.src.charCodeAt(++m)!==58)return!1;if(c)return!0;m++,a.env.footnotes||(a.env.footnotes={}),a.env.footnotes.refs||(a.env.footnotes.refs={});let d=a.src.slice(h+2,m-2);a.env.footnotes.refs[`:${d}`]=-1;let C=new a.Token("footnote_reference_open","",1);C.meta={label:d},C.level=a.level++,a.tokens.push(C);let b=a.bMarks[l],_=a.tShift[l],w=a.sCount[l],k=a.parentType,A=m,R=a.sCount[l]+m-(a.bMarks[l]+a.tShift[l]),S=R;for(;m<g;){let v=a.src.charCodeAt(m);if(r(v))v===9?S+=4-S%4:S++;else break;m++}a.tShift[l]=m-A,a.sCount[l]=S-R,a.bMarks[l]=A,a.blkIndent+=4,a.parentType="footnote",a.sCount[l]<a.blkIndent&&(a.sCount[l]+=a.blkIndent),a.md.block.tokenize(a,l,u,!0),a.parentType=k,a.blkIndent-=4,a.tShift[l]=_,a.sCount[l]=w,a.bMarks[l]=b;let O=new a.Token("footnote_reference_close","",-1);return O.level=--a.level,a.tokens.push(O),!0}function i(a,l){let u=a.posMax,c=a.pos;if(c+2>=u||a.src.charCodeAt(c)!==94||a.src.charCodeAt(c+1)!==91)return!1;let h=c+2,g=t(a,c+1);if(g<0)return!1;if(!l){a.env.footnotes||(a.env.footnotes={}),a.env.footnotes.list||(a.env.footnotes.list=[]);let m=a.env.footnotes.list.length,d=[];a.md.inline.parse(a.src.slice(h,g),a.md,a.env,d);let C=a.push("footnote_ref","",0);C.meta={id:m},a.env.footnotes.list[m]={content:a.src.slice(h,g),tokens:d}}return a.pos=g+1,a.posMax=u,!0}function s(a,l){let u=a.posMax,c=a.pos;if(c+3>u||!a.env.footnotes||!a.env.footnotes.refs||a.src.charCodeAt(c)!==91||a.src.charCodeAt(c+1)!==94)return!1;let h;for(h=c+2;h<u;h++){if(a.src.charCodeAt(h)===32||a.src.charCodeAt(h)===10)return!1;if(a.src.charCodeAt(h)===93)break}if(h===c+2||h>=u)return!1;h++;let g=a.src.slice(c+2,h-1);if(typeof a.env.footnotes.refs[`:${g}`]>"u")return!1;if(!l){a.env.footnotes.list||(a.env.footnotes.list=[]);let m;a.env.footnotes.refs[`:${g}`]<0?(m=a.env.footnotes.list.length,a.env.footnotes.list[m]={label:g,count:0},a.env.footnotes.refs[`:${g}`]=m):m=a.env.footnotes.refs[`:${g}`];let d=a.env.footnotes.list[m].count;a.env.footnotes.list[m].count++;let C=a.push("footnote_ref","",0);C.meta={id:m,subId:d,label:g}}return a.pos=h,a.posMax=u,!0}function o(a){let l,u,c,h=!1,g={};if(!a.env.footnotes||(a.tokens=a.tokens.filter(function(d){return d.type==="footnote_reference_open"?(h=!0,u=[],c=d.meta.label,!1):d.type==="footnote_reference_close"?(h=!1,g[":"+c]=u,!1):(h&&u.push(d),!h)}),!a.env.footnotes.list))return;let m=a.env.footnotes.list;a.tokens.push(new a.Token("footnote_block_open","",1));for(let d=0,C=m.length;d<C;d++){let b=new a.Token("footnote_open","",1);if(b.meta={id:d,label:m[d].label},a.tokens.push(b),m[d].tokens){l=[];let k=new a.Token("paragraph_open","p",1);k.block=!0,l.push(k);let A=new a.Token("inline","",0);A.children=m[d].tokens,A.content=m[d].content,l.push(A);let R=new a.Token("paragraph_close","p",-1);R.block=!0,l.push(R)}else m[d].label&&(l=g[`:${m[d].label}`]);l&&(a.tokens=a.tokens.concat(l));let _;a.tokens[a.tokens.length-1].type==="paragraph_close"?_=a.tokens.pop():_=null;let w=m[d].count>0?m[d].count:1;for(let k=0;k<w;k++){let A=new a.Token("footnote_anchor","",0);A.meta={id:d,subId:k,label:m[d].label},a.tokens.push(A)}_&&a.tokens.push(_),a.tokens.push(new a.Token("footnote_close","",-1))}a.tokens.push(new a.Token("footnote_block_close","",-1))}e.block.ruler.before("reference","footnote_def",n,{alt:["paragraph","reference"]}),e.inline.ruler.after("image","footnote_inline",i),e.inline.ruler.after("footnote_inline","footnote_ref",s),e.core.ruler.after("inline","footnote_tail",o)}function Wp(e,t){this.v=e,this.k=t}function qa(e,t){(t==null||t>e.length)&&(t=e.length);for(var r=0,n=Array(t);r<t;r++)n[r]=e[r];return n}function Jp(e,t){var r=e==null?null:typeof Symbol<"u"&&e[Symbol.iterator]||e["@@iterator"];if(Array.isArray(e)&&(r==null||r===(typeof Symbol<"u"&&[][Symbol.iterator])||r===[]["@@iterator"]))return e;if(r!=null){var n,i,s,o,a=[],l=!0,u=!1;try{if(s=(r=r.call(e)).next,t===0){if(Object(r)!==r)return;l=!1}else for(;!(l=(n=s.call(r)).done)&&(a.push(n.value),a.length!==t);l=!0);}catch(c){u=!0,i=c}finally{try{if(!l&&r.return!=null&&(o=r.return(),Object(o)!==o))return}finally{if(u)throw i}}return a}}function Kp(){throw new TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function Hp(e,t){return Jp(e,t)||Zp(e,t)||Kp()}function Zp(e,t){if(e){if(typeof e=="string")return qa(e,t);var r={}.toString.call(e).slice(8,-1);return r==="Object"&&e.constructor&&(r=e.constructor.name),r==="Map"||r==="Set"?Array.from(e):r==="Arguments"||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(r)?qa(e,t):void 0}}function di(e){var t,r;function n(s,o){try{var a=e[s](o),l=a.value,u=l instanceof Wp;Promise.resolve(u?l.v:l).then(function(c){if(u){var h=s==="return"&&l.k?s:"next";if(!l.k||c.done)return n(h,c);c=e[h](c).value}i(!!a.done,c)},function(c){n("throw",c)})}catch(c){i(2,c)}}function i(s,o){s===2?t.reject(o):t.resolve({value:o,done:s}),(t=t.next)?n(t.key,t.arg):r=null}this._invoke=function(s,o){return new Promise(function(a,l){var u={key:s,arg:o,resolve:a,reject:l,next:null};r?r=r.next=u:(t=r=u,n(s,o))})},typeof e.return!="function"&&(this.return=void 0)}di.prototype[typeof Symbol=="function"&&Symbol.asyncIterator||"@@asyncIterator"]=function(){return this},di.prototype.next=function(e){return this._invoke("next",e)},di.prototype.throw=function(e){return this._invoke("throw",e)},di.prototype.return=function(e){return this._invoke("return",e)};var Vo=Object.entries,Gp=Object.keys,$a=Object.setPrototypeOf,Yp=Object.isFrozen,qo=Object.getPrototypeOf,$o=Object.getOwnPropertyDescriptor,ft=Object.freeze,ot=Object.seal,Br=Object.create,Wo=typeof Reflect<"u"&&Reflect,bi=Wo.apply,Ts=Wo.construct;ft||(ft=function(e){return e});ot||(ot=function(e){return e});bi||(bi=function(e,t){for(var r=arguments.length,n=new Array(r>2?r-2:0),i=2;i<r;i++)n[i-2]=arguments[i];return e.apply(t,n)});Ts||(Ts=function(e){for(var t=arguments.length,r=new Array(t>1?t-1:0),n=1;n<t;n++)r[n-1]=arguments[n];return new e(...r)});var Bt=Qe(Array.prototype.forEach),Xp=Qe(Array.prototype.lastIndexOf),Wa=Qe(Array.prototype.pop),Nn=Qe(Array.prototype.push),Ja=Qe(Array.prototype.slice),Qp=Qe(Array.prototype.splice),hn=Array.isArray,bs=Ns(Set),ys=Qe(Set.prototype.add),Ln=Qe(Set.prototype.has),ed=Qe(Set.prototype.delete),td=Ns(Map),Ka=Qe(Map.prototype.get),Ha=Qe(Map.prototype.set),br=Qe(String.prototype.toLowerCase),xs=Qe(String.prototype.toString),rd=Qe(String.prototype.match),Mn=Qe(String.prototype.replace),vs=Qe(String.prototype.indexOf),nd=Qe(String.prototype.trim),id=Qe(Number.prototype.toString),sd=Qe(Boolean.prototype.toString),Za=typeof BigInt>"u"?null:Qe(BigInt.prototype.toString),Ga=typeof Symbol>"u"?null:Qe(Symbol.prototype.toString),Ft=Qe(Object.prototype.hasOwnProperty),Pn=Qe(Object.prototype.toString),ad=RegExp.prototype.test,ht=function(e,t){return e instanceof RegExp&&(e.lastIndex=0),bi(ad,e,[t])},ar=Ns(TypeError);function Qe(e){return function(t){for(var r=arguments.length,n=new Array(r>1?r-1:0),i=1;i<r;i++)n[i-1]=arguments[i];return bi(e,t,n)}}function Ns(e){return function(){for(var t=arguments.length,r=new Array(t),n=0;n<t;n++)r[n]=arguments[n];return Ts(e,r)}}function Me(e,t){let r=arguments.length>2&&arguments[2]!==void 0?arguments[2]:br;if($a&&$a(e,null),!hn(t))return e;let n=t.length;for(;n--;){let i=t[n];if(typeof i=="string"){let s=r(i);s!==i&&(Yp(t)||(t[n]=s),i=s)}e[i]=!0}return e}function od(e){for(let t=0;t<e.length;t++)Ft(e,t)||(e[t]=null);return e}function yi(e){let t=Br(null);for(let n of Vo(e)){var r=Hp(n,2);let i=r[0],s=r[1];Ft(e,i)&&(hn(s)?t[i]=od(s):s&&typeof s=="object"&&s.constructor===Object?t[i]=yi(s):t[i]=s)}return t}function jn(e){let t=Br(null),r=Gp(e),n=r.length;for(;n--;)t[r[n]]=e[r[n]];return t}function ld(e){switch(typeof e){case"string":return e;case"number":return id(e);case"boolean":return sd(e);case"bigint":return Za?Za(e):"0";case"symbol":return Ga?Ga(e):"Symbol()";case"undefined":return Pn(e);case"function":case"object":{if(e===null)return Pn(e);let t=e,r=Wt(t,"toString");if(typeof r=="function"){let n=r(t);return typeof n=="string"?n:Pn(n)}return Pn(e)}default:return Pn(e)}}function Wt(e,t){for(;e!==null;){let n=$o(e,t);if(n){if(n.get)return Qe(n.get);if(typeof n.value=="function")return Qe(n.value)}e=qo(e)}function r(){return null}return r}function ud(e,t){for(;e!==null;){let r=$o(e,t);if(r)return r.get?Qe(r.get):null;e=qo(e)}return null}function cd(e){if(!e)return!1;try{return ht(e,""),!0}catch{return!1}}var Ya=ft(["a","abbr","acronym","address","area","article","aside","audio","b","bdi","bdo","big","blink","blockquote","body","br","button","canvas","caption","center","cite","code","col","colgroup","content","data","datalist","dd","decorator","del","details","dfn","dialog","dir","div","dl","dt","element","em","fieldset","figcaption","figure","font","footer","form","h1","h2","h3","h4","h5","h6","head","header","hgroup","hr","html","i","img","input","ins","kbd","label","legend","li","main","map","mark","marquee","menu","menuitem","meter","nav","nobr","ol","optgroup","option","output","p","picture","pre","progress","q","rp","rt","ruby","s","samp","search","section","select","shadow","slot","small","source","spacer","span","strike","strong","style","sub","summary","sup","table","tbody","td","template","textarea","tfoot","th","thead","time","tr","track","tt","u","ul","var","video","wbr"]),_s=ft(["svg","a","altglyph","altglyphdef","altglyphitem","animatecolor","animatemotion","animatetransform","circle","clippath","defs","desc","ellipse","filter","font","g","glyph","glyphref","hkern","image","line","lineargradient","marker","mask","metadata","mpath","path","pattern","polygon","polyline","radialgradient","rect","stop","style","switch","symbol","text","textpath","title","tref","tspan","view","vkern"]),ks=ft(["feBlend","feColorMatrix","feComponentTransfer","feComposite","feConvolveMatrix","feDiffuseLighting","feDisplacementMap","feDistantLight","feDropShadow","feFlood","feFuncA","feFuncB","feFuncG","feFuncR","feGaussianBlur","feImage","feMerge","feMergeNode","feMorphology","feOffset","fePointLight","feSpecularLighting","feSpotLight","feTile","feTurbulence"]),hd=ft(["animate","color-profile","cursor","discard","font-face","font-face-format","font-face-name","font-face-src","font-face-uri","foreignobject","hatch","hatchpath","mesh","meshgradient","meshpatch","meshrow","missing-glyph","script","set","solidcolor","unknown","use"]),As=ft(["math","menclose","merror","mfenced","mfrac","mglyph","mi","mlabeledtr","mmultiscripts","mn","mo","mover","mpadded","mphantom","mroot","mrow","ms","mspace","msqrt","mstyle","msub","msup","msubsup","mtable","mtd","mtext","mtr","munder","munderover","mprescripts"]),pd=ft(["maction","maligngroup","malignmark","mlongdiv","mscarries","mscarry","msgroup","mstack","msline","msrow","semantics","annotation","annotation-xml","mprescripts","none"]),Xa=ft(["#text"]),Qa=ft(["accept","action","align","alt","autocapitalize","autocomplete","autopictureinpicture","autoplay","background","bgcolor","border","capture","cellpadding","cellspacing","checked","cite","class","clear","color","cols","colspan","command","commandfor","controls","controlslist","coords","crossorigin","datetime","decoding","default","dir","disabled","disablepictureinpicture","disableremoteplayback","download","draggable","enctype","enterkeyhint","exportparts","face","for","headers","height","hidden","high","href","hreflang","id","inert","inputmode","integrity","ismap","kind","label","lang","list","loading","loop","low","max","maxlength","media","method","min","minlength","multiple","muted","name","nonce","noshade","novalidate","nowrap","open","optimum","part","pattern","placeholder","playsinline","popover","popovertarget","popovertargetaction","poster","preload","pubdate","radiogroup","readonly","rel","required","rev","reversed","role","rows","rowspan","spellcheck","scope","selected","shape","size","sizes","slot","span","srclang","start","src","srcset","step","style","summary","tabindex","title","translate","type","usemap","valign","value","width","wrap","xmlns"]),ws=ft(["accent-height","accumulate","additive","alignment-baseline","amplitude","ascent","attributename","attributetype","azimuth","basefrequency","baseline-shift","begin","bias","by","class","clip","clippathunits","clip-path","clip-rule","color","color-interpolation","color-interpolation-filters","color-profile","color-rendering","cx","cy","d","dx","dy","diffuseconstant","direction","display","divisor","dominant-baseline","dur","edgemode","elevation","end","exponent","fill","fill-opacity","fill-rule","filter","filterunits","flood-color","flood-opacity","font-family","font-size","font-size-adjust","font-stretch","font-style","font-variant","font-weight","fx","fy","g1","g2","glyph-name","glyphref","gradientunits","gradienttransform","height","href","id","image-rendering","in","in2","intercept","k","k1","k2","k3","k4","kerning","keypoints","keysplines","keytimes","lang","lengthadjust","letter-spacing","kernelmatrix","kernelunitlength","lighting-color","local","marker-end","marker-mid","marker-start","markerheight","markerunits","markerwidth","maskcontentunits","maskunits","max","mask","mask-type","media","method","mode","min","name","numoctaves","offset","operator","opacity","order","orient","orientation","origin","overflow","paint-order","path","pathlength","patterncontentunits","patterntransform","patternunits","pointer-events","points","preservealpha","preserveaspectratio","primitiveunits","r","rx","ry","radius","refx","refy","repeatcount","repeatdur","restart","result","rotate","scale","seed","shape-rendering","slope","specularconstant","specularexponent","spreadmethod","startoffset","stddeviation","stitchtiles","stop-color","stop-opacity","stroke-dasharray","stroke-dashoffset","stroke-linecap","stroke-linejoin","stroke-miterlimit","stroke-opacity","stroke","stroke-width","style","surfacescale","systemlanguage","tabindex","tablevalues","targetx","targety","transform","transform-origin","text-anchor","text-decoration","text-orientation","text-rendering","textlength","type","u1","u2","unicode","values","vector-effect","viewbox","visibility","version","vert-adv-y","vert-origin-x","vert-origin-y","width","word-spacing","wrap","writing-mode","xchannelselector","ychannelselector","x","x1","x2","xmlns","y","y1","y2","z","zoomandpan"]),eo=ft(["accent","accentunder","align","bevelled","close","columnalign","columnlines","columnspacing","columnspan","denomalign","depth","dir","display","displaystyle","encoding","fence","frame","height","href","id","largeop","length","linethickness","lquote","lspace","mathbackground","mathcolor","mathsize","mathvariant","maxsize","minsize","movablelimits","notation","numalign","open","rowalign","rowlines","rowspacing","rowspan","rspace","rquote","scriptlevel","scriptminsize","scriptsizemultiplier","selection","separator","separators","stretchy","subscriptshift","supscriptshift","symmetric","voffset","width","xmlns"]),fi=ft(["xlink:href","xml:id","xlink:title","xml:space","xmlns:xlink"]),dd=ot(/{{[\w\W]*|^[\w\W]*}}/g),fd=ot(/<%[\w\W]*|^[\w\W]*%>/g),md=ot(/\${[\w\W]*/g),to=ot(/{{|}}|\${|<%|%>/),gd=ot(/[^\t\n\f\r ]/),ro=ot(/\u0000/g),bd=ot(/^data-[\-\w.\u00B7-\uFFFF]+$/),yd=ot(/^aria-[\-\w]+$/),no=ot(/^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i),xd=ot(/^(?:\w+script|data):/i),vd=ot(/[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g),_d=ot(/^html$/i),kd=ot(/^[a-z][.\w]*(-[.\w]+)+$/i),Cs=ot(/<[/\w!]/g),Ad=ot(/<[/\w]/g),wd=ot(/<[/\w]|^-?>|--!?>|<!-$/g),Cd=ot(/<\/no(script|embed|frames)/i),io=ot(/\/>/i),Ed=ot(/((--!?|])>)|<\/(style|script|title|xmp|textarea|noscript|iframe|noembed|noframes)/i),Dd=ot(/^[\r\n\t ]+/),Ye={element:1,text:3,processingInstruction:7,comment:8,document:9,documentFragment:11},Rd=ft(Me({},["style","script","xmp","iframe","noembed","noframes","plaintext","noscript"])),Sd=ft(Me({},["textarea","title"])),Fd=ft(Me({},["area","base","basefont","bgsound","br","col","embed","frame","hr","img","input","keygen","link","meta","param","source","track","wbr"])),Td=function(){return typeof window>"u"?null:window},Id=function(e,t){if(typeof e!="object"||typeof e.createPolicy!="function")return null;let r=null,n="data-tt-policy-suffix";t&&t.hasAttribute(n)&&(r=t.getAttribute(n));let i="dompurify"+(r?"#"+r:"");try{return e.createPolicy(i,{createHTML(s){return s},createScriptURL(s){return s}})}catch{return console.warn("TrustedTypes policy "+i+" could not be created."),null}},so=function(){return{afterSanitizeAttributes:[],afterSanitizeElements:[],afterSanitizeShadowDOM:[],beforeSanitizeAttributes:[],beforeSanitizeElements:[],beforeSanitizeShadowDOM:[],uponSanitizeAttribute:[],uponSanitizeElement:[],uponSanitizeShadowNode:[]}},Ir=function(e,t,r,n){return Ft(e,t)&&hn(e[t])?Me(n.base?jn(n.base):{},e[t],n.transform):r},Es=function(e,t,r){let n=Ft(e,t)?e[t]:void 0;return n&&typeof n=="object"?yi(n):r};function Jo(){let e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:Td(),t=p=>Jo(p);if(t.version="3.5.1",t.removed=[],!e||!e.document||e.document.nodeType!==Ye.document||!e.Element)return t.isSupported=!1,t;let r=e.document,n=r,i=n.currentScript,s=e.HTMLTemplateElement,o=e.Node,a=e.Element,l=e.NodeFilter,u=e.DOMParser,c=e.MutationObserver,h=e.trustedTypes,g=a.prototype,m=Wt(g,"remove"),d=Wt(g,"removeChild"),C=Wt(g,"removeAttributeNode"),b=Wt(g,"nextSibling"),_=Wt(g,"childNodes"),w=Wt(g,"parentNode"),k=Wt(g,"shadowRoot"),A=Wt(g,"attributes"),R=o&&o.prototype?Wt(o.prototype,"nodeType"):null,S=o&&o.prototype?Wt(o.prototype,"nodeName"):null,O=o&&o.prototype?Wt(o.prototype,"ownerDocument"):null,v=function(p){return R?R(p):p.nodeType},y=function(p){return S?S(p):p.nodeName},E=ud(g,"namespaceURI"),B=function(p){return E?E(p):p.namespaceURI},P=function(p){return v(p)===Ye.element?A(p):null};if(typeof s=="function"){let p=r.createElement("template");p.content&&p.content.ownerDocument&&(r=p.content.ownerDocument)}let V,he="",ke,je=!1,se=0,Re=function(){if(se>0)throw ar('A configured TRUSTED_TYPES_POLICY callback (createHTML or createScriptURL) must not call DOMPurify.sanitize, as that causes infinite recursion. Do not pass a policy whose callbacks wrap DOMPurify as TRUSTED_TYPES_POLICY; see the "DOMPurify and Trusted Types" section of the README.')},K=function(p){Re(),se++;try{return V.createHTML(p)}finally{se--}},Ce=function(p){return V&&Ur?K(p):p},ie=function(p){Re(),se++;try{return V.createScriptURL(p)}finally{se--}},le=function(){return je||(ke=Id(h,i),je=!0),ke},H=r,Ve=H.implementation,Ie=H.createNodeIterator,ze=H.createDocumentFragment,At=H.getElementsByTagName,we=n.importNode,Y=so();t.isSupported=typeof Vo=="function"&&typeof w=="function"&&Ve&&Ve.createHTMLDocument!==void 0;let Ke=dd,fe=fd,Se=md,rt=bd,Ne=yd,pe=xd,be=vd,We=kd,Ae=no,ue=null,He=Me({},[...Ya,..._s,...ks,...As,...Xa]),me=null,lt=Me({},[...Qa,...ws,...eo,...fi]),M=null,z=null,U=null,$=Object.seal(Br(null,{tagCheck:{writable:!0,configurable:!1,enumerable:!0,value:null},attributeCheck:{writable:!0,configurable:!1,enumerable:!0,value:null}})),q=!0,ne=!0,Be=!1,Fe=!0,Ue=!1,qe=!0,xt=!1,jt=!1,fr=null,zt=null,vn=!1,Ar=!1,Qr=!1,Ur=!1,_n=!0,kn=!1,ti="user-content-",en=!0,tr=!1,x=null,L=null,J=!1,ge=null,nt=Me({},["annotation-xml","audio","colgroup","desc","foreignobject","head","iframe","math","mi","mn","mo","ms","mtext","noembed","noframes","noscript","plaintext","script","selectedcontent","style","svg","template","thead","title","video","xmp"]),it=null,Q=Me({},["audio","video","img","source","image","track"]),Z=null,de=Me({},["alt","class","for","id","label","name","pattern","placeholder","role","summary","title","value","style","xmlns"]),at="http://www.w3.org/1998/Math/MathML",et="http://www.w3.org/2000/svg",wt="http://www.w3.org/1999/xhtml",rr=wt,Vr=!1,ri=null,An=Me({},[at,et,wt],xs),Wi=ft(Me({},["mi","mo","mn","ms","mtext"])),wn=null,Ji=ft(Me({},["annotation-xml"])),tn=null,rn=ft(Br(null)),Ki=Me({},["title","style","font","a","script"]),wr=null,Hi=["application/xhtml+xml","text/html"],nr="text/html",tt=null,Cr=null,nn=null,Zi=r.createElement("form"),ni=function(p){return p instanceof RegExp||p instanceof Function},mr=function(){let p=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};(!p||typeof p!="object")&&(p={}),p=yi(p),wr=Hi.indexOf(p.PARSER_MEDIA_TYPE)===-1?nr:p.PARSER_MEDIA_TYPE,tt=wr==="application/xhtml+xml"?xs:br,ue=Ir(p,"ALLOWED_TAGS",He,{transform:tt}),me=Ir(p,"ALLOWED_ATTR",lt,{transform:tt}),ri=Ir(p,"ALLOWED_NAMESPACES",An,{transform:xs}),Z=Ir(p,"ADD_URI_SAFE_ATTR",de,{transform:tt,base:de}),it=Ir(p,"ADD_DATA_URI_TAGS",Q,{transform:tt,base:Q}),ge=Ir(p,"FORBID_CONTENTS",nt,{transform:tt}),z=Ir(p,"FORBID_TAGS",Br(null),{transform:tt}),U=Ir(p,"FORBID_ATTR",Br(null),{transform:tt}),J=Ft(p,"USE_PROFILES")?p.USE_PROFILES&&typeof p.USE_PROFILES=="object"?yi(p.USE_PROFILES):p.USE_PROFILES:!1,q=p.ALLOW_ARIA_ATTR!==!1,ne=p.ALLOW_DATA_ATTR!==!1,Be=p.ALLOW_UNKNOWN_PROTOCOLS||!1,Fe=p.ALLOW_SELF_CLOSE_IN_ATTR!==!1,Ue=p.SAFE_FOR_TEMPLATES||!1,qe=p.SAFE_FOR_XML!==!1,xt=p.WHOLE_DOCUMENT||!1,Ar=p.RETURN_DOM||!1,Qr=p.RETURN_DOM_FRAGMENT||!1,Ur=p.RETURN_TRUSTED_TYPE||!1,vn=p.FORCE_BODY||!1,_n=p.SANITIZE_DOM!==!1,kn=p.SANITIZE_NAMED_PROPS||!1,en=p.KEEP_CONTENT!==!1,tr=p.IN_PLACE||!1,Ae=cd(p.ALLOWED_URI_REGEXP)?p.ALLOWED_URI_REGEXP:no,rr=typeof p.NAMESPACE=="string"?p.NAMESPACE:wt,wn=Es(p,"MATHML_TEXT_INTEGRATION_POINTS",Wi),tn=Es(p,"HTML_INTEGRATION_POINTS",Ji);let D=Es(p,"CUSTOM_ELEMENT_HANDLING",rn);if(M=Br(null),Ft(D,"tagNameCheck")&&ni(D.tagNameCheck)&&(M.tagNameCheck=D.tagNameCheck),Ft(D,"attributeNameCheck")&&ni(D.attributeNameCheck)&&(M.attributeNameCheck=D.attributeNameCheck),Ft(D,"allowCustomizedBuiltInElements")&&typeof D.allowCustomizedBuiltInElements=="boolean"&&(M.allowCustomizedBuiltInElements=D.allowCustomizedBuiltInElements),ot(M),Ue&&(ne=!1),Qr&&(Ar=!0),J&&((Ft(p,"ALLOWED_TAGS")||Ft(p,"ALLOWED_ATTR"))&&typeof console<"u"&&typeof console.warn=="function"&&console.warn("DOMPurify: USE_PROFILES overrides ALLOWED_TAGS and ALLOWED_ATTR. Do not use these options together."),ue=Me({},Xa),me=Br(null),J.html===!0&&(Me(ue,Ya),Me(me,Qa)),J.svg===!0&&(Me(ue,_s),Me(me,ws),Me(me,fi)),J.svgFilters===!0&&(Me(ue,ks),Me(me,ws),Me(me,fi)),J.mathMl===!0&&(Me(ue,As),Me(me,eo),Me(me,fi))),$.tagCheck=null,$.attributeCheck=null,Ft(p,"ADD_TAGS")&&(typeof p.ADD_TAGS=="function"?$.tagCheck=p.ADD_TAGS:hn(p.ADD_TAGS)&&(ue===He&&(ue=jn(ue)),Me(ue,p.ADD_TAGS,tt))),Ft(p,"ADD_ATTR")&&(typeof p.ADD_ATTR=="function"?$.attributeCheck=p.ADD_ATTR:hn(p.ADD_ATTR)&&(me===lt&&(me=jn(me)),Me(me,p.ADD_ATTR,tt))),Ft(p,"ADD_FORBID_CONTENTS")&&hn(p.ADD_FORBID_CONTENTS)&&(ge===nt&&(ge=jn(ge)),Me(ge,p.ADD_FORBID_CONTENTS,tt)),en&&(ue["#text"]=!0),xt&&Me(ue,["html","head","body"]),ue.table&&(ue.tbody=!0,delete z.tbody),p.TRUSTED_TYPES_POLICY){if(typeof p.TRUSTED_TYPES_POLICY.createHTML!="function")throw ar('TRUSTED_TYPES_POLICY configuration option must provide a "createHTML" hook.');if(typeof p.TRUSTED_TYPES_POLICY.createScriptURL!="function")throw ar('TRUSTED_TYPES_POLICY configuration option must provide a "createScriptURL" hook.');let F=V;V=p.TRUSTED_TYPES_POLICY;try{he=K("")}catch(I){throw V=F,I}}else p.TRUSTED_TYPES_POLICY===null?(V=void 0,he=""):(V===void 0&&(V=le()),V&&typeof he=="string"&&(he=K("")));Cr=ft(p)},ii=Me({},[..._s,...ks,...hd]),j=Me({},[...As,...pd]),ae=function(p,D,F){return D===wt?p==="svg":D===at?p==="svg"&&(F==="annotation-xml"||wn[F]):!!ii[p]},Ee=function(p,D,F){return D===wt?p==="math":D===et?p==="math"&&tn[F]:!!j[p]},Je=function(p,D,F){return D===et&&!tn[F]||D===at&&!wn[F]?!1:!j[p]&&(Ki[p]||!ii[p])},ut=function(p){let D=B(p),F=br(y(p)),I=w(p),G=rr,oe="template";return I&&v(I)===Ye.element&&(G=B(I),oe=br(y(I))),ri[D]?D===et?ae(F,G,oe):D===at?Ee(F,G,oe):D===wt?Je(F,G,oe):wr==="application/xhtml+xml":!1},vt=function(p){Nn(t.removed,{element:p}),ye(p);try{w(p).removeChild(p)}catch{if(m(p),!w(p))throw ar("a node selected for removal could not be detached from its tree and cannot be safely returned; refusing to sanitize in place")}},Yt=function(p,D,F){try{C(p,D)}catch{try{p.removeAttribute(F)}catch{}}},sn=function(p){Er(p);let D=_(p);D&&Bt(Ja(D),F=>{try{d(p,F)}catch{}}),v(p)===Ye.element&&Lt(p,!1)},pt=function(p,D,F){if(!F)try{F=D.getAttributeNode(p)}catch{F=null}if(Nn(t.removed,{attribute:F||null,from:D}),F)Yt(D,F,p);else try{D.removeAttribute(p)}catch{}if(p==="is")if(Ar||Qr)try{vt(D)}catch{}else try{D.setAttribute(p,"")}catch{}},Lt=function(p,D){let F=A(p);if(F)for(let I=F.length-1;I>=0;--I){let G=F[I],oe=G&&G.name;typeof oe=="string"&&!(D&&me[tt(oe)])&&Yt(p,G,oe)}},an=function(p,D){let F=arguments.length>2&&arguments[2]!==void 0?arguments[2]:!1,I=[p];for(;I.length>0;){let G=I.pop();if(D(G)===!1)continue;if(F&&v(G)===Ye.element){let ce=k(G);Rt(ce)&&I.push(ce)}let oe=_(G);if(oe)for(let ce=oe.length-1;ce>=0;--ce)I.push(oe[ce])}},Er=function(p){an(p,D=>{v(D)===Ye.element&&Lt(D,!0)})},on=function(p){let D=[];return an(p,F=>{D.push(F)},!0),D},Gi=function(p){let D=null;return c&&Bt(p,F=>{v(F)===Ye.element&&tt(y(F))==="selectedcontent"&&(D=D||new c(()=>{}),D.observe(F,{childList:!0}))}),D},Yi=function(p){Bt(p.takeRecords(),D=>{Bt(D.addedNodes,Er),Bt(D.removedNodes,Er)}),p.disconnect()},Xi=function(p,D){let F=bs();Bt(on(p),I=>{v(I)===Ye.element&&ys(F,I)}),Bt(D,I=>{v(I)===Ye.element&&!Ln(F,I)&&Lt(I,!0)})},si=function(p,D){let F=!1;return Bt(t.removed,I=>{I.element&&(F=F||I.element===p,Er(I.element))}),Xi(p,D),F},Dr=function(p,D){sn(p),si(p,D)},Cn=8,Ut=function(p,D){let F=x,I=null,G=()=>(I||(I=bs(),Bt(D,oe=>{ys(I,oe)})),I);for(let oe=0;;oe++){let ce=on(p),Ge=[p],Rr=!1;if(Bt(ce,ir=>{v(ir)===Ye.documentFragment?Nn(Ge,ir):!Rr&&!Ln(F,ir)&&(Rr=Ln(G(),ir))}),!Rr)return;if(oe>=Cn)throw ar("the tree kept changing during in-place sanitization; refusing to return it");Bt(Ge,(ir,sr)=>{Qi(ir,sr>0,p,G())})}},Qi=function(p,D,F,I){let G=gr(p),oe;for(;oe=G.nextNode();)!Ln(I,oe)||Ln(x,oe)||(D&&qt(Y.uponSanitizeShadowNode,oe,null),es(oe,F))},En=function(p){if(!x)return;ys(x,p);let D=Ka(L,p);if(D!==void 0){if(D>=Cn)throw ar("the tree kept changing during in-place sanitization; refusing to return it");Ha(L,p,D+1)}},ye=function(p){x&&(ed(x,p),Ka(L,p)===void 0&&Ha(L,p,0))},Dn=function(p,D){return qe?p==="patchsrc"?!0:p==="for"&&D!=="label"&&D!=="output":!1},mt=function(p){qe&&an(p,D=>{let F=v(D);if(F===Ye.processingInstruction||F===Ye.comment&&ht(Ad,D.data)){try{m(D)}catch{}return!1}if(F===Ye.element){let I=D,G=tt(y(D));try{I.hasAttribute&&I.hasAttribute("patchsrc")&&I.removeAttribute("patchsrc"),I.hasAttribute&&I.hasAttribute("for")&&Dn("for",G)&&I.removeAttribute("for")}catch{}}return!0})},$e=function(p){let D=null,F=null;if(vn)p="<remove></remove>"+p;else{let oe=rd(p,Dd);F=oe&&oe[0]}wr==="application/xhtml+xml"&&rr===wt&&(p='<html xmlns="http://www.w3.org/1999/xhtml"><head></head><body>'+p+"</body></html>");let I=V?K(p):p;if(rr===wt)try{D=new u().parseFromString(I,wr)}catch{}if(!D||!D.documentElement){D=Ve.createDocument(rr,"template",null);try{D.documentElement.innerHTML=Vr?he:I}catch{}}let G=D.body||D.documentElement;return p&&F&&G.insertBefore(r.createTextNode(F),G.childNodes[0]||null),rr===wt?At.call(D,xt?"html":"body")[0]:xt?D.documentElement:G},gr=function(p){let D=arguments.length>1&&arguments[1]!==void 0?arguments[1]:!1,F=O?O(p):p.ownerDocument;return Ie.call(F||p,p,(D?0:l.SHOW_ELEMENT)|l.SHOW_COMMENT|l.SHOW_TEXT|l.SHOW_PROCESSING_INSTRUCTION|l.SHOW_CDATA_SECTION,null)},Vt=function(p){return p=Mn(p,Ke," "),p=Mn(p,fe," "),p=Mn(p,Se," "),p},qr=function(p){var D;_e(p);let F=(D=p.querySelectorAll)===null||D===void 0?void 0:D.call(p,"template");F&&Bt(F,I=>{Rt(I.content)&&qr(I.content)})},Rn="table,tbody,thead,tfoot,tr,colgroup",W=Me({},["caption","colgroup","col","thead","tbody","tfoot","tr","td","th","style","script","template"]),re=function(p){var D;if(wr==="application/xhtml+xml")return;let F=(D=p.querySelectorAll)===null||D===void 0?void 0:D.call(p,Rn);!F||F.length===0||Bt(F,I=>{Bt(Ja(_(I)),G=>{let oe=v(G);if(!(oe===Ye.text?ht(gd,G.data):oe===Ye.element&&!W[br(y(G))]))return;let ce=I;for(;ce&&br(y(ce))!=="table";)ce=ce===p?null:w(ce);let Ge=ce&&ce!==p?w(ce):null;if(Ge)try{Ge.insertBefore(G,ce)}catch{}})})},_e=function(p){re(p),p.normalize();let D=gr(p,!0),F=null,I=D.nextNode();for(;I;){let G=I.data;if(ht(ro,G)&&(G=Mn(G,ro,""),I.data=G),ht(to,G)&&(G=Vt(G),I.data=G),G&&v(I)===Ye.text){if(F){let oe=F.data,ce=oe[oe.length-1]+G[0];ht(to,ce)&&(F.data=Vt(oe+G[0]))}F=I}I=D.nextNode()}},Le=function(p){let D=S?S(p):null;return typeof D!="string"||tt(D)!=="form"?!1:typeof p.nodeName!="string"||typeof p.textContent!="string"||typeof p.removeChild!="function"||p.attributes!==A(p)||typeof p.removeAttribute!="function"||typeof p.removeAttributeNode!="function"||typeof p.getAttributeNode!="function"||typeof p.setAttribute!="function"||typeof p.namespaceURI!="string"||typeof p.insertBefore!="function"||typeof p.hasChildNodes!="function"||p.nodeType!==R(p)||p.childNodes!==_(p)},gt=function(p){if(!R||typeof p!="object"||p===null)return null;try{let D=R(p);return typeof D=="number"?D:null}catch{return null}},Rt=function(p){return gt(p)===Ye.documentFragment},$r=function(p){return gt(p)!==null};function qt(p,D,F){p.length!==0&&Bt(p,I=>{I.call(t,D,F,Cr)})}let Eu=function(p,D){let F=!!Fd[D],I=!!Rd[D];return!F&&!I&&!Sd[D]||B(p)!==wt?!1:F?p.hasChildNodes():$r(p.firstElementChild)?!0:I&&typeof p.textContent=="string"&&ht(Cs,p.textContent)},Du=function(p,D,F,I){return!!(qe&&F===Ye.element&&!(D==="body"&&w(p)===I)&&p.hasChildNodes()&&!$r(p.firstElementChild)&&ht(Cs,p.textContent)&&ht(Cs,p.innerHTML)||qe&&F===Ye.element&&Eu(p,D)||F===Ye.processingInstruction||qe&&F===Ye.comment&&ht(wd,p.data))},ai=function(p,D){if(p instanceof RegExp)return ht(p,D);if(p instanceof Function){for(var F=arguments.length,I=new Array(F>2?F-2:0),G=2;G<F;G++)I[G-2]=arguments[G];return!!p(D,...I)}return!1},Ru=function(p,D,F){if(!z[D]&&ha(D)&&ai(M.tagNameCheck,D))return!1;if(en&&!ge[D]&&!ge[br(D)]){let I=w(p),G=_(p);if(G&&I&&p!==F){let oe=G.length;for(let ce=oe-1;ce>=0;--ce)I.insertBefore(G[ce],b(p))}}return vt(p),!0},ua=function(p,D,F,I){return p.length===0?D:D===F||D===I?jn(D):D},Sn=function(p,D){return p===D||w(p)!==null?!1:(tr&&Er(p),ye(p),!0)},Su=function(p,D){if(En(p),qt(Y.beforeSanitizeElements,p,null),Sn(p,D))return!0;if(Le(p))return vt(p),!0;let F=tt(y(p)),I=v(p);if(ue=ua(Y.uponSanitizeElement,ue,He,fr),qt(Y.uponSanitizeElement,p,{tagName:F,allowedTags:ue}),Sn(p,D))return!0;if(Du(p,F,I,D))return vt(p),!0;if((z[F]||!($.tagCheck instanceof Function&&$.tagCheck(F))&&!ue[F])&&Ru(p,F,D))return!0;if(I===Ye.element&&!ut(p)||(F==="noscript"||F==="noembed"||F==="noframes")&&ht(Cd,p.innerHTML))return vt(p),!0;if(Ue&&I===Ye.text){let G=p.textContent,oe=Vt(G);G!==oe&&(Nn(t.removed,{element:p.cloneNode()}),p.textContent=oe)}return qt(Y.afterSanitizeElements,p,null),Sn(p,D)},ca=function(p,D,F){if(U[D]||Dn(D,p)||_n&&(D==="id"||D==="name")&&(F in r||F in Zi))return!1;let I=me[D]||$.attributeCheck instanceof Function&&$.attributeCheck(D,p);if(ne&&ht(rt,D)||q&&ht(Ne,D))return!0;if(!I)return ha(p)&&ai(M.tagNameCheck,p)&&ai(M.attributeNameCheck,D,p)||D==="is"&&M.allowCustomizedBuiltInElements&&ai(M.tagNameCheck,F);if(Z[D])return!0;let G=Mn(F,be,"");return ht(Ae,G)||(D==="src"||D==="xlink:href"||D==="href")&&p!=="script"&&vs(F,"data:")===0&&it[p]||Be&&!ht(pe,G)?!0:!F},Fu=Me({},["annotation-xml","color-profile","font-face","font-face-format","font-face-name","font-face-src","font-face-uri","missing-glyph"]),ha=function(p){return!Fu[br(p)]&&ht(We,p)},Tu=function(p,D,F,I){if(V&&typeof h=="object"&&typeof h.getAttributeType=="function"&&!F)switch(h.getAttributeType(p,D)){case"TrustedHTML":return K(I);case"TrustedScriptURL":return ie(I)}return I},Iu=function(p,D,F,I){try{return F?p.setAttributeNS(F,D,I):p.setAttribute(D,I),Le(p)?(vt(p),!1):!0}catch{return pt(D,p),!1}},pa=function(p,D){return qe&&ht(Ed,D)?!0:br(p)==="attributename"&&vs(D,"href")!==-1},Ou=function(p,D){if(qt(Y.beforeSanitizeAttributes,p,null),Sn(p,D))return;let F=P(p);if(!F||Le(p))return;me=ua(Y.uponSanitizeAttribute,me,lt,zt);let I={attrName:"",attrValue:"",keepAttr:!0,allowedAttributes:me,forceKeepAttr:void 0},G=F.length,oe=tt(y(p));for(;G--;){let ce=F[G];if(!ce)continue;let Ge=ce.name,Rr=ce.namespaceURI,ir=ce.value,sr=tt(Ge),Wr=ir,_t=Ge==="value"?Wr:nd(Wr),St=!1;if(I.attrName=sr,I.attrValue=_t,I.keepAttr=!0,I.forceKeepAttr=void 0,qt(Y.uponSanitizeAttribute,p,I),_t=I.attrValue,kn&&(sr==="id"||sr==="name")&&vs(_t,ti)!==0&&(pt(Ge,p,ce),_t=ti+_t,St=!0),pa(Ge,_t)){pt(Ge,p,ce);continue}if(!I.forceKeepAttr){if(!I.keepAttr){pt(Ge,p,ce);continue}if(!Fe&&ht(io,_t)){pt(Ge,p,ce);continue}if(Ue&&(_t=Vt(_t)),!ca(oe,sr,_t)){pt(Ge,p,ce);continue}_t=Tu(oe,sr,Rr,_t),_t!==Wr&&Iu(p,Ge,Rr,_t)&&St&&Wa(t.removed)}}qt(Y.afterSanitizeAttributes,p,null),Sn(p,D)},es=function(p,D){Su(p,D),Ou(p,D),Rt(p.content)&&ts(p.content)},ts=function(p){let D=null,F=gr(p);for(qt(Y.beforeSanitizeShadowDOM,p,null);D=F.nextNode();)if(qt(Y.uponSanitizeShadowNode,D,null),es(D,p),v(D)===Ye.element){let I=k(D);Rt(I)&&(rs(I),ts(I))}Ue&&_e(p),qt(Y.afterSanitizeShadowDOM,p,null)},rs=function(p){let D=[{node:p,shadow:null}];for(;D.length>0;){let F=D.pop();if(F.shadow){ts(F.shadow);continue}let I=F.node,G=v(I)===Ye.element,oe=_(I);if(oe)for(let ce=oe.length-1;ce>=0;--ce)D.push({node:oe[ce],shadow:null});if(G){let ce=S?S(I):null;if(typeof ce=="string"&&tt(ce)==="template"){let Ge=I.content;Rt(Ge)&&D.push({node:Ge,shadow:null})}}if(G){let ce=k(I);Rt(ce)&&D.push({node:null,shadow:ce},{node:ce,shadow:null})}}},Bu=function(p){let D=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},F=null,I=null,G=null,oe=null;if(Vr=!p,Vr&&(p="<!-->"),typeof p!="string"&&!$r(p)&&(p=ld(p),typeof p!="string"))throw ar("dirty is not a string, aborting");if(!t.isSupported)return p;jt?(ue=fr,me=zt):mr(D),nn=Cr,t.removed=[];let ce=tr&&typeof p!="string"&&$r(p),Ge=[],Rr=x,ir=L;if(ce){mt(p),Ge=on(p);let St=y(p);if(typeof St=="string"){let Fn=tt(St);if(!ue[Fn]||z[Fn])throw Dr(p,Ge),ar("root node is forbidden and cannot be sanitized in-place")}if(Le(p))throw Dr(p,Ge),ar("root node is clobbered and cannot be sanitized in-place");x=bs(),L=td()}else if($r(p)){F=$e("<!---->");let St=F.ownerDocument;I=St.importNode(p,!0);let Fn=I.nodeType===Ye.element&&B(I)===wt;Fn&&St.body&&I.nodeName==="BODY"?(St.documentElement.replaceChild(I,St.body),F=I):Fn&&I.nodeName==="HTML"?(St.replaceChild(I,St.documentElement),F=I):F.appendChild(I),rs(F)}else{if(!Ar&&!Ue&&!xt&&p.indexOf("<")===-1)return Ce(p);if(F=$e(p),!F)return Ar?null:Ur?he:""}F&&vn&&vt(F.firstChild);let sr=ce?p:F,Wr=null;try{ce&&(Wr=Gi(Ge),rs(p));let St=gr(sr);for(;G=St.nextNode();)es(G,sr);ce&&Ut(p,Ge)}catch(St){throw ce&&Dr(p,Ge),St}finally{Wr&&Yi(Wr),x=Rr,L=ir}if(ce){if(si(p,Ge))throw ar("a node selected for removal could not be safely returned; refusing to sanitize in place");return Ue&&qr(p),p}if(Ar){if(Ue&&qr(F),Qr)for(oe=ze.call(F.ownerDocument);F.firstChild;)oe.appendChild(F.firstChild);else oe=F;return(me.shadowroot||me.shadowrootmode)&&(oe=we.call(n,oe,!0)),oe}Ue&&_e(F);let _t=xt?F.outerHTML:F.innerHTML;return xt&&ue["!doctype"]&&F.ownerDocument&&F.ownerDocument.doctype&&F.ownerDocument.doctype.name&&ht(_d,F.ownerDocument.doctype.name)&&(_t="<!DOCTYPE "+F.ownerDocument.doctype.name+`>
`+_t),Ce(_t)};return t.sanitize=function(p){let D=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},F=nn,I=ue,G=me,oe=t.removed;nn=null;try{return Bu(p,D)}finally{nn=F,F&&(jt||mr(F),ue=I,me=G,t.removed=oe)}},t.setConfig=function(){let p=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};mr(p),jt=!0,fr=ue,zt=me},t.clearConfig=function(){Cr=null,jt=!1,fr=null,zt=null,V=ke,he=""},t.isValidAttribute=function(p,D,F){Cr||mr({});let I=tt(p),G=tt(D);return typeof F=="string"&&(pa(D,F)||!Fe&&ht(io,F))?!1:ca(I,G,F)},t.addHook=function(p,D){typeof D=="function"&&Ft(Y,p)&&Nn(Y[p],D)},t.removeHook=function(p,D){if(Ft(Y,p)){if(D!==void 0){let F=Xp(Y[p],D);return F===-1?void 0:Qp(Y[p],F,1)[0]}return Wa(Y[p])}},t.removeHooks=function(p){Ft(Y,p)&&(Y[p]=[])},t.removeAllHooks=function(){Y=so()},t}var Ls=Jo(),Od=pc(dc(),1),Bd=class{add(e,t,r){if(typeof arguments[0]!="string")for(let n in arguments[0])this.add(n,arguments[0][n],arguments[1]);else(Array.isArray(e)?e:[e]).forEach(function(n){this[n]=this[n]||[],t&&this[n][r?"unshift":"push"](t)},this)}run(e,t){this[e]=this[e]||[],this[e].forEach(function(r){r.call(t&&t.context?t.context:t,t)})}},Nd=class{constructor(e){this.jsep=e,this.registered={}}register(...e){e.forEach(t=>{if(typeof t!="object"||!t.name||!t.init)throw new Error("Invalid JSEP plugin format");this.registered[t.name]||(t.init(this.jsep),this.registered[t.name]=t)})}},Jt=class T{static get version(){return"1.6.0"}static toString(){return"JavaScript Expression Parser (JSEP) v"+T.version}static addUnaryOp(t){return T.max_unop_len=Math.max(t.length,T.max_unop_len),T.unary_ops[t]=1,T}static addBinaryOp(t,r,n){return T.max_binop_len=Math.max(t.length,T.max_binop_len),T.binary_ops[t]=r,n?T.right_associative.add(t):T.right_associative.delete(t),T}static addIdentifierChar(t){return T.additional_identifier_chars.add(t),T}static addLiteral(t,r){return T.literals[t]=r,T}static removeUnaryOp(t){return delete T.unary_ops[t],t.length===T.max_unop_len&&(T.max_unop_len=T.getMaxKeyLen(T.unary_ops)),T}static removeAllUnaryOps(){return T.unary_ops={},T.max_unop_len=0,T}static removeIdentifierChar(t){return T.additional_identifier_chars.delete(t),T}static removeBinaryOp(t){return delete T.binary_ops[t],t.length===T.max_binop_len&&(T.max_binop_len=T.getMaxKeyLen(T.binary_ops)),T.right_associative.delete(t),T}static removeAllBinaryOps(){return T.binary_ops={},T.max_binop_len=0,T}static removeLiteral(t){return delete T.literals[t],T}static removeAllLiterals(){return T.literals={},T}get char(){return this.expr.charAt(this.index)}get code(){return this.expr.charCodeAt(this.index)}constructor(t){this.expr=t,this.index=0}static parse(t){return new T(t).parse()}static getMaxKeyLen(t){return Math.max(0,...Object.keys(t).map(r=>r.length))}static isDecimalDigit(t){return t>=48&&t<=57}static binaryPrecedence(t){return T.binary_ops[t]||0}static isIdentifierStart(t){return t>=65&&t<=90||t>=97&&t<=122||t>=128&&!T.binary_ops[String.fromCharCode(t)]||T.additional_identifier_chars.has(String.fromCharCode(t))}static isIdentifierPart(t){return T.isIdentifierStart(t)||T.isDecimalDigit(t)}throwError(t){let r=new Error(t+" at character "+this.index);throw r.index=this.index,r.description=t,r}runHook(t,r){if(T.hooks[t]){let n={context:this,node:r};return T.hooks.run(t,n),n.node}return r}searchHook(t){if(T.hooks[t]){let r={context:this};return T.hooks[t].find(function(n){return n.call(r.context,r),r.node}),r.node}}gobbleSpaces(){let t=this.code;for(;t===T.SPACE_CODE||t===T.TAB_CODE||t===T.LF_CODE||t===T.CR_CODE;)t=this.expr.charCodeAt(++this.index);this.runHook("gobble-spaces")}parse(){this.runHook("before-all");let t=this.gobbleExpressions(),r=t.length===1?t[0]:{type:T.COMPOUND,body:t};return this.runHook("after-all",r)}gobbleExpressions(t){let r=[],n,i;for(;this.index<this.expr.length;)if(n=this.code,n===T.SEMCOL_CODE||n===T.COMMA_CODE)this.index++;else if(i=this.gobbleExpression())r.push(i);else if(this.index<this.expr.length){if(n===t)break;this.throwError('Unexpected "'+this.char+'"')}return r}gobbleExpression(){let t=this.searchHook("gobble-expression")||this.gobbleBinaryExpression();return this.gobbleSpaces(),this.runHook("after-expression",t)}gobbleBinaryOp(){this.gobbleSpaces();let t=this.expr.substr(this.index,T.max_binop_len),r=t.length;for(;r>0;){if(T.binary_ops.hasOwnProperty(t)&&(!T.isIdentifierStart(this.code)||this.index+t.length<this.expr.length&&!T.isIdentifierPart(this.expr.charCodeAt(this.index+t.length))))return this.index+=r,t;t=t.substr(0,--r)}return!1}gobbleBinaryExpression(){let t,r,n,i,s,o,a,l,u;if(o=this.gobbleToken(),!o||(r=this.gobbleBinaryOp(),!r))return o;for(s={value:r,prec:T.binaryPrecedence(r),right_a:T.right_associative.has(r)},a=this.gobbleToken(),a||this.throwError("Expected expression after "+r),i=[o,s,a];r=this.gobbleBinaryOp();){if(n=T.binaryPrecedence(r),n===0){this.index-=r.length;break}s={value:r,prec:n,right_a:T.right_associative.has(r)},u=r;let c=h=>s.right_a&&h.right_a?n>h.prec:n<=h.prec;for(;i.length>2&&c(i[i.length-2]);)a=i.pop(),r=i.pop().value,o=i.pop(),t={type:T.BINARY_EXP,operator:r,left:o,right:a},i.push(t);t=this.gobbleToken(),t||this.throwError("Expected expression after "+u),i.push(s,t)}for(l=i.length-1,t=i[l];l>1;)t={type:T.BINARY_EXP,operator:i[l-1].value,left:i[l-2],right:t},l-=2;return t}gobbleToken(){let t,r,n,i;if(this.gobbleSpaces(),i=this.searchHook("gobble-token"),i)return this.runHook("after-token",i);if(t=this.code,T.isDecimalDigit(t)||t===T.PERIOD_CODE)return this.gobbleNumericLiteral();if(t===T.SQUOTE_CODE||t===T.DQUOTE_CODE)i=this.gobbleStringLiteral();else if(t===T.OBRACK_CODE)i=this.gobbleArray();else{for(r=this.expr.substr(this.index,T.max_unop_len),n=r.length;n>0;){if(T.unary_ops.hasOwnProperty(r)&&(!T.isIdentifierStart(this.code)||this.index+r.length<this.expr.length&&!T.isIdentifierPart(this.expr.charCodeAt(this.index+r.length)))){this.index+=n;let s=this.gobbleToken();return s||this.throwError("missing unaryOp argument"),this.runHook("after-token",{type:T.UNARY_EXP,operator:r,argument:s,prefix:!0})}r=r.substr(0,--n)}T.isIdentifierStart(t)?(i=this.gobbleIdentifier(),T.literals.hasOwnProperty(i.name)?i={type:T.LITERAL,value:T.literals[i.name],raw:i.name}:i.name===T.this_str&&(i={type:T.THIS_EXP})):t===T.OPAREN_CODE&&(i=this.gobbleGroup())}return i?(i=this.gobbleTokenProperty(i),this.runHook("after-token",i)):this.runHook("after-token",!1)}gobbleTokenProperty(t){this.gobbleSpaces();let r=this.code;for(;r===T.PERIOD_CODE||r===T.OBRACK_CODE||r===T.OPAREN_CODE||r===T.QUMARK_CODE;){let n;if(r===T.QUMARK_CODE){if(this.expr.charCodeAt(this.index+1)!==T.PERIOD_CODE)break;n=!0,this.index+=2,this.gobbleSpaces(),r=this.code}this.index++,r===T.OBRACK_CODE?(t={type:T.MEMBER_EXP,computed:!0,object:t,property:this.gobbleExpression()},t.property||this.throwError('Unexpected "'+this.char+'"'),this.gobbleSpaces(),r=this.code,r!==T.CBRACK_CODE&&this.throwError("Unclosed ["),this.index++):r===T.OPAREN_CODE?t={type:T.CALL_EXP,arguments:this.gobbleArguments(T.CPAREN_CODE),callee:t}:(r===T.PERIOD_CODE||n)&&(n&&this.index--,this.gobbleSpaces(),t={type:T.MEMBER_EXP,computed:!1,object:t,property:this.gobbleIdentifier()}),n&&(t.optional=!0),this.gobbleSpaces(),r=this.code}return t}gobbleNumericLiteral(){let t="",r,n;for(;T.isDecimalDigit(this.code);)t+=this.expr.charAt(this.index++);if(this.code===T.PERIOD_CODE)for(t+=this.expr.charAt(this.index++);T.isDecimalDigit(this.code);)t+=this.expr.charAt(this.index++);if(r=this.char,r==="e"||r==="E"){for(t+=this.expr.charAt(this.index++),r=this.char,(r==="+"||r==="-")&&(t+=this.expr.charAt(this.index++));T.isDecimalDigit(this.code);)t+=this.expr.charAt(this.index++);T.isDecimalDigit(this.expr.charCodeAt(this.index-1))||this.throwError("Expected exponent ("+t+this.char+")")}return n=this.code,T.isIdentifierStart(n)?this.throwError("Variable names cannot start with a number ("+t+this.char+")"):(n===T.PERIOD_CODE||t.length===1&&t.charCodeAt(0)===T.PERIOD_CODE)&&this.throwError("Unexpected period"),{type:T.LITERAL,value:parseFloat(t),raw:t}}gobbleStringLiteral(){let t="",r=this.index,n=this.expr.charAt(this.index++),i=!1;for(;this.index<this.expr.length;){let s=this.expr.charAt(this.index++);if(s===n){i=!0;break}else if(s==="\\")switch(s=this.expr.charAt(this.index++),s){case"n":t+=`
`;break;case"r":t+="\r";break;case"t":t+="	";break;case"b":t+="\b";break;case"f":t+="\f";break;case"v":t+="\v";break;default:t+=s}else t+=s}return i||this.throwError('Unclosed quote after "'+t+'"'),{type:T.LITERAL,value:t,raw:this.expr.substring(r,this.index)}}gobbleIdentifier(){let t=this.code,r=this.index;for(T.isIdentifierStart(t)?this.index++:this.throwError("Unexpected "+this.char);this.index<this.expr.length&&(t=this.code,T.isIdentifierPart(t));)this.index++;return{type:T.IDENTIFIER,name:this.expr.slice(r,this.index)}}gobbleArguments(t){let r=[],n=!1,i=0;for(;this.index<this.expr.length;){this.gobbleSpaces();let s=this.code;if(s===t){n=!0,this.index++,t===T.CPAREN_CODE&&i&&i>=r.length&&this.throwError("Unexpected token "+String.fromCharCode(t));break}else if(s===T.COMMA_CODE){if(this.index++,i++,i!==r.length){if(t===T.CPAREN_CODE)this.throwError("Unexpected token ,");else if(t===T.CBRACK_CODE)for(let o=r.length;o<i;o++)r.push(null)}}else if(r.length!==i&&i!==0)this.throwError("Expected comma");else{let o=this.gobbleExpression();(!o||o.type===T.COMPOUND)&&this.throwError("Expected comma"),r.push(o)}}return n||this.throwError("Expected "+String.fromCharCode(t)),r}gobbleGroup(){this.index++;let t=this.gobbleExpressions(T.CPAREN_CODE);if(this.code===T.CPAREN_CODE)return this.index++,t.length===1?t[0]:t.length?{type:T.SEQUENCE_EXP,expressions:t}:!1;this.throwError("Unclosed (")}gobbleArray(){return this.index++,{type:T.ARRAY_EXP,elements:this.gobbleArguments(T.CBRACK_CODE)}}},Ld=new Bd;Object.assign(Jt,{hooks:Ld,plugins:new Nd(Jt),COMPOUND:"Compound",SEQUENCE_EXP:"SequenceExpression",IDENTIFIER:"Identifier",MEMBER_EXP:"MemberExpression",LITERAL:"Literal",THIS_EXP:"ThisExpression",CALL_EXP:"CallExpression",UNARY_EXP:"UnaryExpression",BINARY_EXP:"BinaryExpression",ARRAY_EXP:"ArrayExpression",TAB_CODE:9,LF_CODE:10,CR_CODE:13,SPACE_CODE:32,PERIOD_CODE:46,COMMA_CODE:44,SQUOTE_CODE:39,DQUOTE_CODE:34,OPAREN_CODE:40,CPAREN_CODE:41,OBRACK_CODE:91,CBRACK_CODE:93,QUMARK_CODE:63,SEMCOL_CODE:59,COLON_CODE:58,unary_ops:{"-":1,"!":1,"~":1,"+":1},binary_ops:{"||":1,"??":1,"&&":2,"|":3,"^":4,"&":5,"==":6,"!=":6,"===":6,"!==":6,"<":7,">":7,"<=":7,">=":7,"<<":8,">>":8,">>>":8,"+":9,"-":9,"*":10,"/":10,"%":10,"**":11},right_associative:new Set(["**"]),additional_identifier_chars:new Set(["$","_"]),literals:{true:!0,false:!1,null:null},this_str:"this"});Jt.max_unop_len=Jt.getMaxKeyLen(Jt.unary_ops);Jt.max_binop_len=Jt.getMaxKeyLen(Jt.binary_ops);var Zr=e=>new Jt(e).parse(),Md=Object.getOwnPropertyNames(class{});Object.getOwnPropertyNames(Jt).filter(e=>!Md.includes(e)&&Zr[e]===void 0).forEach(e=>{Zr[e]=Jt[e]});Zr.Jsep=Jt;var Pd="ConditionalExpression",jd={name:"ternary",init(e){e.hooks.add("after-expression",function(t){if(t.node&&this.code===e.QUMARK_CODE){this.index++;let r=t.node,n=this.gobbleExpression();if(n||this.throwError("Expected expression"),this.gobbleSpaces(),this.code===e.COLON_CODE){this.index++;let i=this.gobbleExpression();if(i||this.throwError("Expected expression"),t.node={type:Pd,test:r,consequent:n,alternate:i},r.operator&&e.binary_ops[r.operator]<=.9){let s=r;for(;s.right.operator&&e.binary_ops[s.right.operator]<=.9;)s=s.right;t.node.test=s.right,s.right=t.node,t.node=r}}else this.throwError("Expected :")}})}};Zr.plugins.register(jd);var Lr=new Np({html:!1,breaks:!1,linkify:!1,typographer:!1,maxNesting:20}).use($p);Lr.inline.ruler.before("escape","kmd_math",(e,t)=>{let r=e.pos;if(e.src[r]!=="$"||/\s/.test(e.src[r+1]??" "))return!1;let n=e.src[r+1]==="$",i=n?"$$":"$",s=e.src.indexOf(i,r+i.length);if(s<r+i.length+1||s-r>4096||e.src[s-1]==="\\")return!1;if(!t){let o=e.push("kmd_math","",0);o.content=e.src.slice(r+i.length,s),o.meta={display:n}}return e.pos=s+i.length,!0});Lr.renderer.rules.kmd_math=(e,t)=>'<span class="ks-math-inline" data-display="'+(e[t].meta.display?"1":"0")+'">'+Lr.utils.escapeHtml(e[t].content)+"</span>";function Ko(e){let t=Ls.sanitize(e,{RETURN_DOM:!0,ALLOWED_TAGS:["p","br","h1","h2","h3","h4","h5","h6","strong","b","em","i","li","ol","ul","blockquote","pre","code","a","table","tr","td","th","thead","tbody","section","article"],ALLOWED_ATTR:["href"]});function r(n){if(n.nodeType===3)return n.textContent;let i=[...n.childNodes].map(r).join("");switch(n.localName){case"br":return`
`;case"p":case"section":case"article":return`

`+i+`

`;case"h1":case"h2":case"h3":case"h4":case"h5":case"h6":return`

`+"#".repeat(Number(n.localName[1]))+" "+i+`

`;case"strong":case"b":return"**"+i+"**";case"em":case"i":return"*"+i+"*";case"li":return`
`+(n.parentElement?.localName==="ol"?"1. ":"- ")+i;case"blockquote":return`
> `+i.trim().replace(/\n/g,`
> `)+`
`;case"a":return/^https?:\/\//i.test(n.getAttribute("href")??"")?"["+i+"]("+encodeURI(n.href).replace(/[()]/g,encodeURIComponent)+")":i;case"pre":{let s="~".repeat(Math.max(3,...(i.match(/~+/g)??[]).map(o=>o.length+1)));return`
`+s+`
`+i+`
`+s+`
`}case"tr":return[...n.children].map(s=>s.textContent).join(" | ")+`
`;default:return i}}return r(t).replace(/\n{3,}/g,`

`).trim()}var wi=Od.default;var zd=new TextEncoder,Ms=e=>zd.encode(e).byteLength,Ud=new Set(["image/png","image/jpeg","image/webp","image/svg+xml"]);function Ho(e,t){let{exchangeAssets:r,...n}=e,i=(l,u,c="error")=>t.push({path:l,message:u,severity:c});if(Ms(JSON.stringify(n))>1024*1024&&i("document","\u6587\u7AE0\u5185\u5BB9\u8D85\u8FC7 1 MiB\uFF0C\u8BF7\u62C6\u5206\u6216\u5355\u72EC\u4E0A\u4F20\u56FE\u7247"),e.minRendererVersion!==void 0&&(!Number.isInteger(e.minRendererVersion)||e.minRendererVersion<1)&&i("minRendererVersion","\u6700\u4F4E\u9605\u8BFB\u5668\u7248\u672C\u987B\u4E3A\u6B63\u6574\u6570"),e.minRendererVersion>1&&i("minRendererVersion","\u5F53\u524D\u9605\u8BFB\u5668\u5C06\u663E\u793A\u964D\u7EA7\u5185\u5BB9","warning"),r===void 0)return;if(!Array.isArray(r)||r.length>64){i("exchangeAssets","\u4EA4\u6362\u56FE\u7247\u6700\u591A 64 \u9879");return}let s=new Set(Array.isArray(e.assets)?e.assets.map(l=>typeof l=="string"?l:l?.id):[]),o=new Set,a=0;r.forEach((l,u)=>{let c="exchangeAssets["+u+"]";if(!l||typeof l!="object"){i(c,"\u56FE\u7247\u6761\u76EE\u9700\u8981\u5BF9\u8C61");return}if((typeof l.id!="string"||!/^[A-Za-z0-9_-]{1,100}$/.test(l.id)||o.has(l.id)||!s.has(l.id))&&i(c+".id","\u56FE\u7247 ID \u91CD\u590D\u3001\u65E0\u6548\u6216\u672A\u767B\u8BB0"),o.add(l.id),(typeof l.name!="string"||!l.name.trim()||l.name.length>140)&&i(c+".name","\u8BF7\u63D0\u4F9B 1\u2013140 \u5B57\u7B26\u7684\u6587\u4EF6\u540D"),Ud.has(l.mime)||i(c+".mime","\u4EC5\u5141\u8BB8 PNG\u3001JPEG\u3001WebP \u548C SVG \u56FE\u7247"),typeof l.data!="string"||!l.data.length||l.data.length>3*1024*1024||l.data.length%4||!/^[A-Za-z0-9+/]+={0,2}$/.test(l.data)){i(c+".data","\u56FE\u7247\u987B\u4E3A\u6709\u6548\u7684 Base64\uFF0C\u6700\u957F 3 MiB");return}a+=l.data.length/4*3-(l.data.endsWith("==")?2:l.data.endsWith("=")?1:0)}),a>2250*1024&&i("exchangeAssets","\u56FE\u7247\u4EA4\u6362\u5305\u8D85\u8FC7 2250 KiB\uFF0C\u8BF7\u538B\u7F29\u6216\u5355\u72EC\u4E0A\u4F20")}Zr.addBinaryOp("^",11,!0);var Ps={sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,atan2:Math.atan2,sqrt:Math.sqrt,abs:Math.abs,min:Math.min,max:Math.max,round:Math.round,floor:Math.floor,ceil:Math.ceil,exp:Math.exp,log:Math.log,pow:Math.pow},Zo={"+":(e,t)=>e+t,"-":(e,t)=>e-t,"*":(e,t)=>e*t,"/":(e,t)=>e/t,"%":(e,t)=>e%t,"^":(e,t)=>e**t,"**":(e,t)=>e**t,"<":(e,t)=>e<t,">":(e,t)=>e>t,"<=":(e,t)=>e<=t,">=":(e,t)=>e>=t,"==":(e,t)=>e===t,"!=":(e,t)=>e!==t,"===":(e,t)=>e===t,"!==":(e,t)=>e!==t},Go={"-":e=>-e,"+":e=>+e,"!":e=>!e};function Yo(e){if(typeof e=="number"||typeof e=="boolean")return{type:"Literal",value:e};if(typeof e!="string"||e.length>512)throw Error("\u8868\u8FBE\u5F0F\u6700\u591A 512 \u5B57\u7B26");return Zr(e)}function Ci(e,t){let r=0;function n(i,s){if(s>24||++r>128)throw Error("\u8868\u8FBE\u5F0F\u8FC7\u4E8E\u590D\u6742");let o=a=>n(a,s+1);switch(i.type){case"Literal":if(!(typeof i.value=="string"||typeof i.value=="boolean"||Number.isFinite(i.value)))break;return()=>i.value;case"Identifier":return t?.add(i.name),a=>{if(Object.hasOwn(a,i.name))return a[i.name];if(i.name==="pi")return Math.PI;if(i.name==="e")return Math.E;throw Error("\u672A\u5B9A\u4E49\u53C2\u6570 "+i.name)};case"UnaryExpression":{if(!Object.hasOwn(Go,i.operator))break;let a=o(i.argument);return l=>Go[i.operator](a(l))}case"BinaryExpression":{let a=o(i.left),l=o(i.right);if(i.operator==="&&")return u=>a(u)&&l(u);if(i.operator==="||")return u=>a(u)||l(u);if(!Object.hasOwn(Zo,i.operator))break;return u=>{let c=Zo[i.operator](a(u),l(u));if(typeof c=="string"&&c.length>2048)throw Error("\u8868\u8FBE\u5F0F\u7ED3\u679C\u8FC7\u957F");return c}}case"ConditionalExpression":{let a=o(i.test),l=o(i.consequent),u=o(i.alternate);return c=>a(c)?l(c):u(c)}case"CallExpression":{if(i.callee.type!=="Identifier"||!Object.hasOwn(Ps,i.callee.name)||i.arguments.length>8)break;let a=i.arguments.map(o);return l=>Ps[i.callee.name](...a.map(u=>u(l)))}}throw Error("\u4E0D\u652F\u6301\u7684\u8868\u8FBE\u5F0F\u8FD0\u7B97")}return n(e,0)}function js(e){let t=Yo(e),r=new Set;return Ci(t,r),{tree:t,reads:[...r].sort()}}function dn(e){return Ci(Yo(e))}function Xo(e){let t=typeof e=="string"&&/^\s*Math\.([a-z][a-z0-9]*)\s*\(/.exec(e);if(t&&Object.hasOwn(Ps,t[1]))return e.replace(/Math\./,"")}var Qo=new Set(["function","geometry","controls","interactive"]),Vd=/^[A-Za-z][A-Za-z0-9_]{0,31}$/,qd=new Set(["constructor","prototype","this","true","false","null"]),$d=(e,t)=>Object.prototype.hasOwnProperty.call(e,t);function fn(e,t,r,n){let i=new Error(r);throw i.diagnostic={code:e,field:t,message:r,...n&&{repair:n}},i}function Ei(e){let t=new Map,r=e.derived??{},n=Object.keys(r).sort();function i(h,g){(typeof h!="string"||!Vd.test(h)||qd.has(h))&&fn("signal.name",g,"\u8BF7\u4F7F\u7528\u53EF\u5F15\u7528\u7684\u53C2\u6570\u540D")}for(let[h,g]of(e.controls??[]).entries()){let m=["controls",h,"key"];i(g.key,m),t.has(g.key)&&fn("signal.duplicate",m,"\u63A7\u4EF6\u53C2\u6570\u91CD\u590D\uFF1A"+g.key),t.set(g.key,g.value)}for(let[h,g]of[["clock",e.clock?.min??0],["onSelect",""]]){let m=e[h]?.key;m!==void 0&&(i(m,[h,"key"]),t.has(m)||t.set(m,g))}for(let h of n)i(h,["derived",h]),t.has(h)&&fn("signal.duplicate",["derived",h],"\u6D3E\u751F\u91CF\u4E0E\u8F93\u5165\u91CD\u540D\uFF1A"+h);let s=new Set([...t.keys(),...n,"e","pi"]);function o(h,g){let m;try{m=js(h)}catch(C){let b=Xo(h),_;if(b!==void 0)try{js(b).reads.every(w=>s.has(w))&&(_={before:h,after:b})}catch{}fn("signal.expression",g,C.message,_)}let d=m.reads.filter(C=>!s.has(C));return d.length&&fn("signal.undefined",g,"\u672A\u58F0\u660E\u53C2\u6570\uFF1A"+d.join("\u3001")),m}let a=new Map,l=new Map(n.map(h=>[h,[]])),u=new Map,c=[];for(let h of n){let g=o(r[h],["derived",h]),m=g.reads.filter(d=>l.has(d));a.set(h,{key:h,...g}),u.set(h,m.length),m.length||c.push(h);for(let d of m)l.get(d).push(h)}for(let h=0;h<c.length;h++)for(let g of l.get(c[h])){let m=u.get(g)-1;u.set(g,m),m||c.push(g)}if(c.length!==n.length){let h=n.find(d=>u.get(d)>0),g=new Map;for(;!g.has(h);)g.set(h,g.size),h=a.get(h).reads.find(d=>u.get(d)>0);let m=[...g.keys()].slice(g.get(h)).concat(h);fn("signal.cycle",["derived",h],"\u6D3E\u751F\u91CF\u5FAA\u73AF\u5F15\u7528\uFF1A"+m.join(" \u2192 "))}return{irVersion:1,inputs:Array.from(t,([h,g])=>({key:h,value:g})),derived:c.map(h=>a.get(h)),outputs:(e.outputs??[]).map((h,g)=>({label:h.label,...o(h.expr,["outputs",g,"expr"])}))}}function el(e){if(e.irVersion!==1)throw Error("\u4E0D\u652F\u6301\u7684\u5B9E\u9A8C\u4E2D\u95F4\u8868\u793A\u7248\u672C");let t=o=>({...o,run:Ci(o.tree)}),r=e.derived.map(t),n=e.outputs.map(t),i,s;return(o={})=>{let a=Object.assign(Object.create(null),i),l=new Set,u=[],c=[],h=s?s.slice():[];for(let{key:m,value:d}of e.inputs){let C=$d(o,m)?o[m]:d;if(C&&typeof C=="object"&&C!==i?.[m]){let b=JSON.stringify(C);C=i&&b===JSON.stringify(i[m])?i[m]:JSON.parse(b,(_,w)=>w&&typeof w=="object"?Object.freeze(w):w)}(!i||!Object.is(C,i[m]))&&l.add(m),a[m]=C}let g=m=>!i||m.reads.some(d=>l.has(d));for(let m of r){if(!g(m))continue;let d=m.run(a);u.push(m.key),(!i||!Object.is(d,i[m.key]))&&l.add(m.key),a[m.key]=d}return n.forEach((m,d)=>{if(!g(m))return;let C=m.run(a);(!i||!Object.is(C,h[d]))&&c.push(d),h[d]=C}),i=Object.freeze(a),s=Object.freeze(h),{values:a,outputs:h,evaluated:u,changedOutputs:c}}}function tl(e){return typeof e!="number"?String(e):Number.isFinite(e)?String(Number(e.toPrecision(7))):"\u65E0\u5B9A\u4E49"}var sl=()=>globalThis.crypto?.randomUUID?.()??"k-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,12),Wd=e=>JSON.parse(JSON.stringify(e));function Jd(){let e=new Date().toISOString();return{protocolVersion:1,id:sl(),title:"",summary:"",cover:"",author:"",category:"",tags:[],collection:"",blocks:[],assets:[],metadata:{},references:[],releaseVersion:0,createdAt:e,updatedAt:e,minRendererVersion:1}}function Jn(e="markdown"){let t=Object.hasOwn(Jr,e)?Jr[e]:null;return{id:sl(),type:e,version:1,props:Wd(t?.defaults??{}),layout:{},theme:{},alt:$t[e]||"",fallback:$t[e]?Fr(e,t.defaults).join(`
`):"",assets:[]}}var nl=new Set(["markdown","svg","mermaid","math","code","sandbox"]),yr=e=>e!==null&&typeof e=="object"&&!Array.isArray(e);function zs(e,t,r,n){if(!e)return;let i=Array.isArray(t)?"array":t===null?"null":typeof t,s=[e.type].flat();if(e.type&&!s.includes(i)&&!(s.includes("integer")&&Number.isInteger(t))){n(r,"\u7C7B\u578B\u5E94\u4E3A "+s.join("/"));return}if(e.enum&&!e.enum.includes(t)&&n(r,"\u5141\u8BB8\u503C\uFF1A"+e.enum.join(" / ")),i==="string"&&(t.length<(e.minLength??0)||t.length>(e.maxLength??1e5)||e.pattern&&!new RegExp(e.pattern).test(t))&&n(r,"\u6587\u5B57\u957F\u5EA6\u6216\u683C\u5F0F\u4E0D\u7B26\u5408\u8981\u6C42"),i==="number"&&(!Number.isFinite(t)||t<(e.minimum??-1/0)||t>(e.maximum??1/0))&&n(r,"\u6570\u503C\u8D85\u51FA\u8303\u56F4"),i==="array"){if(t.length<(e.minItems??0)&&n(r,"\u9879\u76EE\u6570\u91CF\u4E0D\u8DB3"),t.length>(e.maxItems??2048)){n(r,"\u9879\u76EE\u6570\u91CF\u8D85\u9650");return}t.forEach((o,a)=>zs(e.items,o,r+"["+a+"]",n))}if(i==="object"){for(let o of e.required??[])Object.hasOwn(t,o)||n(r+"."+o,"\u7F3A\u5C11\u5B57\u6BB5");for(let[o,a]of Object.entries(t)){let l=Object.hasOwn(e.properties??{},o)?e.properties[o]:e.additionalProperties;l===!1&&n(r+"."+o,"\u672A\u77E5\u5B57\u6BB5"),l&&typeof l=="object"&&zs(l,a,r+"."+o,n)}}}function il(e,t){Ho(e,t);let r=new Set,n=0;function i(s,o,a,l){if(a>8||!Array.isArray(s)||s.length>512){t.push({path:o,message:"\u5185\u5BB9\u5757\u6DF1\u5EA6\u6216\u6570\u91CF\u8D85\u9650",severity:"error"});return}s.forEach((u,c)=>{let h=o+"["+c+"]",g=(d,C,b="error")=>t.push({path:d,message:C,severity:b,blockId:u?.id});if(++n>512){n===513&&g(h,"\u6587\u7AE0\u6700\u591A 512 \u4E2A\u5185\u5BB9\u5757");return}if(!yr(u)||typeof u.type!="string"||!yr(u.props)){g(h,"\u9700\u8981 type \u548C props \u5BF9\u8C61");return}if((typeof u.id!="string"||!u.id||r.has(u.id))&&g(h+".id","\u5185\u5BB9\u5757\u6807\u8BC6\u7F3A\u5931\u6216\u91CD\u590D"),r.add(u.id),!Object.hasOwn(Jr,u.type)||u.version!==1){g(h,"\u5F53\u524D\u9605\u8BFB\u5668\u4F7F\u7528\u8BE5\u7EC4\u4EF6\u7684\u964D\u7EA7\u8BF4\u660E","warning");return}let m=t.length;if(zs(Jr[u.type].schema,u.props,h+".props",g),Qo.has(u.type)&&m===t.length)try{Ei(u.props)}catch(d){let C=d.diagnostic;if(!C)throw d;let{field:b,..._}=C,w=b.map(k=>typeof k=="number"?"["+k+"]":"."+k).join("");t.push({..._,signalField:b,path:h+".props"+w,blockId:u.id,blockPath:[...l,c],severity:"error"})}if($t[u.type]&&m===t.length&&(!u.fallback||u.fallback===Fr(u.type,Jr[u.type].defaults).join(`
`))&&(u.fallback=Fr(u.type,u.props).join(`
`).slice(0,1e4)),$t[u.type]&&m===t.length){let d=u.props;if(u.type==="branching"){let _=function(w,k){if(k.has(w)||!C.has(w))return!1;if(b.has(w))return!0;let A=new Set(k);return A.add(w),C.get(w).choices.every(R=>_(R.to,A))?(b.add(w),!0):!1},C=new Map(d.nodes.map(w=>[w.id,w])),b=new Set;(!_(d.start,new Set)||C.size!==d.nodes.length||b.size!==C.size)&&g(h+".props.nodes","\u5206\u652F\u76EE\u6807\u65E0\u6548\u3001\u5FAA\u73AF\u6216\u4E0D\u53EF\u8FBE")}if(u.type==="unit-converter"&&![d.from,d.to].every(C=>Object.hasOwn(ln[d.dimension],C))&&g(h+".props","\u5355\u4F4D\u5FC5\u987B\u5C5E\u4E8E\u540C\u4E00\u91CF\u7EB2"),u.type==="order-practice"&&new Set(d.steps).size!==d.steps.length&&g(h+".props.steps","\u6392\u5E8F\u6B65\u9AA4\u9700\u53EF\u533A\u5206"),u.type==="linear-fit"&&new Set(d.points.map(C=>C.x)).size<2&&g(h+".props.points","\u81F3\u5C11\u9700\u8981\u4E24\u4E2A\u4E0D\u540C\u7684\u6A2A\u5750\u6807"),u.type==="parameter-sweep")try{if(d.from===d.to||!/^[\da-z+*/^%().,\s-]+$/i.test(d.expression))throw Error();dn(d.expression)({x:d.from})}catch{g(h+".props.expression","\u8BF7\u68C0\u67E5\u6570\u5B66\u8868\u8FBE\u5F0F\u3001\u81EA\u53D8\u91CF x \u4E0E\u626B\u63CF\u533A\u95F4")}}u.type==="mermaid"&&!Kd(u.props.source)&&g(h+".props.source","\u4E0D\u5141\u8BB8\u56FE\u8868\u914D\u7F6E\u3001\u5916\u90E8\u94FE\u63A5\u6216\u4EA4\u4E92\u6307\u4EE4"),["tabs","comparison","collapse","columns","cards","callout"].includes(u.type)&&Array.isArray(u.props.items)&&u.props.items.forEach((d,C)=>i(d?.blocks,h+".props.items["+C+"].blocks",a+1,[...l,c,"props","items",C,"blocks"]))})}i(e.blocks,"blocks",0,["blocks"])}function Kd(e){return typeof e=="string"&&e.length<=2e4&&e.split(`
`).length<=350&&!/(?:%%\s*\{|^\s*---|^\s*(?:click|classDef|style|linkStyle)\b|https?:\/\/|javascript\s*:|<\s*(?:iframe|img|script|style|a)\b|@\{\s*img\s*:)/im.test(e)}function Hd(e){let t=/^\s*(`{3,}|~{3,})([^\n]*)\n([\s\S]*?)\n\1\s*$/.exec(e);if(!t)return null;let r=t[2].trim().split(/\s+/)[0].toLowerCase();return["json","kmd","markdown","md"].includes(r)||!r&&t[3].trimStart().startsWith("{")?t[3]:null}function al(e,t=""){let r=String(e??"").replace(/^\uFEFF/,""),n=Hd(r)??r,i=n.trim(),s=Jd(),o=[],a=(c,h=1,g="source",m="error")=>o.push({line:h,path:g,message:c,severity:m}),l=(c,h)=>{let g=Jn(c);return g.props=h,$t[c]&&(g.fallback=""),s.blocks.push(g),g};function u(c,h,g,m=!1){try{let d=JSON.parse(h);if(!yr(d))throw Error("\u9700\u8981 JSON \u5BF9\u8C61");if(m){if(!yr(d.props)||!d.type)throw Error("\u9700\u8981\u7EC4\u4EF6\u7C7B\u578B\u548C props");s.blocks.push(d)}else l(c,d)}catch(d){a(d.message+"\uFF1B\u6E90\u6587\u672C\u5DF2\u4FDD\u7559",g,c),l("code",{language:"json",source:h})}}try{if(n.length>4194304||Ms(n)>4194304)throw Error("\u8F93\u5165\u6587\u4EF6\u6700\u591A 4 MiB");if(/\.json$/i.test(t)||i.startsWith("{")){let c=JSON.parse(i);if(Array.isArray(c.blocks))s={...s,...c},(!Object.hasOwn(c,"protocolVersion")||c.protocolVersion===0)&&(s.protocolVersion=1,s.blocks=c.blocks.map(h=>({...Jn(h.type??"markdown"),...h,props:h.props??{source:h.source??h.text??""}})),a("\u5DF2\u5C06\u65E7\u7248\u5185\u5BB9\u8FC1\u79FB\u81F3 KMD 1",1,"protocolVersion","warning"));else if(c.type&&yr(c.props))s.blocks.push({...Jn(c.type),...c});else if(Array.isArray(c.columns)&&Array.isArray(c.rows))l("data-table",c);else if(Array.isArray(c.series))l("chart",c);else throw Error("JSON \u9700\u5305\u542B blocks\u3001\u7EC4\u4EF6 props\u3001\u56FE\u8868 series \u6216\u6570\u636E\u8868\u5217\u548C\u884C")}else if(/\.svg$/i.test(t)||/^(?:<\?xml[^>]*>\s*)?<svg\b/i.test(i))l("svg",{source:i});else if(/\.csv$/i.test(t)){let c=wi.parse(i,{skipEmptyLines:!0});c.errors.length&&a(c.errors[0].message,(c.errors[0].row??0)+1),l("data-table",{columns:c.data[0]??[],rows:c.data.slice(1)})}else if(/\.html?$/i.test(t)||/^(?:<!doctype\b|<html\b|<article\b|<p[\s>])/i.test(i))l("markdown",{source:Ko(i)});else if(/^(?:flowchart|sequenceDiagram|graph\s|stateDiagram|classDiagram|erDiagram|mindmap|gantt|architecture-beta)\b/.test(i))l("mermaid",{source:i});else{let c=n.split(/\r?\n/),h=Lr.parse(n,{}),g=0,m=new Map,d=null,C=b=>{let _=c.slice(g,b).join(`
`).trim();if(_){let w=l("markdown",{source:_});m.set(w.id,g+1)}};for(let b of h){if(b.type!=="fence"||b.level!==0)continue;let _=b.info.trim(),w=_.startsWith("kmd:")?_.slice(4):_;if(!Object.hasOwn(Jr,w)&&!["kmd-document","kmd-block","kmd-header"].includes(_)&&!_.startsWith("kmd:"))continue;C(b.map[0]);let k=b.map[0]+1,A=b.content.replace(/\n$/,"");if(_==="kmd-document"){let R=JSON.parse(A);if(!yr(R)||Object.hasOwn(R,"blocks"))throw Error("\u6587\u6863\u5934\u683C\u5F0F\u9519\u8BEF");s={...s,...R,blocks:s.blocks}}else if(_==="kmd-header")try{let R=JSON.parse(A);if(!yr(R)||typeof R.type!="string"||!yr(R.props))throw Error("\u7EC4\u4EF6\u5934\u9700\u542B type \u548C props");d&&a("\u7EC4\u4EF6\u5934\u7F3A\u5C11\u540E\u7EED\u5185\u5BB9",d.line,"kmd-header"),d={block:R,line:k}}catch(R){a(R.message,k+1,"kmd-header"),l("code",{language:"json",source:A})}else if(d&&_==="kmd:"+d.block.type){let R=d.block;d=null;try{let S=nl.has(w)?{...R.props,source:A}:JSON.parse(A);if(!yr(S))throw Error("\u9700\u8981 JSON \u53C2\u6570");s.blocks.push({...R,props:S})}catch(S){a(S.message,k+1,w),l("code",{language:"json",source:A})}}else _==="kmd-block"?u(w,A,k+1,!0):nl.has(w)?l(w,{source:A}):u(w,A,k+1);s.blocks.length&&m.set(s.blocks.at(-1).id,k),g=b.map[1]}if(C(c.length),d&&a("\u7EC4\u4EF6\u5934\u7F3A\u5C11\u540E\u7EED\u5185\u5BB9",d.line,"kmd-header"),!s.title){let b=h.findIndex(_=>_.type==="heading_open"&&_.tag==="h1");b>=0&&(s.title=h[b+1].content)}return il(s,o),o.forEach(b=>{!b.line&&m.has(b.blockId)&&(b.line=m.get(b.blockId))}),s.protocolVersion!==1&&a("\u5F53\u524D\u9605\u8BFB\u5668\u53EA\u8BA4\u8BC6 KMD 1",1,"protocolVersion","warning"),{document:s,issues:o}}il(s,o),s.protocolVersion!==1&&a("\u5F53\u524D\u9605\u8BFB\u5668\u53EA\u8BA4\u8BC6 KMD 1",1,"protocolVersion","warning")}catch(c){a(c.message),!s.blocks.length&&n.length<=1048576&&l("code",{language:"text",source:n})}return{document:s,issues:o}}var Us="http://www.w3.org/2000/svg";function N(e,t,r){let n=document.createElement(e);return t!==void 0&&(n.textContent=String(t)),r&&(n.className=r),n}function Tt(e,t={}){let r=document.createElementNS(Us,e);for(let[n,i]of Object.entries(t))i!==void 0&&r.setAttribute(n,String(i));return r}function De(e,t){let r=N("button",e);return r.type="button",r.addEventListener("click",t),r}var ol=new WeakMap;function Kn(e,t,r){return document.createComment("offline")}function Hn(e,t,r){let n=URL.createObjectURL(e instanceof Blob?e:new Blob([e],{type:r})),i=N("a");i.href=n,i.download=t,i.click(),setTimeout(()=>URL.revokeObjectURL(n),1e3)}var Zd=e=>new XMLSerializer().serializeToString(e);function ul(e,t){let r=t.layout||{},n=t.theme||{};["reading","full"].includes(r.width)&&(e.dataset.width=r.width),["start","center","end"].includes(r.align)&&(e.dataset.align=r.align),["compact","normal","spacious"].includes(r.spacing)&&(e.dataset.spacing=r.spacing),["text","accent","muted","danger"].includes(n.diagramInk)&&(e.dataset.ink=n.diagramInk),n.diagramBackground==="surface"&&(e.dataset.diagramBackground="surface")}var Gd=new Set("svg g defs title desc path rect circle ellipse line polyline polygon text tspan marker linearGradient radialGradient stop clipPath".split(" ")),Yd=new Set("viewBox width height x y x1 y1 x2 y2 cx cy r rx ry fx fy d points transform fill fill-opacity fill-rule stroke stroke-width stroke-opacity stroke-linecap stroke-linejoin stroke-dasharray stroke-dashoffset opacity color font-size font-family font-weight text-anchor dominant-baseline dx dy offset stop-color stop-opacity gradientUnits gradientTransform markerWidth markerHeight refX refY orient marker-start marker-end marker-mid clip-path preserveAspectRatio id".split(" ")),Xd=new Set(["fill","stroke","color","stop-color"]),Qd=new Set(["marker-start","marker-end","marker-mid","clip-path"]),ll=/^url\(#[A-Za-z_][\w.-]{0,63}\)$/;function xr(e,t="currentColor"){return typeof e=="string"&&/^(?:#[0-9a-f]{3,8}|[a-z]{1,24}|(?:rgb|hsl)a?\([0-9., %+-]{1,70}\))$/i.test(e)?e:t}function Vs(e){if(typeof e!="string"||e.length>65536||/<!DOCTYPE|<!ENTITY/i.test(e))throw Error("SVG \u8FC7\u5927\u6216\u6587\u6863\u58F0\u660E\u4E0D\u53D7\u652F\u6301");let t=new DOMParser().parseFromString(e,"image/svg+xml").documentElement;if(t.localName!=="svg"||t.namespaceURI&&t.namespaceURI!==Us)throw Error("SVG XML \u683C\u5F0F\u9519\u8BEF");let r=0;function n(s,o){if(++r>1e3||o>24)throw Error("SVG \u56FE\u5143\u6570\u91CF\u6216\u5D4C\u5957\u8D85\u9650");if(s.nodeType===3)return document.createTextNode(s.textContent);if(s.nodeType!==1||!Gd.has(s.localName)||s.namespaceURI&&s.namespaceURI!==Us)return null;let a=Tt(s.localName);for(let l of s.attributes){let u=l.name,c=l.value.trim();if(!(!Yd.has(u)||c.length>(u==="d"||u==="points"?12e3:256))){if(Xd.has(u)){(xr(c,"")||ll.test(c))&&a.setAttribute(u,c);continue}if(Qd.has(u)){ll.test(c)&&a.setAttribute(u,c);continue}if(u==="id"){/^[A-Za-z_][\w.-]{0,63}$/.test(c)&&a.setAttribute(u,c);continue}!/^[\w .,()%+\-]*$/.test(c)||/url|expression|var\(/i.test(c)||a.setAttribute(u,c)}}for(let l of s.childNodes){let u=n(l,o+1);u&&a.append(u)}return a}let i=n(t,0);if(!i.hasAttribute("viewBox")){let s=parseFloat(i.getAttribute("width")),o=parseFloat(i.getAttribute("height"));i.setAttribute("viewBox","0 0 "+(s>0?Math.min(8192,s):640)+" "+(o>0?Math.min(8192,o):360))}return i}function ef(e,t){let r=N("img");return r.alt=t||"\u77E5\u8BC6\u56FE\u5F62",r.loading="lazy",r.decoding="async",r.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(e),r}async function tf(e){let t=ef(e,"");t.loading="eager",await t.decode();let r=Math.min(2,4096/Math.max(t.naturalWidth,t.naturalHeight,1)),n=N("canvas");n.width=Math.max(1,Math.round(t.naturalWidth*r)),n.height=Math.max(1,Math.round(t.naturalHeight*r)),n.getContext("2d").drawImage(t,0,0,n.width,n.height),n.toBlob(i=>{i&&Hn(i,"\u77E5\u8BC6\u56FE\u5F62.png")})}function qs(e,t,r,{sanitized:n=!1}={}){let i=n?null:Vs(t),s=N("div",void 0,"ks-figure"),o=N("div",void 0,"ks-pan"),a=N("img");a.alt=r||"\u77E5\u8BC6\u56FE\u5F62",a.loading="lazy",a.decoding="async";let l;function u(){if(n)l=t;else{let d=i.cloneNode(!0),C=getComputedStyle(e),b=xr(C.getPropertyValue("--ks-diagram-ink").trim(),xr(C.color,"#29342f"));if(d.hasAttribute("color")||d.setAttribute("color",b),d.hasAttribute("fill")||d.setAttribute("fill","currentColor"),e.closest('[data-diagram-background="surface"]')){let _=d.getAttribute("viewBox").trim().split(/[\s,]+/).map(Number);if(_.length===4&&_.every(Number.isFinite)){let[w,k,A,R]=_;d.prepend(Tt("rect",{x:w,y:k,width:A,height:R,fill:xr(C.getPropertyValue("--surface").trim(),"white")}))}}l=Zd(d)}a.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(l)}n||(a.className="ks-themed-diagram",a.addEventListener("ks-theme",u)),u();let c=N("div",void 0,"ks-figure-tools"),h=1;function g(d){h=Math.max(.5,Math.min(h*d,4)),a.style.width=100*h+"%"}c.append(De("\u2212",()=>g(.8)),De("\uFF0B",()=>g(1.25)),De("\u5168\u5C4F",()=>{document.fullscreenElement?document.exitFullscreen():s.requestFullscreen?.().catch(()=>{})}),Kn(e,"SVG",()=>Hn(l,"\u77E5\u8BC6\u56FE\u5F62.svg","image/svg+xml")),Kn(e,"PNG",()=>tf(l))),c.children[0].setAttribute("aria-label","\u7F29\u5C0F\u56FE\u5F62"),c.children[1].setAttribute("aria-label","\u653E\u5927\u56FE\u5F62");let m=N("output");o.append(a),s.append(o,c,m),e.append(s)}function $s(e){return Ls.sanitize(e,{RETURN_DOM_FRAGMENT:!0,ALLOWED_TAGS:["p","h1","h2","h3","h4","h5","h6","strong","em","s","blockquote","hr","ul","ol","li","table","thead","tbody","tr","th","td","pre","code","a","sup","br","span","section","img"],ALLOWED_ATTR:["href","class","alt","title","id","data-display","start"],ADD_DATA_URI_TAGS:[],ALLOW_DATA_ATTR:!1,SANITIZE_NAMED_PROPS:!0})}async function Ri(e,t){if(e==="echarts.js"&&t==="echarts"&&globalThis.echarts)return globalThis.echarts;throw Error("\u79BB\u7EBF\u73AF\u5883\u4E0D\u52A0\u8F7D\u5916\u90E8\u811A\u672C")}var Di=new Map;function cl(){let e=[];return{closed:!1,add(t){this.closed?t():e.push(t)},close(){this.closed=!0,e.reverse().forEach(t=>{try{t()}catch{}})}}}function hl(e){let t=e.clock;if(!t?.key)return null;let r=t.min??0,{max:n,step:i,key:s}=t;return![r,n,i].every(Number.isFinite)||n<=r||i<=0?null:{min:r,max:n,step:i,key:s,ms:Math.max(40,Math.min(3e3,Number(t.ms)||100))}}function Si(e,t,r=1){let n=Number(t)+e.step*r;return Math.min(e.max,Math.max(e.min,Number(n.toPrecision(13))))}function pl(e,t,r,n=!1){if(!e||!t||e.length!==t.length||t.length>48)return[];let s=new Set(e).size===e.length&&new Set(t).size===t.length&&t.every(o=>e.includes(o));return t.map((o,a)=>({changed:e[a]!==o,from:!n&&r>=180&&s?e.indexOf(o):a,duration:n||r<120?0:Math.min(390,Math.round(r*.55))}))}function Gr(e,t){let r=N("div",void 0,"ks-toolbar"),n=N("input");n.type="search",n.placeholder="\u7B5B\u9009\u6570\u636E",n.setAttribute("aria-label","\u7B5B\u9009\u6570\u636E");let i=N("div",void 0,"ks-table-wrap"),s=N("table"),o=s.createTHead().insertRow(),a=s.createTBody(),l=-1,u=!0,c=[],h=0,g=t.columns.slice(0,64),m=t.rows.slice(0,2e3),d=N("div",void 0,"ks-toolbar"),C=N("output"),b=De("\u4E0A\u4E00\u9875",()=>{h--,w()}),_=De("\u4E0B\u4E00\u9875",()=>{h++,w()});d.append(b,C,_);function w(){let A=e.closest('[data-export="true"]')?2e3:50,R=Math.max(1,Math.ceil(c.length/A));h=Math.max(0,Math.min(R-1,h)),b.disabled=!h,_.disabled=h>=R-1,C.textContent=h+1+" / "+R+" \xB7 "+c.length+" \u884C",d.hidden=R===1,a.replaceChildren();for(let S of c.slice(h*A,(h+1)*A)){let O=a.insertRow();for(let v=0;v<g.length;v++)O.append(N("td",S[v]??""))}}function k(){let A=n.value.trim().toLowerCase();c=m.filter(R=>R.some(S=>String(S).toLowerCase().includes(A))),l>=0&&c.sort((R,S)=>String(R[l]??"").localeCompare(String(S[l]??""),"zh",{numeric:!0})*(u?1:-1)),h=0,w()}return g.forEach((A,R)=>{let S=N("th");S.scope="col",S.append(De(A,()=>{u=l===R?!u:!0,l=R;for(let O of o.cells)O.removeAttribute("aria-sort");S.setAttribute("aria-sort",u?"ascending":"descending"),k()})),o.append(S)}),n.oninput=k,r.append(n,Kn(e,"\u4E0B\u8F7D CSV",()=>Hn("\uFEFF"+wi.unparse([g,...c],{escapeFormulae:!0}),"\u6570\u636E.csv","text/csv;charset=utf-8"))),i.append(s),e.append(r,i,d),t.source&&e.append(N("small",t.source)),k(),{setRows(A){m=A.slice(0,2e3),k()}}}var rf=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;function Fi(e){if(typeof e=="string"&&rf.test(e.trim())){let t=Number(e);if(t===0&&/[1-9]/.test(e.split(/e/i)[0]))return null;e=t}return Number.isFinite(e)?e||0:null}function dl(e,t){return e.slice(0,2e3).map(r=>{if(t==="scatter"||t==="boxplot"||t==="heatmap"&&Array.isArray(r)){let i={scatter:2,boxplot:5,heatmap:3}[t];if(!Array.isArray(r)||(t==="scatter"?r.length<i:r.length!==i))return null;let s=r.map(Fi);return s.includes(null)||t==="boxplot"&&s.some((o,a)=>a&&o<s[a-1])?null:s}let n=Fi(r);return t==="pie"&&n<0?null:n})}function Zn(e,t){let r=getComputedStyle(t),n=r.color,i=r.getPropertyValue("--surface").trim()||"#fff",s=(e.labels??[]).slice(0,512).map(String),o=["#2f6b4f","#b86b3d","#4e7fa8","#8b6aa8","#c39b3a","#4a8c8c","#a95656","#6b7f45"],a=!["radar","graph","sankey","pie","heatmap"].includes(e.kind),l=(document.documentElement.dataset.theme||document.documentElement.dataset.appearance)==="dark",u={animation:!1,color:o,textStyle:{color:n,fontFamily:r.fontFamily},aria:{enabled:!0},tooltip:{trigger:a?"axis":"item",renderMode:"richText",confine:!0,borderWidth:1,borderColor:l?"rgba(190,215,199,.28)":"rgba(31,100,72,.18)",backgroundColor:l?"rgba(20,30,24,.97)":"rgba(255,252,246,.97)",textStyle:{color:l?"#eef5ef":"#1c2629",fontFamily:r.fontFamily},axisPointer:{type:a?"shadow":"line",lineStyle:{color:n,opacity:.35}}},legend:{show:["radar","graph","sankey"].includes(e.kind),type:"scroll",top:0,textStyle:{color:n}},grid:{left:46,right:20,top:34,bottom:a&&s.length>12?64:38,containLabel:!0},series:[]},c={type:"category",data:s,name:e.xLabel??"",axisLabel:{color:n,hideOverlap:!0,interval:"auto",width:110,overflow:"truncate"},axisLine:{lineStyle:{color:n,opacity:.35}},axisTick:{show:!1}},h={type:"value",name:e.yLabel??"",axisLabel:{color:n},splitLine:{lineStyle:{color:n,opacity:.1}}},g=e.series.slice(0,32).map(m=>({name:String(m.name),values:dl(m.values,e.kind)}));if(e.kind==="radar")u.radar={indicator:s.map((m,d)=>{let C=g.map(w=>w.values[d]).filter(Number.isFinite),b=Math.min(0,...C),_=Math.max(0,...C);return{name:m,min:b,max:_||(b?0:1)}}),axisName:{color:n},splitLine:{lineStyle:{color:n,opacity:.18}},splitArea:{areaStyle:{color:["transparent","rgba(47,107,79,.035)"]}}},u.series=[{type:"radar",data:g.filter(m=>s.every((d,C)=>Number.isFinite(m.values[C]))).map(m=>({name:m.name,value:m.values})),lineStyle:{width:2},areaStyle:{opacity:.12}}];else if(e.kind==="graph"||e.kind==="sankey")u.series=[{type:e.kind,layout:e.kind==="graph"?"circular":void 0,roam:e.kind==="graph",data:(e.nodes??s).map(m=>({name:String(m?.name??m)})),links:(e.links??[]).flatMap(m=>{let d=Object.hasOwn(m,"value")?Fi(m.value):1;return d===null||e.kind==="sankey"&&d<0?[]:[{source:m.source,target:m.target,value:d}]}),...e.kind==="graph"?{edgeSymbol:["none","arrow"]}:{},label:{show:!0,color:n},lineStyle:{color:"source",curveness:.12,opacity:.45},emphasis:{focus:"adjacency"}}];else if(e.kind==="pie")u.series=g.slice(0,1).map(m=>({type:"pie",name:m.name,radius:["26%","68%"],center:["50%","47%"],avoidLabelOverlap:!0,itemStyle:{borderColor:i,borderWidth:2,borderRadius:4},stillShowZeroSum:!1,data:m.values.flatMap((d,C)=>d===null?[]:[{name:s[C]??String(C+1),value:d}]),label:{color:n,formatter:`{b}
{d}%`},labelLine:{lineStyle:{color:n,opacity:.35}}}));else if(e.kind==="heatmap"){let m=g.flatMap((C,b)=>C.values.flatMap((_,w)=>_===null?[]:[Array.isArray(_)?_:[w,b,_]])),d=m.map(C=>C[2]);u.xAxis=c,u.yAxis={type:"category",data:g.map(C=>C.name),axisLabel:{color:n}},u.visualMap={min:d.length?Math.min(...d):0,max:d.length?Math.max(...d):1,calculable:!0,orient:"horizontal",bottom:0,textStyle:{color:n},inRange:{color:["#eef5ef","#9cc6a8","#2f6b4f"]}},u.series=[{type:"heatmap",data:m,itemStyle:{borderColor:i,borderWidth:2},emphasis:{itemStyle:{shadowBlur:8,shadowColor:"rgba(27,52,37,.25)"}}}]}else if(u.xAxis=e.kind==="scatter"?{...h,name:e.xLabel??""}:c,u.yAxis=h,s.length>12&&(u.dataZoom=[{type:"inside",filterMode:"none",zoomOnMouseWheel:"ctrl",moveOnMouseMove:"shift"},{type:"slider",height:14,bottom:4,borderColor:"transparent"}]),u.series=g.map((m,d)=>{let C={area:"line",histogram:"bar"}[e.kind]??e.kind,b=o[d%o.length];return{type:C,name:m.name,data:m.values,...C==="line"?{connectNulls:!1}:{},itemStyle:{color:b,borderRadius:C==="bar"?[6,6,0,0]:0},lineStyle:{width:2.5,color:b},symbol:"circle",symbolSize:7,showSymbol:s.length<=18,emphasis:{focus:"series",itemStyle:{shadowBlur:10,shadowColor:"rgba(27,52,37,.22)"}},...C==="bar"?{barMaxWidth:42,barCategoryGap:"28%"}:{},...e.kind==="area"?{areaStyle:{color:b,opacity:.12}}:{}}}),e.kind==="histogram"){let m=g.flatMap(w=>w.values).filter(Number.isFinite),d=m.length?Math.min(...m):0,C=m.length?Math.max(...m):1,b=d===C?1:Math.min(32,Math.ceil(Math.sqrt(m.length))),_=Array.from({length:b},(w,k)=>d<0&&C>0?d*(1-k/b)+C*(k/b):d+(C-d)*(k/b));c.data=_.map(String),u.series=g.map(w=>{let k=Array(b).fill(0);for(let A of w.values)if(Number.isFinite(A)){let R=_.findIndex(S=>S>A);k[R<0?b-1:R-1]++}return{name:w.name,type:"bar",data:k,barGap:"0%",barCategoryGap:"0%"}})}return u}function Ws(e){let t=N("dl",void 0,"ks-chart-metric");for(let r of e.series){let n=N("div",void 0,"ks-metric-item"),i=r.values.map(s=>Fi(s)!==null?String(s):s==null||typeof s=="string"&&!s.trim()?"\u7F3A\u5931":"\u65E0\u6548\u6570\u636E");n.append(N("dt",r.name),N("dd",i.join(" / "))),t.append(n)}return t}async function fl(e,t,r){if(t.kind==="metric")return e.append(Ws(t));let n=N("div",void 0,"ks-chart");n.style.height="clamp(280px, 34vw, 420px)",n.setAttribute("role","img"),n.setAttribute("aria-label",(t.yLabel||"\u6570\u636E\u56FE\u8868")+" "+(t.kind||"")),e.append(n);let i=await Ri("echarts.js","echarts");if(r.closed)return;let s=i.init(n,null,{renderer:"svg"});r.add(()=>s.dispose()),s.setOption(Zn(t,e));let o=new ResizeObserver(()=>{n.clientWidth&&s.resize()});o.observe(n),r.add(()=>o.disconnect());let a=N("div",void 0,"ks-chart-controls");e.insertBefore(a,n);let l=N("p",void 0,"ks-chart-empty");l.hidden=!0,e.insertBefore(l,n);let u=N("details",void 0,"ks-chart-data"),c=t.kind==="graph"||t.kind==="sankey";u.append(N("summary",c?"\u67E5\u770B\u8282\u70B9\u4E0E\u8FDE\u63A5\u6570\u636E":"\u67E5\u770B\u56FE\u8868\u6570\u636E")),c&&t.links?.some(_=>!Object.hasOwn(_,"value"))&&e.append(N("small","\u672A\u6307\u5B9A\u6743\u91CD\u7684\u8FDE\u63A5\u6309 1 \u7ED8\u5236\u3002"));let h=t,g,m=()=>h.series.flatMap(_=>_.values.map((w,k)=>[_.name,h.labels?.[k]??k+1,Array.isArray(w)?w.join(", "):w]));if(u.ontoggle=()=>{if(!(g||!u.open))if(c){let _=(t.nodes??t.labels??[]).map(k=>[k?.name??k]);Gr(u,{columns:["\u8282\u70B9"],rows:_});let w=(t.links??[]).map(k=>[k.source,k.target,Object.hasOwn(k,"value")?k.value??"\u7F3A\u5931":"\u672A\u6307\u5B9A"]);g=Gr(u,{columns:["\u8D77\u70B9","\u7EC8\u70B9","\u6743\u91CD"],rows:w})}else g=Gr(u,{columns:["\u7CFB\u5217","\u7C7B\u522B","\u6570\u503C"],rows:m()})},["bar","line","area","pie","boxplot"].includes(t.kind)&&t.labels?.length){let S=function(){if(!h.labels.length){l.hidden=!1,l.textContent="\u6CA1\u6709\u5339\u914D\u7684\u7C7B\u522B\uFF0C\u6E05\u9664\u7B5B\u9009\u540E\u91CD\u8BD5\u3002";return}let y=[...R.values()].some(E=>E.checked);l.hidden=y,l.textContent="\u6240\u6709\u7CFB\u5217\u5DF2\u9690\u85CF\uFF0C\u52FE\u9009\u4E0A\u65B9\u56FE\u4F8B\u6062\u590D\u663E\u793A\u3002"},v=function(){let y=w.value.trim().toLocaleLowerCase(),E=t.labels.map((V,he)=>he).filter(V=>String(t.labels[V]).toLocaleLowerCase().includes(y));k.value!=="original"&&E.sort((V,he)=>{let ke=O[V]??null,je=O[he]??null;return ke===null||je===null?(ke===null)-(je===null):(ke-je)*(k.value==="asc"?1:-1)}),h={...t,labels:E.map(V=>t.labels[V]),series:t.series.map(V=>({...V,values:E.map(he=>V.values[he])}))};let B=s.getOption().legend?.[0]?.selected,P=Zn(h,e);P.legend.selected=B,s.setOption(P,!0),S(),g?.setRows(m())},_=N("div",void 0,"ks-chart-filter"),w=N("input"),k=N("select");w.type="search",w.placeholder="\u6309\u7C7B\u522B\u7B5B\u9009",w.setAttribute("aria-label","\u6309\u56FE\u8868\u7C7B\u522B\u7B5B\u9009"),k.setAttribute("aria-label","\u6309\u7B2C\u4E00\u7EC4\u6570\u503C\u6392\u5E8F");for(let[y,E]of[["original","\u539F\u59CB\u987A\u5E8F"],["asc","\u5347\u5E8F"],["desc","\u964D\u5E8F"]]){let B=N("option",E);B.value=y,k.append(B)}_.append(w,k);let A=De("\u91CD\u7F6E",()=>{w.value="",k.value="original";for(let y of R.values())y.checked=!0;h=t,s.setOption(Zn(t,e),!0),l.hidden=!0,g?.setRows(m())});_.append(A),a.append(_);let R=new Map;for(let y of t.kind==="pie"?t.labels:t.series.map(E=>E.name)){let E=N("label",void 0,"ks-chart-legend-toggle"),B=N("input");B.type="checkbox",B.checked=!0,B.setAttribute("aria-label","\u663E\u793A "+y),B.onchange=()=>{s.dispatchAction({type:B.checked?"legendSelect":"legendUnSelect",name:y}),S()},R.set(y,B),E.append(B,document.createTextNode(y)),a.append(E)}s.on("legendselectchanged",y=>{for(let[E,B]of R)B.checked=y.selected[E]!==!1;S()});let O=dl(t.series[0]?.values??[],t.kind).map(y=>Array.isArray(y)?y[2]:y);w.oninput=k.onchange=v}let d=()=>n.getRootNode().fullscreenElement,C=De("\u5168\u5C4F",()=>{d()?document.exitFullscreen():n.requestFullscreen?.().catch(()=>{})},"","preview");a.append(C);let b=()=>{C.textContent=d()===n?"\u9000\u51FA\u5168\u5C4F":"\u5168\u5C4F",setTimeout(()=>n.clientWidth&&s.resize(),30)};document.addEventListener("fullscreenchange",b),r.add(()=>{document.removeEventListener("fullscreenchange",b),d()===n&&document.exitFullscreen().catch(()=>{})}),e.append(u,Kn(e,"\u4E0B\u8F7D\u56FE\u8868",()=>Hn(s.renderToSVGString(),"\u56FE\u8868.svg","image/svg+xml"))),t.source&&e.append(N("small",t.source))}function Ti(e,t,r){if(!Number.isInteger(e)||e<0||e>=t.length)throw Error(r+" \u8D85\u51FA\u6559\u5B66\u8868\u683C\u7684\u5217\u8303\u56F4");return e}function ml(e){if(!e?.join)return e;let t=e.join,r=Ti(t.leftColumn,e.columns,"\u5DE6\u8868\u8FDE\u63A5\u5217"),n=Ti(t.rightColumn,t.columns,"\u53F3\u8868\u8FDE\u63A5\u5217"),i=[...e.columns,...t.columns.filter((a,l)=>l!==n)];if(i.length>64)throw Error("\u8FDE\u63A5\u540E\u7684\u8868\u683C\u6700\u591A 64 \u5217");let s=new Map;for(let a of t.rows){let l=a[n];l!=null&&(s.has(l)||s.set(l,[]),s.get(l).push(t.columns.flatMap((u,c)=>c===n?[]:[a[c]??null])))}let o=[];for(let a of e.rows){let l=a[r];if(l!=null)for(let u of s.get(l)??[]){if(o.length===2e3)throw Error("\u8FDE\u63A5\u7ED3\u679C\u8D85\u8FC7 2000 \u884C\uFF0C\u8BF7\u7F29\u5C0F\u6570\u636E\u96C6");o.push([...e.columns.map((c,h)=>a[h]??null),...u])}}return{...e,columns:i,rows:o}}function gl(e,t,r){if(!t)throw Error("\u7EDF\u8BA1\u56FE\u9700\u8981\u5B9E\u9A8C\u5185\u7684\u6570\u636E\u8868");let{groupColumn:n,operation:i,valueColumn:s}=e.aggregate,o=Ti(n,t.columns,"\u5206\u7EC4\u5217");if(i!=="count"&&i!=="sum")throw Error("\u7EDF\u8BA1\u652F\u6301 count \u6216 sum");i==="sum"&&Ti(s,t.columns,"\u6C42\u548C\u5217");let a=new Map;for(let l of r){let u=l[o]??null,c=i==="count"?1:l[s]??0;if(typeof c!="number"||!Number.isFinite(c))throw Error("\u6C42\u548C\u5217\u9700\u8981\u6709\u9650\u6570\u503C");a.set(u,(a.get(u)??0)+c)}if(a.size>512)throw Error("\u7EDF\u8BA1\u5206\u7EC4\u6700\u591A 512 \u9879");return{...e,labels:[...a.keys()].map(l=>l===null?"\u7A7A\u503C":String(l)),series:[{name:e.series?.[0]?.name??(i==="count"?"\u8BA1\u6570":"\u603B\u548C"),values:[...a.values()]}]}}var Ii=e=>typeof e=="string"&&/^[a-zA-Z][a-zA-Z0-9_]{0,31}$/.test(e),Yr=600,Qt=320,Dt=28;function bl(e,t,r,n){let i=N("div",void 0,"ks-controls");for(let s of(e.controls??[]).slice(0,24)){if(!Ii(s.key))throw Error("\u63A7\u4EF6\u53C2\u6570\u540D\u65E0\u6548");if(["radio","multi","segment"].includes(s.kind)){let g=N("fieldset"),m=N("legend",s.label),d=[],C=crypto.randomUUID();g.append(m),s.kind==="segment"&&g.classList.add("ks-segment");for(let _ of s.options??[]){let w=N("label"),k=N("input");k.type=s.kind==="multi"?"checkbox":"radio",k.name=C,k.value=_,d.push(k),w.append(k,document.createTextNode(_)),g.append(w)}let b=()=>d.forEach(_=>_.checked=Array.isArray(t[s.key])?t[s.key].includes(_.value):t[s.key]===_.value);g.oninput=()=>{let _=d.filter(w=>w.checked).map(w=>w.value);t[s.key]=s.kind==="multi"?_:_[0],n()},b(),r.push(b),i.append(g);continue}let o=N("label"),a=N("span",s.label);o.append(a);let l,u,c,h;if(s.kind==="button")l=De(s.label,()=>{t[s.key]=(Number(t[s.key])||0)+1,n()}),a.hidden=!0,c=()=>{};else if(s.kind==="select"){l=N("select");for(let g of s.options??[]){let m=N("option",g);m.value=g,l.append(m)}u=()=>l.value,c=g=>l.value=String(g)}else l=N("input"),l.type={range:"range",switch:"checkbox",number:"number",text:"text"}[s.kind]??"number",(l.type==="number"||l.type==="range")&&(l.min=Number.isFinite(s.min)?s.min:-100,l.max=Number.isFinite(s.max)?s.max:100,l.step=s.step>0?s.step:.1),l.type==="range"&&(h=N("output",void 0,"ks-value")),u=()=>l.type==="checkbox"?l.checked:l.type==="text"?l.value.slice(0,256):Number.isFinite(l.valueAsNumber)?Math.min(+l.max,Math.max(+l.min,l.valueAsNumber)):t[s.key],c=g=>{l.type==="checkbox"?l.checked=!!g:l.value=String(g),h&&(h.textContent=l.value)};c(t[s.key]),u&&(l.oninput=()=>{t[s.key]=u(),h&&(h.textContent=l.value),n()}),r.push(()=>c(t[s.key])),o.append(l),h&&o.append(h),i.append(o)}return i}function nf(e){return Array.isArray(e.outputs)&&e.outputs.length>0&&!e.svg&&!e.chart&&!e.table&&!e.clock&&!e.onSelect&&!e.curves?.length&&!e.marks?.length&&!e.bindings?.length}async function yl(e,t,r,n=!1,i,s){let o=ml(t.table),a=Ei(t),l=el(a),u=Object.create(null),c=[],h=Object.create(null),g=new Map,m=N("output",void 0,"ks-error");for(let{key:M,value:z}of a.inputs)h[M]=structuredClone(z),u[M]=structuredClone(z);let d=hl(t);i&&Object.assign(u,structuredClone(i)),s?.(u);let C=(M,z=u)=>(g.has(M)||g.set(M,dn(M)),g.get(M)(z)),b=t.domain??[-5,5,-5,5],[_,w,k,A]=b;if(!(w>_&&A>k))throw Error("\u5750\u6807\u8303\u56F4\u9700\u8981\u6B63\u8DE8\u5EA6");let R=M=>Dt+(Number(M)-_)/(w-_)*(Yr-2*Dt),S=M=>Qt-Dt-(Number(M)-k)/(A-k)*(Qt-2*Dt),O=N("dl",void 0,"ks-outputs"),v=a.outputs.map(M=>{let z=N("dd");return O.append(N("dt",M.label),z),z});function y(){let M=l(u);Object.assign(u,M.values);for(let z of M.changedOutputs)v[z].textContent=tl(M.outputs[z])}if(n&&nf(t)){let M=()=>{try{y(),m.textContent=""}catch(z){m.textContent="\u5B9E\u9A8C\u53C2\u6570\uFF1A"+z.message}};e.append(bl(t,u,c,M),O,De("\u91CD\u7F6E",()=>{Object.assign(u,structuredClone(h)),c.forEach(z=>z()),M()}),m),M();return}let E=Tt("svg",{viewBox:"0 0 "+Yr+" "+Qt,role:"img","aria-label":"\u53C2\u6570\u5B9E\u9A8C\u5750\u6807\u56FE"}),B=Tt("g"),P=Tt("g"),V=Tt("g");E.classList.add("ks-coordinate"),E.append(B,P,V);let he=N("div"),ke=N("div",void 0,"ks-chart"),je="arrow-"+crypto.randomUUID(),se=Tt("defs"),Re=Tt("marker",{id:je,viewBox:"0 0 10 10",refX:9,refY:5,markerWidth:5,markerHeight:5,orient:"auto-start-reverse"});Re.append(Tt("path",{d:"M 0 0 L 10 5 L 0 10 z",fill:"context-stroke"})),se.append(Re),E.prepend(se);let K=(t.marks??[]).slice(0,128).map(M=>({m:M,node:Tt({arrow:"line"}[M.kind]??M.kind)}));for(let M of K)M.m.kind==="arrow"&&M.node.setAttribute("marker-end","url(#"+je+")"),V.append(M.node);let Ce=(t.curves??[]).slice(0,12).map(M=>({c:M,node:Tt("path",{fill:"none","stroke-width":2})}));for(let M of Ce)P.append(M.node);let ie=0,le=0,H=null,Ve=null,Ie=null,ze=()=>{ie||(ie=requestAnimationFrame(()=>{ie=0,lt()}))};if(r.add(()=>{cancelAnimationFrame(ie),clearInterval(le),H?.dispose()}),typeof IntersectionObserver=="function"){let M=new IntersectionObserver(z=>{z[0].isIntersecting||pe()});M.observe(e),r.add(()=>M.disconnect())}let At=d?{...t,controls:(t.controls||[]).filter(M=>M.key!==d.key)}:t,we=bl(At,u,c,()=>{pe(),ze()}),Y=()=>{document.hidden&&pe()};document.addEventListener("visibilitychange",Y),r.add(()=>document.removeEventListener("visibilitychange",Y));function Ke(){pe(),Object.keys(u).forEach(M=>delete u[M]),Object.assign(u,structuredClone(h)),[_,w,k,A]=b,c.forEach(M=>M()),lt()}function fe(M){let z=(_+w)/2,U=(k+A)/2,$=(w-_)*M/2,q=(A-k)*M/2;$<1e-8||$>1e8||([_,w,k,A]=[z-$,z+$,U-q,U+q],lt())}let Se=N("div",void 0,"ks-toolbar"),rt=De("\u64AD\u653E",()=>{if(le)return pe();d&&(u[d.key]>=d.max&&Ne(d.min),rt.textContent="\u6682\u505C",le=setInterval(()=>{Ne(Si(d,u[d.key])),u[d.key]>=d.max&&pe()},d.ms))});function Ne(M){u[d.key]=M,c.forEach(z=>z()),ze()}function pe(){clearInterval(le),le=0,rt.textContent="\u64AD\u653E"}if(d){let{key:M,min:z,max:U,step:$}=d,q=N("input"),ne=N("output");q.type="range",Object.assign(q,{min:z,max:U,step:$});let Be=t.controls?.find(qe=>qe.key===M)?.label||"\u5B9E\u9A8C\u8FDB\u5EA6";q.setAttribute("aria-label",Be);let Fe=()=>{q.value=u[M],ne.textContent=Math.round((u[M]-z)*100/(U-z))+"%"};q.oninput=()=>{pe(),Ne(q.valueAsNumber)};let Ue=N("div",void 0,"ks-scrub");Ue.append(N("span",Be),q,ne),c.push(Fe),Fe(),Se.append(rt,De("\u4E0A\u4E00\u6B65",()=>{pe(),Ne(Si(d,u[M],-1))}),De("\u4E0B\u4E00\u6B65",()=>{pe(),Ne(Si(d,u[M]))}),De("\u56DE\u5230\u8D77\u70B9",()=>{pe(),Ne(z)}),Ue)}Se.append(De("\u91CD\u7F6E",Ke));let be=Ce.length||K.length;if(be&&Se.append(De("\u653E\u5927\u5750\u6807\u7CFB",()=>fe(.8)),De("\u7F29\u5C0F\u5750\u6807\u7CFB",()=>fe(1.25))),we.classList.add("ks-lab-inputs"),e.append(we),be&&e.append(E),Ce.length){let M=N("div",void 0,"ks-toolbar");for(let[z,{c:U,node:$}]of Ce.entries()){let q=De(U.label||U.expr,()=>{let ne=$.style.display!=="none";$.style.display=ne?"none":"",q.setAttribute("aria-pressed",String(!ne))});q.style.borderInlineStart="4px "+(z%2?"dashed":"solid")+" "+xr(U.color,z%2?"#b15926":"#3978a4"),q.setAttribute("aria-pressed","true"),z%2&&$.setAttribute("stroke-dasharray","6 3"),M.append(q)}e.append(M)}let We,Ae=[];if(t.svg){We=Vs(t.svg),We.hasAttribute("fill")||We.setAttribute("fill","currentColor"),We.classList.add("ks-bound-svg");let M=[We,...We.querySelectorAll("*")],z=new Map(M.filter(q=>q.id).map(q=>[q.id,q])),U="ks-svg-"+crypto.randomUUID()+"-";for(let q of M){q.id&&(q.id=U+q.id);for(let ne of[...q.attributes]){let Be=/^url\(#([\w.-]+)\)$/.exec(ne.value);Be&&(z.has(Be[1])?q.setAttribute(ne.name,"url(#"+U+Be[1]+")"):q.removeAttribute(ne.name))}}e.append(We);let $=new Set(["x","y","x1","x2","y1","y2","cx","cy","r","width","height","opacity","fill","stroke","text"]);for(let q of t.bindings??[])z.has(q.id)&&$.has(q.attribute)&&Ae.push([z.get(q.id),q.attribute,q.expr]);if(Ii(t.onSelect?.key))for(let[q,ne]of z){let Be=()=>{u[t.onSelect.key]=q;for(let Fe of z.values())Fe.classList.toggle("ks-selected",Fe===ne);ze()};ne.setAttribute("tabindex","0"),ne.setAttribute("role","button"),ne.setAttribute("aria-label",q),ne.addEventListener("click",Be),ne.addEventListener("keydown",Fe=>{(Fe.key==="Enter"||Fe.key===" ")&&(Fe.preventDefault(),Be())})}}if(e.append(O,Se,m),t.table&&e.append(he),t.chart&&e.append(ke),t.chart?.kind==="metric")ke.className="";else if(t.chart){if(ke.style.height="280px",Ve=await Ri("echarts.js","echarts"),r.closed)return;H=Ve.init(ke,null,{renderer:"svg"});let M=new ResizeObserver(()=>{ke.clientWidth&&H.resize()});M.observe(ke),r.add(()=>M.disconnect())}function ue(){B.replaceChildren();for(let M=0;M<=4;M++){let z=_+(w-_)*M/4,U=k+(A-k)*M/4,$=Tt("text",{x:R(z),y:Qt-3,"text-anchor":"middle"});$.textContent=Number(z.toPrecision(3));let q=Tt("text",{x:2,y:S(U)});q.textContent=Number(U.toPrecision(3)),B.append($,q,Tt("line",{x1:R(z),x2:R(z),y1:Dt,y2:Qt-Dt}),Tt("line",{x1:Dt,x2:Yr-Dt,y1:S(U),y2:S(U)}))}}let He="";E.style.touchAction="pan-y";let me=null;E.onpointerdown=M=>{if(M.target.closest("[style*='pointer'], [style*='grab']"))return;let z=new DOMPoint(M.clientX,M.clientY).matrixTransform(E.getScreenCTM().inverse());me={x:z.x,y:z.y,xmin:_,xmax:w,ymin:k,ymax:A},E.setPointerCapture(M.pointerId)},E.onpointermove=M=>{if(!me||!E.hasPointerCapture(M.pointerId))return;let z=new DOMPoint(M.clientX,M.clientY).matrixTransform(E.getScreenCTM().inverse()),U=(me.x-z.x)*(me.xmax-me.xmin)/(Yr-2*Dt),$=(z.y-me.y)*(me.ymax-me.ymin)/(Qt-2*Dt);_=me.xmin+U,w=me.xmax+U,k=me.ymin+$,A=me.ymax+$,ze()},E.onpointerup=E.onpointercancel=()=>me=null;function lt(){try{y();let M=[_,w,k,A].join();M!==He&&(ue(),He=M),Ce.forEach(({c:U,node:$},q)=>{let ne="",Be=!1,Fe=Object.assign(Object.create(null),u),Ue=U.from??_,qe=U.to??w;for(let jt=0;jt<=200;jt++){Fe.x=Fe.t=Ue+(qe-Ue)*jt/200;let fr=R(U.xExpr?C(U.xExpr,Fe):Fe.x),zt=S(C(U.expr,Fe));if(!Number.isFinite(fr)||!Number.isFinite(zt)||zt<-Qt*2||zt>Qt*3){Be=!1;continue}ne+=(Be?"L":"M")+fr.toFixed(2)+" "+zt.toFixed(2),Be=!0}U.fill&&Be&&(ne+="L"+R(qe)+" "+S(0)+" L"+R(Ue)+" "+S(0)+" Z");let xt=xr(U.color,q%2?"#b15926":"#3978a4");$.setAttribute("stroke",xt),$.setAttribute("fill",U.fill?xt:"none"),$.setAttribute("fill-opacity",".2"),$.setAttribute("d",ne)});for(let{m:U,node:$}of K){$.style.display=U.when&&!C(U.when)?"none":"";let q=R(C(U.x??0)),ne=S(C(U.y??0)),Be=xr(U.color,"currentColor"),Fe={fill:Be};U.kind==="circle"&&Object.assign(Fe,{cx:q,cy:ne,r:Math.abs(C(U.r??.12)*(Yr-2*Dt)/(w-_))}),U.kind==="rect"&&Object.assign(Fe,{x:q,y:ne,width:Math.abs(C(U.w??1)*(Yr-2*Dt)/(w-_)),height:Math.abs(C(U.h??1)*(Qt-2*Dt)/(A-k))}),(U.kind==="line"||U.kind==="arrow")&&Object.assign(Fe,{x1:q,y1:ne,x2:R(C(U.x2??0)),y2:S(C(U.y2??0)),stroke:Be,"stroke-width":2}),U.kind==="text"&&(Object.assign(Fe,{x:q,y:ne}),$.textContent=U.text??""),U.kind==="polyline"&&Object.assign(Fe,{fill:"none",stroke:Be,points:(U.points??[]).map(([Ue,qe])=>R(C(Ue))+","+S(C(qe))).join(" ")});for(let[Ue,qe]of Object.entries(Fe))$.setAttribute(Ue,String(qe))}for(let[U,$,q]of Ae){let ne=C(q);$==="text"?U.textContent=String(ne):["stroke","fill"].includes($)?U.setAttribute($,xr(ne)):Number.isFinite(Number(ne))&&U.setAttribute($,String(ne))}let z;if(o){let U=o;z=U.filter?U.rows.filter($=>{let q=Object.assign(Object.create(null),u);return $.forEach((ne,Be)=>q["c"+Be]=ne),C(U.filter,q)}):U.rows,Ie?Ie.setRows(z):Ie=Gr(he,{...U,rows:z})}if(H||t.chart?.kind==="metric"){let U=t.chart.aggregate?gl(t.chart,o,z):{...t.chart,series:t.chart.series.map($=>({...$,values:$.values.map(q=>typeof q=="string"?C(q):q)}))};U.kind==="metric"?ke.replaceChildren(Ws(U)):H.setOption(Zn(U,e),!0)}m.textContent=""}catch(M){m.textContent="\u5B9E\u9A8C\u53C2\u6570\uFF1A"+M.message}}K.forEach(({m:M,node:z})=>{!Ii(M.dragX)&&!Ii(M.dragY)||(z.style.touchAction="none",z.style.cursor="grab",z.onpointerdown=U=>z.setPointerCapture(U.pointerId),z.onpointermove=U=>{if(!z.hasPointerCapture(U.pointerId))return;let $=new DOMPoint(U.clientX,U.clientY).matrixTransform(E.getScreenCTM().inverse()),q=(ne,Be)=>{let Fe=(t.controls??[]).find(Ue=>Ue.key===ne);Fe&&(u[ne]=Math.min(Fe.max??1/0,Math.max(Fe.min??-1/0,Be)))};q(M.dragX,_+($.x-Dt)/(Yr-2*Dt)*(w-_)),q(M.dragY,k+(Qt-Dt-$.y)/(Qt-2*Dt)*(A-k)),c.forEach(ne=>ne()),ze()})}),lt()}async function aa(e,t,r){let n=N("pre",void 0,"ks-code"),i=N("code");n.append(i);let s=N("div",void 0,"ks-code-tools"),o=N("div",void 0,"ks-code-preview");o.hidden=!0;let a=N("pre",void 0,"ks-code-output");function l(){o.hidden=!0,o.replaceChildren()}async function u(d){if(l(),o.hidden=!1,o.dataset.kind=d?"render":"run",d){let C=N("div",void 0,"ks-code-rendered");C.append($s(String(t.source??""))),o.append(C)}else{o.append(a),a.textContent="\u8FD0\u884C\u4E2D\u2026";let{runExample:C}=await Promise.resolve().then(()=>(lu(),ou));r.closed||(a.textContent=C(t.source))}}let c=De("\u590D\u5236\u4EE3\u7801",async d=>{try{await navigator.clipboard.writeText(t.source),d.target.textContent="\u5DF2\u590D\u5236"}catch{d.target.textContent="\u8BF7\u9009\u4E2D\u4EE3\u7801\u590D\u5236"}});s.append(c);let h=String(t.language||"").replace(/^\./,"").toLowerCase();["js","javascript","mjs"].includes(h)?s.append(De("\u8FD0\u884C\u9884\u89C8",()=>u(!1),"","play")):location.protocol!=="file:"&&["html","svg"].includes(h)&&s.append(De("\u6E32\u67D3\u9884\u89C8",()=>u(!0),"","preview")),r.add(l),e.append(s,n,o),i.textContent=t.source}Lr.renderer.rules.image=(e,t)=>{let r=e[t],n=r.attrGet("src")??"",i=Lr.utils.escapeHtml(r.content??"");return/^asset:[a-zA-Z0-9_-]{1,128}$/.test(n)?'<span class="ks-asset">'+n.slice(6)+"|"+i+"</span>":"<span>"+i+"\uFF08\u56FE\u7247\u9700\u5BFC\u5165\u8D44\u6E90\u5E93\uFF09</span>"};function yu(e,t){let r=0,n=N("output");e.append(n);let i=t.questions.slice(0,32);function s(){n.textContent="\u5DF2\u7B54\u5BF9 "+r+" / "+i.length}for(let[o,a]of i.entries()){let l=N("fieldset"),u=N("legend",o+1+". "+a.prompt);l.append(u),a.svg&&qs(l,a.svg,a.prompt);let c=N("output"),h=N("p"),g=N("div",void 0,"ks-choice"),m=N("div",void 0,"ks-toolbar"),d=crypto.randomUUID(),C=!1,b=0,_=[];if(a.kind==="text"){let R=N("input");R.type="text",R.setAttribute("aria-label",a.prompt),g.append(R),_.push(R)}else for(let R of a.choices??["\u6B63\u786E","\u9519\u8BEF"]){let S=N("label"),O=N("input");O.type=a.kind==="multiple"?"checkbox":"radio",O.name=d,O.value=R,_.push(O),S.append(O,document.createTextNode(R)),g.append(S)}let w=R=>String(R).trim().normalize("NFKC").toLocaleLowerCase(),k=Array.isArray(a.answer)?a.answer.map(w).sort():[w(a.kind==="boolean"&&typeof a.answer=="boolean"?a.answer?"\u6B63\u786E":"\u9519\u8BEF":a.answer)],A=()=>{let R=a.kind==="text"?[w(_[0].value)]:_.filter(O=>O.checked).map(O=>w(O.value)).sort(),S=JSON.stringify(R)===JSON.stringify(k);S!==C&&(r+=S?1:-1,C=S),c.textContent=(S?"\u7B54\u5BF9\u4E86\u3002":"\u518D\u60F3\u4E00\u60F3\u3002")+(a.explanation??""),s()};m.append(De("\u68C0\u67E5\u7B54\u6848",A)),a.hints?.length&&m.append(De("\u63D0\u793A",()=>{b=Math.min(b+1,a.hints.length),h.textContent=a.hints.slice(0,b).join(" \xB7 ")})),m.append(De("\u63ED\u6653\u7B54\u6848",()=>{c.textContent="\u7B54\u6848\uFF1A"+(Array.isArray(a.answer)?a.answer.join("\u3001"):a.answer)+"\u3002"+(a.explanation??"")}),De("\u91CD\u65B0\u4F5C\u7B54",()=>{C&&r--,C=!1,b=0;for(let R of _)R.checked=!1,R.type==="text"&&(R.value="");c.textContent=h.textContent="",s()})),c.setAttribute("aria-live","polite"),l.append(g,m,h,c),e.append(l)}s()}async function xu(e,t,r,n,i=0){if(!t.steps?.length)throw Error("\u81F3\u5C11\u9700\u8981\u4E00\u4E2A\u6F14\u793A\u6B65\u9AA4");let s=t.steps.slice(0,256),o=N("div"),a=N("div",void 0,"ks-toolbar"),l=N("select");l.setAttribute("aria-label","\u64AD\u653E\u901F\u5EA6");for(let S of[.5,1,2,4]){let O=N("option",S+"\xD7");O.value=S,O.selected=S===1,l.append(O)}let u=0,c=0,h=De("\u64AD\u653E",()=>c?d():C()),g=De("\u4E0A\u4E00\u6B65",()=>{d(),k(u-1)}),m=De("\u4E0B\u4E00\u6B65",()=>{d(),k(u+1)});function d(){clearInterval(c),c=0,h.textContent="\u64AD\u653E"}function C(){u===s.length-1&&k(0),h.textContent="\u6682\u505C",c=setInterval(()=>{u===s.length-1?d():k(u+1)},900/Number(l.value))}l.onchange=()=>{c&&(d(),C())},a.append(g,m,h,l,De("\u91CD\u7F6E",()=>{d(),k(0)})),e.append(a);let b=[];if(t.source){e.append(N("small",n==="code-trace"?"\u6A21\u62DF\u6267\u884C \xB7 \u6309\u4F5C\u8005\u7ED9\u5B9A\u6B65\u9AA4\u56DE\u653E":"\u793A\u610F\u4EE3\u7801"));let S=N("div");e.append(S),await aa(S,t,r),b=[...S.querySelectorAll(".ks-code-line")]}e.append(o),o.className="ks-step-scene";let _=-1/0,w;function k(S){let O=performance.now(),v=O-_;_=O;let y=[...o.querySelectorAll("ol > li")].map(P=>P.getBoundingClientRect());u=Math.min(s.length-1,Math.max(0,S));let E=s[u];if(o.replaceChildren(N("h4",u+1+" / "+s.length+" \xB7 "+E.title),N("p",E.text??"")),b.forEach((P,V)=>P.classList.toggle("ks-current-line",V+1===E.line)),g.disabled=u===0,m.disabled=u===s.length-1,E.variables){let P=N("dl",void 0,"ks-outputs");for(let[V,he]of Object.entries(E.variables))P.append(N("dt",V),N("dd",he));o.append(P)}let B=E.bars??E.array;if(B?.length){let P=N("ol",void 0,E.bars?"ks-bars":"ks-array"),V=Math.max(1,...B.map(se=>Number(se)||0));for(let[se,Re]of B.entries()){let K=N("li",Re);E.bars&&(K.style.height=Math.max(18,(Number(Re)||0)/V*110)+"px"),E.active?.includes(se)&&(K.classList.add("ks-active"),K.setAttribute("aria-label","\u5F53\u524D\u5143\u7D20 "+Re)),P.append(K)}o.append(P);let he=pl(w,B,v,matchMedia("(prefers-reduced-motion: reduce)").matches||navigator.connection?.saveData||navigator.hardwareConcurrency<=2),ke=[...P.children],je=ke.map(se=>se.getBoundingClientRect());he.forEach(({changed:se,from:Re,duration:K},Ce)=>{if(!se)return;let ie=ke[Ce],le=y[Re],H=je[Ce];if(ie.classList.add("ks-changed"),!K||!ie.animate||!le)return;let Ve=le.left-H.left,Ie=le.bottom-H.bottom;ie.animate(Re===Ce?[{opacity:.5},{opacity:1}]:[{transform:"translate("+Ve+"px,"+Ie+"px)"},{transform:"translate("+Ve*.5+"px,"+(Ie*.5+(Ve>0?12:-12))+"px)"},{transform:"translate(0,0)"}],{duration:K,easing:"cubic-bezier(.25,.7,.2,1)"})})}w=B,c&&u===s.length-1&&d(),E.line&&o.setAttribute("data-line",E.line),E.svg&&qs(o,E.svg,E.title)}let A=new IntersectionObserver(S=>{S[0].isIntersecting||d()});A.observe(e),r.add(()=>{d(),A.disconnect(),document.removeEventListener("visibilitychange",R)});let R=()=>{document.hidden&&d()};document.addEventListener("visibilitychange",R),k(i)}var dr=e=>Number.isFinite(e)?String(Number(e.toPrecision(8))):"\u65E0\u5B9A\u4E49",zr=(e,t)=>({key:e,label:t}),xn=(e,t,r,n)=>({key:e,label:t,value:String(r),options:n||[]});function oa(e,t){switch(e){case"flashcards":return{at:0,flipped:!1};case"glossary":return{search:""};case"order-practice":return{order:t.steps.map((r,n)=>(n+1)%t.steps.length),checked:!1};case"branching":return{path:[t.start]};case"parameter-sweep":return{from:String(t.from),to:String(t.to)};case"linear-fit":return{excluded:[]};case"unit-converter":return{from:t.from,to:t.to,value:String(t.value)};default:return{}}}function vu(e,t,r,n,i){if(n==="reset")return oa(e,t);if(e==="flashcards")return n==="flip"?{...r,flipped:!r.flipped}:{...r,at:(r.at+(n==="prev"?-1:1)+t.cards.length)%t.cards.length,flipped:!1};if(e==="order-practice"){if(n==="check")return{...r,checked:!0};let s=Number(n.slice(3)),o=r.order.slice();return n.startsWith("up:")&&s>0&&s<o.length&&([o[s-1],o[s]]=[o[s],o[s-1]]),{order:o,checked:!1}}if(e==="branching")return n==="back"&&r.path.length>1?{path:r.path.slice(0,-1)}:t.nodes.find(o=>o.id===r.path[r.path.length-1])?.choices.some(o=>"go:"+o.to===n)&&r.path.length<32?{path:[...r.path,n.slice(3)]}:r;if(e==="linear-fit"&&n.startsWith("point:")){let s=Number(n.slice(6));return{excluded:r.excluded.includes(s)?r.excluded.filter(o=>o!==s):[...r.excluded,s]}}return Object.prototype.hasOwnProperty.call(r,n)?{...r,[n]:i}:r}function Am(e){if(e.length<2)return null;let t=c=>e.reduce((h,g)=>h+g[c],0)/e.length,r=t("x"),n=t("y"),i=0,s=0,o=0;for(let{x:c,y:h}of e)i+=(c-r)**2,s+=(c-r)*(h-n),o+=(h-n)**2;if(!i)return null;let a=s/i,l=n-a*r,u=e.map(c=>c.y-(n+a*(c.x-r)));return{slope:a,intercept:l,r2:o?1-u.reduce((c,h)=>c+h*h,0)/o:null,residuals:u}}function _u(e,t,r){let n={title:$t[e],lines:[],actions:[],fields:[],links:[]};switch(e){case"flashcards":{let i=t.cards[r.at];n.lines=[r.at+1+" / "+t.cards.length,i.front,...r.flipped?[i.back]:[]],n.actions=[zr("prev","\u4E0A\u4E00\u5F20"),zr("flip",r.flipped?"\u6536\u8D77\u7B54\u6848":"\u67E5\u770B\u7B54\u6848"),zr("next","\u4E0B\u4E00\u5F20")];break}case"glossary":n.fields=[xn("search","\u67E5\u627E\u672F\u8BED",r.search)],n.lines=t.entries.filter(i=>(i.term+" "+i.definition).toLowerCase().includes(r.search.trim().toLowerCase())).map(i=>i.term+" \xB7 "+i.definition),n.lines.length||(n.lines=["\u6CA1\u6709\u5339\u914D\u7684\u672F\u8BED"]);break;case"source-card":n.links=t.sources.filter(i=>/^https?:\/\//i.test(i.url)).map(i=>({label:i.title,url:i.url,detail:i.publisher+" \xB7 "+i.note}));break;case"order-practice":n.lines=[t.prompt,...r.order.map((i,s)=>s+1+". "+t.steps[i])],n.actions=[...r.order.slice(1).map((i,s)=>zr("up:"+(s+1),"\u4E0A\u79FB\u300C"+t.steps[i]+"\u300D")),zr("check","\u68C0\u67E5\u987A\u5E8F")],r.checked&&n.lines.push(r.order.every((i,s)=>i===s)?"\u987A\u5E8F\u6B63\u786E":"\u8BF7\u518D\u8C03\u6574\u987A\u5E8F");break;case"branching":{let i=t.nodes.find(s=>s.id===r.path[r.path.length-1]);if(!i){n.lines=["\u672A\u627E\u5230\u8BE5\u5206\u652F"];break}n.lines=[i.text],n.actions=i.choices.map(s=>zr("go:"+s.to,s.label)),r.path.length>1&&n.actions.push(zr("back","\u8FD4\u56DE\u4E0A\u4E00\u6B65"));break}case"parameter-sweep":{n.fields=[xn("from","\u8D77\u70B9",r.from),xn("to","\u7EC8\u70B9",r.to)],n.lines=[t.yLabel+" = "+t.expression,t.xLabel+" \u2192 "+t.yLabel];try{let i=dn(t.expression),s=Number(r.from),o=Number(r.to);if(!r.from.trim()||!r.to.trim()||!Number.isFinite(s)||!Number.isFinite(o)||s===o)throw Error();for(let a=0;a<t.samples;a++){let l=s+(o-s)*a/(t.samples-1);n.lines.push(dr(l)+" \u2192 "+dr(i({x:l})))}}catch{n.lines.push("\u8BF7\u68C0\u67E5\u8868\u8FBE\u5F0F\u4E0E\u626B\u63CF\u533A\u95F4")}break}case"linear-fit":{let i=t.points.filter((o,a)=>!r.excluded.includes(a)),s=Am(i);n.lines=[t.xLabel+" / "+t.yLabel],s?n.lines.push("\u659C\u7387 "+dr(s.slope)+" \xB7 \u622A\u8DDD "+dr(s.intercept)+" \xB7 R\xB2 "+(s.r2==null?"\u65E0\u5B9A\u4E49":dr(s.r2)),...i.map((o,a)=>dr(o.x)+", "+dr(o.y)+" \xB7 \u6B8B\u5DEE "+dr(s.residuals[a]))):n.lines.push("\u8BF7\u81F3\u5C11\u9009\u4E2D\u4E24\u4E2A\u6A2A\u5750\u6807\u4E0D\u540C\u7684\u70B9"),n.actions=t.points.map((o,a)=>zr("point:"+a,(r.excluded.includes(a)?"\u52A0\u5165":"\u6392\u9664")+"\u70B9 "+(a+1)));break}case"unit-converter":{let i=ln[t.dimension],s=Object.keys(i);n.fields=[xn("value","\u6570\u503C",r.value),xn("from","\u6E90\u5355\u4F4D",r.from,s),xn("to","\u76EE\u6807\u5355\u4F4D",r.to,s)];let o=i[r.from],a=i[r.to],l=Number(r.value);n.lines=[o&&a&&r.value.trim()&&Number.isFinite(l)?dr(l)+" "+r.from+" = "+dr((l*o[0]+o[1]-a[1])/a[0])+" "+r.to:"\u8BF7\u8F93\u5165\u6709\u6548\u6570\u503C\u5E76\u9009\u62E9\u540C\u91CF\u7EB2\u5355\u4F4D"];break}case"lab-notebook":n.lines=Fr(e,t);break}return n}function ku(e,t,r,n){let{type:i,props:s}=t,o=oa(i,s),a=N("div",void 0,"ks-learning"),l=N("h3"),u=N("div",void 0,"ks-learning-fields"),c=N("div"),h=N("div",void 0,"ks-toolbar");c.setAttribute("aria-live","polite"),a.append(l,u,c,h),e.append(a);function g(S,O){o=vu(i,s,o,S,O),m()}function m(){let S=_u(i,s,o);l.textContent=S.title;let O=r.staticLearning&&["flashcards","branching","order-practice"].includes(i)?Fr(i,s):S.lines;c.replaceChildren(...O.map(y=>N("p",y)));for(let y of S.links){let E=N("a",y.label);E.href=y.url,E.target="_blank",E.rel="noopener noreferrer",c.append(E,N("p",y.detail+(r.staticLearning?" "+y.url:"")))}if(r.staticLearning)return;if(!u.childElementCount)for(let y of S.fields){let E=N("label",y.label),B=N(y.options.length?"select":"input");if(y.options.length)for(let P of y.options)B.append(N("option",P));B.value=y.value,B.addEventListener(y.options.length?"change":"input",()=>g(y.key,B.value)),E.append(B),u.append(E)}let v=h.contains(document.activeElement)&&document.activeElement.dataset.key;h.replaceChildren(...S.actions.map(y=>{let E=De(y.label,()=>g(y.key));return E.dataset.key=y.key,E})),v&&[...h.children].find(y=>y.dataset.key===v)?.focus({preventScroll:!0})}if(m(),i!=="lab-notebook"||r.staticLearning||!r.notes)return;let d=r.notes(t.id),C=N("textarea"),b=N("output");C.rows=5,C.maxLength=12e3,C.setAttribute("aria-label","\u6211\u7684\u5B9E\u9A8C\u8BB0\u5F55"),b.setAttribute("role","status");let _=0,w=!1,k=N("pre"),A=De("\u8F7D\u5165\u5176\u4ED6\u8BBE\u5907\u7684\u7248\u672C",async()=>{try{let S=await d.get();if(n.closed)return;_=S.revision,C.disabled?(C.value=S.text,C.disabled=R.disabled=!1,b.textContent=""):(k.textContent=S.text,b.textContent="\u5DF2\u8F7D\u5165\u53E6\u4E00\u7248\u672C\uFF0C\u53EF\u5BF9\u7167\u5408\u5E76\u540E\u4FDD\u5B58\u3002"),A.hidden=!0}catch(S){b.textContent=S.message}});A.hidden=!0;let R=De("\u4FDD\u5B58\u6211\u7684\u8BB0\u5F55",async()=>{if(!w){w=!0;try{let S=await d.save(C.value,_);if(n.closed)return;_=S.revision,b.textContent="\u5DF2\u4FDD\u5B58",k.textContent="",A.hidden=!0}catch(S){b.textContent=S.message,A.hidden=S.status!==409}finally{w=!1}}});C.disabled=R.disabled=!0,a.append(C,R,b,k,A),d.get().then(S=>{n.closed||(_=S.revision,C.value=S.text,C.disabled=R.disabled=!1)}).catch(S=>{n.closed||(b.textContent=S.message,A.hidden=!1)})}var Au=new Set(["function","geometry","controls","interactive"]),wu=new Set(["steps","code-trace","animation"]),$i=new WeakMap;function Cu(e){return!e||e.version!==1||!e.props||typeof e.props!="object"||(e.type==="chart"||e.props.chart)&&!globalThis.echarts?!1:Au.has(e.type)||["chart","data-table","code"].includes(e.type)||wu.has(e.type)||e.type==="quiz"||Object.hasOwn($t,e.type)&&e.type!=="lab-notebook"}function la(e){$i.get(e)?.close(),$i.delete(e)}async function wm(e,t,r){if(!(e instanceof Element)||!Cu(t))return!1;let n;try{let i={...Jn(t.type),...t},s=JSON.stringify(i);if(s.length>1048576||al(s,"block.json").issues.some(l=>l.severity==="error"))return!1;la(e),n=cl(),$i.set(e,n);let a=N("section",void 0,"ks-reader ks-block");return a.dataset.type=t.type,ul(a,t),a.setAttribute("aria-label",t.alt||"\u79BB\u7EBF\u77E5\u8BC6\u5B9E\u9A8C"),e.append(a),n.add(()=>{(!e.contains(a)||e.children.length>1)&&a.remove()}),t.type==="chart"?await fl(a,t.props,n):t.type==="data-table"?Gr(a,t.props):t.type==="code"?await aa(a,t.props,n):Au.has(t.type)?await yl(a,t.props,n,!1,r):wu.has(t.type)?await xu(a,t.props,n,t.type):Object.hasOwn($t,t.type)?ku(a,t,{},n):yu(a,t.props),n.closed?!1:(e.replaceChildren(a),!0)}catch{return $i.get(e)===n&&la(e),!1}}return ju(Cm);})();
/*! Bundled license information:

papaparse/papaparse.min.js:
  (* @license
  Papa Parse
  v5.7.1
  https://github.com/mholt/PapaParse
  License: MIT
  *)

markdown-it/dist/markdown-it.mjs:
  (*! markdown-it 15.0.3 https://github.com/markdown-it/markdown-it @license MIT *)

dompurify/dist/purify.es.mjs:
  (*! @license DOMPurify 3.5.1 | (c) Cure53 and other contributors | Released under the Apache license 2.0 and Mozilla Public License 2.0 | github.com/cure53/DOMPurify/blob/3.5.1/LICENSE *)
  (*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE *)
*/
/*
Unmodified third-party JavaScript and font assets.
DOMPurify is used under Apache-2.0. elkjs is available under EPL-2.0.
elkjs corresponding source: https://github.com/kieler/elkjs/tree/4ef2a1def157aab8a5ba6ae0807f888c982f8f7d


## @antfu/install-pkg 2.1.0 (MIT)


LICENSE
MIT License

Copyright (c) 2021 Anthony Fu <https://github.com/antfu>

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


## @braintree/sanitize-url 7.1.2 (MIT)


LICENSE
MIT License

Copyright (c) 2017 Braintree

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


## @chevrotain/cst-dts-gen 13.2.0 (Apache-2.0)


LICENSE.txt

                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright [yyyy] [name of copyright owner]

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.


## @chevrotain/gast 13.2.0 (Apache-2.0)


LICENSE.txt

                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright [yyyy] [name of copyright owner]

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.


## @chevrotain/regexp-to-ast 13.2.0 (Apache-2.0)


LICENSE.txt

                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright [yyyy] [name of copyright owner]

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.


## @chevrotain/types 13.2.0 (Apache-2.0)


LICENSE.txt

                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright [yyyy] [name of copyright owner]

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.


## @chevrotain/utils 13.2.0 (Apache-2.0)


LICENSE.txt

                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright [yyyy] [name of copyright owner]

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.


## @iconify/types 2.0.0 (MIT)


license.txt
MIT License

Copyright (c) 2021 - 2022 Vjacheslav Trushkin / Iconify OÜ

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

## @iconify/utils 3.1.7 (MIT)


license.txt
MIT License

Copyright (c) 2021-PRESENT Vjacheslav Trushkin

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

## @mermaid-js/parser 2.0.1 (MIT)


LICENSE
The MIT License (MIT)

Copyright (c) 2023 Yokozuna59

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


## @types/d3 7.4.3 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-array 3.2.2 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-axis 3.0.6 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-brush 3.0.6 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-chord 3.0.6 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-color 3.1.3 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-contour 3.0.6 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-delaunay 6.0.4 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-dispatch 3.0.7 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-drag 3.0.7 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-dsv 3.0.7 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-ease 3.0.2 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-fetch 3.0.7 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-force 3.0.10 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-format 3.0.4 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-geo 3.1.1 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-hierarchy 3.1.7 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-interpolate 3.0.4 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-path 3.1.1 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-polygon 3.0.2 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-quadtree 3.0.6 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-random 3.0.4 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-scale 4.0.9 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-scale-chromatic 3.1.0 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-selection 3.0.13 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-shape 3.2.0 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-time 3.0.4 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-time-format 4.0.3 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-timer 3.0.2 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-transition 3.0.9 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/d3-zoom 3.0.9 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @types/geojson 7946.0.16 (MIT)


LICENSE
    MIT License

    Copyright (c) Microsoft Corporation.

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
    SOFTWARE


## @upsetjs/venn.js 2.0.0 (MIT)


LICENSE
MIT License

Copyright (c) 2013 Ben Frederickson
Copyright (c) 2021 Samuel Gratzl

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


## acorn 8.15.0 (MIT)


LICENSE
MIT License

Copyright (C) 2012-2022 by various contributors (see AUTHORS)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.


## argparse 3.0.4 (PSF-2.0)


LICENSE
PYTHON SOFTWARE FOUNDATION LICENSE VERSION 2

1. This LICENSE AGREEMENT is between the Python Software Foundation
("PSF"), and the Individual or Organization ("Licensee") accessing and
otherwise using this software ("Python") in source or binary form and
its associated documentation.

2. Subject to the terms and conditions of this License Agreement, PSF hereby
grants Licensee a nonexclusive, royalty-free, world-wide license to reproduce,
analyze, test, perform and/or display publicly, prepare derivative works,
distribute, and otherwise use Python alone or in any derivative version,
provided, however, that PSF's License Agreement and PSF's notice of copyright,
i.e., "Copyright (c) 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010,
2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019 Python Software Foundation;
All Rights Reserved" are retained in Python alone or in any derivative version
prepared by Licensee.

3. In the event Licensee prepares a derivative work that is based on
or incorporates Python or any part thereof, and wants to make
the derivative work available to others as provided herein, then
Licensee hereby agrees to include in any such work a brief summary of
the changes made to Python.

4. PSF is making Python available to Licensee on an "AS IS"
basis.  PSF MAKES NO REPRESENTATIONS OR WARRANTIES, EXPRESS OR
IMPLIED.  BY WAY OF EXAMPLE, BUT NOT LIMITATION, PSF MAKES NO AND
DISCLAIMS ANY REPRESENTATION OR WARRANTY OF MERCHANTABILITY OR FITNESS
FOR ANY PARTICULAR PURPOSE OR THAT THE USE OF PYTHON WILL NOT
INFRINGE ANY THIRD PARTY RIGHTS.

5. PSF SHALL NOT BE LIABLE TO LICENSEE OR ANY OTHER USERS OF PYTHON
FOR ANY INCIDENTAL, SPECIAL, OR CONSEQUENTIAL DAMAGES OR LOSS AS
A RESULT OF MODIFYING, DISTRIBUTING, OR OTHERWISE USING PYTHON,
OR ANY DERIVATIVE THEREOF, EVEN IF ADVISED OF THE POSSIBILITY THEREOF.

6. This License Agreement will automatically terminate upon a material
breach of its terms and conditions.

7. Nothing in this License Agreement shall be deemed to create any
relationship of agency, partnership, or joint venture between PSF and
Licensee.  This License Agreement does not grant permission to use PSF
trademarks or trade name in a trademark sense to endorse or promote
products or services of Licensee, or any third party.

8. By copying, installing or otherwise using Python, Licensee
agrees to be bound by the terms and conditions of this License
Agreement.


## chevrotain 13.2.0 (Apache-2.0)


LICENSE.txt

                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright [yyyy] [name of copyright owner]

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.


## commander 15.1.0 (MIT)


LICENSE
(The MIT License)

Copyright (c) 2011 TJ Holowaychuk <tj@vision-media.ca>

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
'Software'), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.


## cose-base 1.0.3 (MIT)


LICENSE
MIT License

Copyright (c) 2019 - present, iVis@Bilkent.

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


## cytoscape 3.35.0 (MIT)


LICENSE
Copyright (c) 2016-2026, The Cytoscape Consortium.

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the “Software”), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
of the Software, and to permit persons to whom the Software is furnished to do
so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

license-update.mjs
import fs from 'fs';
import path from 'path';

import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const year = (new Date()).getFullYear();

const license = `Copyright (c) 2016-${year}, The Cytoscape Consortium.

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the “Software”), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
of the Software, and to permit persons to whom the Software is furnished to do
so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

fs.writeFileSync(path.join(__dirname, 'LICENSE'), license);


## cytoscape-cose-bilkent 4.1.0 (MIT)


LICENSE


Copyright (c) 2016-2018, The Cytoscape Consortium.

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the “Software”), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
of the Software, and to permit persons to whom the Software is furnished to do
so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## cytoscape-fcose 2.2.0 (MIT)


LICENSE
Copyright (c) 2018 - present, iVis-at-Bilkent.

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the “Software”), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
of the Software, and to permit persons to whom the Software is furnished to do
so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## cose-base 2.2.0 (MIT)


LICENSE
MIT License

Copyright (c) 2019 - present, iVis@Bilkent.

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


## layout-base 2.0.1 (MIT)


LICENSE
MIT License

Copyright (c) 2019 iVis@Bilkent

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


## d3 7.9.2 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-array 3.2.5 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-axis 3.0.1 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-brush 3.0.1 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-chord 3.0.2 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-color 3.1.1 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-contour 4.0.3 (ISC)


LICENSE
Copyright 2012-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-delaunay 6.0.6 (ISC)


LICENSE
Copyright 2018-2026 Observable, Inc.
Copyright 2021 Mapbox

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-dispatch 3.0.2 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-drag 3.0.1 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-dsv 3.0.2 (ISC)


LICENSE
Copyright 2013-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## commander 7.2.0 (MIT)


LICENSE
(The MIT License)

Copyright (c) 2011 TJ Holowaychuk <tj@vision-media.ca>

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
'Software'), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.


## d3-ease 3.0.2 (BSD-3-Clause)


LICENSE
Copyright 2010-2026 Mike Bostock
Copyright 2001 Robert Penner
All rights reserved.

Redistribution and use in source and binary forms, with or without modification,
are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* Neither the name of the author nor the names of contributors may be used to
  endorse or promote products derived from this software without specific prior
  written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE LIABLE FOR
ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON
ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.


## d3-fetch 3.0.2 (ISC)


LICENSE
Copyright 2016-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-force 3.0.1 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-format 3.1.3 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-geo 3.1.2 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.

This license applies to GeographicLib, versions 1.12 and later.

Copyright 2008-2012 Charles Karney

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
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.  IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.


## d3-hierarchy 3.1.3 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-interpolate 3.0.2 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-path 3.1.1 (ISC)


LICENSE
Copyright 2015-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-polygon 3.0.2 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-quadtree 3.0.2 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-random 3.0.2 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-sankey 0.12.3 (BSD-3-Clause)


LICENSE
Copyright 2015, Mike Bostock
All rights reserved.

Redistribution and use in source and binary forms, with or without modification,
are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* Neither the name of the author nor the names of contributors may be used to
  endorse or promote products derived from this software without specific prior
  written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE LIABLE FOR
ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON
ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.


## d3-array 2.12.1 (BSD-3-Clause)


LICENSE
Copyright 2010-2020 Mike Bostock
All rights reserved.

Redistribution and use in source and binary forms, with or without modification,
are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* Neither the name of the author nor the names of contributors may be used to
  endorse or promote products derived from this software without specific prior
  written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE LIABLE FOR
ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON
ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.


## d3-path 1.0.9 (BSD-3-Clause)


LICENSE
Copyright 2015-2016 Mike Bostock
All rights reserved.

Redistribution and use in source and binary forms, with or without modification,
are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* Neither the name of the author nor the names of contributors may be used to
  endorse or promote products derived from this software without specific prior
  written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE LIABLE FOR
ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON
ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.


## d3-shape 1.3.7 (BSD-3-Clause)


LICENSE
Copyright 2010-2015 Mike Bostock
All rights reserved.

Redistribution and use in source and binary forms, with or without modification,
are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* Neither the name of the author nor the names of contributors may be used to
  endorse or promote products derived from this software without specific prior
  written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE LIABLE FOR
ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON
ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.


## internmap 1.0.1 (ISC)


LICENSE
Copyright 2021 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-scale 4.0.3 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-scale-chromatic 3.1.1 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.

Apache-Style Software License for ColorBrewer software and ColorBrewer Color Schemes

Copyright 2002 Cynthia Brewer, Mark Harrower, and The Pennsylvania State University

Licensed under the Apache License, Version 2.0 (the "License"); you may not use
this file except in compliance with the License. You may obtain a copy of the
License at

http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed
under the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR
CONDITIONS OF ANY KIND, either express or implied. See the License for the
specific language governing permissions and limitations under the License.


## d3-selection 3.0.1 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-shape 3.2.1 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-time 3.1.1 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-time-format 4.1.1 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-timer 3.0.2 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-transition 3.0.2 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## d3-zoom 3.0.1 (ISC)


LICENSE
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## dagre-d3-es 7.0.14 (MIT)


LICENSE.md
Original dagre-d3 copyright: Copyright (c) 2013 Chris Pettitt
Original dagre copyright: Copyright (c) 2012-2014 Chris Pettitt
Original graphlib copyright: Copyright (c) 2012-2014 Chris Pettitt

Copyright (c) 2022-2024 Thibaut Lassalle, David Newell, Alois Klink, Sidharth Vinod and dagre-es contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.


## dayjs 1.11.23 (MIT)


LICENSE
MIT License

Copyright (c) 2018-present, iamkun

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


## delaunator 5.1.0 (ISC)


LICENSE
ISC License

Copyright (c) 2026, Mapbox

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## dompurify 3.5.1 ((MPL-2.0 OR Apache-2.0))


LICENSE

                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright [yyyy] [name of copyright owner]

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.


LICENSE-MPL
Mozilla Public License Version 2.0
==================================

1. Definitions
--------------

1.1. "Contributor"
    means each individual or legal entity that creates, contributes to
    the creation of, or owns Covered Software.

1.2. "Contributor Version"
    means the combination of the Contributions of others (if any) used
    by a Contributor and that particular Contributor's Contribution.

1.3. "Contribution"
    means Covered Software of a particular Contributor.

1.4. "Covered Software"
    means Source Code Form to which the initial Contributor has attached
    the notice in Exhibit A, the Executable Form of such Source Code
    Form, and Modifications of such Source Code Form, in each case
    including portions thereof.

1.5. "Incompatible With Secondary Licenses"
    means

    (a) that the initial Contributor has attached the notice described
        in Exhibit B to the Covered Software; or

    (b) that the Covered Software was made available under the terms of
        version 1.1 or earlier of the License, but not also under the
        terms of a Secondary License.

1.6. "Executable Form"
    means any form of the work other than Source Code Form.

1.7. "Larger Work"
    means a work that combines Covered Software with other material, in 
    a separate file or files, that is not Covered Software.

1.8. "License"
    means this document.

1.9. "Licensable"
    means having the right to grant, to the maximum extent possible,
    whether at the time of the initial grant or subsequently, any and
    all of the rights conveyed by this License.

1.10. "Modifications"
    means any of the following:

    (a) any file in Source Code Form that results from an addition to,
        deletion from, or modification of the contents of Covered
        Software; or

    (b) any new file in Source Code Form that contains any Covered
        Software.

1.11. "Patent Claims" of a Contributor
    means any patent claim(s), including without limitation, method,
    process, and apparatus claims, in any patent Licensable by such
    Contributor that would be infringed, but for the grant of the
    License, by the making, using, selling, offering for sale, having
    made, import, or transfer of either its Contributions or its
    Contributor Version.

1.12. "Secondary License"
    means either the GNU General Public License, Version 2.0, the GNU
    Lesser General Public License, Version 2.1, the GNU Affero General
    Public License, Version 3.0, or any later versions of those
    licenses.

1.13. "Source Code Form"
    means the form of the work preferred for making modifications.

1.14. "You" (or "Your")
    means an individual or a legal entity exercising rights under this
    License. For legal entities, "You" includes any entity that
    controls, is controlled by, or is under common control with You. For
    purposes of this definition, "control" means (a) the power, direct
    or indirect, to cause the direction or management of such entity,
    whether by contract or otherwise, or (b) ownership of more than
    fifty percent (50%) of the outstanding shares or beneficial
    ownership of such entity.

2. License Grants and Conditions
--------------------------------

2.1. Grants

Each Contributor hereby grants You a world-wide, royalty-free,
non-exclusive license:

(a) under intellectual property rights (other than patent or trademark)
    Licensable by such Contributor to use, reproduce, make available,
    modify, display, perform, distribute, and otherwise exploit its
    Contributions, either on an unmodified basis, with Modifications, or
    as part of a Larger Work; and

(b) under Patent Claims of such Contributor to make, use, sell, offer
    for sale, have made, import, and otherwise transfer either its
    Contributions or its Contributor Version.

2.2. Effective Date

The licenses granted in Section 2.1 with respect to any Contribution
become effective for each Contribution on the date the Contributor first
distributes such Contribution.

2.3. Limitations on Grant Scope

The licenses granted in this Section 2 are the only rights granted under
this License. No additional rights or licenses will be implied from the
distribution or licensing of Covered Software under this License.
Notwithstanding Section 2.1(b) above, no patent license is granted by a
Contributor:

(a) for any code that a Contributor has removed from Covered Software;
    or

(b) for infringements caused by: (i) Your and any other third party's
    modifications of Covered Software, or (ii) the combination of its
    Contributions with other software (except as part of its Contributor
    Version); or

(c) under Patent Claims infringed by Covered Software in the absence of
    its Contributions.

This License does not grant any rights in the trademarks, service marks,
or logos of any Contributor (except as may be necessary to comply with
the notice requirements in Section 3.4).

2.4. Subsequent Licenses

No Contributor makes additional grants as a result of Your choice to
distribute the Covered Software under a subsequent version of this
License (see Section 10.2) or under the terms of a Secondary License (if
permitted under the terms of Section 3.3).

2.5. Representation

Each Contributor represents that the Contributor believes its
Contributions are its original creation(s) or it has sufficient rights
to grant the rights to its Contributions conveyed by this License.

2.6. Fair Use

This License is not intended to limit any rights You have under
applicable copyright doctrines of fair use, fair dealing, or other
equivalents.

2.7. Conditions

Sections 3.1, 3.2, 3.3, and 3.4 are conditions of the licenses granted
in Section 2.1.

3. Responsibilities
-------------------

3.1. Distribution of Source Form

All distribution of Covered Software in Source Code Form, including any
Modifications that You create or to which You contribute, must be under
the terms of this License. You must inform recipients that the Source
Code Form of the Covered Software is governed by the terms of this
License, and how they can obtain a copy of this License. You may not
attempt to alter or restrict the recipients' rights in the Source Code
Form.

3.2. Distribution of Executable Form

If You distribute Covered Software in Executable Form then:

(a) such Covered Software must also be made available in Source Code
    Form, as described in Section 3.1, and You must inform recipients of
    the Executable Form how they can obtain a copy of such Source Code
    Form by reasonable means in a timely manner, at a charge no more
    than the cost of distribution to the recipient; and

(b) You may distribute such Executable Form under the terms of this
    License, or sublicense it under different terms, provided that the
    license for the Executable Form does not attempt to limit or alter
    the recipients' rights in the Source Code Form under this License.

3.3. Distribution of a Larger Work

You may create and distribute a Larger Work under terms of Your choice,
provided that You also comply with the requirements of this License for
the Covered Software. If the Larger Work is a combination of Covered
Software with a work governed by one or more Secondary Licenses, and the
Covered Software is not Incompatible With Secondary Licenses, this
License permits You to additionally distribute such Covered Software
under the terms of such Secondary License(s), so that the recipient of
the Larger Work may, at their option, further distribute the Covered
Software under the terms of either this License or such Secondary
License(s).

3.4. Notices

You may not remove or alter the substance of any license notices
(including copyright notices, patent notices, disclaimers of warranty,
or limitations of liability) contained within the Source Code Form of
the Covered Software, except that You may alter any license notices to
the extent required to remedy known factual inaccuracies.

3.5. Application of Additional Terms

You may choose to offer, and to charge a fee for, warranty, support,
indemnity or liability obligations to one or more recipients of Covered
Software. However, You may do so only on Your own behalf, and not on
behalf of any Contributor. You must make it absolutely clear that any
such warranty, support, indemnity, or liability obligation is offered by
You alone, and You hereby agree to indemnify every Contributor for any
liability incurred by such Contributor as a result of warranty, support,
indemnity or liability terms You offer. You may include additional
disclaimers of warranty and limitations of liability specific to any
jurisdiction.

4. Inability to Comply Due to Statute or Regulation
---------------------------------------------------

If it is impossible for You to comply with any of the terms of this
License with respect to some or all of the Covered Software due to
statute, judicial order, or regulation then You must: (a) comply with
the terms of this License to the maximum extent possible; and (b)
describe the limitations and the code they affect. Such description must
be placed in a text file included with all distributions of the Covered
Software under this License. Except to the extent prohibited by statute
or regulation, such description must be sufficiently detailed for a
recipient of ordinary skill to be able to understand it.

5. Termination
--------------

5.1. The rights granted under this License will terminate automatically
if You fail to comply with any of its terms. However, if You become
compliant, then the rights granted under this License from a particular
Contributor are reinstated (a) provisionally, unless and until such
Contributor explicitly and finally terminates Your grants, and (b) on an
ongoing basis, if such Contributor fails to notify You of the
non-compliance by some reasonable means prior to 60 days after You have
come back into compliance. Moreover, Your grants from a particular
Contributor are reinstated on an ongoing basis if such Contributor
notifies You of the non-compliance by some reasonable means, this is the
first time You have received notice of non-compliance with this License
from such Contributor, and You become compliant prior to 30 days after
Your receipt of the notice.

5.2. If You initiate litigation against any entity by asserting a patent
infringement claim (excluding declaratory judgment actions,
counter-claims, and cross-claims) alleging that a Contributor Version
directly or indirectly infringes any patent, then the rights granted to
You by any and all Contributors for the Covered Software under Section
2.1 of this License shall terminate.

5.3. In the event of termination under Sections 5.1 or 5.2 above, all
end user license agreements (excluding distributors and resellers) which
have been validly granted by You or Your distributors under this License
prior to termination shall survive termination.

************************************************************************
*                                                                      *
*  6. Disclaimer of Warranty                                           *
*  -------------------------                                           *
*                                                                      *
*  Covered Software is provided under this License on an "as is"       *
*  basis, without warranty of any kind, either expressed, implied, or  *
*  statutory, including, without limitation, warranties that the       *
*  Covered Software is free of defects, merchantable, fit for a        *
*  particular purpose or non-infringing. The entire risk as to the     *
*  quality and performance of the Covered Software is with You.        *
*  Should any Covered Software prove defective in any respect, You     *
*  (not any Contributor) assume the cost of any necessary servicing,   *
*  repair, or correction. This disclaimer of warranty constitutes an   *
*  essential part of this License. No use of any Covered Software is   *
*  authorized under this License except under this disclaimer.         *
*                                                                      *
************************************************************************

************************************************************************
*                                                                      *
*  7. Limitation of Liability                                          *
*  --------------------------                                          *
*                                                                      *
*  Under no circumstances and under no legal theory, whether tort      *
*  (including negligence), contract, or otherwise, shall any           *
*  Contributor, or anyone who distributes Covered Software as          *
*  permitted above, be liable to You for any direct, indirect,         *
*  special, incidental, or consequential damages of any character      *
*  including, without limitation, damages for lost profits, loss of    *
*  goodwill, work stoppage, computer failure or malfunction, or any    *
*  and all other commercial damages or losses, even if such party      *
*  shall have been informed of the possibility of such damages. This   *
*  limitation of liability shall not apply to liability for death or   *
*  personal injury resulting from such party's negligence to the       *
*  extent applicable law prohibits such limitation. Some               *
*  jurisdictions do not allow the exclusion or limitation of           *
*  incidental or consequential damages, so this exclusion and          *
*  limitation may not apply to You.                                    *
*                                                                      *
************************************************************************

8. Litigation
-------------

Any litigation relating to this License may be brought only in the
courts of a jurisdiction where the defendant maintains its principal
place of business and such litigation shall be governed by laws of that
jurisdiction, without reference to its conflict-of-law provisions.
Nothing in this Section shall prevent a party's ability to bring
cross-claims or counter-claims.

9. Miscellaneous
----------------

This License represents the complete agreement concerning the subject
matter hereof. If any provision of this License is held to be
unenforceable, such provision shall be reformed only to the extent
necessary to make it enforceable. Any law or regulation which provides
that the language of a contract shall be construed against the drafter
shall not be used to construe this License against a Contributor.

10. Versions of the License
---------------------------

10.1. New Versions

Mozilla Foundation is the license steward. Except as provided in Section
10.3, no one other than the license steward has the right to modify or
publish new versions of this License. Each version will be given a
distinguishing version number.

10.2. Effect of New Versions

You may distribute the Covered Software under the terms of the version
of the License under which You originally received the Covered Software,
or under the terms of any subsequent version published by the license
steward.

10.3. Modified Versions

If you create software not governed by this License, and you want to
create a new license for such software, you may create and use a
modified version of this License if you rename the license and remove
any references to the name of the license steward (except to note that
such modified license differs from this License).

10.4. Distributing Source Code Form that is Incompatible With Secondary
Licenses

If You choose to distribute Source Code Form that is Incompatible With
Secondary Licenses under the terms of this version of the License, the
notice described in Exhibit B of this License must be attached.

Exhibit A - Source Code Form License Notice
-------------------------------------------

  This Source Code Form is subject to the terms of the Mozilla Public
  License, v. 2.0. If a copy of the MPL was not distributed with this
  file, You can obtain one at http://mozilla.org/MPL/2.0/.

If it is not possible or desirable to put the notice in a particular
file, then You may include the notice in a location (such as a LICENSE
file in a relevant directory) where a recipient would be likely to look
for such a notice.

You may add additional accurate notices of copyright ownership.

Exhibit B - "Incompatible With Secondary Licenses" Notice
---------------------------------------------------------

  This Source Code Form is "Incompatible With Secondary Licenses", as
  defined by the Mozilla Public License, v. 2.0.


## echarts 6.1.0 (Apache-2.0)


LICENSE

                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright [yyyy] [name of copyright owner]

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.





========================================================================
Apache ECharts Subcomponents:

The Apache ECharts project contains subcomponents with separate copyright
notices and license terms. Your use of the source code for these
subcomponents is also subject to the terms and conditions of the following
licenses.

BSD 3-Clause (d3.js):
The following files embed [d3.js](https://github.com/d3/d3) BSD 3-Clause:
    `/src/chart/treemap/treemapLayout.ts`,
    `/src/chart/tree/layoutHelper.ts`,
    `/src/chart/graph/forceHelper.ts`,
    `/src/util/number.ts`
See `/licenses/LICENSE-d3` for details of the license.


NOTICE
Apache ECharts
Copyright 2017-2026 The Apache Software Foundation

This product includes software developed at
The Apache Software Foundation (https://www.apache.org/).

## elkjs 0.12.2 (EPL-2.0 OR GPL-3.0-or-later)


LICENSE.md
# Eclipse Public License - v 2.0

THE ACCOMPANYING PROGRAM IS PROVIDED UNDER THE TERMS OF THIS ECLIPSE
PUBLIC LICENSE (“AGREEMENT”). ANY USE, REPRODUCTION OR DISTRIBUTION OF
THE PROGRAM CONSTITUTES RECIPIENT'S ACCEPTANCE OF THIS AGREEMENT.

## 1. DEFINITIONS

“Contribution” means:

-   a\) in the case of the initial Contributor, the initial content
    Distributed under this Agreement, and
-   b\) in the case of each subsequent Contributor:
    -   i\) changes to the Program, and
    -   ii\) additions to the Program;

    where such changes and/or additions to the Program originate from
    and are Distributed by that particular Contributor. A Contribution
    “originates” from a Contributor if it was added to the Program by
    such Contributor itself or anyone acting on such Contributor's
    behalf. Contributions do not include changes or additions to the
    Program that are not Modified Works.

“Contributor” means any person or entity that Distributes the Program.

“Licensed Patents” mean patent claims licensable by a Contributor which
are necessarily infringed by the use or sale of its Contribution alone
or when combined with the Program.

“Program” means the Contributions Distributed in accordance with this
Agreement.

“Recipient” means anyone who receives the Program under this Agreement
or any Secondary License (as applicable), including Contributors.

“Derivative Works” shall mean any work, whether in Source Code or other
form, that is based on (or derived from) the Program and for which the
editorial revisions, annotations, elaborations, or other modifications
represent, as a whole, an original work of authorship.

“Modified Works” shall mean any work in Source Code or other form that
results from an addition to, deletion from, or modification of the
contents of the Program, including, for purposes of clarity any new file
in Source Code form that contains any contents of the Program. Modified
Works shall not include works that contain only declarations,
interfaces, types, classes, structures, or files of the Program solely
in each case in order to link to, bind by name, or subclass the Program
or Modified Works thereof.

“Distribute” means the acts of a) distributing or b) making available in
any manner that enables the transfer of a copy.

“Source Code” means the form of a Program preferred for making
modifications, including but not limited to software source code,
documentation source, and configuration files.

“Secondary License” means either the GNU General Public License, Version
2.0, or any later versions of that license, including any exceptions or
additional permissions as identified by the initial Contributor.

## 2. GRANT OF RIGHTS

-   a\) Subject to the terms of this Agreement, each Contributor hereby
    grants Recipient a non-exclusive, worldwide, royalty-free copyright
    license to reproduce, prepare Derivative Works of, publicly display,
    publicly perform, Distribute and sublicense the Contribution of such
    Contributor, if any, and such Derivative Works.
-   b\) Subject to the terms of this Agreement, each Contributor hereby
    grants Recipient a non-exclusive, worldwide, royalty-free patent license
    under Licensed Patents to make, use, sell, offer to sell, import and
    otherwise transfer the Contribution of such Contributor, if any, in
    Source Code or other form. This patent license shall apply to the
    combination of the Contribution and the Program if, at the time the
    Contribution is added by the Contributor, such addition of the
    Contribution causes such combination to be covered by the
    Licensed Patents. The patent license shall not apply to any other
    combinations which include the Contribution. No hardware per se is
    licensed hereunder.
-   c\) Recipient understands that although each Contributor grants the
    licenses to its Contributions set forth herein, no assurances are
    provided by any Contributor that the Program does not infringe the
    patent or other intellectual property rights of any other entity. Each
    Contributor disclaims any liability to Recipient for claims brought by
    any other entity based on infringement of intellectual property rights
    or otherwise. As a condition to exercising the rights and licenses
    granted hereunder, each Recipient hereby assumes sole responsibility to
    secure any other intellectual property rights needed, if any. For
    example, if a third party patent license is required to allow Recipient
    to Distribute the Program, it is Recipient's responsibility to acquire
    that license before distributing the Program.
-   d\) Each Contributor represents that to its knowledge it has sufficient
    copyright rights in its Contribution, if any, to grant the copyright
    license set forth in this Agreement.
-   e\) Notwithstanding the terms of any Secondary License, no Contributor
    makes additional grants to any Recipient (other than those set forth in
    this Agreement) as a result of such Recipient's receipt of the Program
    under the terms of a Secondary License (if permitted under the terms of
    Section 3).

## 3. REQUIREMENTS

3.1 If a Contributor Distributes the Program in any form, then:

-   a\) the Program must also be made available as Source Code, in accordance
    with section 3.2, and the Contributor must accompany the Program with a
    statement that the Source Code for the Program is available under this
    Agreement, and informs Recipients how to obtain it in a reasonable
    manner on or through a medium customarily used for software exchange;
    and
-   b\) the Contributor may Distribute the Program under a license different
    than this Agreement, provided that such license:
    -   i\) effectively disclaims on behalf of all other Contributors all
        warranties and conditions, express and implied, including warranties or
        conditions of title and non-infringement, and implied warranties or
        conditions of merchantability and fitness for a particular purpose;
    -   ii\) effectively excludes on behalf of all other Contributors all
        liability for damages, including direct, indirect, special, incidental
        and consequential damages, such as lost profits;
    -   iii\) does not attempt to limit or alter the recipients' rights in the
        Source Code under section 3.2; and
    -   iv\) requires any subsequent distribution of the Program by any party to
        be under a license that satisfies the requirements of this section 3.

3.2 When the Program is Distributed as Source Code:

-   a\) it must be made available under this Agreement, or if the Program (i)
    is combined with other material in a separate file or files made
    available under a Secondary License, and (ii) the initial Contributor
    attached to the Source Code the notice described in Exhibit A of this
    Agreement, then the Program may be made available under the terms of
    such Secondary Licenses, and
-   b\) a copy of this Agreement must be included with each copy of
    the Program.

3.3 Contributors may not remove or alter any copyright, patent,
trademark, attribution notices, disclaimers of warranty, or limitations
of liability (‘notices’) contained within the Program from any copy of
the Program which they Distribute, provided that Contributors may add
their own appropriate notices.

## 4. COMMERCIAL DISTRIBUTION

Commercial distributors of software may accept certain responsibilities
with respect to end users, business partners and the like. While this
license is intended to facilitate the commercial use of the Program, the
Contributor who includes the Program in a commercial product offering
should do so in a manner which does not create potential liability for
other Contributors. Therefore, if a Contributor includes the Program in
a commercial product offering, such Contributor (“Commercial
Contributor”) hereby agrees to defend and indemnify every other
Contributor (“Indemnified Contributor”) against any losses, damages and
costs (collectively “Losses”) arising from claims, lawsuits and other
legal actions brought by a third party against the Indemnified
Contributor to the extent caused by the acts or omissions of such
Commercial Contributor in connection with its distribution of the
Program in a commercial product offering. The obligations in this
section do not apply to any claims or Losses relating to any actual or
alleged intellectual property infringement. In order to qualify, an
Indemnified Contributor must: a) promptly notify the Commercial
Contributor in writing of such claim, and b) allow the Commercial
Contributor to control, and cooperate with the Commercial Contributor
in, the defense and any related settlement negotiations. The Indemnified
Contributor may participate in any such claim at its own expense.

For example, a Contributor might include the Program in a commercial
product offering, Product X. That Contributor is then a Commercial
Contributor. If that Commercial Contributor then makes performance
claims, or offers warranties related to Product X, those performance
claims and warranties are such Commercial Contributor's responsibility
alone. Under this section, the Commercial Contributor would have to
defend claims against the other Contributors related to those
performance claims and warranties, and if a court requires any other
Contributor to pay any damages as a result, the Commercial Contributor
must pay those damages.

## 5. NO WARRANTY {#warranty}

EXCEPT AS EXPRESSLY SET FORTH IN THIS AGREEMENT, AND TO THE EXTENT
PERMITTED BY APPLICABLE LAW, THE PROGRAM IS PROVIDED ON AN “AS IS”
BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, EITHER EXPRESS OR
IMPLIED INCLUDING, WITHOUT LIMITATION, ANY WARRANTIES OR CONDITIONS OF
TITLE, NON-INFRINGEMENT, MERCHANTABILITY OR FITNESS FOR A PARTICULAR
PURPOSE. Each Recipient is solely responsible for determining the
appropriateness of using and distributing the Program and assumes all
risks associated with its exercise of rights under this Agreement,
including but not limited to the risks and costs of program errors,
compliance with applicable laws, damage to or loss of data, programs or
equipment, and unavailability or interruption of operations.

## 6. DISCLAIMER OF LIABILITY {#disclaimer}

EXCEPT AS EXPRESSLY SET FORTH IN THIS AGREEMENT, AND TO THE EXTENT
PERMITTED BY APPLICABLE LAW, NEITHER RECIPIENT NOR ANY CONTRIBUTORS
SHALL HAVE ANY LIABILITY FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL,
EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING WITHOUT LIMITATION LOST
PROFITS), HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
ARISING IN ANY WAY OUT OF THE USE OR DISTRIBUTION OF THE PROGRAM OR THE
EXERCISE OF ANY RIGHTS GRANTED HEREUNDER, EVEN IF ADVISED OF THE
POSSIBILITY OF SUCH DAMAGES.

## 7. GENERAL

If any provision of this Agreement is invalid or unenforceable under
applicable law, it shall not affect the validity or enforceability of
the remainder of the terms of this Agreement, and without further action
by the parties hereto, such provision shall be reformed to the minimum
extent necessary to make such provision valid and enforceable.

If Recipient institutes patent litigation against any entity (including
a cross-claim or counterclaim in a lawsuit) alleging that the Program
itself (excluding combinations of the Program with other software or
hardware) infringes such Recipient's patent(s), then such Recipient's
rights granted under Section 2(b) shall terminate as of the date such
litigation is filed.

All Recipient's rights under this Agreement shall terminate if it fails
to comply with any of the material terms or conditions of this Agreement
and does not cure such failure in a reasonable period of time after
becoming aware of such noncompliance. If all Recipient's rights under
this Agreement terminate, Recipient agrees to cease use and distribution
of the Program as soon as reasonably practicable. However, Recipient's
obligations under this Agreement and any licenses granted by Recipient
relating to the Program shall continue and survive.

Everyone is permitted to copy and distribute copies of this Agreement,
but in order to avoid inconsistency the Agreement is copyrighted and may
only be modified in the following manner. The Agreement Steward reserves
the right to publish new versions (including revisions) of this
Agreement from time to time. No one other than the Agreement Steward has
the right to modify this Agreement. The Eclipse Foundation is the
initial Agreement Steward. The Eclipse Foundation may assign the
responsibility to serve as the Agreement Steward to a suitable separate
entity. Each new version of the Agreement will be given a distinguishing
version number. The Program (including Contributions) may always be
Distributed subject to the version of the Agreement under which it was
received. In addition, after a new version of the Agreement is
published, Contributor may elect to Distribute the Program (including
its Contributions) under the new version.

Except as expressly stated in Sections 2(a) and 2(b) above, Recipient
receives no rights or licenses to the intellectual property of any
Contributor under this Agreement, whether expressly, by implication,
estoppel or otherwise. All rights in the Program not expressly granted
under this Agreement are reserved. Nothing in this Agreement is intended
to be enforceable by any entity that is not a Contributor or Recipient.
No third-party beneficiary rights are created under this Agreement.

## Exhibit A – Form of Secondary Licenses Notice {#exhibit-a}

“This Source Code may also be made available under the following
Secondary Licenses when the conditions for such availability set forth
in the Eclipse Public License, v. 2.0 are satisfied: GNU General Public License v3.0 or later”

> Simply including a copy of this Agreement, including this Exhibit A is
> not sufficient to license the Source Code under Secondary Licenses.
>
> If it is not possible or desirable to put the notice in a particular
> file, then You may include the notice in a location (such as a LICENSE
> file in a relevant directory) where a recipient would be likely to
> look for such a notice.
>
> You may add additional accurate notices of copyright ownership.


## entities 8.1.0 (BSD-2-Clause)


LICENSE
Copyright (c) Felix Böhm
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.

Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

THIS IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS,
EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.


## es-toolkit 1.53.2 (MIT)


LICENSE
MIT License

Copyright (c) 2024 Viva Republica, Inc.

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


NOTICE
es-toolkit

Parts of the test suite and compatibility layer in es-toolkit/compat are
derived from Lodash (https://github.com/lodash/lodash).

Lodash copyright notice and MIT permission notice:

Copyright OpenJS Foundation and other contributors <https://openjsf.org/>

Based on Underscore.js, copyright Jeremy Ashkenas,
DocumentCloud and Investigative Reporters & Editors <http://underscorejs.org/>

This software consists of voluntary contributions made by many
individuals. For exact contribution history, see the revision history
available at https://github.com/lodash/lodash

The following license applies to all parts of this software except as
documented below:

====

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


## fflate 0.8.2 (MIT)


LICENSE
MIT License

Copyright (c) 2023 Arjun Barrett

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

## hachure-fill 0.5.2 (MIT)


LICENSE
MIT License

Copyright (c) 2023 Preet Shihn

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


## highlight.js 11.12.0 (BSD-3-Clause)


LICENSE
BSD 3-Clause License

Copyright (c) 2006, Ivan Sagalaev.
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* Neither the name of the copyright holder nor the names of its
  contributors may be used to endorse or promote products derived from
  this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.


## iconv-lite 0.6.3 (MIT)


LICENSE
Copyright (c) 2011 Alexander Shtuchkin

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



## import-meta-resolve 4.2.0 (MIT)


license
(The MIT License)

Copyright (c) Titus Wormer <mailto:tituswormer@gmail.com>

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
'Software'), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---

This is a derivative work based on:
<https://github.com/nodejs/node>.
Which is licensed:

"""
Copyright Node.js contributors. All rights reserved.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to
deal in the Software without restriction, including without limitation the
rights to use, copy, modify, merge, publish, distribute, sublicense, and/or
sell copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS
IN THE SOFTWARE.
"""

This license applies to parts of Node.js originating from the
https://github.com/joyent/node repository:

"""
Copyright Joyent, Inc. and other Node contributors. All rights reserved.
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to
deal in the Software without restriction, including without limitation the
rights to use, copy, modify, merge, publish, distribute, sublicense, and/or
sell copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS
IN THE SOFTWARE.
"""


## internmap 2.0.3 (ISC)


LICENSE
Copyright 2021 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## jsep 1.6.0 (MIT)


LICENSE
Copyright (c) 2013 Stephen Oney, https://ericsmekens.github.io/jsep/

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


## katex 0.19.1 (MIT)


LICENSE
The MIT License (MIT)

Copyright (c) 2013-2020 Khan Academy and other contributors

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


## khroma 2.1.0 (undefined)


license
The MIT License (MIT)

Copyright (c) 2019-present Fabio Spampinato, Andrew Maney

Permission is hereby granted, free of charge, to any person obtaining a
copy of this software and associated documentation files (the "Software"),
to deal in the Software without restriction, including without limitation
the rights to use, copy, modify, merge, publish, distribute, sublicense,
and/or sell copies of the Software, and to permit persons to whom the
Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
DEALINGS IN THE SOFTWARE.


## layout-base 1.0.2 (MIT)


LICENSE
MIT License

Copyright (c) 2019 iVis@Bilkent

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


## linkify-it 6.1.0 (MIT)


LICENSE
Copyright (c) 2015 Vitaly Puzrin.

Permission is hereby granted, free of charge, to any person
obtaining a copy of this software and associated documentation
files (the "Software"), to deal in the Software without
restriction, including without limitation the rights to use,
copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the
Software is furnished to do so, subject to the following
conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
OTHER DEALINGS IN THE SOFTWARE.


## lodash-es 4.18.1 (MIT)


LICENSE
Copyright OpenJS Foundation and other contributors <https://openjsf.org/>

Based on Underscore.js, copyright Jeremy Ashkenas,
DocumentCloud and Investigative Reporters & Editors <http://underscorejs.org/>

This software consists of voluntary contributions made by many
individuals. For exact contribution history, see the revision history
available at https://github.com/lodash/lodash

The following license applies to all parts of this software except as
documented below:

====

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

====

Copyright and related rights for sample code are waived via CC0. Sample
code is defined as all source code displayed within the prose of the
documentation.

CC0: http://creativecommons.org/publicdomain/zero/1.0/

====

Files located in the node_modules and vendor directories are externally
maintained libraries used by this software which have their own
licenses; we recommend you read them, as their terms may differ from the
terms above.


## markdown-it 15.0.3 (MIT)


LICENSE
Copyright (c) 2014 Vitaly Puzrin, Alex Kocharin.

Permission is hereby granted, free of charge, to any person
obtaining a copy of this software and associated documentation
files (the "Software"), to deal in the Software without
restriction, including without limitation the rights to use,
copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the
Software is furnished to do so, subject to the following
conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
OTHER DEALINGS IN THE SOFTWARE.


## markdown-it-footnote 4.0.0 (MIT)


LICENSE
Copyright (c) 2014-2015 Vitaly Puzrin, Alex Kocharin.

Permission is hereby granted, free of charge, to any person
obtaining a copy of this software and associated documentation
files (the "Software"), to deal in the Software without
restriction, including without limitation the rights to use,
copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the
Software is furnished to do so, subject to the following
conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
OTHER DEALINGS IN THE SOFTWARE.


## marked 16.4.2 (MIT)


LICENSE.md
# License information

## Contribution License Agreement

If you contribute code to this project, you are implicitly allowing your code
to be distributed under the MIT license. You are also implicitly verifying that
all code is your original work. `</legalese>`

## Marked

Copyright (c) 2018+, MarkedJS (https://github.com/markedjs/)
Copyright (c) 2011-2018, Christopher Jeffrey (https://github.com/chjj/)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

## Markdown

Copyright © 2004, John Gruber
http://daringfireball.net/
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.
* Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.
* Neither the name “Markdown” nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.

This software is provided by the copyright holders and contributors “as is” and any express or implied warranties, including, but not limited to, the implied warranties of merchantability and fitness for a particular purpose are disclaimed. In no event shall the copyright owner or contributors be liable for any direct, indirect, incidental, special, exemplary, or consequential damages (including, but not limited to, procurement of substitute goods or services; loss of use, data, or profits; or business interruption) however caused and on any theory of liability, whether in contract, strict liability, or tort (including negligence or otherwise) arising in any way out of the use of this software, even if advised of the possibility of such damage.


## mdurl 2.1.0 (MIT)


LICENSE
Copyright (c) 2015 Vitaly Puzrin, Alex Kocharin.

Permission is hereby granted, free of charge, to any person
obtaining a copy of this software and associated documentation
files (the "Software"), to deal in the Software without
restriction, including without limitation the rights to use,
copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the
Software is furnished to do so, subject to the following
conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
OTHER DEALINGS IN THE SOFTWARE.

--------------------------------------------------------------------------------

.parse() is based on Joyent's node.js `url` code:

Copyright Joyent, Inc. and other Node contributors. All rights reserved.
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to
deal in the Software without restriction, including without limitation the
rights to use, copy, modify, merge, publish, distribute, sublicense, and/or
sell copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS
IN THE SOFTWARE.


## mermaid 12.4.1 (MIT)


LICENSE
The MIT License (MIT)

Copyright (c) 2014 - 2022 Knut Sveidqvist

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


THIRD_PARTY_NOTICES
Third-party notices for mermaid
===============================

Pele
----

The `layered` layout engine in src/rendering-util/layout-algorithms/layered/ and its edge path
builder in src/rendering-util/rendering-elements/ are ported from mermaid-v13
(packages/core/src/layout/ and packages/diagram-flowchart/src/render/edges.ts), which ported them
from, or based them on, Pele (https://github.com/obsidianmd/pele). Each file's header says where
it came from. Pele is used under the MIT License:

  src/rendering-util/layout-algorithms/layered/compound.ts
  src/rendering-util/layout-algorithms/layered/index.ts
  src/rendering-util/layout-algorithms/layered/layered.ts
  src/rendering-util/layout-algorithms/layered/types.ts
  src/rendering-util/rendering-elements/routeGeometry.ts
  src/rendering-util/rendering-elements/routePath.ts

and, in the source repository only, the test files in layered/ (*.spec.ts, layered.fixtures.ts
and validate.test-support.ts).

The @mermaid-js/tiny package and the bundled builds include this code too; this notice ships
with both packages.

MIT License

Copyright (c) 2026 kepano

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


## katex 0.18.10 (MIT)


LICENSE
The MIT License (MIT)

Copyright (c) 2013-2020 Khan Academy and other contributors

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


## package-manager-detector 1.10.0 (MIT)


LICENSE
MIT License

Copyright (c) 2020-PRESENT Anthony Fu <https://github.com/antfu>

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


## papaparse 5.7.1 (MIT)


LICENSE
The MIT License (MIT)

Copyright (c) 2015 Matthew Holt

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


## path-data-parser 0.1.0 (MIT)


LICENSE
MIT License

Copyright (c) 2020 Preet Shihn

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


## points-on-curve 0.2.0 (MIT)


LICENSE
MIT License

Copyright (c) 2020 Preet Shihn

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


## points-on-path 0.2.1 (MIT)


LICENSE
MIT License

Copyright (c) 2020 Preet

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


## punycode.js 2.3.1 (MIT)


LICENSE-MIT.txt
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


## robust-predicates 3.0.3 (Unlicense)


LICENSE
This is free and unencumbered software released into the public domain.

Anyone is free to copy, modify, publish, use, compile, sell, or
distribute this software, either in source code form or as a compiled
binary, for any purpose, commercial or non-commercial, and by any
means.

In jurisdictions that recognize copyright laws, the author or authors
of this software dedicate any and all copyright interest in the
software to the public domain. We make this dedication for the benefit
of the public at large and to the detriment of our heirs and
successors. We intend this dedication to be an overt act of
relinquishment in perpetuity of all present and future rights to this
software under copyright law.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS BE LIABLE FOR ANY CLAIM, DAMAGES OR
OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE,
ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
OTHER DEALINGS IN THE SOFTWARE.

For more information, please refer to <http://unlicense.org>


## roughjs 4.6.6 (MIT)


LICENSE
MIT License

Copyright (c) 2019 Preet Shihn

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


## rw 1.3.3 (BSD-3-Clause)


LICENSE
Copyright (c) 2014-2016, Michael Bostock
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* The name Michael Bostock may not be used to endorse or promote products
  derived from this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL MICHAEL BOSTOCK BE LIABLE FOR ANY DIRECT,
INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING,
BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY
OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING
NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE,
EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.


## safer-buffer 2.1.2 (MIT)


LICENSE
MIT License

Copyright (c) 2018 Nikita Skovoroda <chalkerx@gmail.com>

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


## stylis 4.4.0 (MIT)


LICENSE
MIT License

Copyright (c) 2016-present Sultan Tarimo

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


## svgpath 2.6.0 (MIT)


LICENSE
(The MIT License)

Copyright (C) 2013-2015 by Vitaly Puzrin

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.



## tinyexec 1.4.0 (MIT)


LICENSE
MIT License

Copyright (c) 2024 Tinylibs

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


## ts-dedent 2.3.0 (MIT)


LICENSE
MIT License

Copyright (c) 2018 Tamino Martinius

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


## tslib 2.3.0 (0BSD)


LICENSE.txt
Copyright (c) Microsoft Corporation.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.

## uc.micro 3.0.0 (MIT)


LICENSE.txt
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


## zrender 6.1.0 (BSD-3-Clause)


LICENSE
BSD 3-Clause License

Copyright (c) 2017, Baidu Inc.
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* Neither the name of the copyright holder nor the names of its
  contributors may be used to endorse or promote products derived from
  this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

KaTeX-fonts-OFL.txt
KaTeX_AMS-Regular.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_AMS.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Caligraphic-Bold.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Caligraphic.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Caligraphic-Regular.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Caligraphic.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Fraktur-Bold.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Fraktur.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Fraktur-Regular.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Fraktur.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Main-Bold.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Main.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Main-BoldItalic.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Main.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Main-Italic.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Main.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Main-Regular.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Main.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Math-BoldItalic.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Math.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Math-Italic.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Math.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_SansSerif-Bold.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_SansSerif.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_SansSerif-Italic.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_SansSerif.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_SansSerif-Regular.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_SansSerif.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Script-Regular.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Script.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Size1-Regular.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Size1.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Size2-Regular.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Size2.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Size3-Regular.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Size3.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Size4-Regular.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Size4.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

KaTeX_Typewriter-Regular.ttf
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Name KaTeX_Typewriter.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license available with a FAQ at:
http://scripts.sil.org/OFL

SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.

*/
