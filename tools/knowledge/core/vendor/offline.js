var knowledgeOffline=(()=>{var ai=Object.defineProperty;var Os=Object.getOwnPropertyDescriptor;var Fs=Object.getOwnPropertyNames;var Ts=Object.prototype.hasOwnProperty;var Ms=(e,t,n)=>()=>{if(n)throw n[0];try{return e&&(t=e(e=0)),t}catch(r){throw n=[r],r}};var Vi=(e,t)=>{for(var n in t)ai(e,n,{get:t[n],enumerable:!0})},Ns=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of Fs(t))!Ts.call(e,i)&&i!==n&&ai(e,i,{get:()=>t[i],enumerable:!(r=Os(t,i))||r.enumerable});return e};var Is=e=>Ns(ai({},"__esModule",{value:!0}),e);var ds={};Vi(ds,{default:()=>Mh});function dh(e){let t=e.regex,n=e.COMMENT("//","$",{contains:[{begin:/\\\n/}]}),r="decltype\\(auto\\)",i="[a-zA-Z_]\\w*::",a="("+r+"|"+t.optional(i)+"[a-zA-Z_]\\w*"+t.optional("<[^<>]+>")+")",s=t.concat(/\batomic_/,t.either("bool","char","schar","uchar","short","ushort","int","uint","long","ulong","llong","ullong","char16_t","char32_t","wchar_t","int_least8_t","uint_least8_t","int_least16_t","uint_least16_t","int_least32_t","uint_least32_t","int_least64_t","uint_least64_t","int_fast8_t","uint_fast8_t","int_fast16_t","uint_fast16_t","int_fast32_t","uint_fast32_t","int_fast64_t","uint_fast64_t","intptr_t","uintptr_t","size_t","ptrdiff_t","intmax_t","uintmax_t"),/\b/),o={className:"type",variants:[{begin:"\\b[a-z\\d_]*_t\\b"},{match:s}]},l={className:"string",variants:[{begin:'(u8?|U|L)?"',end:'"',illegal:"\\n",contains:[e.BACKSLASH_ESCAPE]},{begin:"(u8?|U|L)?'(\\\\(x[0-9A-Fa-f]{2}|u[0-9A-Fa-f]{4,8}|[0-7]{3}|\\S)|.)",end:"'",illegal:"."},e.END_SAME_AS_BEGIN({begin:/(?:u8?|U|L)?R"([^()\\\s"]{0,16})\(/,end:/\)([^()\\\s"]{0,16})"/})]},c={className:"number",variants:[{match:/\b(0b[01']+)/},{match:/(-?)\b([\d']+(\.[\d']*)?|\.[\d']+)((ll|LL|l|L)(u|U)?|(u|U)(ll|LL|l|L)?|f|F|b|B)/},{match:/(-?)\b(0[xX][a-fA-F0-9]+(?:'[a-fA-F0-9]+)*(?:\.[a-fA-F0-9]*(?:'[a-fA-F0-9]*)*)?(?:[pP][-+]?[0-9]+)?(l|L)?(u|U)?)/},{match:/(-?)\b\d+(?:'\d+)*(?:\.\d*(?:'\d*)*)?(?:[eE][-+]?\d+)?/}],relevance:0},h={scope:"meta",begin:/#\s*include\b/,end:/$/,keywords:{keyword:"include"},contains:[{begin:/\\\n/},l,{scope:"string",begin:/<.*?>/},n,e.C_BLOCK_COMMENT_MODE]},d={className:"meta",begin:/#\s*[a-z]+\b/,end:/$/,keywords:{keyword:"if else elif endif define undef warning error line pragma _Pragma ifdef ifndef elifdef elifndef include"},contains:[{begin:/\\\n/,relevance:0},e.inherit(l,{className:"string"}),n,e.C_BLOCK_COMMENT_MODE]},m=[h,d],f={className:"title",begin:t.optional(i)+e.IDENT_RE,relevance:0},p=t.optional(i)+e.IDENT_RE+"\\s*\\(",E=12,_={keyword:["asm","auto","break","case","continue","default","do","else","enum","extern","for","fortran","goto","if","inline","register","restrict","return","sizeof","typeof","typeof_unqual","struct","switch","typedef","union","volatile","while","_Alignas","_Alignof","_Atomic","_Generic","_Noreturn","_Static_assert","_Thread_local","alignas","alignof","noreturn","static_assert","thread_local","_Pragma"],type:["float","double","signed","unsigned","int","short","long","char","void","_Bool","_BitInt","_Complex","_Imaginary","_Decimal32","_Decimal64","_Decimal96","_Decimal128","_Decimal64x","_Decimal128x","_Float16","_Float32","_Float64","_Float128","_Float32x","_Float64x","_Float128x","const","static","constexpr","complex","bool","imaginary"],literal:"true false NULL",built_in:"std string wstring cin cout cerr clog stdin stdout stderr stringstream istringstream ostringstream auto_ptr deque list queue stack vector map set pair bitset multiset multimap unordered_set unordered_map unordered_multiset unordered_multimap priority_queue make_pair array shared_ptr abort terminate abs acos asin atan2 atan calloc ceil cosh cos exit exp fabs floor fmod fprintf fputs free frexp fscanf future isalnum isalpha iscntrl isdigit isgraph islower isprint ispunct isspace isupper isxdigit tolower toupper labs ldexp log10 log malloc realloc memchr memcmp memcpy memset modf pow printf putchar puts scanf sinh sin snprintf sprintf sqrt sscanf strcat strchr strcmp strcpy strcspn strlen strncat strncmp strncpy strpbrk strrchr strspn strstr tanh tan vfprintf vprintf vsprintf endl initializer_list unique_ptr"},v=[...m,o,n,e.C_BLOCK_COMMENT_MODE,c,l],x={variants:[{begin:/=/,end:/;/},{begin:/\(/,end:/\)/},{beginKeywords:"new throw return else",end:/;/}],keywords:_,contains:v.concat([{begin:/\(/,end:/\)/,keywords:_,contains:v.concat(["self"]),relevance:0}]),relevance:0},w={begin:"("+a+"[\\*&\\s]+){1,"+E+"}"+p,returnBegin:!0,end:/[{;=]/,excludeEnd:!0,keywords:_,illegal:/[^\w\s\*&:<>.]/,contains:[{begin:r,keywords:_,relevance:0},{begin:p,returnBegin:!0,contains:[e.inherit(f,{className:"title.function"})],relevance:0},{relevance:0,match:/,/},{className:"params",begin:/\(/,end:/\)/,keywords:_,relevance:0,contains:[n,e.C_BLOCK_COMMENT_MODE,l,c,o,{begin:/\(/,end:/\)/,keywords:_,relevance:0,contains:["self",n,e.C_BLOCK_COMMENT_MODE,l,c,o]}]},o,n,e.C_BLOCK_COMMENT_MODE,...m]};return{name:"C",aliases:["h"],keywords:_,disableAutodetect:!0,illegal:"</",contains:[].concat(x,w,v,[...m,{begin:e.IDENT_RE+"::",keywords:_},{className:"class",beginKeywords:"enum class struct union",end:/[{;:<>=]/,contains:[{beginKeywords:"final class struct"},e.TITLE_MODE]}]),exports:{preprocessor:d,strings:l,keywords:_}}}function hh(e){let t=e.regex,n=e.COMMENT("//","$",{contains:[{begin:/\\\n/}]}),r="decltype\\(auto\\)",i="[a-zA-Z_]\\w*::",a="(?!struct)("+r+"|"+t.optional(i)+"[a-zA-Z_]\\w*"+t.optional("<[^<>]+>")+")",s={className:"type",begin:"\\b[a-z\\d_]*_t\\b"},o={className:"string",variants:[{begin:'(u8?|U|L)?"',end:'"',illegal:"\\n",contains:[e.BACKSLASH_ESCAPE]},{begin:"(u8?|U|L)?'(\\\\(x[0-9A-Fa-f]{2}|u[0-9A-Fa-f]{4,8}|[0-7]{3}|\\S)|.)",end:"'",illegal:"."},e.END_SAME_AS_BEGIN({begin:/(?:u8?|U|L)?R"([^()\\\s"]{0,16})\(/,end:/\)([^()\\\s"]{0,16})"/})]},l={className:"number",variants:[{begin:"[+-]?(?:(?:\\b[0-9](?:'?[0-9])*\\.(?:[0-9](?:'?[0-9])*)?|\\.[0-9](?:'?[0-9])*)(?:[Ee][+-]?[0-9](?:'?[0-9])*)?|\\b[0-9](?:'?[0-9])*[Ee][+-]?[0-9](?:'?[0-9])*|\\b0[Xx](?:[0-9A-Fa-f](?:'?[0-9A-Fa-f])*(?:\\.(?:[0-9A-Fa-f](?:'?[0-9A-Fa-f])*)?)?|\\.[0-9A-Fa-f](?:'?[0-9A-Fa-f])*)[Pp][+-]?[0-9](?:'?[0-9])*)(?:[Ff](?:16|32|64|128)?|(BF|bf)16|[Ll]|)"},{begin:"[+-]?\\b(?:0[Bb][01](?:'?[01])*|0[Xx][0-9A-Fa-f](?:'?[0-9A-Fa-f])*|0(?:'?[0-7])*|[1-9](?:'?[0-9])*)(?:[Uu](?:LL?|ll?)|[Uu][Zz]?|(?:LL?|ll?)[Uu]?|[Zz][Uu]|)"}],relevance:0},c={scope:"meta",begin:/#\s*include\b/,end:/$/,keywords:{keyword:"include"},contains:[{begin:/\\\n/},o,{scope:"string",begin:/<.*?>/},n,e.C_BLOCK_COMMENT_MODE]},h={className:"meta",begin:/#\s*[a-z]+\b/,end:/$/,keywords:{keyword:"if else elif endif define undef warning error line pragma _Pragma ifdef ifndef include"},contains:[{begin:/\\\n/,relevance:0},e.inherit(o,{className:"string"}),n,e.C_BLOCK_COMMENT_MODE]},d=[c,h],m={className:"title",begin:t.optional(i)+e.IDENT_RE,relevance:0},f=t.optional(i)+e.IDENT_RE+"\\s*\\(",p=12,E=["alignas","alignof","and","and_eq","asm","atomic_cancel","atomic_commit","atomic_noexcept","auto","bitand","bitor","break","case","catch","class","co_await","co_return","co_yield","compl","concept","const_cast|10","consteval","constexpr","constinit","continue","decltype","default","delete","do","dynamic_cast|10","else","enum","explicit","export","extern","false","final","for","friend","goto","if","import","inline","module","mutable","namespace","new","noexcept","not","not_eq","nullptr","operator","or","or_eq","override","private","protected","public","reflexpr","register","reinterpret_cast|10","requires","return","sizeof","static_assert","static_cast|10","struct","switch","synchronized","template","this","thread_local","throw","transaction_safe","transaction_safe_dynamic","true","try","typedef","typeid","typename","union","using","virtual","volatile","while","xor","xor_eq"],_=["bool","char","char16_t","char32_t","char8_t","double","float","int","long","short","void","wchar_t","unsigned","signed","const","static"],v=["any","auto_ptr","barrier","binary_semaphore","bitset","complex","condition_variable","condition_variable_any","counting_semaphore","deque","false_type","flat_map","flat_set","future","imaginary","initializer_list","istringstream","jthread","latch","lock_guard","multimap","multiset","mutex","optional","ostringstream","packaged_task","pair","promise","priority_queue","queue","recursive_mutex","recursive_timed_mutex","scoped_lock","set","shared_future","shared_lock","shared_mutex","shared_timed_mutex","shared_ptr","stack","string_view","stringstream","timed_mutex","thread","true_type","tuple","unique_lock","unique_ptr","unordered_map","unordered_multimap","unordered_multiset","unordered_set","variant","vector","weak_ptr","wstring","wstring_view"],x=["abort","abs","acos","apply","as_const","asin","atan","atan2","calloc","ceil","cerr","cin","clog","cos","cosh","cout","declval","endl","exchange","exit","exp","fabs","floor","fmod","forward","fprintf","fputs","free","frexp","fscanf","future","invoke","isalnum","isalpha","iscntrl","isdigit","isgraph","islower","isprint","ispunct","isspace","isupper","isxdigit","labs","launder","ldexp","log","log10","make_pair","make_shared","make_shared_for_overwrite","make_tuple","make_unique","malloc","memchr","memcmp","memcpy","memset","modf","move","pow","printf","putchar","puts","realloc","scanf","sin","sinh","snprintf","sprintf","sqrt","sscanf","std","stderr","stdin","stdout","strcat","strchr","strcmp","strcpy","strcspn","strlen","strncat","strncmp","strncpy","strpbrk","strrchr","strspn","strstr","swap","tan","tanh","terminate","to_underlying","tolower","toupper","vfprintf","visit","vprintf","vsprintf"],w={type:_,keyword:E,literal:["NULL","false","nullopt","nullptr","true"],built_in:["_Pragma"],_type_hints:v},D={className:"function.dispatch",relevance:0,keywords:{_hint:x},begin:t.concat(/\b/,`(?!${E.join("|")})`,e.IDENT_RE,t.lookahead(/(<[^<>]+>|)\s*\(/))},A=[D,...d,s,n,e.C_BLOCK_COMMENT_MODE,l,o],C={variants:[{begin:/=/,end:/;/},{begin:/\(/,end:/\)/},{beginKeywords:"new throw return else",end:/;/}],keywords:w,contains:A.concat([{begin:/\(/,end:/\)/,keywords:w,contains:A.concat(["self"]),relevance:0}]),relevance:0},T={className:"function",begin:"("+a+"[\\*&\\s]+){1,"+p+"}"+f,returnBegin:!0,end:/[{;=]/,excludeEnd:!0,keywords:w,illegal:/[^\w\s\*&:<>.]/,contains:[{begin:r,keywords:w,relevance:0},{begin:f,returnBegin:!0,contains:[m],relevance:0},{begin:/::/,relevance:0},{begin:/:/,endsWithParent:!0,contains:[o,l]},{relevance:0,match:/,/},{className:"params",begin:/\(/,end:/\)/,keywords:w,relevance:0,contains:[n,e.C_BLOCK_COMMENT_MODE,o,l,s,{begin:/\(/,end:/\)/,keywords:w,relevance:0,contains:["self",n,e.C_BLOCK_COMMENT_MODE,o,l,s]}]},s,n,e.C_BLOCK_COMMENT_MODE,...d]};return{name:"C++",aliases:["cc","c++","h++","hpp","hh","hxx","cxx"],keywords:w,illegal:"</",classNameAliases:{"function.dispatch":"built_in"},contains:[].concat(C,T,D,A,[...d,{begin:"\\b(deque|list|queue|priority_queue|pair|stack|vector|map|set|bitset|multiset|multimap|unordered_map|unordered_set|unordered_multiset|unordered_multimap|array|tuple|optional|variant|function|flat_map|flat_set)\\s*<(?!<)",end:">",keywords:w,contains:["self",s]},{begin:e.IDENT_RE+"::",keywords:w},{match:[/\b(?:enum(?:\s+(?:class|struct))?|class|struct|union)/,/\s+/,/\w+/],className:{1:"keyword",3:"title.class"}}])}}function bh(e){let t=e.regex,n=(oe,{after:Ce})=>{let Y="</"+oe[0].slice(1);return oe.input.indexOf(Y,Ce)!==-1},r=is,i={begin:"<>",end:"</>"},a=/<[A-Za-z0-9\\._:-]+\s*\/>/,s={begin:/<[A-Za-z0-9\\._:-]+/,end:/\/[A-Za-z0-9\\._:-]+>|\/>/,isTrulyOpeningTag:(oe,Ce)=>{let Y=oe[0].length+oe.index,ve=oe.input[Y];if(ve==="<"||ve===","){Ce.ignoreMatch();return}ve===">"&&(n(oe,{after:Y})||Ce.ignoreMatch());let se,de=oe.input.substring(Y);if(se=de.match(/^\s*=/)){Ce.ignoreMatch();return}if((se=de.match(/^\s+extends\s+/))&&se.index===0){Ce.ignoreMatch();return}}},o={$pattern:is,keyword:ph,literal:fh,built_in:gh,"variable.language":mh},l="[0-9](_?[0-9])*",c=`\\.(${l})`,h="0|[1-9](_?[0-9])*|0[0-7]*[89][0-9]*",d={className:"number",variants:[{begin:`(\\b(${h})((${c})|\\.)?|(${c}))[eE][+-]?(${l})\\b`},{begin:`\\b(${h})\\b((${c})\\b|\\.)?|(${c})\\b`},{begin:"\\b(0|[1-9](_?[0-9])*)n\\b"},{begin:"\\b0[xX][0-9a-fA-F](_?[0-9a-fA-F])*n?\\b"},{begin:"\\b0[bB][0-1](_?[0-1])*n?\\b"},{begin:"\\b0[oO][0-7](_?[0-7])*n?\\b"},{begin:"\\b0[0-7]+n?\\b"}],relevance:0},m={className:"subst",begin:"\\$\\{",end:"\\}",keywords:o,contains:[]},f={begin:".?html`",end:"",starts:{end:"`",returnEnd:!1,contains:[e.BACKSLASH_ESCAPE,m],subLanguage:"xml"}},p={begin:".?css`",end:"",starts:{end:"`",returnEnd:!1,contains:[e.BACKSLASH_ESCAPE,m],subLanguage:"css"}},E={begin:".?gql`",end:"",starts:{end:"`",returnEnd:!1,contains:[e.BACKSLASH_ESCAPE,m],subLanguage:"graphql"}},_={className:"string",begin:"`",end:"`",contains:[e.BACKSLASH_ESCAPE,m]},v={className:"comment",variants:[e.COMMENT(/\/\*\*(?!\/)/,"\\*/",{relevance:0,contains:[{begin:"(?=@[A-Za-z]+)",relevance:0,contains:[{className:"doctag",begin:"@[A-Za-z]+"},{className:"type",begin:"\\{",end:"\\}",excludeEnd:!0,excludeBegin:!0,relevance:0},{className:"variable",begin:r+"(?=\\s*(-)|$)",endsParent:!0,relevance:0},{begin:/(?=[^\n])\s/,relevance:0}]}]}),e.C_BLOCK_COMMENT_MODE,e.C_LINE_COMMENT_MODE]},x=[e.APOS_STRING_MODE,e.QUOTE_STRING_MODE,f,p,E,_,{match:/\$\d+/},d];m.contains=x.concat({begin:/\{/,end:/\}/,keywords:o,contains:["self"].concat(x)});let w=[].concat(v,m.contains),D=w.concat([{begin:/(\s*)\(/,end:/\)/,keywords:o,contains:["self"].concat(w)}]),A={className:"params",begin:/(\s*)\(/,end:/\)/,excludeBegin:!0,excludeEnd:!0,keywords:o,contains:D},C={variants:[{match:[/class/,/\s+/,r,/\s+/,/extends/,/\s+/,t.concat(r,"(",t.concat(/\./,r),")*")],scope:{1:"keyword",3:"title.class",5:"keyword",7:"title.class.inherited"}},{match:[/class/,/\s+/,r],scope:{1:"keyword",3:"title.class"}}]},T={relevance:0,match:t.either(/\bJSON/,/\b[A-Z][a-z]+([A-Z][a-z]*|\d)*/,/\b[A-Z]{2,}([A-Z][a-z]+|\d)+([A-Z][a-z]*)*/,/\b[A-Z]{2,}[a-z]+([A-Z][a-z]+|\d)*([A-Z][a-z]*)*/),className:"title.class",keywords:{_:[...ls,...cs]}},y={label:"use_strict",className:"meta",relevance:10,begin:/^\s*['"]use (strict|asm)['"]/},b={variants:[{match:[/function/,/\s+/,r,/(?=\s*\()/]},{match:[/function/,/\s*(?=\()/]}],className:{1:"keyword",3:"title.function"},label:"func.def",contains:[A],illegal:/%/},S={relevance:0,match:/\b[A-Z][A-Z_0-9]+\b/,className:"variable.constant"};function L(oe){return t.concat("(?!",oe.join("|"),")")}let P={match:t.concat(/\b/,L([...us,"super","import","await"].map(oe=>`${oe}\\s*\\(`)),r,t.lookahead(/\s*\(/)),className:"title.function",relevance:0},K={begin:t.concat(/\./,t.lookahead(t.concat(r,/(?![0-9A-Za-z$_(])/))),end:r,excludeBegin:!0,keywords:"prototype",className:"property",relevance:0},be={match:[/get|set/,/\s+/,r,/(?=\()/],className:{1:"keyword",3:"title.function"},contains:[{begin:/\(\)/},A]},De="(\\([^()]*(\\([^()]*(\\([^()]*\\)[^()]*)*\\)[^()]*)*\\)|"+e.UNDERSCORE_IDENT_RE+")\\s*=>",Fe={match:[/const|var|let/,/\s+/,r,/\s*/,/=\s*/,/(async\s*)?/,t.lookahead(De)],keywords:"async",className:{1:"keyword",3:"title.function"},contains:[A]};return{name:"JavaScript",aliases:["js","jsx","mjs","cjs"],keywords:o,exports:{PARAMS_CONTAINS:D,CLASS_REFERENCE:T},illegal:/#(?![$_A-Za-z])/,contains:[e.SHEBANG({label:"shebang",binary:"node",relevance:5}),y,e.APOS_STRING_MODE,e.QUOTE_STRING_MODE,f,p,E,_,v,{match:/\$\d+/},d,T,{scope:"attr",match:r+t.lookahead(":"),relevance:0},Fe,{begin:"("+e.RE_STARTERS_RE+"|\\b(case|return|throw)\\b)\\s*",keywords:"return throw case",relevance:0,contains:[v,e.REGEXP_MODE,{className:"function",begin:De,returnBegin:!0,end:"\\s*=>",contains:[{className:"params",variants:[{begin:e.UNDERSCORE_IDENT_RE,relevance:0},{className:null,begin:/\(\s*\)/,skip:!0},{begin:/(\s*)\(/,end:/\)/,excludeBegin:!0,excludeEnd:!0,keywords:o,contains:D}]}]},{begin:/,/,relevance:0},{match:/\s+/,relevance:0},{variants:[{begin:i.begin,end:i.end},{match:a},{begin:s.begin,"on:begin":s.isTrulyOpeningTag,end:s.end}],subLanguage:"xml",contains:[{begin:s.begin,end:s.end,skip:!0,contains:["self"]}]}]},b,{beginKeywords:"while if switch catch for"},{begin:"\\b(?!function)"+e.UNDERSCORE_IDENT_RE+"\\([^()]*(\\([^()]*(\\([^()]*\\)[^()]*)*\\)[^()]*)*\\)\\s*\\{",returnBegin:!0,label:"func.def",contains:[A,e.inherit(e.TITLE_MODE,{begin:r,className:"title.function"})]},{match:/\.\.\./,relevance:0},K,{match:"\\$"+r,relevance:0},{match:[/\bconstructor(?=\s*\()/],className:{1:"title.function"},contains:[A]},P,S,C,be,{match:/\$[(.]/}]}}function yh(e){let t=e.regex,n=/[\p{XID_Start}_]\p{XID_Continue}*/u,r=["and","as","assert","async","await","break","case","class","continue","def","del","elif","else","except","finally","for","from","global","if","import","in","is","lambda","lazy","match","nonlocal|10","not","or","pass","raise","return","try","while","with","yield"],i={$pattern:/[A-Za-z]\w+|__\w+__/,keyword:r,built_in:["__import__","abs","aiter","all","anext","any","ascii","bin","bool","breakpoint","bytearray","bytes","callable","chr","classmethod","compile","complex","delattr","dict","dir","divmod","enumerate","eval","exec","filter","float","format","frozendict","frozenset","getattr","globals","hasattr","hash","help","hex","id","input","int","isinstance","issubclass","iter","len","list","locals","map","max","memoryview","min","next","object","oct","open","ord","pow","print","property","range","repr","reversed","round","sentinel","set","setattr","slice","sorted","staticmethod","str","sum","super","tuple","type","vars","zip"],literal:["__debug__","Ellipsis","False","None","NotImplemented","True"],type:["Any","Callable","Coroutine","Dict","List","Literal","Generic","Optional","Sequence","Set","Tuple","Type","Union"]},a={className:"meta",begin:/^(>>>|\.\.\.) /},s={className:"subst",begin:/\{/,end:/\}/,keywords:i,illegal:/#/},o={begin:/\{\{/,relevance:0},l={className:"string",contains:[e.BACKSLASH_ESCAPE],variants:[{begin:/([uU]|[bB]|[rR]|[bB][rR]|[rR][bB])?'''/,end:/'''/,contains:[e.BACKSLASH_ESCAPE,a],relevance:10},{begin:/([uU]|[bB]|[rR]|[bB][rR]|[rR][bB])?"""/,end:/"""/,contains:[e.BACKSLASH_ESCAPE,a],relevance:10},{begin:/([fFtT][rR]|[rR][fFtT]|[fFtT])'''/,end:/'''/,contains:[e.BACKSLASH_ESCAPE,a,o,s]},{begin:/([fFtT][rR]|[rR][fFtT]|[fFtT])"""/,end:/"""/,contains:[e.BACKSLASH_ESCAPE,a,o,s]},{begin:/([uU]|[rR])'/,end:/'/,relevance:10},{begin:/([uU]|[rR])"/,end:/"/,relevance:10},{begin:/([bB]|[bB][rR]|[rR][bB])'/,end:/'/},{begin:/([bB]|[bB][rR]|[rR][bB])"/,end:/"/},{begin:/([fFtT][rR]|[rR][fFtT]|[fFtT])'/,end:/'/,contains:[e.BACKSLASH_ESCAPE,o,s]},{begin:/([fFtT][rR]|[rR][fFtT]|[fFtT])"/,end:/"/,contains:[e.BACKSLASH_ESCAPE,o,s]},e.APOS_STRING_MODE,e.QUOTE_STRING_MODE]},c="[0-9](_?[0-9])*",h=`(\\b(${c}))?\\.(${c})|\\b(${c})\\.`,d=`\\b|${r.join("|")}`,m={className:"number",relevance:0,variants:[{begin:`(\\b(${c})|(${h}))[eE][+-]?(${c})[jJ]?(?=${d})`},{begin:`(${h})[jJ]?`},{begin:`\\b([1-9](_?[0-9])*|0+(_?0)*)[lLjJ]?(?=${d})`},{begin:`\\b0[bB](_?[01])+[lL]?(?=${d})`},{begin:`\\b0[oO](_?[0-7])+[lL]?(?=${d})`},{begin:`\\b0[xX](_?[0-9a-fA-F])+[lL]?(?=${d})`},{begin:`\\b(${c})[jJ](?=${d})`}]},f={className:"comment",begin:t.lookahead(/# type:/),end:/$/,keywords:i,contains:[{begin:/# type:/},{begin:/#/,end:/\b\B/,endsWithParent:!0}]},p={className:"params",variants:[{className:"",begin:/\(\s*\)/,skip:!0},{begin:/\(/,end:/\)/,excludeBegin:!0,excludeEnd:!0,keywords:i,contains:["self",a,m,l,e.HASH_COMMENT_MODE]}]};return s.contains=[l,m,a],{name:"Python",aliases:["py","gyp","ipython"],unicodeRegex:!0,keywords:i,illegal:/(<\/|\?)|=>/,contains:[a,m,{scope:"variable.language",match:/\bself\b/},{beginKeywords:"if",relevance:0},{match:/\bor\b/,scope:"keyword"},l,f,e.HASH_COMMENT_MODE,{match:[/\bdef/,/\s+/,n],scope:{1:"keyword",3:"title.function"},contains:[p]},{variants:[{match:[/\bclass/,/\s+/,n,/\s*/,/\(\s*/,n,/\s*\)/]},{match:[/\bclass/,/\s+/,n]}],scope:{1:"keyword",3:"title.class",6:"title.class.inherited"}},{className:"meta",begin:/^[\t ]*@/,end:/(?=#)|$/,contains:[m,p,l]}]}}function xh(e){let t={className:"attr",begin:/(("(\\.|[^\\"\r\n])*")|('(\\.|[^\\'\r\n])*'))(?=\s*:)/,relevance:1.01},n={match:/[{}[\],:]/,className:"punctuation",relevance:0},r=["true","false","null"],i={scope:"literal",beginKeywords:r.join(" ")};return{name:"JSON",aliases:["jsonc","json5"],keywords:{literal:r},contains:[t,n,e.APOS_STRING_MODE,e.QUOTE_STRING_MODE,i,kh,e.C_LINE_COMMENT_MODE,e.C_BLOCK_COMMENT_MODE],illegal:"\\S"}}function vh(e){let t=e.regex,n=e.COMMENT("--","$"),r={scope:"string",variants:[{begin:/'/,end:/'/,contains:[{match:/''/}]}]},i={begin:/"/,end:/"/,contains:[{match:/""/}]},a=["true","false","unknown"],s=["double precision","large object","with timezone","without timezone"],o=["bigint","binary","blob","boolean","char","character","clob","date","dec","decfloat","decimal","float","int","integer","interval","nchar","nclob","national","numeric","real","row","smallint","time","timestamp","varchar","varying","varbinary"],l=["add","asc","collation","desc","final","first","last","view"],c=["abs","acos","all","allocate","alter","and","any","are","array","array_agg","array_max_cardinality","as","asensitive","asin","asymmetric","at","atan","atomic","authorization","avg","begin","begin_frame","begin_partition","between","bigint","binary","blob","boolean","both","by","call","called","cardinality","cascaded","case","cast","ceil","ceiling","char","char_length","character","character_length","check","classifier","clob","close","coalesce","collate","collect","column","commit","condition","connect","constraint","contains","convert","copy","corr","corresponding","cos","cosh","count","covar_pop","covar_samp","create","cross","cube","cume_dist","current","current_catalog","current_date","current_default_transform_group","current_path","current_role","current_row","current_schema","current_time","current_timestamp","current_path","current_role","current_transform_group_for_type","current_user","cursor","cycle","date","day","deallocate","dec","decimal","decfloat","declare","default","define","delete","dense_rank","deref","describe","deterministic","disconnect","distinct","double","drop","dynamic","each","element","else","empty","end","end_frame","end_partition","end-exec","equals","escape","every","except","exec","execute","exists","exp","external","extract","false","fetch","filter","first_value","float","floor","for","foreign","frame_row","free","from","full","function","fusion","get","global","grant","group","grouping","groups","having","hold","hour","identity","in","indicator","initial","inner","inout","insensitive","insert","int","integer","intersect","intersection","interval","into","is","join","json_array","json_arrayagg","json_exists","json_object","json_objectagg","json_query","json_table","json_table_primitive","json_value","lag","language","large","last_value","lateral","lead","leading","left","like","like_regex","listagg","ln","local","localtime","localtimestamp","log","log10","lower","match","match_number","match_recognize","matches","max","member","merge","method","min","minute","mod","modifies","module","month","multiset","national","natural","nchar","nclob","new","no","none","normalize","not","nth_value","ntile","null","nullif","numeric","octet_length","occurrences_regex","of","offset","old","omit","on","one","only","open","or","order","out","outer","over","overlaps","overlay","parameter","partition","pattern","per","percent","percent_rank","percentile_cont","percentile_disc","period","portion","position","position_regex","power","precedes","precision","prepare","primary","procedure","ptf","range","rank","reads","real","recursive","ref","references","referencing","regr_avgx","regr_avgy","regr_count","regr_intercept","regr_r2","regr_slope","regr_sxx","regr_sxy","regr_syy","release","result","return","returns","revoke","right","rollback","rollup","row","row_number","rows","running","savepoint","scope","scroll","search","second","seek","select","sensitive","session_user","set","show","similar","sin","sinh","skip","smallint","some","specific","specifictype","sql","sqlexception","sqlstate","sqlwarning","sqrt","start","static","stddev_pop","stddev_samp","submultiset","subset","substring","substring_regex","succeeds","sum","symmetric","system","system_time","system_user","table","tablesample","tan","tanh","then","time","timestamp","timezone_hour","timezone_minute","to","trailing","translate","translate_regex","translation","treat","trigger","trim","trim_array","true","truncate","uescape","union","unique","unknown","unnest","update","upper","user","using","value","values","value_of","var_pop","var_samp","varbinary","varchar","varying","versioning","when","whenever","where","width_bucket","window","with","within","without","year"],h=["abs","acos","array_agg","asin","atan","avg","cast","ceil","ceiling","coalesce","corr","cos","cosh","count","covar_pop","covar_samp","cume_dist","dense_rank","deref","element","exp","extract","first_value","floor","json_array","json_arrayagg","json_exists","json_object","json_objectagg","json_query","json_table","json_table_primitive","json_value","lag","last_value","lead","listagg","ln","log","log10","lower","max","min","mod","nth_value","ntile","nullif","percent_rank","percentile_cont","percentile_disc","position","position_regex","power","rank","regr_avgx","regr_avgy","regr_count","regr_intercept","regr_r2","regr_slope","regr_sxx","regr_sxy","regr_syy","row_number","sin","sinh","sqrt","stddev_pop","stddev_samp","substring","substring_regex","sum","tan","tanh","translate","translate_regex","treat","trim","trim_array","unnest","upper","value_of","var_pop","var_samp","width_bucket"],d=["current_catalog","current_date","current_default_transform_group","current_path","current_role","current_schema","current_transform_group_for_type","current_user","session_user","system_time","system_user","current_time","localtime","current_timestamp","localtimestamp"],m=["create table","insert into","primary key","foreign key","not null","alter table","add constraint","grouping sets","on overflow","character set","respect nulls","ignore nulls","nulls first","nulls last","depth first","breadth first"],f=h,p=[...c,...l].filter(A=>!h.includes(A)),E={scope:"variable",match:/@[a-z0-9][a-z0-9_]*/},_={scope:"operator",match:/[-+*/=%^~]|&&?|\|\|?|!=?|<(?:=>?|<|>)?|>[>=]?/,relevance:0},v={match:t.concat(/\b/,t.either(...f),/\s*\(/),relevance:0,keywords:{built_in:f}};function x(A){return t.concat(/\b/,t.either(...A.map(C=>C.replace(/\s+/,"\\s+"))),/\b/)}let w={scope:"keyword",match:x(m),relevance:0};function D(A,{exceptions:C,when:T}={}){let y=T;return C=C||[],A.map(b=>b.match(/\|\d+$/)||C.includes(b)?b:y(b)?`${b}|0`:b)}return{name:"SQL",case_insensitive:!0,illegal:/[{}]|<\//,keywords:{$pattern:/\b[\w\.]+/,keyword:D(p,{when:A=>A.length<3}),literal:a,type:o,built_in:d},contains:[{scope:"type",match:x(s)},w,v,E,r,i,e.C_NUMBER_MODE,e.C_BLOCK_COMMENT_MODE,n,_]}}function wh(e){let t=e.regex,n=t.concat(/[\p{L}_]/u,t.optional(/[\p{L}0-9_.-]*:/u),/[\p{L}0-9_.-]*/u),r=/[\p{L}0-9._:-]+/u,i={className:"symbol",begin:/&[a-z]+;|&#[0-9]+;|&#x[a-f0-9]+;/},a={begin:/\s/,contains:[{className:"keyword",begin:/#?[a-z_][a-z1-9_-]+/,illegal:/\n/}]},s=e.inherit(a,{begin:/\(/,end:/\)/}),o=e.inherit(e.APOS_STRING_MODE,{className:"string"}),l=e.inherit(e.QUOTE_STRING_MODE,{className:"string"}),c={endsWithParent:!0,illegal:/</,relevance:0,contains:[{className:"attr",begin:r,relevance:0},{begin:/=\s*/,relevance:0,contains:[{className:"string",endsParent:!0,variants:[{begin:/"/,end:/"/,contains:[i]},{begin:/'/,end:/'/,contains:[i]},{begin:/[^\s"'=<>`]+/}]}]}]};return{name:"HTML, XML",aliases:["html","xhtml","rss","atom","xjb","xsd","xsl","plist","wsf","svg"],case_insensitive:!0,unicodeRegex:!0,contains:[{className:"meta",begin:/<![a-z]/,end:/>/,relevance:10,contains:[a,l,o,s,{begin:/\[/,end:/\]/,contains:[{className:"meta",begin:/<![a-z]/,end:/>/,contains:[a,s,l,o]}]}]},e.COMMENT(/<!--/,/-->/,{relevance:10}),{begin:/<!\[CDATA\[/,end:/\]\]>/,relevance:10},i,{className:"meta",end:/\?>/,variants:[{begin:/<\?xml/,relevance:10,contains:[l]},{begin:/<\?[a-z][a-z0-9]+/}]},{className:"tag",begin:/<style(?=\s|>)/,end:/>/,keywords:{name:"style"},contains:[c],starts:{end:/<\/style>/,returnEnd:!0,subLanguage:"css"}},{className:"tag",begin:/<script(?=\s|>)/,end:/>/,keywords:{name:"script"},contains:[c],starts:{end:/<\/script>/,returnEnd:!0,subLanguage:"javascript"}},{className:"tag",begin:/<>|<\/>/},{className:"tag",begin:t.concat(/</,t.lookahead(t.concat(n,t.either(/\/>/,/>/,/\s/)))),end:/\/?>/,contains:[{className:"name",begin:n,relevance:0,starts:c}]},{className:"tag",begin:t.concat(/<\//,t.lookahead(t.concat(n,/>/))),contains:[{className:"name",begin:n,relevance:0},{begin:/>/,relevance:0,endsParent:!0}]}]}}function Th(e){let t=e.regex,n=Eh(e),r={begin:/-(webkit|moz|ms|o)-(?=[a-z])/},i="and or not only",a=/@-?\w[\w]*(-\w+)*/,s="[a-zA-Z-][a-zA-Z0-9_-]*",o=[e.APOS_STRING_MODE,e.QUOTE_STRING_MODE];return{name:"CSS",case_insensitive:!0,illegal:/[=|'\$]/,keywords:{keyframePosition:"from to"},classNameAliases:{keyframePosition:"selector-tag"},contains:[n.BLOCK_COMMENT,r,n.CSS_NUMBER_MODE,{className:"selector-id",begin:/#[A-Za-z0-9_-]+/,relevance:0},{className:"selector-class",begin:"\\."+s,relevance:0},n.ATTRIBUTE_SELECTOR_MODE,{className:"selector-pseudo",variants:[{begin:":("+Sh.join("|")+")"},{begin:":(:)?("+Oh.join("|")+")"}]},n.CSS_VARIABLE,{className:"attribute",begin:"\\b("+Fh.join("|")+")\\b"},{begin:/:/,end:/[;}{]/,contains:[n.BLOCK_COMMENT,n.HEXCOLOR,n.IMPORTANT,n.CSS_NUMBER_MODE,n.UNICODE_RANGE,...o,{begin:/(url|data-uri)\(/,end:/\)/,relevance:0,keywords:{built_in:"url data-uri"},contains:[...o,{className:"string",begin:/[^)]/,endsWithParent:!0,excludeEnd:!0}]},n.FUNCTION_DISPATCH]},{begin:t.lookahead(/@/),end:"[{;]",relevance:0,illegal:/:/,contains:[{className:"keyword",begin:a},{begin:/\s/,endsWithParent:!0,excludeEnd:!0,relevance:0,keywords:{$pattern:/[a-z-]+/,keyword:i,attribute:Dh.join(" ")},contains:[{begin:/[a-z-]+(?=:)/,className:"attribute"},...o,n.CSS_NUMBER_MODE]}]},{className:"selector-tag",begin:"\\b("+Rh.join("|")+")\\b"}]}}var th,as,nh,rh,ih,ah,oh,sh,lh,ch,uh,ss,is,ph,fh,ls,cs,us,mh,gh,_h,kh,Eh,Ah,Ch,Rh,Dh,Sh,Oh,Fh,Mh,hs=Ms(()=>{th=Object.create,as=Object.defineProperty,nh=Object.getOwnPropertyDescriptor,rh=Object.getOwnPropertyNames,ih=Object.getPrototypeOf,ah=Object.prototype.hasOwnProperty,oh=(e,t)=>()=>{try{return t||e((t={exports:{}}).exports,t),t.exports}catch(n){throw t=0,n}},sh=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of rh(t))!ah.call(e,i)&&i!==n&&as(e,i,{get:()=>t[i],enumerable:!(r=nh(t,i))||r.enumerable});return e},lh=(e,t,n)=>(n=e!=null?th(ih(e)):{},sh(t||!e||!e.__esModule?as(n,"default",{value:e,enumerable:!0}):n,e)),ch=oh((e,t)=>{function n(g){return g instanceof Map?g.clear=g.delete=g.set=function(){throw new Error("map is read-only")}:g instanceof Set&&(g.add=g.clear=g.delete=function(){throw new Error("set is read-only")}),Object.freeze(g),Object.getOwnPropertyNames(g).forEach(I=>{let q=g[I],he=typeof q;(he==="object"||he==="function")&&!Object.isFrozen(q)&&n(q)}),g}var r=class{constructor(g){g.data===void 0&&(g.data={}),this.data=g.data,this.isMatchIgnored=!1}ignoreMatch(){this.isMatchIgnored=!0}};function i(g){return g.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#x27;")}function a(g,...I){let q=Object.create(null);for(let he in g)q[he]=g[he];return I.forEach(function(he){for(let We in he)q[We]=he[We]}),q}var s="</span>",o=g=>!!g.scope,l=(g,{prefix:I})=>{if(g.startsWith("language:"))return g.replace("language:","language-");if(g.includes(".")){let q=g.split(".");return[`${I}${q.shift()}`,...q.map((he,We)=>`${he}${"_".repeat(We+1)}`)].join(" ")}return`${I}${g}`},c=class{constructor(g,I){this.buffer="",this.classPrefix=I.classPrefix,g.walk(this)}addText(g){this.buffer+=i(g)}openNode(g){if(!o(g))return;let I=l(g.scope,{prefix:this.classPrefix});this.span(I)}closeNode(g){o(g)&&(this.buffer+=s)}value(){return this.buffer}span(g){this.buffer+=`<span class="${g}">`}},h=(g={})=>{let I={children:[]};return Object.assign(I,g),I},d=class os{constructor(){this.rootNode=h(),this.stack=[this.rootNode]}get top(){return this.stack[this.stack.length-1]}get root(){return this.rootNode}add(I){this.top.children.push(I)}openNode(I){let q=h({scope:I});this.add(q),this.stack.push(q)}closeNode(){if(this.stack.length>1)return this.stack.pop()}closeAllNodes(){for(;this.closeNode(););}toJSON(){return JSON.stringify(this.rootNode,null,4)}walk(I){return this.constructor._walk(I,this.rootNode)}static _walk(I,q){return typeof q=="string"?I.addText(q):q.children&&(I.openNode(q),q.children.forEach(he=>this._walk(I,he)),I.closeNode(q)),I}static _collapse(I){typeof I!="string"&&I.children&&(I.children.every(q=>typeof q=="string")?I.children=[I.children.join("")]:I.children.forEach(q=>{os._collapse(q)}))}},m=class extends d{constructor(g){super(),this.options=g}addText(g){g!==""&&this.add(g)}startScope(g){this.openNode(g)}endScope(){this.closeNode()}__addSublanguage(g,I){let q=g.root;I&&(q.scope=`language:${I}`),this.add(q)}toHTML(){return new c(this,this.options).value()}finalize(){return this.closeAllNodes(),!0}};function f(g){return g?typeof g=="string"?g:g.source:null}function p(g){return v("(?=",g,")")}function E(g){return v("(?:",g,")*")}function _(g){return v("(?:",g,")?")}function v(...g){return g.map(I=>f(I)).join("")}function x(g){let I=g[g.length-1];return typeof I=="object"&&I.constructor===Object?(g.splice(g.length-1,1),I):{}}function w(...g){return"("+(x(g).capture?"":"?:")+g.map(I=>f(I)).join("|")+")"}function D(g){return new RegExp(g.toString()+"|").exec("").length-1}function A(g,I){let q=g&&g.exec(I);return q&&q.index===0}var C=new RegExp(w(/\[(?:[^\\\]]|\\.)*\]/,/\(\?<(?![=!])[^>]+>/,/\(\?'[^']+'/,/\(\??/,/\\([1-9][0-9]*)/,/\\./));function T(g,{joinWith:I}){let q=0;return g.map(he=>{q+=1;let We=q,Ze=f(he),X="";for(;Ze.length>0;){let J=C.exec(Ze);if(!J){X+=Ze;break}X+=Ze.substring(0,J.index),Ze=Ze.substring(J.index+J[0].length),J[0][0]==="\\"&&J[1]?X+="\\"+String(Number(J[1])+We):(X+=J[0],(J[0]==="("||/^\(\?[<']/.test(J[0]))&&q++)}return X}).map(he=>`(${he})`).join(I)}var y=/\b\B/,b="[a-zA-Z]\\w*",S="[a-zA-Z_]\\w*",L="\\b\\d+(\\.\\d+)?",P="(-?)(\\b0[xX][a-fA-F0-9]+|(\\b\\d+(\\.\\d*)?|\\.\\d+)([eE][-+]?\\d+)?)",K="\\b(0b[01]+)",be="!|!=|!==|%|%=|&|&&|&=|\\*|\\*=|\\+|\\+=|,|-|-=|/=|/|:|;|<<|<<=|<=|<|===|==|=|>>>=|>>=|>=|>>>|>>|>|\\?|\\[|\\{|\\(|\\^|\\^=|\\||\\|=|\\|\\||~",De=(g={})=>{let I=/^#![ ]*\//;return g.binary&&(g.begin=v(I,/.*\b/,g.binary,/\b.*/)),a({scope:"meta",begin:I,end:/$/,relevance:0,"on:begin":(q,he)=>{q.index!==0&&he.ignoreMatch()}},g)},Fe={begin:"\\\\[\\s\\S]",relevance:0},oe={scope:"string",begin:"'",end:"'",illegal:"\\n",contains:[Fe]},Ce={scope:"string",begin:'"',end:'"',illegal:"\\n",contains:[Fe]},Y={begin:/\b(a|an|the|are|I'm|isn't|don't|doesn't|won't|but|just|should|pretty|simply|enough|gonna|going|wtf|so|such|will|you|your|they|like|more)\b/},ve=function(g,I,q={}){let he=a({scope:"comment",begin:g,end:I,contains:[]},q);he.contains.push({scope:"doctag",begin:"[ ]*(?=(TODO|FIXME|NOTE|BUG|OPTIMIZE|HACK|XXX):)",end:/(TODO|FIXME|NOTE|BUG|OPTIMIZE|HACK|XXX):/,excludeBegin:!0,relevance:0});let We=w("I","a","is","so","us","to","at","if","in","it","on",/[A-Za-z]+['](d|ve|re|ll|t|s|n)/,/[A-Za-z]+[-][a-z]+/,/[A-Za-z][a-z]{2,}/);return he.contains.push({begin:v(/[ ]+/,"(",We,/[.]?[:]?([.][ ]|[ ])/,"){3}")}),he},se=ve("//","$"),de=ve("/\\*","\\*/"),Z=ve("#","$"),Ue={scope:"number",begin:L,relevance:0},Re={scope:"number",begin:P,relevance:0},Te={scope:"number",begin:K,relevance:0},et={scope:"regexp",begin:/\/(?=[^/\n]*\/)/,end:/\/[gimuy]*/,contains:[Fe,{begin:/\[/,end:/\]/,relevance:0,contains:[Fe]}]},ye={scope:"title",begin:b,relevance:0},H={scope:"title",begin:S,relevance:0},Me={begin:"\\.\\s*"+S,relevance:0},ne=function(g){return Object.assign(g,{"on:begin":(I,q)=>{q.data._beginMatch=I[1]},"on:end":(I,q)=>{q.data._beginMatch!==I[1]&&q.ignoreMatch()}})},xe=Object.freeze({__proto__:null,APOS_STRING_MODE:oe,BACKSLASH_ESCAPE:Fe,BINARY_NUMBER_MODE:Te,BINARY_NUMBER_RE:K,COMMENT:ve,C_BLOCK_COMMENT_MODE:de,C_LINE_COMMENT_MODE:se,C_NUMBER_MODE:Re,C_NUMBER_RE:P,END_SAME_AS_BEGIN:ne,HASH_COMMENT_MODE:Z,IDENT_RE:b,MATCH_NOTHING_RE:y,METHOD_GUARD:Me,NUMBER_MODE:Ue,NUMBER_RE:L,PHRASAL_WORDS_MODE:Y,QUOTE_STRING_MODE:Ce,REGEXP_MODE:et,RE_STARTERS_RE:be,SHEBANG:De,TITLE_MODE:ye,UNDERSCORE_IDENT_RE:S,UNDERSCORE_TITLE_MODE:H});function Ge(g,I){g.input[g.index-1]==="."&&I.ignoreMatch()}function Se(g,I){g.className!==void 0&&(g.scope=g.className,delete g.className)}function re(g,I){I&&g.beginKeywords&&(g.begin="\\b("+g.beginKeywords.split(" ").join("|")+")(?!\\.)(?=\\b|\\s)",g.__beforeBegin=Ge,g.keywords=g.keywords||g.beginKeywords,delete g.beginKeywords,g.relevance===void 0&&(g.relevance=0))}function ue(g,I){Array.isArray(g.illegal)&&(g.illegal=w(...g.illegal))}function N(g,I){if(g.match){if(g.begin||g.end)throw new Error("begin & end are not supported with match");g.begin=g.match,delete g.match}}function B(g,I){g.relevance===void 0&&(g.relevance=1)}var M=(g,I)=>{if(!g.beforeMatch)return;if(g.starts)throw new Error("beforeMatch cannot be used with starts");let q=Object.assign({},g);Object.keys(g).forEach(he=>{delete g[he]}),g.keywords=q.keywords,g.begin=v(q.beforeMatch,p(q.begin)),g.starts={relevance:0,contains:[Object.assign(q,{endsParent:!0})]},g.relevance=0,delete q.beforeMatch},G=["of","and","for","in","not","or","if","then","parent","list","value"],U="keyword";function ie(g,I,q=U){let he=Object.create(null);return typeof g=="string"?We(q,g.split(" ")):Array.isArray(g)?We(q,g):Object.keys(g).forEach(function(Ze){Object.assign(he,ie(g[Ze],I,Ze))}),he;function We(Ze,X){I&&(X=X.map(J=>J.toLowerCase())),X.forEach(function(J){let ce=J.split("|");he[ce[0]]=[Ze,_e(ce[0],ce[1])]})}}function _e(g,I){return I?Number(I):le(g)?0:1}function le(g){return G.includes(g.toLowerCase())}var Le={},ge=g=>{console.error(g)},Ke=(g,...I)=>{console.log(`WARN: ${g}`,...I)},Je=(g,I)=>{Le[`${g}/${I}`]||(console.log(`Deprecated as of ${g}. ${I}`),Le[`${g}/${I}`]=!0)},wt=new Error;function Et(g,I,{key:q}){let he=0,We=g[q],Ze={},X={};for(let J=1;J<=I.length;J++)X[J+he]=We[J],Ze[J+he]=!0,he+=D(I[J-1]);g[q]=X,g[q]._emit=Ze,g[q]._multi=!0}function lt(g){if(Array.isArray(g.begin)){if(g.skip||g.excludeBegin||g.returnBegin)throw ge("skip, excludeBegin, returnBegin not compatible with beginScope: {}"),wt;if(typeof g.beginScope!="object"||g.beginScope===null)throw ge("beginScope must be object"),wt;Et(g,g.begin,{key:"beginScope"}),g.begin=T(g.begin,{joinWith:""})}}function tt(g){if(Array.isArray(g.end)){if(g.skip||g.excludeEnd||g.returnEnd)throw ge("skip, excludeEnd, returnEnd not compatible with endScope: {}"),wt;if(typeof g.endScope!="object"||g.endScope===null)throw ge("endScope must be object"),wt;Et(g,g.end,{key:"endScope"}),g.end=T(g.end,{joinWith:""})}}function kt(g){g.scope&&typeof g.scope=="object"&&g.scope!==null&&(g.beginScope=g.scope,delete g.scope)}function Wt(g){kt(g),typeof g.beginScope=="string"&&(g.beginScope={_wrap:g.beginScope}),typeof g.endScope=="string"&&(g.endScope={_wrap:g.endScope}),lt(g),tt(g)}function En(g){function I(X,J){return new RegExp(f(X),"m"+(g.case_insensitive?"i":"")+(g.unicodeRegex?"u":"")+(J?"g":""))}class q{constructor(){this.matchIndexes={},this.regexes=[],this.matchAt=1,this.position=0}addRule(J,ce){ce.position=this.position++,this.matchIndexes[this.matchAt]=ce,this.regexes.push([ce,J]),this.matchAt+=D(J)+1}compile(){this.regexes.length===0&&(this.exec=()=>null);let J=this.regexes.map(ce=>ce[1]);this.matcherRe=I(T(J,{joinWith:"|"}),!0),this.lastIndex=0}exec(J){this.matcherRe.lastIndex=this.lastIndex;let ce=this.matcherRe.exec(J);if(!ce)return null;let He=ce.findIndex((ht,Lt)=>Lt>0&&ht!==void 0),$e=this.matchIndexes[He];return ce.splice(0,He),Object.assign(ce,$e)}}class he{constructor(){this.rules=[],this.multiRegexes=[],this.count=0,this.lastIndex=0,this.regexIndex=0}getMatcher(J){if(this.multiRegexes[J])return this.multiRegexes[J];let ce=new q;return this.rules.slice(J).forEach(([He,$e])=>ce.addRule(He,$e)),ce.compile(),this.multiRegexes[J]=ce,ce}resumingScanAtSamePosition(){return this.regexIndex!==0}considerAll(){this.regexIndex=0}addRule(J,ce){this.rules.push([J,ce]),ce.type==="begin"&&this.count++}exec(J){let ce=this.getMatcher(this.regexIndex);ce.lastIndex=this.lastIndex;let He=ce.exec(J);if(this.resumingScanAtSamePosition()&&!(He&&He.index===this.lastIndex)){let $e=this.getMatcher(0);$e.lastIndex=this.lastIndex+1,He=$e.exec(J)}return He&&(this.regexIndex+=He.position+1,this.regexIndex===this.count&&this.considerAll()),He}}function We(X){let J=new he;return X.contains.forEach(ce=>J.addRule(ce.begin,{rule:ce,type:"begin"})),X.terminatorEnd&&J.addRule(X.terminatorEnd,{type:"end"}),X.illegal&&J.addRule(X.illegal,{type:"illegal"}),J}function Ze(X,J){let ce=X;if(X.isCompiled)return ce;[Se,N,Wt,M].forEach($e=>$e(X,J)),g.compilerExtensions.forEach($e=>$e(X,J)),X.__beforeBegin=null,[re,ue,B].forEach($e=>$e(X,J)),X.isCompiled=!0;let He=null;return typeof X.keywords=="object"&&X.keywords.$pattern&&(X.keywords=Object.assign({},X.keywords),He=X.keywords.$pattern,delete X.keywords.$pattern),He=He||/\w+/,X.keywords&&(X.keywords=ie(X.keywords,g.case_insensitive)),ce.keywordPatternRe=I(He,!0),J&&(X.begin||(X.begin=/\B|\b/),ce.beginRe=I(ce.begin),!X.end&&!X.endsWithParent&&(X.end=/\B|\b/),X.end&&(ce.endRe=I(ce.end)),ce.terminatorEnd=f(ce.end)||"",X.endsWithParent&&J.terminatorEnd&&(ce.terminatorEnd+=(X.end?"|":"")+J.terminatorEnd)),X.illegal&&(ce.illegalRe=I(X.illegal)),X.contains||(X.contains=[]),X.contains=[].concat(...X.contains.map(function($e){return Un($e==="self"?X:$e)})),X.contains.forEach(function($e){Ze($e,ce)}),X.starts&&Ze(X.starts,J),ce.matcher=We(ce),ce}if(g.compilerExtensions||(g.compilerExtensions=[]),g.contains&&g.contains.includes("self"))throw new Error("ERR: contains `self` is not supported at the top-level of a language.  See documentation.");return g.classNameAliases=a(g.classNameAliases||{}),Ze(g)}function pn(g){return g?g.endsWithParent||pn(g.starts):!1}function Un(g){return g.variants&&!g.cachedVariants&&(g.cachedVariants=g.variants.map(function(I){return a(g,{variants:null},I)})),g.cachedVariants?g.cachedVariants:pn(g)?a(g,{starts:g.starts?a(g.starts):null}):Object.isFrozen(g)?a(g):g}var Xt="11.12.0",An=class extends Error{constructor(g,I){super(g),this.name="HTMLInjectionError",this.html=I}},fn=i,$n=a,qn=Symbol("nomatch"),mr=7,Cn=function(g){let I=Object.create(null),q=Object.create(null),he=[],We=!0,Ze="Could not find the language '{}', did you forget to load/include a language module?",X={disableAutodetect:!0,name:"Plain text",contains:[]},J={ignoreUnescapedHTML:!1,throwUnescapedHTML:!1,noHighlightRe:/^(no-?highlight)$/i,languageDetectRe:/\blang(?:uage)?-([\w-]+)\b/i,classPrefix:"hljs-",cssSelector:"pre code",languages:null,__emitter:m};function ce(z){return J.noHighlightRe.test(z)}function He(z){let ee=z.className+" ";ee+=z.parentNode?z.parentNode.className:"";let ke=J.languageDetectRe.exec(ee);if(ke){let Ne=jt(ke[1]);return Ne||(Ke(Ze.replace("{}",ke[1])),Ke("Falling back to no-highlight mode for this block.",z)),Ne?ke[1]:"no-highlight"}return ee.split(/\s+/).find(Ne=>ce(Ne)||jt(Ne))}function $e(z,ee,ke){let Ne="",Xe="";typeof ee=="object"?(Ne=z,ke=ee.ignoreIllegals,Xe=ee.language):(Je("10.7.0","highlight(lang, code, ...args) has been deprecated."),Je("10.7.0",`Please use highlight(code, options) instead.
https://github.com/highlightjs/highlight.js/issues/2277`),Xe=z,Ne=ee),ke===void 0&&(ke=!0);let ct={code:Ne,language:Xe};Zt("before:highlight",ct);let Tt=ct.result?ct.result:ht(ct.language,ct.code,ke);return Tt.code=ct.code,Zt("after:highlight",Tt),Tt}function ht(z,ee,ke,Ne){let Xe=Object.create(null);function ct($,Q){return $.keywords[Q]}function Tt(){if(!pe.keywords){at.addText(Oe);return}let $=0;pe.keywordPatternRe.lastIndex=0;let Q=pe.keywordPatternRe.exec(Oe),me="";for(;Q;){me+=Oe.substring($,Q.index);let we=Ct.case_insensitive?Q[0].toLowerCase():Q[0],ot=ct(pe,we);if(ot){let[gt,bn]=ot;if(at.addText(me),me="",Xe[we]=(Xe[we]||0)+1,Xe[we]<=mr&&(Kt+=bn),gt.startsWith("_"))me+=Q[0];else{let Dt=Ct.classNameAliases[gt]||gt;At(Q[0],Dt)}}else me+=Q[0];$=pe.keywordPatternRe.lastIndex,Q=pe.keywordPatternRe.exec(Oe)}me+=Oe.substring($),at.addText(me)}function On(){if(Oe==="")return;let $=null;if(typeof pe.subLanguage=="string"){if(!I[pe.subLanguage]){at.addText(Oe);return}$=ht(pe.subLanguage,Oe,!0,Hn[pe.subLanguage]),Hn[pe.subLanguage]=$._top}else $=mn(Oe,pe.subLanguage.length?pe.subLanguage:null);pe.relevance>0&&(Kt+=$.relevance),at.__addSublanguage($._emitter,$.language)}function nt(){pe.subLanguage!=null?On():Tt(),Oe=""}function At($,Q){$!==""&&(at.startScope(Q),at.addText($),at.endScope())}function Fn($,Q){let me=1,we=Q.length-1;for(;me<=we;){if(!$._emit[me]){me++;continue}let ot=Ct.classNameAliases[$[me]]||$[me],gt=Q[me];ot?At(gt,ot):(Oe=gt,Tt(),Oe=""),me++}}function en($,Q){return $.scope&&typeof $.scope=="string"&&at.openNode(Ct.classNameAliases[$.scope]||$.scope),$.beginScope&&($.beginScope._wrap?(At(Oe,Ct.classNameAliases[$.beginScope._wrap]||$.beginScope._wrap),Oe=""):$.beginScope._multi&&(Fn($.beginScope,Q),Oe="")),pe=Object.create($,{parent:{value:pe}}),pe}function Tn($,Q,me){let we=A($.endRe,me);if(we){if($["on:end"]){let ot=new r($);$["on:end"](Q,ot),ot.isMatchIgnored&&(we=!1)}if(we){for(;$.endsParent&&$.parent;)$=$.parent;return $}}if($.endsWithParent)return Tn($.parent,Q,me)}function Vr($){return pe.matcher.regexIndex===0?(Oe+=$[0],1):(Yn=!0,0)}function Qr($){let Q=$[0],me=$.rule,we=new r(me),ot=[me.__beforeBegin,me["on:begin"]];for(let gt of ot)if(gt&&(gt($,we),we.isMatchIgnored))return Vr(Q);return me.skip?Oe+=Q:(me.excludeBegin&&(Oe+=Q),nt(),!me.returnBegin&&!me.excludeBegin&&(Oe=Q)),en(me,$),me.returnBegin?0:Q.length}function ei($){let Q=$[0],me=ee.substring($.index),we=Tn(pe,$,me);if(!we)return qn;let ot=pe;pe.endScope&&pe.endScope._wrap?(nt(),At(Q,pe.endScope._wrap)):pe.endScope&&pe.endScope._multi?(nt(),Fn(pe.endScope,$)):ot.skip?Oe+=Q:(ot.returnEnd||ot.excludeEnd||(Oe+=Q),nt(),ot.excludeEnd&&(Oe=Q));do pe.scope&&at.closeNode(),!pe.skip&&!pe.subLanguage&&(Kt+=pe.relevance),pe=pe.parent;while(pe!==we.parent);return we.starts&&en(we.starts,$),ot.returnEnd?0:Q.length}function _r(){let $=[];for(let Q=pe;Q!==Ct;Q=Q.parent)Q.scope&&$.unshift(Q.scope);$.forEach(Q=>at.openNode(Q))}let tn={};function Zn($,Q){let me=Q&&Q[0];if(Oe+=$,me==null)return nt(),0;if(tn.type==="begin"&&Q.type==="end"&&tn.index===Q.index&&me===""){if(Oe+=ee.slice(Q.index,Q.index+1),!We){let we=new Error(`0 width match regex (${z})`);throw we.languageName=z,we.badRule=tn.rule,we}return 1}if(tn=Q,Q.type==="begin")return Qr(Q);if(Q.type==="illegal"&&!ke){let we=new Error('Illegal lexeme "'+me+'" for mode "'+(pe.scope||"<unnamed>")+'"');throw we.mode=pe,we}else if(Q.type==="end"){let we=ei(Q);if(we!==qn)return we}if(Q.type==="illegal"&&me==="")return Q.index===ee.length||(Oe+=`
`),1;if(gn>1e5&&gn>Q.index*3)throw new Error("potential infinite loop, way more iterations than matches");return Oe+=me,me.length}let Ct=jt(z);if(!Ct)throw ge(Ze.replace("{}",z)),new Error('Unknown language: "'+z+'"');let ti=En(Ct),Kn="",pe=Ne||ti,Hn={},at=new J.__emitter(J);_r();let Oe="",Kt=0,Rt=0,gn=0,Yn=!1;try{if(Ct.__emitTokens)Ct.__emitTokens(ee,at);else{for(pe.matcher.considerAll();;){gn++,Yn?Yn=!1:pe.matcher.considerAll(),pe.matcher.lastIndex=Rt;let $=pe.matcher.exec(ee);if(!$)break;let Q=ee.substring(Rt,$.index),me=Zn(Q,$);Rt=$.index+me}Zn(ee.substring(Rt))}return at.finalize(),Kn=at.toHTML(),{language:z,value:Kn,relevance:Kt,illegal:!1,_emitter:at,_top:pe}}catch($){if($.message&&$.message.includes("Illegal"))return{language:z,value:fn(ee),illegal:!0,relevance:0,_illegalBy:{message:$.message,index:Rt,context:ee.slice(Rt-100,Rt+100),mode:$.mode,resultSoFar:Kn},_emitter:at};if(We)return{language:z,value:fn(ee),illegal:!1,relevance:0,errorRaised:$,_emitter:at,_top:pe};throw $}}function Lt(z){let ee={value:fn(z),illegal:!1,relevance:0,_top:X,_emitter:new J.__emitter(J)};return ee._emitter.addText(z),ee}function mn(z,ee){ee=ee||J.languages||Object.keys(I);let ke=Lt(z),Ne=ee.filter(jt).filter(Qt).map(nt=>ht(nt,z,!1));Ne.unshift(ke);let Xe=Ne.sort((nt,At)=>{if(nt.relevance!==At.relevance)return At.relevance-nt.relevance;if(nt.language&&At.language){if(jt(nt.language).supersetOf===At.language)return 1;if(jt(At.language).supersetOf===nt.language)return-1}return 0}),[ct,Tt]=Xe,On=ct;return On.secondBest=Tt,On}function gr(z,ee,ke){let Ne=ee&&q[ee]||ke;z.classList.add("hljs"),z.classList.add(`language-${Ne}`)}function Jn(z){let ee=null,ke=He(z);if(ce(ke))return;if(Zt("before:highlightElement",{el:z,language:ke}),z.dataset.highlighted){console.log("Element previously highlighted. To highlight again, first unset `dataset.highlighted`.",z);return}if(z.children.length>0&&(J.ignoreUnescapedHTML||(console.warn("One of your code blocks includes unescaped HTML. This is a potentially serious security risk."),console.warn("https://github.com/highlightjs/highlight.js/wiki/security"),console.warn("The element with unescaped HTML:"),console.warn(z)),J.throwUnescapedHTML))throw new An("One of your code blocks includes unescaped HTML.",z.innerHTML);ee=z;let Ne=ee.textContent,Xe=ke?$e(Ne,{language:ke,ignoreIllegals:!0}):mn(Ne);z.innerHTML=Xe.value,z.dataset.highlighted="yes",gr(z,ke,Xe.language),z.result={language:Xe.language,re:Xe.relevance,relevance:Xe.relevance},Xe.secondBest&&(z.secondBest={language:Xe.secondBest.language,relevance:Xe.secondBest.relevance}),Zt("after:highlightElement",{el:z,result:Xe,text:Ne})}function Kr(z){J=$n(J,z)}let Wn=()=>{Dn(),Je("10.6.0","initHighlighting() deprecated.  Use highlightAll() now.")};function Hr(){Dn(),Je("10.6.0","initHighlightingOnLoad() deprecated.  Use highlightAll() now.")}let Rn=!1;function Dn(){function z(){Dn()}if(document.readyState==="loading"){Rn||window.addEventListener("DOMContentLoaded",z,!1),Rn=!0;return}document.querySelectorAll(J.cssSelector).forEach(Jn)}function Yr(z,ee){let ke=null;try{ke=ee(g)}catch(Ne){if(ge("Language definition for '{}' could not be registered.".replace("{}",z)),We)ge(Ne);else throw Ne;ke=X}ke.name||(ke.name=z),I[z]=ke,ke.rawDefinition=ee.bind(null,g),ke.aliases&&qe(ke.aliases,{languageName:z})}function Vt(z){delete I[z];for(let ee of Object.keys(q))q[ee]===z&&delete q[ee]}function Gr(){return Object.keys(I)}function jt(z){return z=(z||"").toLowerCase(),I[z]||I[q[z]]}function qe(z,{languageName:ee}){typeof z=="string"&&(z=[z]),z.forEach(ke=>{q[ke.toLowerCase()]=ee})}function Qt(z){let ee=jt(z);return ee&&!ee.disableAutodetect}function Sn(z){z["before:highlightBlock"]&&!z["before:highlightElement"]&&(z["before:highlightElement"]=ee=>{z["before:highlightBlock"](Object.assign({block:ee.el},ee))}),z["after:highlightBlock"]&&!z["after:highlightElement"]&&(z["after:highlightElement"]=ee=>{z["after:highlightBlock"](Object.assign({block:ee.el},ee))})}function Xr(z){Sn(z),he.push(z)}function br(z){let ee=he.indexOf(z);ee!==-1&&he.splice(ee,1)}function Zt(z,ee){let ke=z;he.forEach(function(Ne){Ne[ke]&&Ne[ke](ee)})}function yr(z){return Je("10.7.0","highlightBlock will be removed entirely in v12.0"),Je("10.7.0","Please use highlightElement now."),Jn(z)}Object.assign(g,{highlight:$e,highlightAuto:mn,highlightAll:Dn,highlightElement:Jn,highlightBlock:yr,configure:Kr,initHighlighting:Wn,initHighlightingOnLoad:Hr,registerLanguage:Yr,unregisterLanguage:Vt,listLanguages:Gr,getLanguage:jt,registerAliases:qe,autoDetection:Qt,inherit:$n,addPlugin:Xr,removePlugin:br}),g.debugMode=function(){We=!1},g.safeMode=function(){We=!0},g.versionString=Xt,g.regex={concat:v,lookahead:p,either:w,optional:_,anyNumberOfTimes:E};for(let z in xe)typeof xe[z]=="object"&&n(xe[z]);return Object.assign(g,xe),g},It=Cn({});It.newInstance=()=>Cn({}),t.exports=It,It.HighlightJS=It,It.default=It}),uh=lh(ch(),1),ss=uh.default;is="[A-Za-z$_][0-9A-Za-z$_]*",ph=["as","in","of","if","for","while","finally","var","new","function","do","return","void","else","break","catch","instanceof","with","throw","case","default","try","switch","continue","typeof","delete","let","yield","const","class","debugger","async","await","static","import","from","export","extends","using"],fh=["true","false","null","undefined","NaN","Infinity"],ls=["Object","Function","Boolean","Symbol","Math","Date","Number","BigInt","String","RegExp","Array","Float32Array","Float64Array","Int8Array","Uint8Array","Uint8ClampedArray","Int16Array","Int32Array","Uint16Array","Uint32Array","BigInt64Array","BigUint64Array","Set","Map","WeakSet","WeakMap","ArrayBuffer","SharedArrayBuffer","Atomics","DataView","JSON","Promise","Generator","GeneratorFunction","AsyncFunction","Reflect","Proxy","Intl","WebAssembly"],cs=["Error","EvalError","InternalError","RangeError","ReferenceError","SyntaxError","TypeError","URIError"],us=["setInterval","setTimeout","clearInterval","clearTimeout","require","exports","eval","isFinite","isNaN","parseFloat","parseInt","decodeURI","decodeURIComponent","encodeURI","encodeURIComponent","escape","unescape"],mh=["arguments","this","super","console","window","document","localStorage","sessionStorage","module","self","global"],gh=[].concat(us,ls,cs);_h="([-+]?)(\\b0[xX][a-fA-F0-9]+|(\\b\\d+(\\.\\d*)?|\\.\\d+)([eE][-+]?\\d+)?)|NaN|[-+]?Infinity",kh={scope:"number",match:_h,relevance:0};Eh=e=>({IMPORTANT:{scope:"meta",begin:"!important"},BLOCK_COMMENT:e.C_BLOCK_COMMENT_MODE,HEXCOLOR:{scope:"number",begin:/#(([0-9a-fA-F]{3,4})|(([0-9a-fA-F]{2}){3,4}))\b/},UNICODE_RANGE:{scope:"number",begin:/\b[Uu]\+[0-9A-Fa-f][0-9A-Fa-f?]{0,5}(-[0-9A-Fa-f][0-9A-Fa-f]{0,5})?/},FUNCTION_DISPATCH:{className:"built_in",begin:/[\w-]+(?=\()/},ATTRIBUTE_SELECTOR_MODE:{scope:"selector-attr",begin:/\[/,end:/\]/,illegal:"$",contains:[e.APOS_STRING_MODE,e.QUOTE_STRING_MODE]},CSS_NUMBER_MODE:{scope:"number",begin:e.NUMBER_RE+"(%|em|ex|ch|rem|vw|vh|vmin|vmax|cm|mm|in|pt|pc|px|deg|grad|rad|turn|s|ms|Hz|kHz|dpi|dpcm|dppx)?",relevance:0},CSS_VARIABLE:{className:"attr",begin:/--[A-Za-z_][A-Za-z0-9_-]*/}}),Ah=["a","abbr","address","article","aside","audio","b","blockquote","body","button","canvas","caption","cite","code","dd","del","details","dfn","div","dl","dt","em","fieldset","figcaption","figure","footer","form","h1","h2","h3","h4","h5","h6","header","hgroup","html","i","iframe","img","input","ins","kbd","label","legend","li","main","mark","menu","nav","object","ol","optgroup","option","p","picture","q","quote","samp","section","select","source","span","strong","summary","sup","table","tbody","td","textarea","tfoot","th","thead","time","tr","ul","var","video"],Ch=["defs","g","marker","mask","pattern","svg","switch","symbol","feBlend","feColorMatrix","feComponentTransfer","feComposite","feConvolveMatrix","feDiffuseLighting","feDisplacementMap","feFlood","feGaussianBlur","feImage","feMerge","feMorphology","feOffset","feSpecularLighting","feTile","feTurbulence","linearGradient","radialGradient","stop","circle","ellipse","image","line","path","polygon","polyline","rect","text","use","textPath","tspan","foreignObject","clipPath"],Rh=[...Ah,...Ch],Dh=["any-hover","any-pointer","aspect-ratio","color","color-gamut","color-index","device-aspect-ratio","device-height","device-width","display-mode","forced-colors","grid","height","hover","inverted-colors","monochrome","orientation","overflow-block","overflow-inline","pointer","prefers-color-scheme","prefers-contrast","prefers-reduced-motion","prefers-reduced-transparency","resolution","scan","scripting","update","width","min-width","max-width","min-height","max-height"].sort().reverse(),Sh=["active","any-link","blank","checked","current","default","defined","dir","disabled","drop","empty","enabled","first","first-child","first-of-type","fullscreen","future","focus","focus-visible","focus-within","has","host","host-context","hover","indeterminate","in-range","invalid","is","lang","last-child","last-of-type","left","link","local-link","not","nth-child","nth-col","nth-last-child","nth-last-col","nth-last-of-type","nth-of-type","only-child","only-of-type","optional","out-of-range","past","placeholder-shown","read-only","read-write","required","right","root","scope","target","target-within","user-invalid","valid","visited","where"].sort().reverse(),Oh=["after","backdrop","before","cue","cue-region","first-letter","first-line","grammar-error","marker","part","placeholder","selection","slotted","spelling-error"].sort().reverse(),Fh=["accent-color","align-content","align-items","align-self","alignment-baseline","all","anchor-name","animation","animation-composition","animation-delay","animation-direction","animation-duration","animation-fill-mode","animation-iteration-count","animation-name","animation-play-state","animation-range","animation-range-end","animation-range-start","animation-timeline","animation-timing-function","appearance","aspect-ratio","backdrop-filter","backface-visibility","background","background-attachment","background-blend-mode","background-clip","background-color","background-image","background-origin","background-position","background-position-x","background-position-y","background-repeat","background-size","baseline-shift","block-size","border","border-block","border-block-color","border-block-end","border-block-end-color","border-block-end-style","border-block-end-width","border-block-start","border-block-start-color","border-block-start-style","border-block-start-width","border-block-style","border-block-width","border-bottom","border-bottom-color","border-bottom-left-radius","border-bottom-right-radius","border-bottom-style","border-bottom-width","border-collapse","border-color","border-end-end-radius","border-end-start-radius","border-image","border-image-outset","border-image-repeat","border-image-slice","border-image-source","border-image-width","border-inline","border-inline-color","border-inline-end","border-inline-end-color","border-inline-end-style","border-inline-end-width","border-inline-start","border-inline-start-color","border-inline-start-style","border-inline-start-width","border-inline-style","border-inline-width","border-left","border-left-color","border-left-style","border-left-width","border-radius","border-right","border-right-color","border-right-style","border-right-width","border-spacing","border-start-end-radius","border-start-start-radius","border-style","border-top","border-top-color","border-top-left-radius","border-top-right-radius","border-top-style","border-top-width","border-width","bottom","box-align","box-decoration-break","box-direction","box-flex","box-flex-group","box-lines","box-ordinal-group","box-orient","box-pack","box-shadow","box-sizing","break-after","break-before","break-inside","caption-side","caret-color","clear","clip","clip-path","clip-rule","color","color-interpolation","color-interpolation-filters","color-profile","color-rendering","color-scheme","column-count","column-fill","column-gap","column-rule","column-rule-color","column-rule-style","column-rule-width","column-span","column-width","columns","contain","contain-intrinsic-block-size","contain-intrinsic-height","contain-intrinsic-inline-size","contain-intrinsic-size","contain-intrinsic-width","container","container-name","container-type","content","content-visibility","corner-bottom-left-shape","corner-bottom-right-shape","corner-shape","corner-top-left-shape","corner-top-right-shape","counter-increment","counter-reset","counter-set","cue","cue-after","cue-before","cursor","cx","cy","direction","display","dominant-baseline","empty-cells","enable-background","field-sizing","fill","fill-opacity","fill-rule","filter","flex","flex-basis","flex-direction","flex-flow","flex-grow","flex-shrink","flex-wrap","float","flood-color","flood-opacity","flow","font","font-display","font-family","font-feature-settings","font-kerning","font-language-override","font-optical-sizing","font-palette","font-size","font-size-adjust","font-smooth","font-smoothing","font-stretch","font-style","font-synthesis","font-synthesis-position","font-synthesis-small-caps","font-synthesis-style","font-synthesis-weight","font-variant","font-variant-alternates","font-variant-caps","font-variant-east-asian","font-variant-emoji","font-variant-ligatures","font-variant-numeric","font-variant-position","font-variation-settings","font-weight","forced-color-adjust","gap","glyph-orientation-horizontal","glyph-orientation-vertical","grid","grid-area","grid-auto-columns","grid-auto-flow","grid-auto-rows","grid-column","grid-column-end","grid-column-start","grid-gap","grid-row","grid-row-end","grid-row-start","grid-template","grid-template-areas","grid-template-columns","grid-template-rows","hanging-punctuation","height","hyphenate-character","hyphenate-limit-chars","hyphens","icon","image-orientation","image-rendering","image-resolution","ime-mode","initial-letter","initial-letter-align","inline-size","inset","inset-area","inset-block","inset-block-end","inset-block-start","inset-inline","inset-inline-end","inset-inline-start","isolation","justify-content","justify-items","justify-self","kerning","left","letter-spacing","lighting-color","line-break","line-height","line-height-step","list-style","list-style-image","list-style-position","list-style-type","margin","margin-block","margin-block-end","margin-block-start","margin-bottom","margin-inline","margin-inline-end","margin-inline-start","margin-left","margin-right","margin-top","margin-trim","marker","marker-end","marker-mid","marker-start","marks","mask","mask-border","mask-border-mode","mask-border-outset","mask-border-repeat","mask-border-slice","mask-border-source","mask-border-width","mask-clip","mask-composite","mask-image","mask-mode","mask-origin","mask-position","mask-repeat","mask-size","mask-type","masonry-auto-flow","math-depth","math-shift","math-style","max-block-size","max-height","max-inline-size","max-width","min-block-size","min-height","min-inline-size","min-width","mix-blend-mode","nav-down","nav-index","nav-left","nav-right","nav-up","none","normal","object-fit","object-position","offset","offset-anchor","offset-distance","offset-path","offset-position","offset-rotate","opacity","order","orphans","outline","outline-color","outline-offset","outline-style","outline-width","overflow","overflow-anchor","overflow-block","overflow-clip-margin","overflow-inline","overflow-wrap","overflow-x","overflow-y","overlay","overscroll-behavior","overscroll-behavior-block","overscroll-behavior-inline","overscroll-behavior-x","overscroll-behavior-y","padding","padding-block","padding-block-end","padding-block-start","padding-bottom","padding-inline","padding-inline-end","padding-inline-start","padding-left","padding-right","padding-top","page","page-break-after","page-break-before","page-break-inside","paint-order","pause","pause-after","pause-before","perspective","perspective-origin","place-content","place-items","place-self","pointer-events","position","position-anchor","position-visibility","print-color-adjust","quotes","r","resize","rest","rest-after","rest-before","right","rotate","row-gap","ruby-align","ruby-position","scale","scroll-behavior","scroll-margin","scroll-margin-block","scroll-margin-block-end","scroll-margin-block-start","scroll-margin-bottom","scroll-margin-inline","scroll-margin-inline-end","scroll-margin-inline-start","scroll-margin-left","scroll-margin-right","scroll-margin-top","scroll-padding","scroll-padding-block","scroll-padding-block-end","scroll-padding-block-start","scroll-padding-bottom","scroll-padding-inline","scroll-padding-inline-end","scroll-padding-inline-start","scroll-padding-left","scroll-padding-right","scroll-padding-top","scroll-snap-align","scroll-snap-stop","scroll-snap-type","scroll-timeline","scroll-timeline-axis","scroll-timeline-name","scrollbar-color","scrollbar-gutter","scrollbar-width","shape-image-threshold","shape-margin","shape-outside","shape-rendering","speak","speak-as","src","stop-color","stop-opacity","stroke","stroke-dasharray","stroke-dashoffset","stroke-linecap","stroke-linejoin","stroke-miterlimit","stroke-opacity","stroke-width","tab-size","table-layout","text-align","text-align-all","text-align-last","text-anchor","text-combine-upright","text-decoration","text-decoration-color","text-decoration-line","text-decoration-skip","text-decoration-skip-ink","text-decoration-style","text-decoration-thickness","text-emphasis","text-emphasis-color","text-emphasis-position","text-emphasis-style","text-indent","text-justify","text-orientation","text-overflow","text-rendering","text-shadow","text-size-adjust","text-transform","text-underline-offset","text-underline-position","text-wrap","text-wrap-mode","text-wrap-style","timeline-scope","top","touch-action","transform","transform-box","transform-origin","transform-style","transition","transition-behavior","transition-delay","transition-duration","transition-property","transition-timing-function","translate","unicode-bidi","unicode-range","user-modify","user-select","vector-effect","vertical-align","view-timeline","view-timeline-axis","view-timeline-inset","view-timeline-name","view-transition-name","visibility","voice-balance","voice-duration","voice-family","voice-pitch","voice-range","voice-rate","voice-stress","voice-volume","white-space","white-space-collapse","widows","width","will-change","word-break","word-spacing","word-wrap","writing-mode","x","y","z-index","zoom"].sort().reverse();for(let[e,t]of Object.entries({c:dh,cpp:hh,javascript:bh,python:yh,json:xh,sql:vh,xml:wh,css:Th}))ss.registerLanguage(e,t);Mh=ss});var jh={};Vi(jh,{canRender:()=>ks,dispose:()=>Ki,render:()=>Lh});var dt={type:"string",minLength:1,maxLength:1200},Vn={type:"number",minimum:-1e12,maximum:1e12},oi={type:"string",pattern:"^[A-Za-z][A-Za-z0-9_-]{0,39}$"},xt=e=>({type:"object",properties:e,required:Object.keys(e),additionalProperties:!1}),rn=(e,t=1,n=48)=>({type:"array",items:e,minItems:t,maxItems:n}),Mn={length:{mm:[.001,0],cm:[.01,0],m:[1,0],km:[1e3,0]},mass:{mg:[1e-6,0],g:[.001,0],kg:[1,0]},time:{s:[1,0],min:[60,0],h:[3600,0]},temperature:{"\xB0C":[1,273.15],K:[1,0],"\xB0F":[5/9,255.3722222222222]}},Qi={enum:Object.values(Mn).flatMap(Object.keys)},xr=[["flashcards","\u8BB0\u5FC6\u5361",xt({cards:rn(xt({front:dt,back:dt}))}),{cards:[{front:"\u901F\u5EA6\u7684\u56FD\u9645\u5355\u4F4D\u662F\u4EC0\u4E48\uFF1F",back:"\u7C73\u6BCF\u79D2\uFF0C\u8BB0\u4F5C m/s\u3002"},{front:"\u5300\u901F\u8FD0\u52A8\u4E2D\uFF0C\u600E\u6837\u6C42\u8DEF\u7A0B\uFF1F",back:"\u8DEF\u7A0B\u7B49\u4E8E\u901F\u5EA6\u4E58\u65F6\u95F4\u3002"}]},"\u6BCF\u5F20\u5361\u53EA\u95EE\u4E00\u4E2A\u53EF\u56DE\u5FC6\u7684\u95EE\u9898\uFF0C\u80CC\u9762\u7ED9\u51FA\u7B54\u6848\u548C\u7B80\u77ED\u89E3\u91CA\u3002"],["glossary","\u672F\u8BED\u8868",xt({entries:rn(xt({term:dt,definition:dt}))}),{entries:[{term:"\u659C\u7387",definition:"\u6A2A\u5750\u6807\u6BCF\u589E\u52A0\u4E00\u4E2A\u5355\u4F4D\u65F6\uFF0C\u76F4\u7EBF\u4E0A\u7EB5\u5750\u6807\u7684\u6539\u53D8\u91CF\u3002"}]},"\u672F\u8BED\u53EF\u68C0\u7D22\uFF0C\u6BCF\u6761\u5B9A\u4E49\u5E94\u80FD\u72EC\u7ACB\u9605\u8BFB\u3002"],["source-card","\u8D44\u6599\u6765\u6E90",xt({sources:rn(xt({title:dt,publisher:dt,url:{type:"string",maxLength:2048,pattern:"^https?://"},note:dt}),1,24)}),{sources:[{title:"\u56FD\u9645\u5355\u4F4D\u5236",publisher:"\u56FD\u9645\u8BA1\u91CF\u5C40",url:"https://www.bipm.org/en/measurement-units",note:"\u7528\u4E8E\u6838\u5BF9\u5355\u4F4D\u540D\u79F0\u3001\u7B26\u53F7\u548C\u91CF\u7EB2\u3002"}]},"\u8BF4\u660E\u6BCF\u6761\u6765\u6E90\u652F\u6301\u54EA\u4E2A\u7ED3\u8BBA\uFF0C\u586B\u5199\u53EF\u6838\u9A8C\u7684\u8D44\u6599\u540D\u3001\u53D1\u5E03\u65B9\u548C HTTP(S) \u5730\u5740\u3002"],["order-practice","\u6392\u5E8F\u7EC3\u4E60",xt({prompt:dt,steps:rn(dt,2,20)}),{prompt:"\u6309\u6D4B\u91CF\u6D41\u7A0B\u6392\u5217\u64CD\u4F5C",steps:["\u68C0\u67E5\u96F6\u70B9","\u8FDB\u884C\u6D4B\u91CF","\u8BB0\u5F55\u8BFB\u6570\u4E0E\u5355\u4F4D"]},"steps \u6309\u6B63\u786E\u987A\u5E8F\u5199\u5165\uFF0C\u9605\u8BFB\u5668\u6253\u4E71\u5C55\u793A\u3002\u6BCF\u4E00\u6B65\u987B\u53EF\u533A\u5206\u3002"],["branching","\u5206\u652F\u63A8\u6F14",xt({start:oi,nodes:rn(xt({id:oi,text:dt,choices:rn(xt({label:dt,to:oi}),0,8)}),1,32)}),{start:"start",nodes:[{id:"start",text:"\u4E24\u7EC4\u6D4B\u91CF\u76F8\u5DEE\u8F83\u5927\uFF0C\u53EF\u4EE5\u5148\u68C0\u67E5\u4EC0\u4E48\uFF1F",choices:[{label:"\u91CF\u7A0B\u548C\u5355\u4F4D",to:"units"},{label:"\u6D4B\u91CF\u6761\u4EF6",to:"condition"}]},{id:"units",text:"\u7EDF\u4E00\u91CF\u7A0B\u4E0E\u5355\u4F4D\u540E\u518D\u6BD4\u8F83\u8BFB\u6570\u3002",choices:[]},{id:"condition",text:"\u8BB0\u5F55\u73AF\u5883\u4E0E\u64CD\u4F5C\u5DEE\u5F02\uFF0C\u63A7\u5236\u6761\u4EF6\u540E\u91CD\u590D\u6D4B\u91CF\u3002",choices:[]}]},"\u8282\u70B9 id \u552F\u4E00\uFF0C\u6240\u6709\u5206\u652F\u4ECE start \u53EF\u8FBE\u5E76\u5230\u8FBE\u7EC8\u70B9\u3002\u7EC8\u70B9 choices \u4E3A\u7A7A\u3002"],["parameter-sweep","\u53C2\u6570\u626B\u63CF",xt({expression:{...dt,maxLength:256},from:Vn,to:Vn,samples:{type:"integer",minimum:2,maximum:64},xLabel:dt,yLabel:dt}),{expression:"x^2",from:-2,to:2,samples:5,xLabel:"x",yLabel:"x\xB2"},"\u53EA\u4F7F\u7528\u767D\u540D\u5355\u6570\u5B66\u8868\u8FBE\u5F0F\u548C\u81EA\u53D8\u91CF x\u3002\u8BF4\u660E\u8F93\u5165\u3001\u8F93\u51FA\u548C\u5355\u4F4D\uFF0C\u533A\u95F4\u542B\u4E24\u4E2A\u7AEF\u70B9\u3002"],["linear-fit","\u7EBF\u6027\u62DF\u5408",xt({xLabel:dt,yLabel:dt,points:rn(xt({x:Vn,y:Vn}),2,64)}),{xLabel:"\u65F6\u95F4 (s)",yLabel:"\u8DEF\u7A0B (m)",points:[{x:0,y:.1},{x:1,y:2},{x:2,y:4.1}]},"\u5199\u660E\u5750\u6807\u5355\u4F4D\uFF0C\u81F3\u5C11\u4F7F\u7528\u4E24\u4E2A\u4E0D\u540C\u7684\u6A2A\u5750\u6807\u3002\u68C0\u67E5\u659C\u7387\u3001\u622A\u8DDD\u3001\u6B8B\u5DEE\u4E0E\u51B3\u5B9A\u7CFB\u6570\u3002"],["unit-converter","\u5355\u4F4D\u6362\u7B97",xt({dimension:{enum:Object.keys(Mn)},from:Qi,to:Qi,value:Vn}),{dimension:"length",from:"cm",to:"m",value:125},"\u4EC5\u6BD4\u8F83\u540C\u4E00\u91CF\u7EB2\u7684\u5355\u4F4D\u3002\u6E29\u5EA6\u91C7\u7528\u542B\u504F\u79FB\u91CF\u7684\u6362\u7B97\u3002"],["lab-notebook","\u5B9E\u9A8C\u8BB0\u5F55",xt({prompt:dt,prompts:rn(dt,1,8)}),{prompt:"\u8BB0\u5F55\u5C0F\u8F66\u8FD0\u52A8\u5B9E\u9A8C",prompts:["\u5199\u4E0B\u5B9E\u9A8C\u5047\u8BBE\u548C\u5355\u4F4D\u3002","\u8BB0\u5F55\u4E00\u6B21\u6D4B\u91CF\u548C\u53EF\u80FD\u7684\u8BEF\u5DEE\u3002","\u6BD4\u8F83\u89C2\u5BDF\u7ED3\u679C\u4E0E\u9884\u6D4B\u3002"]},"\u53EA\u5199\u5B9E\u9A8C\u8981\u6C42\u548C\u8BB0\u5F55\u63D0\u7EB2\u3002\u6210\u5458\u7684\u4F5C\u7B54\u4FDD\u5B58\u5728\u4E2A\u4EBA\u5B9E\u9A8C\u8BB0\u5F55\u4E2D\u3002"]],St=Object.create(null);for(let[e,t]of xr)St[e]=t;function an(e,t){switch(e){case"flashcards":return t.cards.map(n=>n.front+" \u2014 "+n.back);case"glossary":return t.entries.map(n=>n.term+" \xB7 "+n.definition);case"source-card":return t.sources.map(n=>n.title+"\uFF08"+n.publisher+"\uFF09 "+n.note+" "+n.url);case"order-practice":return[t.prompt,...t.steps.map((n,r)=>r+1+". "+n)];case"branching":return t.nodes.map(n=>n.text+(n.choices.length?" \u2192 "+n.choices.map(r=>r.label).join(" / "):""));case"parameter-sweep":return[t.yLabel+" = "+t.expression,t.xLabel+" \u2208 ["+t.from+", "+t.to+"]"];case"linear-fit":return[t.xLabel+" / "+t.yLabel,...t.points.map(n=>n.x+", "+n.y)];case"unit-converter":return[t.value+" "+t.from+" \u2192 "+t.to];case"lab-notebook":return[t.prompt,...t.prompts];default:return[]}}var fe={type:"string",maxLength:65536},st={type:"number"},Ls={type:"boolean"},ea={},Qn={type:"array",items:fe,maxItems:512},Ve=(e,t=256)=>({type:"array",items:e,maxItems:t}),Ie=(e,t=[])=>({type:"object",properties:e,required:t}),Nn=(...e)=>({enum:e}),vr=Ie({source:fe},["source"]),er={type:"string",pattern:"^[A-Za-z][A-Za-z0-9_]{0,31}$"},si={type:["string","number","boolean","null"]},on={type:["number","string"]},js=Ie({key:er,label:fe,kind:Nn("range","number","text","switch","select","radio","multi","segment","button"),min:st,max:st,step:st,value:ea,options:Qn},["key","label","kind","value"]),Bs=Ie({kind:Nn("line","circle","text","rect","polyline","arrow"),x:on,y:on,x2:on,y2:on,r:on,w:on,h:on,text:fe,points:Ve(Ve(on,2)),color:fe,when:fe,dragX:er,dragY:er},["kind"]),zs=Ve(js,24),Ps=Ie({label:fe,expr:fe,xExpr:fe,from:st,to:st,color:fe,fill:Ls},["expr"]),ta=Ie({kind:Nn("bar","line","area","pie","scatter","radar","heatmap","histogram","boxplot","graph","sankey","metric"),labels:Qn,series:Ve(Ie({name:fe,values:Ve(ea,2e3)},["name","values"]),32),links:Ve(Ie({source:fe,target:fe,value:st},["source","target"])),source:fe,xLabel:fe,yLabel:fe},["kind","series"]),li=Ie({columns:Qn,rows:Ve(Ve(si,64),2e3),source:fe},["columns","rows"]),wr={type:"integer",minimum:0,maximum:63},Us=Ie({...li.properties,leftColumn:wr,rightColumn:wr},["columns","rows","leftColumn","rightColumn"]),$s=Ie({groupColumn:wr,operation:Nn("count","sum"),valueColumn:wr},["groupColumn","operation"]),qs=Ie({domain:Ve(st,4),controls:zs,derived:{type:"object",additionalProperties:fe},curves:Ve(Ps,12),marks:Ve(Bs,128),outputs:Ve(Ie({label:fe,expr:fe},["label","expr"]),32),svg:fe,bindings:Ve(Ie({id:fe,attribute:fe,expr:fe},["id","attribute","expr"]),64),onSelect:Ie({key:er}),table:Ie({...li.properties,filter:fe,join:Us},["columns","rows"]),chart:Ie({...ta.properties,aggregate:$s},["kind","series"]),clock:Ie({key:er,min:st,max:st,step:st,ms:st},["key","max","step"])}),Js=Ie({title:fe,text:fe,line:{type:"integer",minimum:1},variables:{type:"object",additionalProperties:si},array:Ve(si,256),active:Ve({type:"integer",minimum:0},256),bars:Ve(st,256),svg:fe},["title"]),Ws=Ie({source:fe,language:fe,steps:Ve(Js,256)},["steps"]),Zs=Ie({questions:Ve(Ie({kind:Nn("single","multiple","boolean","text"),prompt:fe,choices:Qn,answer:{type:["array","string","boolean"]},explanation:fe,hints:Qn,svg:fe},["kind","prompt","answer"]),32)},["questions"]),Ks=Ie({items:Ve(Ie({title:fe,blocks:Ve({type:"object"},64)},["title","blocks"]),24)},["items"]),Hs=Ie({width:st,height:st,background:fe,shapes:Ve(Ie({id:fe,kind:Nn("rect","circle","line","arrow","text"),x:st,y:st,w:st,h:st,angle:st,text:fe,fill:fe,stroke:fe,group:fe,from:fe,to:fe},["id","kind","x","y","w","h"]),256),backdrop:fe},["shapes"]),Ys={key:"a",label:"\u7CFB\u6570 a",kind:"range",min:-3,max:3,step:.1,value:1},Gs={domain:[-5,5,-5,5],controls:[Ys],derived:{},curves:[{label:"y = ax",expr:"a*x"}],marks:[],outputs:[{label:"\u5F53\u524D\u7CFB\u6570",expr:"a"}]},Xs={steps:[{title:"\u7B2C\u4E00\u6B65",text:"\u8BF4\u660E\u672C\u6B65\u89C2\u5BDF\u5230\u7684\u53D8\u5316\u3002"}]},Vs={items:[{title:"\u7B2C\u4E00\u90E8\u5206",blocks:[]}]},Qs=[...xr,["markdown","\u6B63\u6587",vr,{source:""},"\u6587\u6863\u94FE\u63A5\u3001\u516C\u5F0F\u3001\u8868\u683C\u4E0E\u811A\u6CE8"],["svg","SVG \u56FE\u5F62",vr,{source:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80"><circle cx="60" cy="40" r="24" fill="steelblue"/></svg>'},"\u7F29\u653E\u3001\u5168\u5C4F\u4E0E\u5BFC\u51FA"],["mermaid","\u7ED3\u6784\u56FE",vr,{source:`flowchart LR
  A[\u5F00\u59CB] --> B[\u7ED3\u675F]`},"\u6E90\u7801\u3001\u7F29\u653E\u4E0E\u5BFC\u51FA"],["math","\u6570\u5B66\u516C\u5F0F",vr,{source:"y=ax^2+bx+c"},"\u653E\u5927\u516C\u5F0F"],["code","\u4EE3\u7801",Ie({source:fe,language:fe},["source"]),{language:"text",source:""},"\u884C\u53F7\u3001\u8BED\u6CD5\u9AD8\u4EAE\u3001\u590D\u5236"],["chart","\u6570\u636E\u56FE\u8868",ta,{kind:"bar",labels:["\u7532","\u4E59"],series:[{name:"\u6B21\u6570",values:[1,2]}]},"\u56FE\u4F8B\u3001\u7F29\u653E\u3001\u67E5\u770B\u6570\u636E\u3001\u4E0B\u8F7D"],["data-table","\u6570\u636E\u8868\u683C",li,{columns:["\u9879\u76EE","\u6570\u91CF"],rows:[["\u7532",1],["\u4E59",2]]},"\u641C\u7D22\u3001\u6392\u5E8F\u3001CSV \u5BFC\u51FA"],...[["function","\u51FD\u6570\u5B9E\u9A8C"],["geometry","\u51E0\u4F55\u5B9E\u9A8C"],["interactive","\u4EA4\u4E92\u5B9E\u9A8C"],["controls","\u53C2\u6570\u63A7\u5236\u5668"]].map(([e,t])=>[e,t,qs,Gs,"\u53C2\u6570\u3001\u66F2\u7EBF\u3001\u56FE\u5143\u3001\u6570\u636E\u3001\u91CD\u7F6E"]),...[["steps","\u5206\u6B65\u8BB2\u89E3"],["animation","\u52A8\u753B\u6F14\u793A"],["code-trace","\u4EE3\u7801\u8FFD\u8E2A"]].map(([e,t])=>[e,t,Ws,Xs,"\u6B65\u8FDB\u3001\u56DE\u653E\u3001\u901F\u5EA6"]),["quiz","\u81EA\u6D4B",Zs,{questions:[{kind:"single",prompt:"\u8BF7\u9009\u62E9\u7B54\u6848",choices:["\u9009\u9879\u4E00","\u9009\u9879\u4E8C"],answer:"\u9009\u9879\u4E00",hints:[],explanation:""}]},"\u4F5C\u7B54\u3001\u63D0\u793A\u3001\u89E3\u6790\u3001\u91CD\u8BD5"],...[["tabs","\u6807\u7B7E\u9875"],["collapse","\u6298\u53E0"],["comparison","\u5BF9\u6BD4"],["columns","\u591A\u5217"],["cards","\u5361\u7247\u7EC4\u5408"],["callout","\u63D0\u793A\u8BF4\u660E"]].map(([e,t])=>[e,t,Ks,Vs,"\u5D4C\u5957\u7EC4\u4EF6"]),["drawing","\u81EA\u7531\u7ED8\u56FE",Hs,{width:640,height:360,shapes:[]},"\u56FE\u5143\u7F16\u8F91\u4E0E SVG \u5BFC\u51FA"],["sandbox","\u9AD8\u7EA7\u5B9E\u9A8C\u9759\u6001\u8BF4\u660E",Ie({source:fe}),{source:""},"\u9759\u6001\u964D\u7EA7"]],_n=Object.freeze(Object.fromEntries(Qs.map(([e,t,n,r,i])=>[e,{type:e,label:t,schema:n,defaults:r,interaction:i,version:1,editor:xr.some(([a])=>a===e)?"learning":e==="drawing"?"drawing":"properties",reader:e,theme:"inherit",security:e==="sandbox"?"disabled":"declarative",fallback:"text",export:"static"}])));var el=Object.create,Mr=Object.defineProperty,tl=Object.getOwnPropertyDescriptor,nl=Object.getOwnPropertyNames,rl=Object.getPrototypeOf,il=Object.prototype.hasOwnProperty,al=(e,t,n)=>t in e?Mr(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,ol=(e,t)=>()=>{try{return t||e((t={exports:{}}).exports,t),t.exports}catch(n){throw t=0,n}},Za=(e,t)=>{for(var n in t)Mr(e,n,{get:t[n],enumerable:!0})},sl=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of nl(t))!il.call(e,i)&&i!==n&&Mr(e,i,{get:()=>t[i],enumerable:!(r=tl(t,i))||r.enumerable});return e},ll=(e,t,n)=>(n=e!=null?el(rl(e)):{},sl(t||!e||!e.__esModule?Mr(n,"default",{value:e,enumerable:!0}):n,e)),pt=(e,t,n)=>al(e,typeof t!="symbol"?t+"":t,n),cl=ol((e,t)=>{((n,r)=>{typeof define=="function"&&define.amd?define([],r):typeof t=="object"&&typeof e<"u"?t.exports=r():n.Papa=r()})(e,function n(){var r=typeof self<"u"?self:typeof window<"u"?window:r!==void 0?r:{},i=!r.document&&!!r.postMessage,a=r.IS_PAPA_WORKER||!1,s={},o=0,l={};function c(y){return y.charCodeAt(0)===65279?y.slice(1):y}function h(y){this._handle=null,this._finished=!1,this._completed=!1,this._halted=!1,this._input=null,this._baseIndex=0,this._partialLine="",this._rowCount=0,this._start=0,this._nextChunk=null,this.isFirstChunk=!0,this._completeResults={data:[],errors:[],meta:{}},function(b){var S=A(b);S.chunkSize=parseInt(S.chunkSize),b.step||b.chunk||(S.chunkSize=null),this._handle=new E(S),(this._handle.streamer=this)._config=S}.call(this,y),this.parseChunk=function(b,S){var L=parseInt(this._config.skipFirstNLines)||0;if(this.isFirstChunk&&0<L){let K=this._config.newline;K||(P=this._config.quoteChar||'"',K=this._handle.guessLineEndings(b,P)),b=[...b.split(K).slice(L)].join(K)}this.isFirstChunk&&T(this._config.beforeFirstChunk)&&(P=this._config.beforeFirstChunk(b))!==void 0&&(b=P),this.isFirstChunk=!1,this._halted=!1;var L=this._partialLine+b,P=(this._partialLine="",this._handle.parse(L,this._baseIndex,!this._finished));if(!this._handle.paused()&&!this._handle.aborted()){if(b=P.meta.cursor,L=(this._finished||(this._partialLine=L.substring(b-this._baseIndex),this._baseIndex=b),P&&P.data&&(this._rowCount+=P.data.length),this._finished||this._config.preview&&this._rowCount>=this._config.preview),a)r.postMessage({results:P,workerId:l.WORKER_ID,finished:L});else if(T(this._config.chunk)&&!S){if(this._config.chunk(P,this._handle),this._handle.paused()||this._handle.aborted())return void(this._halted=!0);this._completeResults=P=void 0}return this._config.step||this._config.chunk||(this._completeResults.data=this._completeResults.data.concat(P.data),this._completeResults.errors=this._completeResults.errors.concat(P.errors),this._completeResults.meta=P.meta),this._completed||!L||!T(this._config.complete)||P&&P.meta.aborted||(this._config.complete(this._completeResults,this._input),this._completed=!0),L||P&&P.meta.paused||this._nextChunk(),P}this._halted=!0},this._sendError=function(b){T(this._config.error)?this._config.error(b):a&&this._config.error&&r.postMessage({workerId:l.WORKER_ID,error:b,finished:!1})}}function d(y){var b;(y=y||{}).chunkSize||(y.chunkSize=l.RemoteChunkSize),h.call(this,y),this._nextChunk=i?function(){this._readChunk(),this._chunkLoaded()}:function(){this._readChunk()},this.stream=function(S){this._input=S,this._nextChunk()},this._readChunk=function(){if(this._finished)this._chunkLoaded();else{if(b=new XMLHttpRequest,this._config.withCredentials&&(b.withCredentials=this._config.withCredentials),i||(b.onload=C(this._chunkLoaded,this),b.onerror=C(this._chunkError,this)),b.ontimeout=C(this._chunkTimeout,this),b.open(this._config.downloadRequestBody?"POST":"GET",this._input,!i),this._config.downloadTimeout&&!i&&(b.timeout=this._config.downloadTimeout),this._config.downloadRequestHeaders){var S,L=this._config.downloadRequestHeaders;for(S in L)b.setRequestHeader(S,L[S])}var P;this._config.chunkSize&&(P=this._start+this._config.chunkSize-1,b.setRequestHeader("Range","bytes="+this._start+"-"+P));try{b.send(this._config.downloadRequestBody)}catch(K){this._chunkError(K.message)}i&&b.status===0&&this._chunkError()}},this._chunkLoaded=function(){b.readyState===4&&(b.status<200||400<=b.status?this._chunkError():(this._start+=this._config.chunkSize||b.responseText.length,this._finished=!this._config.chunkSize||this._start>=(S=>(S=S.getResponseHeader("Content-Range"))!==null?parseInt(S.substring(S.lastIndexOf("/")+1)):-1)(b),this.parseChunk(b.responseText)))},this._chunkError=function(S){S=b.statusText||S,this._sendError(new Error(S))},this._chunkTimeout=function(){this._chunkError("Request timed out after "+this._config.downloadTimeout+"ms")}}function m(y){(y=y||{}).chunkSize||(y.chunkSize=l.LocalChunkSize),h.call(this,y);var b,S,L=typeof FileReader<"u";this.stream=function(P){this._input=P,S=P.slice||P.webkitSlice||P.mozSlice,L?((b=new FileReader).onload=C(this._chunkLoaded,this),b.onerror=C(this._chunkError,this)):b=new FileReaderSync,this._nextChunk()},this._nextChunk=function(){this._finished||this._config.preview&&!(this._rowCount<this._config.preview)||this._readChunk()},this._readChunk=function(){var P=this._input,K=(this._config.chunkSize&&(K=Math.min(this._start+this._config.chunkSize,this._input.size),P=S.call(P,this._start,K)),b.readAsText(P,this._config.encoding));L||this._chunkLoaded({target:{result:K}})},this._chunkLoaded=function(P){this._start+=this._config.chunkSize,this._finished=!this._config.chunkSize||this._start>=this._input.size,this.parseChunk(P.target.result)},this._chunkError=function(){this._sendError(b.error)}}function f(y){var b;h.call(this,y=y||{}),this.stream=function(S){return b=S,this._nextChunk()},this._nextChunk=function(){var S,L;if(!this._finished)return S=this._config.chunkSize,b=S?(L=b.substring(0,S),b.substring(S)):(L=b,""),this._finished=!b,this.parseChunk(L)}}function p(y){h.call(this,y=y||{});var b=[],S=!0,L=!1;this.pause=function(){h.prototype.pause.apply(this,arguments),this._input.pause()},this.resume=function(){h.prototype.resume.apply(this,arguments),this._input.resume()},this.stream=function(P){this._input=P,this._input.on("data",this._streamData),this._input.on("end",this._streamEnd),this._input.on("error",this._streamError)},this._checkIsFinished=function(){L&&b.length===1&&(this._finished=!0)},this._nextChunk=function(){this._checkIsFinished(),b.length?this.parseChunk(b.shift()):S=!0},this._streamData=C(function(P){try{b.push(typeof P=="string"?P:P.toString(this._config.encoding)),S&&(S=!1,this._checkIsFinished(),this.parseChunk(b.shift()))}catch(K){this._streamError(K)}},this),this._streamError=C(function(P){this._streamCleanUp(),this._sendError(P)},this),this._streamEnd=C(function(){this._streamCleanUp(),L=!0,this._streamData("")},this),this._streamCleanUp=C(function(){this._input.removeListener("data",this._streamData),this._input.removeListener("end",this._streamEnd),this._input.removeListener("error",this._streamError)},this)}function E(y){var b,S,L,P,K=Math.pow(2,53),be=-K,De=/^\s*-?(\d+\.?|\.\d+|\d+\.\d+)([eE][-+]?\d+)?\s*$/,Fe=/^((\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d:[0-5]\d\.\d+([+-][0-2]\d:[0-5]\d|Z))|(\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d:[0-5]\d([+-][0-2]\d:[0-5]\d|Z))|(\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d([+-][0-2]\d:[0-5]\d|Z)))$/,oe=this,Ce=0,Y=0,ve=!1,se=!1,de=[],Z={data:[],errors:[],meta:{}};function Ue(ye){return y.skipEmptyLines==="greedy"?ye.join("").trim()==="":ye.length===1&&ye[0].length===0}function Re(){if(Z&&L&&(et("Delimiter","UndetectableDelimiter","Unable to auto-detect delimiting character; defaulted to '"+l.DefaultDelimiter+"'"),L=!1),y.skipEmptyLines&&(Z.data=Z.data.filter(function(xe){return!Ue(xe)})),Te()){let xe=function(Ge){de.push(Ge)};var ye=xe;if(Z)if(Array.isArray(Z.data[0])){for(var H=0;Te()&&H<Z.data.length;H++)Z.data[H].forEach(xe);Z.data.splice(0,1)}else Z.data.forEach(xe)}function Me(xe,Ge){for(var Se=y.header?{}:[],re=0;re<xe.length;re++){var ue=re,N=xe[re],N=((B,M)=>(G=>(y.dynamicTypingFunction&&y.dynamicTyping[G]===void 0&&(y.dynamicTyping[G]=y.dynamicTypingFunction(G)),(y.dynamicTyping[G]||y.dynamicTyping)===!0))(B)?M==="true"||M==="TRUE"||M!=="false"&&M!=="FALSE"&&((G=>{if(De.test(G)&&(G=parseFloat(G),be<G&&G<K))return 1})(M)?parseFloat(M):Fe.test(M)?new Date(M):M===""?null:M):M)(ue=y.header?re>=de.length?"__parsed_extra":de[re]:ue,N=y.transform?y.transform(N,ue):N);ue==="__parsed_extra"?(Se[ue]=Se[ue]||[],Se[ue].push(N)):Se[ue]=N}return y.header&&(re>de.length?et("FieldMismatch","TooManyFields","Too many fields: expected "+de.length+" fields but parsed "+re,Y+Ge):re<de.length&&et("FieldMismatch","TooFewFields","Too few fields: expected "+de.length+" fields but parsed "+re,Y+Ge)),Se}var ne;Z&&(y.header||y.dynamicTyping||y.transform)&&(ne=1,!Z.data.length||Array.isArray(Z.data[0])?(Z.data=Z.data.map(Me),ne=Z.data.length):Z.data=Me(Z.data,0),y.header&&Z.meta&&(Z.meta.fields=de),Y+=ne)}function Te(){return y.header&&de.length===0}function et(ye,H,Me,ne){ye={type:ye,code:H,message:Me},ne!==void 0&&(ye.row=ne),Z.errors.push(ye)}T(y.step)&&(P=y.step,y.step=function(ye){Z=ye,Te()?Re():(Re(),Z.data.length!==0&&(Ce+=ye.data.length,y.preview&&Ce>y.preview?S.abort():(Z.data=Z.data[0],P(Z,oe))))}),this.parse=function(ye,H,Me){var ne=y.quoteChar||'"',ne=(y.newline||(y.newline=this.guessLineEndings(ye,ne)),L=!1,y.delimiter?T(y.delimiter)&&(y.delimiter=y.delimiter(ye),Z.meta.delimiter=y.delimiter):((ne=((xe,Ge,Se,re,ue)=>{var N,B,M,G;ue=ue||[",","	","|",";",l.RECORD_SEP,l.UNIT_SEP];for(var U=0;U<ue.length;U++){for(var ie,_e=ue[U],le=0,Le=0,ge=0,Ke=(M=void 0,new v({comments:re,delimiter:_e,newline:Ge,preview:10}).parse(xe)),Je=0;Je<Ke.data.length;Je++)Se&&Ue(Ke.data[Je])?ge++:(ie=Ke.data[Je].length,Le+=ie,M===void 0?M=ie:0<ie&&(le+=Math.abs(ie-M),M=ie));0<Ke.data.length&&(Le/=Ke.data.length-ge),1.99<Le&&(B===void 0||le<B||le===B&&G<Le)&&(B=le,N=_e,G=Le)}return{successful:!!(y.delimiter=N),bestDelimiter:N}})(ye,y.newline,y.skipEmptyLines,y.comments,y.delimitersToGuess)).successful?y.delimiter=ne.bestDelimiter:(L=!0,y.delimiter=l.DefaultDelimiter),Z.meta.delimiter=y.delimiter),A(y));return ne.header=Te(),y.preview&&y.header&&ne.preview++,b=ye,S=new v(ne),Z=S.parse(b,H,Me),Re(),ve?{meta:{paused:!0}}:Z||{meta:{paused:!1}}},this.paused=function(){return ve},this.pause=function(){ve=!0,S.abort(),b=T(y.chunk)?"":b.substring(S.getCharIndex())},this.resume=function(){oe.streamer._halted?(ve=!1,oe.streamer.parseChunk(b,!0)):setTimeout(oe.resume,3)},this.aborted=function(){return se},this.abort=function(){se=!0,S.abort(),Z.meta.aborted=!0,T(y.complete)&&y.complete(Z),b=""},this.guessLineEndings=function(xe,ne){xe=xe.substring(0,1048576);var ne=new RegExp(_(ne)+"([^]*?)"+_(ne),"gm"),Me=(xe=xe.replace(ne,"")).split("\r"),ne=xe.split(`
`),xe=1<ne.length&&ne[0].length<Me[0].length;if(Me.length===1||xe)return`
`;for(var Ge=0,Se=0;Se<Me.length;Se++)Me[Se][0]===`
`&&Ge++;return Ge>=Me.length/2?`\r
`:"\r"}}function _(y){return y.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}function v(y){var b=(y=y||{}).delimiter,S=y.newline,L=y.comments,P=y.step,K=y.preview,be=y.fastMode,De=null,Fe=!1,oe=y.quoteChar==null?'"':y.quoteChar,Ce=oe;if(y.escapeChar!==void 0&&(Ce=y.escapeChar),(typeof b!="string"||-1<l.BAD_DELIMITERS.indexOf(b))&&(b=","),L===b)throw new Error("Comment character same as delimiter");L===!0?L="#":(typeof L!="string"||-1<l.BAD_DELIMITERS.indexOf(L))&&(L=!1),S!==`
`&&S!=="\r"&&S!==`\r
`&&(S=`
`);var Y=0,ve=!1;this.parse=function(se,de,Z){if(typeof se!="string")throw new Error("Input must be a string");var Ue=se.length,Re=b.length,Te=S.length,et=L.length,ye=T(P),H=[],Me=[],ne=[],xe=Y=0;if(!se)return le();if(be||be!==!1&&se.indexOf(oe)===-1){for(var Ge=se.split(S),Se=0;Se<Ge.length;Se++){if(ne=Ge[Se],Y+=ne.length,Se!==Ge.length-1)Y+=S.length;else if(Z)return le();if(!L||ne.substring(0,et)!==L){if(ye){if(H=[],G(ne.split(b)),Le(),ve)return le()}else G(ne.split(b));if(K&&K<=Se)return H=H.slice(0,K),le(!0)}}return le()}for(var re=se.indexOf(b,Y),ue=se.indexOf(S,Y),N=new RegExp(_(Ce)+_(oe),"g"),B=se.indexOf(oe,Y);;)if(se[Y]===oe)for(B=Y,Y++;;){if((B=se.indexOf(oe,B+1))===-1)return Z||Me.push({type:"Quotes",code:"MissingQuotes",message:"Quoted field unterminated",row:H.length,index:Y}),ie();if(B===Ue-1)return ie(se.substring(Y,B).replace(N,oe));if(oe===Ce&&se[B+1]===Ce)B++;else if(oe===Ce||B===0||se[B-1]!==Ce){re!==-1&&re<B+1&&(re=se.indexOf(b,B+1));var M=U((ue=ue!==-1&&ue<B+1?se.indexOf(S,B+1):ue)===-1?re:Math.min(re,ue));if(se.substr(B+1+M,Re)===b){ne.push(se.substring(Y,B).replace(N,oe)),se[Y=B+1+M+Re]!==oe&&(B=se.indexOf(oe,Y)),re!==-1&&re<Y&&(re=se.indexOf(b,Y)),ue!==-1&&ue<Y&&(ue=se.indexOf(S,Y));break}if(M=U(ue),se.substring(B+1+M,B+1+M+Te)===S){if(ne.push(se.substring(Y,B).replace(N,oe)),_e(B+1+M+Te),re!==-1&&re<Y&&(re=se.indexOf(b,Y)),B=se.indexOf(oe,Y),ye&&(Le(),ve))return le();if(K&&H.length>=K)return le(!0);break}Me.push({type:"Quotes",code:"InvalidQuotes",message:"Trailing quote on quoted field is malformed",row:H.length,index:Y}),B++}}else if(L&&ne.length===0&&se.substring(Y,Y+et)===L){if(ue===-1)return le();Y=ue+Te,ue=se.indexOf(S,Y),re!==-1&&re<Y&&(re=se.indexOf(b,Y))}else if(re!==-1&&(re<ue||ue===-1))ne.push(se.substring(Y,re)),Y=re+Re,re=se.indexOf(b,Y);else{if(ue===-1)break;if(ne.push(se.substring(Y,ue)),_e(ue+Te),ye&&(Le(),ve))return le();if(K&&H.length>=K)return le(!0)}return ie();function G(ge){H.push(ge),xe=Y}function U(ge){var Ke=0;return Ke=ge!==-1&&(ge=se.substring(B+1,ge))&&ge.trim()===""?ge.length:Ke}function ie(ge){return Z||(ge===void 0&&(ge=se.substring(Y)),ne.push(ge),Y=Ue,G(ne),ye&&Le()),le()}function _e(ge){Y=ge,G(ne),ne=[],ue=se.indexOf(S,Y)}function le(ge){if(y.header&&!de&&H.length&&!Fe){var Ke=H[0],Je=Object.create(null),wt=new Set(Ke);let Et=!1;for(let lt=0;lt<Ke.length;lt++){let tt=c(Ke[lt]);if(Je[tt=T(y.transformHeader)?y.transformHeader(tt,lt):tt]){let kt,Wt=Je[tt];for(;kt=tt+"_"+Wt,Wt++,wt.has(kt););wt.add(kt),Ke[lt]=kt,Je[tt]++,Et=!0,(De=De===null?{}:De)[kt]=tt}else Je[tt]=1,Ke[lt]=tt;wt.add(tt)}Et&&console.warn("Duplicate headers found and renamed."),Fe=!0}return{data:H,errors:Me,meta:{delimiter:b,linebreak:S,aborted:ve,truncated:!!ge,cursor:xe+(de||0),renamedHeaders:De}}}function Le(){P(le()),H=[],Me=[]}},this.abort=function(){ve=!0},this.getCharIndex=function(){return Y}}function x(y){var b=y.data,S=s[b.workerId],L=!1;if(b.error)S.userError(b.error,b.file);else if(b.results&&b.results.data){var P={abort:function(){L=!0,w(b.workerId,{data:[],errors:[],meta:{aborted:!0}})},pause:D,resume:D};if(T(S.userStep)){for(var K=0;K<b.results.data.length&&(S.userStep({data:b.results.data[K],errors:b.results.errors,meta:b.results.meta},P),!L);K++);delete b.results}else T(S.userChunk)&&(S.userChunk(b.results,P,b.file),delete b.results)}b.finished&&!L&&w(b.workerId,b.results)}function w(y,b){var S=s[y];T(S.userComplete)&&S.userComplete(b),S.terminate(),delete s[y]}function D(){throw new Error("Not implemented.")}function A(y){if(typeof y!="object"||y===null)return y;var b,S=Array.isArray(y)?[]:{};for(b in y)S[b]=A(y[b]);return S}function C(y,b){return function(){y.apply(b,arguments)}}function T(y){return typeof y=="function"}return l.parse=function(y,b){var S=(b=b||{}).dynamicTyping||!1;if(T(S)&&(b.dynamicTypingFunction=S,S={}),b.dynamicTyping=S,b.transform=!!T(b.transform)&&b.transform,b.downloadTimeout!==void 0){var S=parseInt(b.downloadTimeout);if(isNaN(S))throw new Error("Config downloadTimeout value ("+b.downloadTimeout+") not parsable by parseInt(val).");b.downloadTimeout=S}if(!b.worker||!l.WORKERS_SUPPORTED)return S=null,l.NODE_STREAM_INPUT,typeof y=="string"?(y=c(y),S=new(b.download?d:f)(b)):y.readable===!0&&T(y.read)&&T(y.on)?S=new p(b):(r.File&&y instanceof File||y instanceof Object)&&(S=new m(b)),S.stream(y);(S=(()=>{var L;return!!l.WORKERS_SUPPORTED&&(L=(()=>{var P=r.URL||r.webkitURL||null,K=n.toString();return l.BLOB_URL||(l.BLOB_URL=P.createObjectURL(new Blob(["var global = (function() { if (typeof self !== 'undefined') { return self; } if (typeof window !== 'undefined') { return window; } if (typeof global !== 'undefined') { return global; } return {}; })(); global.IS_PAPA_WORKER=true; ","(",K,")();"],{type:"text/javascript"})))})(),(L=new r.Worker(L)).onmessage=x,L.id=o++,s[L.id]=L)})()).userStep=b.step,S.userChunk=b.chunk,S.userComplete=b.complete,S.userError=b.error,b.step=T(b.step),b.chunk=T(b.chunk),b.complete=T(b.complete),b.error=T(b.error),delete b.worker,S.postMessage({input:y,config:b,workerId:S.id})},l.unparse=function(y,b){var S=!1,L=!0,P=",",K=`\r
`,be='"',De=be+be,Fe=!1,oe=null,Ce=!1,Y=((()=>{if(typeof b=="object"){if(typeof b.delimiter!="string"||l.BAD_DELIMITERS.filter(function(de){return b.delimiter.indexOf(de)!==-1}).length||(P=b.delimiter),typeof b.quotes!="boolean"&&typeof b.quotes!="function"&&!Array.isArray(b.quotes)||(S=b.quotes),typeof b.skipEmptyLines!="boolean"&&typeof b.skipEmptyLines!="string"||(Fe=b.skipEmptyLines),typeof b.newline=="string"&&(K=b.newline),typeof b.quoteChar=="string"&&(be=b.quoteChar,De=be+be),typeof b.header=="boolean"&&(L=b.header),Array.isArray(b.columns)){if(b.columns.length===0)throw new Error("Option columns is empty");oe=b.columns}b.escapeChar!==void 0&&(De=b.escapeChar+be),b.escapeFormulae instanceof RegExp?Ce=b.escapeFormulae:typeof b.escapeFormulae=="boolean"&&b.escapeFormulae&&(Ce=/^[=+\-@\t\r].*$/)}})(),new RegExp(_(be),"g"));if(typeof y=="string"&&(y=JSON.parse(y)),Array.isArray(y)){if(!y.length)return ve(oe,y,Fe);if(Array.isArray(y[0]))return ve(null,y,Fe);if(typeof y[0]=="object")return ve(oe||Object.keys(y[0]),y,Fe)}else if(typeof y=="object")return typeof y.data=="string"&&(y.data=JSON.parse(y.data)),Array.isArray(y.data)&&(y.fields||(y.fields=y.meta&&y.meta.fields||oe),y.fields||(y.fields=Array.isArray(y.data[0])?y.fields:typeof y.data[0]=="object"?Object.keys(y.data[0]):[]),Array.isArray(y.data[0])||typeof y.data[0]=="object"||(y.data=[y.data])),ve(y.fields||[],y.data||[],Fe);throw new Error("Unable to serialize unrecognized input");function ve(de,Z,Ue){var Re="",Te=(typeof de=="string"&&(de=JSON.parse(de)),typeof Z=="string"&&(Z=JSON.parse(Z)),Array.isArray(de)&&0<de.length),et=!Array.isArray(Z[0]);if(Te&&L){for(var ye=0;ye<de.length;ye++)0<ye&&(Re+=P),Re+=se(de[ye],ye);0<Z.length&&(Re+=K)}for(var H=0;H<Z.length;H++){var Me=(Te?de:Z[H]).length,ne=!1,xe=Te?Object.keys(Z[H]).length===0:Z[H].length===0;if(Ue&&!Te&&(ne=Ue==="greedy"?Z[H].join("").trim()==="":Z[H].length===1&&(Z[H][0]==null||Z[H][0].length===0)),Ue==="greedy"&&Te){for(var Ge=[],Se=0;Se<Me;Se++){var re=et?de[Se]:Se;Ge.push(Z[H][re])}ne=Ge.join("").trim()===""}if(!ne){for(var ue=0;ue<Me;ue++){0<ue&&!xe&&(Re+=P);var N=Te&&et?de[ue]:ue;Re+=se(Z[H][N],ue)}H<Z.length-1&&(!Ue||0<Me&&!xe)&&(Re+=K)}}return Re}function se(de,Z){var Ue,Re,Te;return de==null?"":de.constructor===Date?isNaN(de.getTime())?"":de.toISOString():(Te=!1,Ue=de.toString(),Ce&&typeof de!="number"&&typeof de!="bigint"&&typeof de!="boolean"&&Ce.test(Ue)&&(de=Ue="'"+Ue,Te=!0),Re=Ue.replace(Y,De),(Te=Te||S===!0||typeof S=="function"&&S(de,Z)||Array.isArray(S)&&S[Z]||((et,ye)=>{for(var H=0;H<ye.length;H++)if(-1<et.indexOf(ye[H]))return!0;return!1})(Re,l.BAD_DELIMITERS)||-1<Re.indexOf(P)||-1<Ue.indexOf(be)||Re.charAt(0)===" "||Re.charAt(Re.length-1)===" ")?be+Re+be:Re)}},l.RECORD_SEP="",l.UNIT_SEP="",l.BYTE_ORDER_MARK="\uFEFF",l.BAD_DELIMITERS=["\r",`
`,'"',l.BYTE_ORDER_MARK],l.WORKERS_SUPPORTED=!i&&!!r.Worker,l.NODE_STREAM_INPUT=1,l.LocalChunkSize=10485760,l.RemoteChunkSize=5242880,l.DefaultDelimiter=",",l.Parser=v,l.ParserHandle=E,l.NetworkStreamer=d,l.FileStreamer=m,l.StringStreamer=f,l.ReadableStreamStreamer=p,a&&(r.onmessage=function(y){y=y.data,l.WORKER_ID===void 0&&y&&(l.WORKER_ID=y.workerId),typeof y.input=="string"?r.postMessage({workerId:l.WORKER_ID,results:l.parse(y.input,y.config),finished:!0}):(r.File&&y.input instanceof File||y.input instanceof Object)&&(y=l.parse(y.input,y.config))&&r.postMessage({workerId:l.WORKER_ID,results:y,finished:!0})}),(d.prototype=Object.create(h.prototype)).constructor=d,(m.prototype=Object.create(h.prototype)).constructor=m,(f.prototype=Object.create(f.prototype)).constructor=f,(p.prototype=Object.create(h.prototype)).constructor=p,l})}),Ka={};Za(Ka,{decode:()=>Ri,encode:()=>In,format:()=>Di,parse:()=>Si});var na={};function ul(e){let t=na[e];if(t)return t;t=na[e]=[];for(let n=0;n<128;n++){let r=String.fromCharCode(n);t.push(r)}for(let n=0;n<e.length;n++){let r=e.charCodeAt(n);t[r]="%"+("0"+r.toString(16).toUpperCase()).slice(-2)}return t}function Nr(e,t){typeof t!="string"&&(t=Nr.defaultChars);let n=ul(t);return e.replace(/(%[a-f0-9]{2})+/gi,function(r){let i="";for(let a=0,s=r.length;a<s;a+=3){let o=parseInt(r.slice(a+1,a+3),16);if(o<128){i+=n[o];continue}if((o&224)===192&&a+3<s){let l=parseInt(r.slice(a+4,a+6),16);if((l&192)===128){let c=o<<6&1984|l&63;c<128?i+="\uFFFD\uFFFD":i+=String.fromCharCode(c),a+=3;continue}}if((o&240)===224&&a+6<s){let l=parseInt(r.slice(a+4,a+6),16),c=parseInt(r.slice(a+7,a+9),16);if((l&192)===128&&(c&192)===128){let h=o<<12&61440|l<<6&4032|c&63;h<2048||h>=55296&&h<=57343?i+="\uFFFD\uFFFD\uFFFD":i+=String.fromCharCode(h),a+=6;continue}}if((o&248)===240&&a+9<s){let l=parseInt(r.slice(a+4,a+6),16),c=parseInt(r.slice(a+7,a+9),16),h=parseInt(r.slice(a+10,a+12),16);if((l&192)===128&&(c&192)===128&&(h&192)===128){let d=o<<18&1835008|l<<12&258048|c<<6&4032|h&63;d<65536||d>1114111?i+="\uFFFD\uFFFD\uFFFD\uFFFD":(d-=65536,i+=String.fromCharCode(55296+(d>>10),56320+(d&1023))),a+=9;continue}}i+="\uFFFD"}return i})}Nr.defaultChars=";/?:@&=+$,#";Nr.componentChars="";var Ri=Nr,ra={};function dl(e){let t=ra[e];if(t)return t;t=ra[e]=[];for(let n=0;n<128;n++){let r=String.fromCharCode(n);/^[0-9a-z]$/i.test(r)?t.push(r):t.push("%"+("0"+n.toString(16).toUpperCase()).slice(-2))}for(let n=0;n<e.length;n++)t[e.charCodeAt(n)]=e[n];return t}function Ir(e,t,n){typeof t!="string"&&(n=t,t=Ir.defaultChars),typeof n>"u"&&(n=!0);let r=dl(t),i="";for(let a=0,s=e.length;a<s;a++){let o=e.charCodeAt(a);if(n&&o===37&&a+2<s&&/^[0-9a-f]{2}$/i.test(e.slice(a+1,a+3))){i+=e.slice(a,a+3),a+=2;continue}if(o<128){i+=r[o];continue}if(o>=55296&&o<=57343){if(o>=55296&&o<=56319&&a+1<s){let l=e.charCodeAt(a+1);if(l>=56320&&l<=57343){i+=encodeURIComponent(e[a]+e[a+1]),a++;continue}}i+="%EF%BF%BD";continue}i+=encodeURIComponent(e[a])}return i}Ir.defaultChars=";/?:@&=+$,-_.!~*'()#";Ir.componentChars="-_.!~*'()";var In=Ir;function Di(e){let t="";return t+=e.protocol||"",t+=e.slashes?"//":"",t+=e.auth?e.auth+"@":"",e.hostname&&e.hostname.indexOf(":")!==-1?t+="["+e.hostname+"]":t+=e.hostname||"",t+=e.port?":"+e.port:"",t+=e.pathname||"",t+=e.search||"",t+=e.hash||"",t}function Sr(){this.protocol=null,this.slashes=null,this.auth=null,this.port=null,this.hostname=null,this.hash=null,this.search=null,this.pathname=null}var hl=/^([a-z0-9.+-]+:)/i,pl=/:[0-9]*$/,fl=/^(\/\/?(?!\/)[^\?\s]*)(\?[^\s]*)?$/,ml=["<",">",'"',"`"," ","\r",`
`,"	"],gl=["{","}","|","\\","^","`"].concat(ml),bl=["'"].concat(gl),ia=["%","/","?",";","#"].concat(bl),aa=["/","?","#"],yl=255,oa=/^[+a-z0-9A-Z_-]{0,63}$/,_l=/^([+a-z0-9A-Z_-]{0,63})(.*)$/,sa={javascript:!0,"javascript:":!0},la={http:!0,https:!0,ftp:!0,gopher:!0,file:!0,"http:":!0,"https:":!0,"ftp:":!0,"gopher:":!0,"file:":!0};function kl(e,t){if(e&&e instanceof Sr)return e;let n=new Sr;return n.parse(e,t),n}Sr.prototype.parse=function(e,t){let n,r,i,a=e;if(a=a.trim(),!t&&e.split("#").length===1){let c=fl.exec(a);if(c)return this.pathname=c[1],c[2]&&(this.search=c[2]),this}let s=hl.exec(a);if(s&&(s=s[0],n=s.toLowerCase(),this.protocol=s,a=a.substr(s.length)),(t||s||a.match(/^\/\/[^@\/]+@[^@\/]+/))&&(i=a.substr(0,2)==="//",i&&!(s&&sa[s])&&(a=a.substr(2),this.slashes=!0)),!sa[s]&&(i||s&&!la[s])){let c=-1;for(let p=0;p<aa.length;p++)r=a.indexOf(aa[p]),r!==-1&&(c===-1||r<c)&&(c=r);let h,d;c===-1?d=a.lastIndexOf("@"):d=a.lastIndexOf("@",c),d!==-1&&(h=a.slice(0,d),a=a.slice(d+1),this.auth=h),c=-1;for(let p=0;p<ia.length;p++)r=a.indexOf(ia[p]),r!==-1&&(c===-1||r<c)&&(c=r);c===-1&&(c=a.length),a[c-1]===":"&&c--;let m=a.slice(0,c);a=a.slice(c),this.parseHost(m),this.hostname=this.hostname||"";let f=this.hostname[0]==="["&&this.hostname[this.hostname.length-1]==="]";if(!f){let p=this.hostname.split(/\./);for(let E=0,_=p.length;E<_;E++){let v=p[E];if(v&&!v.match(oa)){let x="";for(let w=0,D=v.length;w<D;w++)v.charCodeAt(w)>127?x+="x":x+=v[w];if(!x.match(oa)){let w=p.slice(0,E),D=p.slice(E+1),A=v.match(_l);A&&(w.push(A[1]),D.unshift(A[2])),D.length&&(a=D.join(".")+a),this.hostname=w.join(".");break}}}}this.hostname.length>yl&&(this.hostname=""),f&&(this.hostname=this.hostname.substr(1,this.hostname.length-2))}let o=a.indexOf("#");o!==-1&&(this.hash=a.substr(o),a=a.slice(0,o));let l=a.indexOf("?");return l!==-1&&(this.search=a.substr(l),a=a.slice(0,l)),a&&(this.pathname=a),la[n]&&this.hostname&&!this.pathname&&(this.pathname=""),this};Sr.prototype.parseHost=function(e){let t=pl.exec(e);t&&(t=t[0],t!==":"&&(this.port=t.substr(1)),e=e.substr(0,e.length-t.length)),e&&(this.hostname=e)};var Si=kl,Ha={};Za(Ha,{Any:()=>Ya,Cc:()=>Ga,Cf:()=>xl,P:()=>Ti,S:()=>Xa,Z:()=>Va});var Ya=/[\0-\uD7FF\uE000-\uFFFF]|[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/,Ga=/[\0-\x1F\x7F-\x9F]/,xl=/[\xAD\u0600-\u0605\u061C\u06DD\u070F\u0890\u0891\u08E2\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF\uFFF9-\uFFFB]|\uD804[\uDCBD\uDCCD]|\uD80D[\uDC30-\uDC3F]|\uD82F[\uDCA0-\uDCA3]|\uD834[\uDD73-\uDD7A]|\uDB40[\uDC01\uDC20-\uDC7F]/,Ti=/[!-#%-\*,-\/:;\?@\[-\]_\{\}\xA1\xA7\xAB\xB6\xB7\xBB\xBF\u037E\u0387\u055A-\u055F\u0589\u058A\u05BE\u05C0\u05C3\u05C6\u05F3\u05F4\u0609\u060A\u060C\u060D\u061B\u061D-\u061F\u066A-\u066D\u06D4\u0700-\u070D\u07F7-\u07F9\u0830-\u083E\u085E\u0964\u0965\u0970\u09FD\u0A76\u0AF0\u0C77\u0C84\u0DF4\u0E4F\u0E5A\u0E5B\u0F04-\u0F12\u0F14\u0F3A-\u0F3D\u0F85\u0FD0-\u0FD4\u0FD9\u0FDA\u104A-\u104F\u10FB\u1360-\u1368\u1400\u166E\u169B\u169C\u16EB-\u16ED\u1735\u1736\u17D4-\u17D6\u17D8-\u17DA\u1800-\u180A\u1944\u1945\u1A1E\u1A1F\u1AA0-\u1AA6\u1AA8-\u1AAD\u1B4E\u1B4F\u1B5A-\u1B60\u1B7D-\u1B7F\u1BFC-\u1BFF\u1C3B-\u1C3F\u1C7E\u1C7F\u1CC0-\u1CC7\u1CD3\u2010-\u2027\u2030-\u2043\u2045-\u2051\u2053-\u205E\u207D\u207E\u208D\u208E\u2308-\u230B\u2329\u232A\u2768-\u2775\u27C5\u27C6\u27E6-\u27EF\u2983-\u2998\u29D8-\u29DB\u29FC\u29FD\u2CF9-\u2CFC\u2CFE\u2CFF\u2D70\u2E00-\u2E2E\u2E30-\u2E4F\u2E52-\u2E5D\u3001-\u3003\u3008-\u3011\u3014-\u301F\u3030\u303D\u30A0\u30FB\uA4FE\uA4FF\uA60D-\uA60F\uA673\uA67E\uA6F2-\uA6F7\uA874-\uA877\uA8CE\uA8CF\uA8F8-\uA8FA\uA8FC\uA92E\uA92F\uA95F\uA9C1-\uA9CD\uA9DE\uA9DF\uAA5C-\uAA5F\uAADE\uAADF\uAAF0\uAAF1\uABEB\uFD3E\uFD3F\uFE10-\uFE19\uFE30-\uFE52\uFE54-\uFE61\uFE63\uFE68\uFE6A\uFE6B\uFF01-\uFF03\uFF05-\uFF0A\uFF0C-\uFF0F\uFF1A\uFF1B\uFF1F\uFF20\uFF3B-\uFF3D\uFF3F\uFF5B\uFF5D\uFF5F-\uFF65]|\uD800[\uDD00-\uDD02\uDF9F\uDFD0]|\uD801\uDD6F|\uD802[\uDC57\uDD1F\uDD3F\uDE50-\uDE58\uDE7F\uDEF0-\uDEF6\uDF39-\uDF3F\uDF99-\uDF9C]|\uD803[\uDD6E\uDEAD\uDED0\uDF55-\uDF59\uDF86-\uDF89]|\uD804[\uDC47-\uDC4D\uDCBB\uDCBC\uDCBE-\uDCC1\uDD40-\uDD43\uDD74\uDD75\uDDC5-\uDDC8\uDDCD\uDDDB\uDDDD-\uDDDF\uDE38-\uDE3D\uDEA9\uDFD4\uDFD5\uDFD7\uDFD8]|\uD805[\uDC4B-\uDC4F\uDC5A\uDC5B\uDC5D\uDCC6\uDDC1-\uDDD7\uDE41-\uDE43\uDE60-\uDE6C\uDEB9\uDF3C-\uDF3E]|\uD806[\uDC3B\uDD44-\uDD46\uDDE2\uDE3F-\uDE46\uDE9A-\uDE9C\uDE9E-\uDEA2\uDF00-\uDF09\uDFE1]|\uD807[\uDC41-\uDC45\uDC70\uDC71\uDEF7\uDEF8\uDF43-\uDF4F\uDFFF]|\uD809[\uDC70-\uDC74]|\uD80B[\uDFF1\uDFF2]|\uD81A[\uDE6E\uDE6F\uDEF5\uDF37-\uDF3B\uDF44]|\uD81B[\uDD6D-\uDD6F\uDE97-\uDE9A\uDFE2]|\uD82F\uDC9F|\uD836[\uDE87-\uDE8B]|\uD839\uDDFF|\uD83A[\uDD5E\uDD5F]/,Xa=/[\$\+<->\^`\|~\xA2-\xA6\xA8\xA9\xAC\xAE-\xB1\xB4\xB8\xD7\xF7\u02C2-\u02C5\u02D2-\u02DF\u02E5-\u02EB\u02ED\u02EF-\u02FF\u0375\u0384\u0385\u03F6\u0482\u058D-\u058F\u0606-\u0608\u060B\u060E\u060F\u06DE\u06E9\u06FD\u06FE\u07F6\u07FE\u07FF\u0888\u09F2\u09F3\u09FA\u09FB\u0AF1\u0B70\u0BF3-\u0BFA\u0C7F\u0D4F\u0D79\u0E3F\u0F01-\u0F03\u0F13\u0F15-\u0F17\u0F1A-\u0F1F\u0F34\u0F36\u0F38\u0FBE-\u0FC5\u0FC7-\u0FCC\u0FCE\u0FCF\u0FD5-\u0FD8\u109E\u109F\u1390-\u1399\u166D\u17DB\u1940\u19DE-\u19FF\u1B61-\u1B6A\u1B74-\u1B7C\u1FBD\u1FBF-\u1FC1\u1FCD-\u1FCF\u1FDD-\u1FDF\u1FED-\u1FEF\u1FFD\u1FFE\u2044\u2052\u207A-\u207C\u208A-\u208C\u20A0-\u20C1\u2100\u2101\u2103-\u2106\u2108\u2109\u2114\u2116-\u2118\u211E-\u2123\u2125\u2127\u2129\u212E\u213A\u213B\u2140-\u2144\u214A-\u214D\u214F\u218A\u218B\u2190-\u2307\u230C-\u2328\u232B-\u2429\u2440-\u244A\u249C-\u24E9\u2500-\u2767\u2794-\u27C4\u27C7-\u27E5\u27F0-\u2982\u2999-\u29D7\u29DC-\u29FB\u29FE-\u2B73\u2B76-\u2BFF\u2CE5-\u2CEA\u2E50\u2E51\u2E80-\u2E99\u2E9B-\u2EF3\u2F00-\u2FD5\u2FF0-\u2FFF\u3004\u3012\u3013\u3020\u3036\u3037\u303E\u303F\u309B\u309C\u3190\u3191\u3196-\u319F\u31C0-\u31E5\u31EF\u3200-\u321E\u322A-\u3247\u3250\u3260-\u327F\u328A-\u32B0\u32C0-\u33FF\u4DC0-\u4DFF\uA490-\uA4C6\uA700-\uA716\uA720\uA721\uA789\uA78A\uA828-\uA82B\uA836-\uA839\uAA77-\uAA79\uAB5B\uAB6A\uAB6B\uFB29\uFBB2-\uFBD2\uFD40-\uFD4F\uFD90\uFD91\uFDC8-\uFDCF\uFDFC-\uFDFF\uFE62\uFE64-\uFE66\uFE69\uFF04\uFF0B\uFF1C-\uFF1E\uFF3E\uFF40\uFF5C\uFF5E\uFFE0-\uFFE6\uFFE8-\uFFEE\uFFFC\uFFFD]|\uD800[\uDD37-\uDD3F\uDD79-\uDD89\uDD8C-\uDD8E\uDD90-\uDD9C\uDDA0\uDDD0-\uDDFC]|\uD802[\uDC77\uDC78\uDEC8]|\uD803[\uDD8E\uDD8F\uDED1-\uDED8]|\uD805\uDF3F|\uD807[\uDFD5-\uDFF1]|\uD81A[\uDF3C-\uDF3F\uDF45]|\uD82F\uDC9C|\uD833[\uDC00-\uDCEF\uDCFA-\uDCFC\uDD00-\uDEB3\uDEBA-\uDED0\uDEE0-\uDEF0\uDF50-\uDFC3]|\uD834[\uDC00-\uDCF5\uDD00-\uDD26\uDD29-\uDD64\uDD6A-\uDD6C\uDD83\uDD84\uDD8C-\uDDA9\uDDAE-\uDDEA\uDE00-\uDE41\uDE45\uDF00-\uDF56]|\uD835[\uDEC1\uDEDB\uDEFB\uDF15\uDF35\uDF4F\uDF6F\uDF89\uDFA9\uDFC3]|\uD836[\uDC00-\uDDFF\uDE37-\uDE3A\uDE6D-\uDE74\uDE76-\uDE83\uDE85\uDE86]|\uD838[\uDD4F\uDEFF]|\uD83B[\uDCAC\uDCB0\uDD2E\uDEF0\uDEF1]|\uD83C[\uDC00-\uDC2B\uDC30-\uDC93\uDCA0-\uDCAE\uDCB1-\uDCBF\uDCC1-\uDCCF\uDCD1-\uDCF5\uDD0D-\uDDAD\uDDE6-\uDE02\uDE10-\uDE3B\uDE40-\uDE48\uDE50\uDE51\uDE60-\uDE65\uDF00-\uDFFF]|\uD83D[\uDC00-\uDED8\uDEDC-\uDEEC\uDEF0-\uDEFC\uDF00-\uDFD9\uDFE0-\uDFEB\uDFF0]|\uD83E[\uDC00-\uDC0B\uDC10-\uDC47\uDC50-\uDC59\uDC60-\uDC87\uDC90-\uDCAD\uDCB0-\uDCBB\uDCC0\uDCC1\uDCD0-\uDCD8\uDD00-\uDE57\uDE60-\uDE6D\uDE70-\uDE7C\uDE80-\uDE8A\uDE8E-\uDEC6\uDEC8\uDECD-\uDEDC\uDEDF-\uDEEA\uDEEF-\uDEF8\uDF00-\uDF92\uDF94-\uDFEF\uDFFA]/,Va=/[ \xA0\u1680\u2000-\u200A\u2028\u2029\u202F\u205F\u3000]/,vl=[8364,0,8218,402,8222,8230,8224,8225,710,8240,352,8249,338,0,381,0,0,8216,8217,8220,8221,8226,8211,8212,732,8482,353,8250,339,0,382,376];function wl(e){return e===0||e>=55296&&e<=57343||e>1114111}function El(e){return wl(e)?65533:e>=128&&e<=159&&vl[e-128]||e}function Al(e){return e-1>>>0<127||e-160>>>0<55136?String.fromCharCode(e):String.fromCodePoint(El(e))}var Mt=(()=>{let e=new Uint8Array(127),t=0;for(let n=33;n<=126;n++)n!==34&&n!==36&&n!==92&&(e[n]=t++);return e})();function Cl(e,t,n,r,i,a){let s=e.length,o=a*90,l=0,c=()=>{let y=Mt[e.charCodeAt(l++)];return y<a?y:y*91-o+Mt[e.charCodeAt(l++)]},h=n-r,d=n+i,m=new Int32Array(d);m.fill(-1,r,a),m.fill(-1,a+h,d);let f=new Int32Array(d),p=new Int32Array(d);function E(y,b){let S=0,L=b,P=b+y;for(;L<P;){let K=Mt[e.charCodeAt(l++)];if(K<89)S+=K,m[L++]=S;else if(K===89){let be=Mt[e.charCodeAt(l++)]+2;for(;be--;)m[L++]=++S}else{let be=Mt[e.charCodeAt(l++)];S+=89+(be<90?be*91+Mt[e.charCodeAt(l++)]:Mt[e.charCodeAt(l++)]*8281+Mt[e.charCodeAt(l++)]*91+Mt[e.charCodeAt(l++)]),m[L++]=S}}}E(r,0),E(h,a);let _=new Int32Array(i*2),v=0,x=0;function w(y,b){for(let S=0;S<y;S++){let L=b+S,P=c(),K=c();_[x*2]=P,_[x*2+1]=K,x+=1,f[L]=v;let be=(m[P]<0?p[P]:1)+(m[K]<0?p[K]:1);p[L]=be,v+=be}}w(i-a+r,a+h),w(a-r,r);let D=new Uint16Array(v),A=0;for(let y=0;y<x;y++)for(let b=0;b<2;b++){let S=_[y*2+b],L=m[S];if(L<0){let P=f[S],K=P+p[S];for(;P<K;)D[A++]=D[P++]}else D[A++]=L}let C=new Uint16Array(t),T=0;for(;l<s;){let y=Mt[e.charCodeAt(l++)];y>=a&&(y=y*91-o+Mt[e.charCodeAt(l++)]);let b=m[y];if(b<0){let S=f[y],L=S+p[y];for(;S<L;)C[T++]=D[S++]}else C[T++]=b}return C}var Rl=Cl("!}.&u%}'&}*'~!6*)%&,~!J~!J~%L~y<~!R,~~%Lu~~#GD~~#|)1#%}^%}2%+#.##%##%}&%##%'#%##&%#%#'%#&#%#&#'#%%#&#%##%#)%''%&%#%#'%#%%#%%}%%%#%#&(23#%%#&-%0%('1#(##%#'##+%'*.:1}#%#6-+(%'%%#%%%}#L'2351&('%}&/N'(0(/*-%(%%}#'+&T%7.2}#&%&#%#36/5##%&%%#&#%%#))2%%##%&&'0~!#*+&'%1~!%).'3q?&%'1~!.##%6(~!+%%%(Gw'rT~!E#<nA%#jZ~!H%(~!42##~!*31&~!G%U~#)5~#`3~!J~!Z~%]~%Y~%C~!q~!u~#kz~%#~!6'~!D~!U~!?~#T~!c%~!G#'~%7|~!G~!J~!G&~#pb~(Df}#%}*&}#%##%##%##&#-}&'#'&%#.++}%mI,#,@&(}*%}*'%&##&#%##%}&0}#.},U},%}+%}&%}#%##&}B%(}(%}+%)})%##%#&}&%##%&}<%}>%#%&}*%}(%}9%}/%})%}*%}*%}?&}&%}3%}&*#%})%#%#)}#&#-#+*%E%%'%'#%}#*V##&##I}#&&##%&%#&&Qf%%))w/0+&%#(#.%-''''++++7}>%4'',##1,#%#&%##&#'##&#*#9)%&%}#*}%,#+P(%A&%#'&##wSD',9E00#y#@}(+}&%&>~!#~!X}#*}(&&}(&}(,%}%&#+&}#&}I%#%}%)#(},'%#*}4%%#%}(''}#/##(##),%-##%%)#&}(.}&%#&}%%}*&#%},&&}&%}#%*'#%})%}D&}&%}-&}6&#&}-,%}#%})-(~+`~,=?~I9'9%~!,#%})%})%}@%}?%}(~!?~#<~#pP~#BG~#=1#%K+~#?#~%;)~#A~#mF1~#A'~'X%'~#lR~#N~'N~#r~#m#-~#i'?%#'%~#B%##%,%#~#_%#0%~#]732~,w~2+#:&#%&'0%&>%}#>##F+)#%&&#(+_}4&}-%}(&}@&}O7Fdf0@+/v4}&WU##&/0#&'('B#%}.%}'+#%}#%%&#&%#%##+#&#)#6#'#.},%}c%},%#%##%&#&%#&~#>'*-.%##%##%}#%%}%'~#)D1}#%*&~#_%%'(~#S2%'.}#~#=##*'*-%}&'%'##&&~'E%.#&~#M4}%%##&'%#~#O1##%&#'+~#<B%##%%'%+~#;#@%}#&%#&&%#(~#H1}'%'##&&~#?A}&'~#D#%32}'&&&&~#[}'(#%}'~#;C})&}%%#%~#=&%,3}%'(#%%~#^'#&&)#%'~#Y%-~#d-%'~#^%%&#&&&}#~#b~2t*&'~&(~&@~0%~e~3}%*''0})&}+~!9##-}#%-hD*)1fC#%/&/fB#40~!+#)*4~!+~!K'&:~!/*7~!.#~!H~!L':~%x&~!H#~!*~%1~!I#~!+A~#p'~!F~~#-#~,,(~.Z~!V~%;'B'mq-W~!N~%I%#&&#&}#%},%%}'%}+X#%}#&}(%}'%}<%}#%}%%'}'%}:~![)9@~%>~#UA%-%##&~!C%~!-.9:~!1~!-^2/:a~!y,D*J#-5)/4~%23,~#G~!L1~!0X3`~!2+~!!0-~&E~!W~!o,>Y&]~%cZx_&~#O*9#A#'#+I'%#)~!0B*-5A+-((F&*M#)(-7-5+'-3a5Vi~!Y~!?+[)%3),ERHm~!+:D,VG.+)?fB%%*(%)'(#&80%1'8`K8?`+'Z#&O&'H5#*9)A%%5&3))0%39+.*7#()&&*=4@**L)<'_&*+..;(#*+)./&0#3)%')-8(4ixD(&.}%,('aI:,)%,k2231T)I'#/-W7,/'Q#.'Y24+h')37</31&83##&0#),H(?'&?/1##%#&&#%''-%&&&#(&''&#.-'%#%%(,')*'&#&#'##%(%(#%('#&##%%%%('%#%#%%#%#&%##h>w+v<ayvyvcg.uuhKr}g/v|g>u9i[~>g5uI~=RvdwEg;v/g;uk!!TTSx]@RT!U!#!@VBRUU!'UTe-d0c`e&gSdicedFcrdTaqb.kYcAohdYd@a3e+d}dMdtd.aJ#bqcK`dle/e.e'dwdPdodddjbEb}ogd^ofdpduc6j?l%d{drdqc)d7bacOdQ%T#Y)X.sR[yH>6Vyv3[xwLu>vo'!*.[yBacahoj>6Rew3[xqdZa#!a&#^(X-[yG>6Vyu3[xvg3sEr|g.u/Ri9db0T#^(Xa)!-[y;>6Vylg4wKs{JwNZt3@3r=c4Z([xlg;wKt!cpq's@v7A'*a(a+!-a#[y<3Dt?3Dt'>6Vym3[xmg9rxsNJwLZt4~?r?db1T#`-!(Xa,!0[yS>6Vz%NuQs.g4wKtnJwNZtS@3r>c4Z([y%g;wKtrdga8!a(!#&T*Y-Xa#!a0<or[yc3Dtq>6Vz43[y3JwNZtf@3s!Ju}!%Dti:pm3c_%X#tjB5pkd6q!r]u?voC'*-a.a2!0a&a+[yI3DtI3Ds~3DtH>6Vyw3[xx;:s#~<5pKJwNZtE@3r~d`a)!a2T#a.(!+U.X1[yT3Dt`3Dtv>6Vz&3[y&g9rxwzcxstPu.<rAJwLZtT~?r@dZa%!a.&^*Za(/Reu[ya>6Vz23[y1g3sEr}wkg{NuQRg{ci(U#5@b`~,cg#U(2WnH5wugcRh7dX#T(Y,a'Ta!!a,[yZ<]mj>6Vz,3[y+Pv#5ReZKu+=,%!H}7ABwkaS?Rh:BcW(X#<]mrj:ubv/ARekdg%!(!a.*Ta(Y.X1!#sP>Rl*Dt6[y>>6Vyo3Wf*jOvuumvuRgRJuq*!:9<B@bX~3jVv&v@s@5Re[d/rQt{uAvo&a&a*)a2!,0Wf!3Dt0=Bs'>6Re}3[xy~<5s%JwJZt1~Gs)c;&!#2sJkNuXvzq7rxu,Re8dka4!a8(aEZ+a@Y.X1Xa)[yd=Bs(3DtP>6Vz53[y4cX#X&Re:avRe9~<5s&JwJZtQ~Gs*i^rzvdRg+Jv{%!2sbB@bX}kdga,!Za?&^*T1/!a'Dt+[y6>6Vyf3Wf%g/u;s4hGu6?Rh-JvZ,!c%#&RoX54Rivj7uyvf8RgTKvZB%*!2sGh<vu5Rgq<=C::9bb~#dZ#T&Ta6Y.X*Dt>[y93Wf)coZ(T,6VyifluvRgC@95@B@bX~/hFu34cC#T,k/unq8w8Q5RkUklwQuzunq8w8Q5Rk8d/rJu?v8w9)-&!a0a;a&aIWejg3sEr/h1s<DtDJvyZqY5aws3Jvy!&Wei~Hr1:au5@Bag>23E~5c:Z&bX};kKv?w&unuVu5Rjc;>bs)#~@:Rh.=ay<a]C;b`}Vd6s/t{uAvoaxa()!a,a7%-a#a2Dt,[yF2Wo[>6Vyt3[xuNuPRi&NuPwpi#RoWh?vf8Ri%Jv]!%Ri:KvxD!.'2WeAjZu`q9rxu,Re7woeAg-unLq(qA_/*2Wg_g3u5q^9:4E}/jTrxrzv=Wkkd~0UX#^^Xa-a1a5T&a=U1a'*aEa]!a*aPaA-adok[y54Rn>;:p3~Dp5g9rpsFNvZqjg3uJp4~<5p0Pw;5qlJwNZt*@3p1Pw:5p/Ou!5p2JvG'!6Vye=<qnJvh_[xhg3v,Rh3kOwOw-sDuev/Re^dha[a%!%!a+#Ta7)-5TaCaO!aka!a)sf[yb2>Rl!9ARiq5E}Qg=ucRkBE|oJrJ_@Wk~@Wk{JrJ_@Wk|@WkyJrJ_@Wk}@WkzJvO_[y2g-vMRmiKuYC!)&>Ri;>Ri<@3RkNc](X#@9Rk=g5vuRmhKvDB!+'=]meg3u4Rmgd)#Y'Vz3CARmfd`a+!%T'!+#Ta1Ta6TaM-sTDt9[yA9sYd'%Y#s[[xpj:ueunaXRgEjRq,v-vuqdd2'`#6Rev<32@5>:2<E}5xIo9a*X#Y(;5RePJvD_g>vyRgNj8w)v8<wggs:RgXiZt|vjx,hSq3ah!-(~@:Ro/Ou!5RhWj^v(pyw8unRhUdx-UY#^Ua.a3a70!)%UX1TaDa)'omRiRRhE[y:3Dsz=Br,>6Vyj3[xkg6ruwjcqsrPw;5r*Ku]D'Zt-@3r(~?r.i[vwv]dU1a--U#`a4(g/vsRhPOu!5RhLj:rmu9Wo!~@:wdh@g/vsRiTjXuvvNr}:RhBj^v(pyw8unRn]dz1UYa'a+^Y(!aETZalaRY.Ta?a4[yDJw1!#qLsW>6Vyrfzq-pLflpwRe|Js>%!Dt@3Dt&Jvy_[xs~HrnjMuwpsw'RecKu+D#'!t<~Grl~?rjg5u-x,gwp{ah!-(~@:Rg~Ou!5Rh'jXuvvNr}:Rh#cW#X/c;&!#2sLi[v7u7RgpJv)(!iLrxu,Re6j7v@s@5Se[e7d`aW!Za(a`T.a#!a3!&aDa-!9)Dt_=6s+3[x~~DR|h~DS6avhGun5RkZj3w)v-]mkKunB!&*]kb97R|i<ARk<c:Z(6Vy}Juh'!wziMRoS:F|vkLuauJv5vtvQRh1d='T+Y#VyO~DR|jcF#T'7R|g97R|kJv3'!ay<Rj,Jvh&!:ReXcsa6*a+#a#_aIRf9aLRf?c,Z&Rf5Rf7c.Z&Rf;Rf>cQ#%T'p-Rf8Rf=ct#%'(*!,p,Rf4p+Rf6Rf:Rf<d~'Ua%U*^UYa(!a,-!#a4YaTalaEX0a8a<Weo3Dt/3Dsx=Br93Wen~Dr;~<5p<JwNZt2@3p=Pw:5p;Ou!5r3c7&!#:p>3Ds}KvGB)_6Vyk2sM=<r7x'eovA(!hFu1ARf}cV#X&@r5j6rvwQa^Rf3c=Za'wkghJv__g;unRggA53B9=b^}%j6uduo5Jq;!(hIv%2Re`Ou4ARe_e%a#^^^Xa&!a*a2!&a6YaP!*ad!#a:aE/5Rn?[y@>6Vyp;:pE~DrY~<5pBJwNZt8@3pCh=rt3rWPw:5pAJup_[xoNuPpF9c!#'45pD5ARn)d8#X'X*3@rU72s]h>v<<sSjJpqvewOJq/(!hNw'5ReBk0s2u3w/w'5ReE5@Jq.!a+JQ!&WeU23d(#Y&RjG5]jBk!u7w&u0udARjEe#+^^^Ub#!a2/a`Z(agT1!a-a;|@TaG!aS[yV=Re~fow'RguNuPRe?bz#'>RoUWeL>:Cbb|?JwPZtVg6ruRmzJvD'!6Vz(g/vmRh~Jvy_[y(g9voRgyx*cy(#2>Ri2B9b]~9kIw9u7rluJu3Rg]dI#a%UY'@=p%CAx.gQZ&RhwwygtRm{x5g_Z'+ABqR9Woa=Bp&dV#^*Xa'!&@o{g4v]Rk;Jv{!%Rk[wkkiA5RkiwwfUB=x,fUuqC&*!>RfTg8v0RfV~ARfSd;rJsAuAv9wR'ae+/aO!a@aza/a#[yQ@Wg!2Wemg3sEr0JvB_g>uvReWg2v+Re=KupB_+[y!2AbY~-~Hr2AJwD!(h<~El>h<~El?Kun@+_:9b`}Kg-v/Ri3g;vtwyk_9]k_d=&T#*U.6qh@Ab`|K9:H|CJv[!&3Dtex'fDwC%!Rf[9WlMd[(^X,!a%Z06Vz!@WgBg=v~Rgvg,QRe@awd,#Y+jTv|Q~EfWj]uNr|~FRfXdy#Y&^Ua%!aO.!(a)Ua;=!a@aKap!a-,a!Ta]a[rSa]p?[y82sK=Bq~;:p:~<5p8Pw:5p7d'#Y'Wf(;RnRi[u4w&RgJJvG'!6Vyh=<r#ijuuv/sIKuYD'ZtG@3p9~Gr&d2#`(g<vtRgFj`u5w&rqpxRf2CJuY!+:wfnTOu!5Rg}jNs1ucv&RfwJvA!&3@q|BDcC#T,k/unq8w8Q5RkTklwQuzunq8w8Q5Rk9dga#!a'!a=#a0!:+Tb*b@aO.a4!aba8aFJv^}?!VyR~Dr<g;u%Rn.~<5p[x'e`wNZtR@3p]Pw:5pZhNvjBp.woe_g5u-r4JwF!%DtO3:ooc7&!#:p^3DtpLuGw(!+%)Dtk6Vz#2sd=<r8d'#Y([y#<x3gJt`w@!)%}MRiowzikRij=]ilxAf3,U(#B2Rf#g0v-Rm[ck{`U#]giKv3>)!&6Ri154s,KuGB_%@r68r:dJ|t`#X(9<E|u2@H|rx3gJu?w'!+'1Nu7Reg4=H~+9<wxgY95Rm]xLggZ-`(X}U2:Ri4h<uOawRmsJv__5@bb{jbV~3dka#a'a]!,#a+U=a>b6a3b%!/aKa/)!arwve^VyJ;:pR~DpTg3uJpS~<5pOPw;5qmPw:5pNOu!5pQJvG'!6Vyx=<qoJvA!{~Jup!%@qk7Rn/KvyD!}''[xz;>wkh'?Rh,x8gyt`w5D!&),(SgyccRgztJ@3pPB5p#d'(Y#<]mmifubw&RgoJvE&!82s^JvF&!8Rf,ADb]~;x=h'rNu]vK!,%'*0RnORh)4Rh*AqQg-vaRnNg;wHwkh'ba~4cE#Ta*x3gctyw@'!+%RnFRnD<4Rn@hFvK5RnCxWg[#`&a0Ua()`1Rm75Rg[c]%X#qi8Rg^NvdRj>BwzgZauwji7Rm6A4wgg]d1#&(*,.0a#Rm;Rm<Rm=Rm>Rm?Rm@RmARmBe%#^^^Xaea?aC/b+(,!a+a#!a/!>a&Ta<aKbD!2wphBRnk[yPw}hE|.=Br-3Dtm>6Vy~g6urRf.x,hPrNav!%'RnqRo%Ro#Nu;q[Pw;5r+JwNZtM@3r)d'#Y'Weh;xChL#`&RnmRnoKu}>%(!Rne~Bs-;2wjcussJv+'!aYSO}6@B<5?ba~8LrNvj!.%*ROwungw~ng~:9;Ri^>wtnig;wHRnixDh@|(UZ.x1h@|)!#:2<H|*xHn]#-UX'3Ro)z=iT}6ARns=Bwsn_wpnaRncw]aR(#UXa&Ua*a/=]iPd'#Y&Ro'WnXf{QRm2hNvj]nZd`'T~&1`{|`#9b]{}c:'!#Wl{>@=be}]?cl{{U#:5Abb}Jds#^YaF!a*b4a#a3aPa>&Tb!bH!*a_!Eau?/a&RjY<]gj>6Vz*;:pe~DrZg,QRj1JwNZtX@wihspcJvZ&!VyX9WmOJu|!|N2WmHJvh&!]ht~Bpbcn&T(!#RmQ<s7Nu;padH#X'`+WmJ@>RmKCARhnKup=!)&Wf+:RhqNuPpf9c!#'45pd5AwghpARn(Ls@w!%,)!RmP@Wfe<E|IJva!&WmNg8vsRmLd`*.`#Y'Xa!axRn*]hrA8Rhug5s@rXg8u!RmMd8#X'X*3@rV72smdI*#UY&RmICARho~GsgxVgd)Ta'U-Y&Xa!T#RnEWnA@Wffg1uDRi0hFvK5RnBxGnG&#`%owp)@wsf+bX}Ze-*1!a*^^^Ua|!#a.aq&Ya2!a>.a6!a:aO`aJDtL[y`@Wg#>6Vz12@wzoYRoZNuPRi!NuPRhzg=ucRi,@=b`{Yg=ucRi-ACJvB!&Sh[ebSh]ebi`wUuFRm4Jw2_[y0JvB!.<Ju(!&SoG}6Shd}6<Ju(!&SoH}6She}6Kur@._g5vHRieJvx!{L2G{Kx6gd'T#?Rh82Wi5cZ#X(g1w)Rm5dW-Y(Ta#!a)!#aYa=wnfE=su2>>bU{0j9udv:<svj8uQv-7RgHdE%#^'sq9sp=>Bb_{TJv`!&g/r|snj6v(us5d,#Y(56H}[978H}]Jw5!&g1rushJvB!+j;v{u5?zDhd}6}bj;v{u5?zDhe}6}ce*#`(^^^a[aea!=!a6a*aoXb1a.!aAbL!b>,b'aL!aV@Wf|2Wlg3[y/JwNZt^@3piPw:5pgJunZou3@rsJva&!Vy_g<v~Rm#JvG'!6Vz0=<r{Ju{%!:pj@WfsiXuJu3Rm:JvZ&!WfA~Bph@c4Z&Dtwax5rubx(#:awRk1@d,#Y&RfjRfid1#,Y(@Wfp2Wlrg5s@ryKu[@!,'=]ig9wlk?Rk>g5u-rqJvy'!@9RkQcH(T#=>Ri~@<wkj(Wj(KuZB*!&<7rw@9RkRcH(T#=>Ri}@<wkj)Wj)dg(Ta2Xa9X#`-!a*CARhg@@=I}d9x;c~#X%so=<sj>2@@=aybb}XjWv0Q~EfEj3vLv;<d,#Y(56H}`978H}_dgaPaFa'a/!#a3Y0a_a;a|!1(a7-[yE3[xt;:pJNvZrrg3uJrvJwNZt=@3pIh=rt3rxPw:5pGOu!5rpJvG'!6Vys=<rz@c4Z&Dt(ax5rtJvZ!&~BpH@wsfNg-vaRlNci*U#=<wei<F}a5@Jq.!a*JQ!%@qZ23d(#Y&RjH5]jCk!u7w&u0udARjFd/prq=tyvpaEa(a:.!a1aZ(@@=I}:9wpd%=<sX55w_h}@@=I{t=ay<aU@@=I}T=ay<2@@=I})?C9:9au@9Cb]}DP~=x-fAZ(2Wl1=ay<aU@@=I}>5@d##Y+jTv|vV~EfFj]uNpn~FRfGdgaK!Z2&!a8a-Tb({E!acTbM*!a(DtY[yYd'%Y#sl[y*hHvh>Re5x2c{Z}.j4uCvcawRiMd+#X+_x&d!},<5RkX;2Hzw@x,gavfB-!{CcF&T#Roe;RodwWbBg5urRgaKvHC*_6Vz+<4opieuew&Rmq@d]&Y)X,T#X0Rh}<BqP=4qS9:ReMg/ujReNJw0!/<Jui%!bd{kawwnemRelAxUa?a3#*.&UX(Ya+a/RhvRnQ<o}9Wmtd-#Y&RgSRmw9;Rmxay=Rmyg-vaRmuxEhSrNu,v-voC!%(aR.a(a7+1Ro1>Ro5CE{A9b]{@;5x#eO{:g;urRi+KrNA!%(Ro3>Ro79;Ri_Ku@>{;&!x%gX|{KunA_+g5QRj/g3u5Rj#g>uERj%wio/xRhS&!,!#^1U}wba{8>>@=be}qC@:D5ba{7Ku+A&!}x?ba}t>>@=be}se(aA^^^Uat!b0#{pa+awUazbGa#aLb9bgaWac'a5TbS=Br!d1#`%scp_Jvl!#rT>Re0JvX&!VyN=H{Fcm#U&:pY=ReaJv2&!]h0=]nUJvG'!6Vy|=<r%JrM_=]h2@Wlud'#)U'Wf'b]{i=]h/Jvh!&~BpWg=v]RnMx+ny#'Nu;pVwjnu=]nwxJnx,T#`&Reqwjnt=]nvieu9vrRjLLuYwP(#+!th@wih5pX~Gr'g5v/Rh4KunA'!-CARnP@wwiN:Rm_9x'cvw>!|l=<saKvAA!0&3@q}>w^e1bp#&Re2Re3BDx7gH#T|f5H|eKuZ>!%(:qNAH{]Jv6!+3B2B9=b^{X<5<B92:E{ZLvhwA(a;a%!igQuyRmad+#Y}m@3Rh5d8#X'X*:AqUAHzmaxwbh<aXRnVcF}RT#Nw&cj#U(BWnug/vsRntdka)(a3+.Zb7aYYan1!bVa@Xa}[y^@b[{G=H{+hFu73Rj&Pv#5ReQcK%T#sig1v{Rj'Ku+D#'!t]~Grm~?rkKuMB!01d5#`'Vy.ta3Dtu~Hroc8#'{^45s85AwZbP&!#Rn!wghxWn#KvEA!)&2RlA2RlBx:h|#(T,=]j09Wobz>x]z/@awRoTd+#Y(az]hFhCrm4d,#Y+jTv|Q~EfMj]uNr|~FRfOdCa!Xa9_X#@<plJvf!%b`{(9;Rgwc;.!#2x7cw#T|UDb]|T5Ju={(!=@E{&Jv)&!Ab`{'awJvf!~*>>@=be{#KuY>!+&4Ezyi[ugv&RjIdea+T)#UXa&T-T&a!Rh9auRmW=]kLg5vuRn+g3u4Rn-Ow6ARn,hHus5xNk?#UX(U~)/g8v0RkD~AwkkF?Ri.OuNBwkkA?Ri/d|a2`a*^UYa.!aBTZaTa'Xa;!(!2!-a#b2[yC>6Vyq3[xr2Wi?g1rusVh%s?DtF~<5rbJs;%!DtBfswKtCj[uvuSsEu3RgVx3o:u+wN'*Zt;@3rd~Grh~?rfg8w)Lq)qE&-a%!>bI|`jWv0vV~EfCjTv|vV~Ef@j]uNpn~FRfBcK#T']gWNu7x,k7q4ai(0!hHv8<RhmkMu9vrsBuev/RhlCJvB!,g<v{wchh~@:Rhji[vrv{wchi~@:RhkdS&a5UY#Ta!RgPwwiI5BwciI~@:Rh`x'iJvj'!5]iJPu8Bwch]~@:Rhach)U#h3rp]gLh@t|Ax,hTq3ah!-(~@:Ro0Ou!5RhXj^v(pyw8unRhVd|)`,^UYas!a?/a2Z'a^Ta{Tb7Ta(a#!a,Wf&9sZ3DtAadamov=Bqt3[xig8vsRm~>waiL2b`{QJv*_Ouv2qgj<v]v2BqfdR'X*X#Y-@3qr~Gqv~?p6hHv-]glPup5Lq+q?_%*b_{qF{n9b^{rOu4ARhpKvCD!+&~Bqp:5Dbb}nwoiKl&unuTuBv]v+ueunaXRf0=Jvh!0nKufu8v1w&w7q%w&uHrz:Rgnj5w,uxDJq/(!hNw'5ReCk0s2u3w/w'5ReFd>Za&!*UaA=<wkgsRnSJv^!%Refifw3vyRgOKu_B'!,<]gkiiu:w&Rh<=C@a^<B57@2F{[<B5@aW:=3away9A5aW=<B=C@a^<B57@2F{Ie-#`(^^^bCara.b8aza6!/bZ,!adTbnTbOb+aFaS!aAT9@Wf~2Wli3Dtl2@d,#Y&RfnRfmJwJZtN~GqyJva&!VyMg<v~Rm%iXuJu3Rm9Jv[_=]ih9wlkDRkCd1#`(@Wg>2Wls3cH#T(@<Rj*=>Ri|b~'#23s9h<~El.d'#Y&Dtxi^rzvdRl#d*#U%(o|B2s`hJwSaxRmDKv4B&!1:Rmdd5#`'Vx}to~Hq{x'f1v3(!BA5ba|bJv_&!Wfug1v]ReIdO+U/Y#&G}-8wze=Rh{g1v]ReHg/uQRf/by#)ibQwERl/cH#T(@<Rj+=>Ri{cNu+vlax-!(#a0qa9<Rii2;;bU{H;x<i=&X#Rk`<4wwi=C9H~8xAI(Y#<azRi@45wXI<B9;5bb~7dL(X#Xa(+!aL6Vy{g5QqOau:5au2@ay547EzbxOcU(UX-T#Ta#:Cbb|A?wjh/b_|SOw6ARgtihr}u7Rhy<d1#T)X1@@=I|~=ay<2@@=aybb}Sj3vLv;<d,#Y(56H}A978H}@dGpvs@uAu`vcw9*!aFa+ai%(b!aXa8.a?a[ozWey=sU2@G}Nch&U#Rf_WexKu+D#'!t:~Gr`~?r^j]uNr|~FRg*j^psurwJt|RmcKv)@&!)7Rkv~Br[@wxfO:Rl3co#U'6Rezj_q#vIuavjRltwzeyh@vr5JqD0!>aY?C9:9au@9Cb]}9cl#U*5;5<H||jbuus1ucv&Rfvg1v~d/pppzqFr^a--a~!aMat1(hFv;Wiz@@=Izoj5uuv-7Rix~Cw`fk2WlVcZ#X,k)u3vWs@u2]ktg;wEx'fBq(_2Wg/jTv|vV~EfoJv]!15x'hzqG!(P~EfU~CRl_j6v(us5x4i-#T(2WmZ?C2F|d>Kq<aj1!*jTqIsBv=Wl`~Cw`fi2WlWj`v0u*~>RlR=c>Z,k#u3vWs@u2]kr<c1Z+jTqIsBv=Wla~Cw`fm2WlXdmb3!a{(arZa`bkTa%TbQTa-a9+c'!aM!/[yL=Bqug.w'RifhFvyDRj.g>vgwyk^9]k^Jv3_@WfbAARkhJw2_[x|JvB_wkoIRoKwkoJRoLd'(Y#<]gm=<9<H|yd'%_X#skDtb3awwqkgNulRkgdB#^',9:p'hJwSaxRmEBwVb8@4=H|qLu+w50&!)@3qs~?pU>Awwn;;Rn=c:Z'ARn<=<qwKvC@!/&~BqqJv6!&]eVb^z^xRge'/a%+^`#Sge}6<4Rn3=]n0Pw2>Rn8Jw0!&>Rn:>Rn6cY#a7+!a&=<wkaNw~h3z_c5Z{=wjh#=]nLKv^D!&)Vyz=bW|swYb<WetcG#T(2wxa@qVx@gD#Y&b^|V5JwG&!5bb|pg/w&RgD@x=kHs=uAvn!a%%/'+RmSRh694Ro`g-vaRmRhHv-]mlxCcS#`&ba~.5cD#Ta)P~=d,#Y(56H{>978H{Dd_#{2^Y%_+qbbb{6g3sERhsbU{?dfa.,`a(Xa<!aiX#(55RiG54RiHcI#T'WiU3RiVNvdwtfcRlKNvdd,#Y&RlHRlExQgf.1*^T'X#Sgf}6Wn4=]hfPrk>Rn7Jw0!&>Rn5>Rn9Lunw?&a2!,5<oq@@wqfdRlJj5Q~=d,#Y(~ARfcOuN]fdDKw;ay(}i!547E}j?cI#T(@5bV}iCbV}hdv(^^Tb?a40,b##Tbo!a*bR!a<b|a/!aKai!aU[yK=]o^g:v>ReGJwPZtK<7Rh+h<~El,Pv#5ReR@awwxjCg,ulRjDJv6&!]j!z?aQeeg>w=Sh<eeJw;!&axEzOg,Qosc!#*:wkeJ]eJ>x'h-u(!%Ro.w~h.zPdNZ(X,Ya![x{;9ReY;wkgxRiF:x?ap#Y&RmUg<s2Rkod]+UY0TZ'!a&A9sw<=bczLNvuw{gqzNhJwSaxRmCKuLay!#&s_Rf-55b^{uJvZa!!c%#(55Ri654wmiu5RiuawLu,vp!+}^%b_}Y9;wkgxba}o>A9:=b^}zKuh=a''!3awRk3c*'!#aHRk6c+Z&Rk5Rk4Jv)&!awRjSawd9*`#0?C2@EzMj8u<uJ5RmbjQrquJu3x,k>uq@_+=ayb^|W~ARkEOuN]k@7dhzV^X/X&a-#zRzSb`zXcJzTT#2WkVKvDBzW!%FzY9;5bbzWjQrquJu3Jw3%!b`zU=ayb^zQd:#X(T-a!6Vyywxh}=b]{Jg=u1RiAdGp~qHtzv!w(wA+a+a;<!aJaYai'anasb(=azRmV:Cbb{MLq2vb!%')RjuRjrRjtRjqx3jnqCw3!%')Rk(Rk+Rk&Rk)Lq2vb!%')Rj{RjxRjzRjwLq2vb!%')RjsRjpRjfRjex3jcqCw3!%')Rk'Rk*RjkRjl9<CbbzfOu4ARhxLq2vb!%')RjyRjvRjhRjgx=joq*uKvb!%')+-Rk.Rk%Rj~Rk-Rk#Rj}x=jdq*uKvb!%')+-Rk,Rk!Rj|RjmRjjRjidAq&qKs@uAv8Aa.'*-a@a&0!aM@a5[y73Dsy3Ds|3Dt):wxgI2sHJwJZt.~Gqxwsf0ikrzt}Rl0Jvy_[xj~HqzKv_A|D!&WfP8axRoVcf,U#k(v]v+ueunaXRf1Ju}'!g8u#Ri=jQw!sCunLprq>!,')~<5qeGzq9F{W=c##%s5au:5aU3CBE|;d4#X(D!a&6Vygx(b;#(=]ed?C2F{N<capoq2r[a&!aPa9,'Pw;5s:@@=I|,55w_h|@@=IzcP~=x'fCqB_2Wl2>aU@@=I|1OuNBc1Z+jTqIsBv=Wlc~Cw`fl2WlZ~AcTa%!Z+jTqIsBv=Wlb~Cw`fh2WlYk+uNqJsBv=WlSg,u3dca3#UXaMYa)TaB-=cM|7T#<bI}l5@B932:aV2G{BOuNBJq:|M!5Ezt=<B=C@a^<B57@2F{v>cB{/T#=ay<bI{3Jv6!a.6BKq0ah&+!5E}HP~Ef{978BaU@@=Iza<7d#.Y#978BaU@@=IzH~AJq0!(@@=IzG978BaU@@=IzFe,aU*Y&^^^bvJb,b:bFad!a,c2Ta>aL.bo6!a#CbTa'T#Re{2Wlh2@G{yg6t~Ro_NvdRfticuRQRllJv3&!x&c|zs@Jw3!%RflwpfkRlpKuL;%(!Re<@G|C2GzdhIvuBwgjAg-u0RjAKQB%!(GzZ@G|5NuuRl7d='T+Y#Vy[g<v~Rm!==G|>JvA!)@wma=]m1ifuaw&RmnLs@vT'!|/+[y,g:v>ReTJw1!#qX=x!eC{bLu+wT&)ZtZauq_~Graci&U#F|89:r_Lupvq!.)&2RlG8RfaC=x!eF{_h?rpWlmd&'!#X|&]k::xJey#`'T|+<E|&2@H|%dE#(^,g;u.RiEg6vjRiC9xCkA{O|zY#g=ucRmXKs0@!&*@G|m@awRknJuh!,3d(}gY}eJvj!%Rm):Jw3!%Rm+Rm-Ls0w(&!a(a#@b[|6cZ#X'7RkxWgAOu4ARn'dH'U#Y*Vz-Wm'CARm}d]*#a%^a*T'aK!a<9bV{PC=p*Jw4!&SgxcbB5r]idw(wBRmF7xFkt#&`(Rm/Rm8E|!JuY_9:Rl5=wrgr2:bbxd@xXfB(a*#T+!.X0X1Ta/a'T&RlDRfL>RlyARl9b[z[>RfZ:RlL:RfRwlg/ARl;9;RlxKv,A/!%7s69<74=BA5ba{-8Bde#`a<XaKYa1,a'P~=wxfB2bZ}}?C972@@=I}r8@55B9;5bb}G978B2@@=aybb}3j3vLv;<Jw3&!>Rfk=ayb^}4~Ad1#`*@@=aybb{w2@>==<bbz]dx+UY#^UaF!a9!bB'Ya1.!ajXa#%olRhD[y=3Dt#Ov5BrHKuMB%!(Rf^Wep~HrJwkiQjKr|~FRg)Ku+D#'!t5~GrF~?rDdV)UY,Z/_7RkuG{<~BrBg,rlsO:235B@bX}|d?a1!#`(6Vyn5@d##Y+jTv|vV~EfIj]uNpn~FRfH7Lq2vb1!a9-978BaU@@=Iz9978BbU}#~AJq0!(@@=Iz8978BaU@@=Iz7~AJQ|}!978BbU}!JvkaK!AdUa21-U#`a+(g/vsRn~Ou!5RPj:rmu9WhOjXuvvNr}:RhAj^v(pyw8unRn[kPr}p|u7vwv]RiSBd;pppzq@qHQa?(b.!a.a`@.|xa(hFv;Wiyj5uuv-7Riw~Cw`fg2WlU978BbU|wOuNBJqG!(P~EfD~CRlQcZ#X,k)u3vWs@u2]ksg;wEx'f@q1_2Wg.j]uNpn~FRfqJv]!15x'h{qG!(@@=IzK~CRl^j6v(us5x4i,#T(2WmY?C2F{1>Kq<aj1!*jTqIsBv=Wld~Cw`fj2Wl[j`v0u*~>RlT=c>Z,k#u3vWs@u2]kq<c1Z+jTqIsBv=Wle~Cw`fn2Wl]dn1#c(a(b^a2!b/bAT(bj!aDa7bu,a_a{c0!2T0g:v>ReD2@G{42@G{5~DpM~<5rc=Bx6i>{RT#RnI@zCx]y]z:2Jv[!zr5Awyk]9]k]dD(Y+X#6Vz.g=wKtgwhaCwgmTWj2Lu,w%_+/[y-B;b^xeg3u3Rj-2@bX{*KrJ<!+'@Wg(g?QRlC@Jv`!%b[zIwsfII}8JQ_@w|kW|=Jv(%!AqcOuNBJvEzh!bYzjLs@wP#(0!oy@>RkdJwMZtc3Dtd@BcG#T'9bWxg2@2Fznd*#Y+;2x'c}w<zizixNgwa#Z'U+!/!a'!a+w~g~z6wcn{Rn}wcnzRn|5Rh%=]nJg5vuRmvNvdRlvcprJu}w*az*a#!%.a.'Bot9qT]kj@Wg'ay2Gzv@Jv`!%b[zEwsfHI}1;ck#Ux`<Cbbx_Lu+w!a&0*!wko*wwo,So,}6Juqxf!E}PigQuyRm`d3(`#8>Rn%:A5B;bZ~%KvhCa!a2!x>k7#Uxb@b{#xaRk7Jw0!)>wwhlShl}6>wwhmShm}6CJvB!.x'hhvj{!!5Bwkhhbaz}x'hivjz~!5Bwkhibaz|xEhTrNu,v-vpD!a%&/)a3a.,%Ro2t[CE{)@3re9b]{%wjo09:rgc:Z&Ro6=<riifuaw&RmoKrNA!%(Ro4>Ro89;Ri`dSaL'UYzxZb)7Rka3xRhT&!,!#^1U}vbaz{>>@=be}yC@:D5bazzKu+A&!}{?ba}y>>@=be}wxBh[t`u~vJvr!%a!a()a,a0a4RoC=]o;Ju(!%RoGRhdwjh`=]oAg>w#Ro?g5vuRo=NvdRl|Ku]C.!&;RoEJvB!%RoORoMBx'h[v+_?w~h`}~5?w~hd~!xKh]oiptu-utv.vp!#%&a30a@a'a+(a/aOp(o~p!RoDJu(!%RoHRhewjha=]oBNvdRl}g>w#Ro@g5vuRo>c[#X']o<CauRoRAd-#Y':RkpauRoQKu]C.!&;RoFJvB!%RoNRoPBx'h]v+_?w~ha}t5?w~he}ue!/UbhYacXaW^Tc&a;b:a-c/#b&aja1(!cL+!bKbt!bmcRc9aIc?8[yW3Dtt94Rg`Jv}!&SiRMzBhEebShEMNuPRe>x7gL#TzuwjirRipc<Z&>on;>z=h-MSh.Mwqczx'a7vj&!>Re4@=ResJt__NuPRi*NuPRi)j]uNr|~FRfzKrJ>_+@Wfy@Wf]2WocKrJ<!+'@Wg%g/QRl@@Jv`!&awRl<wsfFIzgLu(w*!.*&ShBMwvhIRhI9;RhNx1hK'!#Sn]Mx1hK~0!#:2<H~7cNu+w7D*'1ZtW>Rn1~?rOc:Z&Rn2=<rQ<7wjh&=BSnLMc]#X(6Vz)w[b=a!U#9wzgMc3#&(RgMRitRis<x,gKt`ax!&+SioM=BSilMc3#&(RgKRinRimKurB,!&SiQMzBhDebShDM6BJQ!(P~Efx978B2@@=I}WLrJw!!,a*&@G}O@9wkibRid@@x'fKwC!&SlDMSfLMjUv~Q~EfKKv3@a+!(hFv-]mpx/hYZ(C5RiWz<o/MwkhY?So/M@x,gbvfB*&!SgEM:SoeeehFu3:Rgbda(,^TZa)X/7Sg[eb:2RgI~BrMC@wgkc:wwkcRerx3h(uUvK!&*,SnOM4Sh*MArRg;wHRh(x=h;rJvPwI!a4',a'0@Wg&=BSh/Mg>w=Rh=g3w*wwgGRgGcW(X#;Sg}M2Gzk@Jv`!&awRl=wsfGIz`dKZ*T'Y-:RhR7RhQg5u-p`j6v(us5d,#Y+~Awkia?RicOuNBwkibba}Ld6p~tyu_vbAa'a+!a/'a3aEa8a!>Sh,ebJv{!&Sh@ebSaReb9;SgwebNuPRi(NvdRl)NuPRi'hHu^<Rm^Jvv_@Wl(g;u1Si/ebKu'B&!*Sh?eb@Wl'z@aPeb95Si.ebcpputyvjB)!,&a+0a%ShAMWeK@G}C@WfJ9;RhMwvhH9w{ia}ix,hJvRA1(!zAn[MRhHx1hJ~*!#hFv(BSn[MBJQ!(@@=I~'978B2@@=I}2db.Ua<'X}+T#a0XaG2G}E;wkg|wuh!Rh!x,hZu,@)!&So0MVy)C5RiXACJvB!&5RiY5RiZg8w)cG}*T#2@bU}=KsA>(!a.3wkhZba~(x,h^u(A!&(SoCMRhb5Bz=h[eb?w~hb~6x,h_u(A!&(SoDMRhc5Bz=h]eb?w~hc~6e)aA1T#T,^^^c-bMb&blcPaP(a/!0!bA=b5c@a(!bfbrc#2afwmhARnjwchORnp2Wlf3DtsNvdRl-2@wpa<]m0bx(#:awRk2@Jw3!%RfhwpfgRlnKQB%!(G{V@G|'NuuRl6d='T+Y#VyUg<v~Rl~==G|<Jv+'!aYShC}6@B<5?ba~8@Jw3'!g2QRljhLrpWlOd+#Y'g.w'rIg>w*wgj@g-u0Rj@Lu+wT&)ZtUauq]~GrGci&U#F|39:rELrNvj!.%*RhCwunfw~nf~:9;Ri]>wtnhg;wHRnhx3hDs@v~!/+'@Wfr@9RkSNu&Rlo=@<5GzoKs0@_+@Wl+@awRkmJuh!-3d(}pY#qWJvj!%Rm(:Jw3!%Rm,Rm*de&!1U-U#`)Re;@G|.@9Ri82@wjfvRlq=@<5GzpLvOvr!).&2RlF8Rf`C=x!eE{.Jw3_g2QRlkhLrpWlPde(!#U{s,UXa*Ta'[y'g:v>ReS;x0PZ&RnlRnn~HrKJw1}f!=x!eB|2w]aP(#Xa&a*Ta.Ua2a7=]iOd'#Y&Ro&WnWg;u.RiDg6vjRiBNvdRlzhNvj]nYJuW_2Wm3x)kFze{9d])!a.!,Y01!#&aC!a3RndC=ox~BrC@2b^{pg,rlse7x'ksuq!%Rm.E{xidw(wBRmGx9o+)X#wwo-So-}69:Rl4@xSf@a#XZ'X)X,Ta(/ARl8b[xc>RfY:RlI:RfQwlg.ARl:9;Rlwdn'#^XafaQa1X1TaHTa)@b[{zcZ#X'7RkwWg@Ou4ARn&x)kG#{,g7u/RkGdH'U#Y*Vz'Wm&CARm|bx#(A]gUbUzJj9Q~=d,#Y(56H}l978H{U7d,0#U*2>ABb_xZ978BbU{e~AJQ{g!978BbU{hxMh?ad{oUYZ.x1h?{l!#:2<H{mx3n[t{vl!,&a%3Ro(z=iS}6ARnr=Bwsn^wvn`Rnbd`*T}B0!#^X'BG{c9b]{a>>@=be}F?JvS!&BG{d7BG}(Bde#`a1X,Ya@!a'P~=wxf@2bZ}I56B2@@=aybb}08@55B9;5bb}<j3vLv;<Jw3&!>Rfg=ayb^}&OuNBKuLA!)a!P~=x#fD{f2@>==<bbzl?C972@@=Ix^d6rSu,v7w*C(0a)a6#B+a%!sQ[y?3Dt%3[xn~<5rLOu!5p@Ku+D#'!t7~GrP~?rNKvlaya7'!h+v-5qMg=t|cd,U#5AAaa5Abb{S@52B5@a[@52B5Gx[iXueu;d<#`a(!/549C;ag>23ExY5@Dah89b^~689Jv)!~2b[~1Lv'w(%*!a#bX|aPrmawRe]keu7uhv-q6rxu,q`xTo]/a5aU!bNaDXbi!b-!ao!b<bwA!#5@B932:aV2G|:d-)Y#hJrL>RhG<7@C5<H|_=Cau:5aj5@B932:bJ|ng>vIbs)#?C2F|9jPv0w.vISh-MKvUaz(.!9ABbb|[5;5<H|Eg>unwfh;9:4E|YjQsBt|vjx'hYq3!(?C2F|J:2<BaY?C2F|GOu!5x,g|p{ah!-(?C2F|c9:4E|OjXuvvNr}:Rh&i[w*t|cd+U#jJvsu)vsSn~Mkfrmu9p}u7vwv]So!McW#Xa!ax5@A5aY:5;5<H|>kJv~vYrquJu3x4ib#T)2@SmZM?C2F|Bj:rmu9@xPhI(a*a#U#`a3-5Abb|L~@:RhK9:4E|0@52B5G|#C::aY?C2F|-:2<BaY?C2F|.5Jvk!a)javYrquJu3x4ia#T)2@SmYM?C2F|HAxPhH(!a#U#`a*-5Abb|4~@:RhJ9:4E|R@52B5G|F:2<BaY?C2F|Sc^#Xa2j=Qq5CJvB!-g<v{z;hhM?C2F|Zi[vrv{z;hiM?C2F|XKsA>!a)-g<v{z;h[eb?C2F|]i[vrv{z;h]eb?C2F|^iZu.vix,hZq3ah!.(?C2F|QOu!5ShXM:2<BaY?C2F|P",13494,2713,49,25,61),rt;(function(e){e[e.VALUE_LENGTH=49152]="VALUE_LENGTH",e[e.FLAG13=8192]="FLAG13",e[e.BRANCH_LENGTH=8064]="BRANCH_LENGTH",e[e.JUMP_TABLE=127]="JUMP_TABLE",e[e.VALUE_MASK=8191]="VALUE_MASK"})(rt||(rt={}));var ft;(function(e){e[e.AMP=38]="AMP",e[e.NUM=35]="NUM",e[e.SEMI=59]="SEMI",e[e.EQUALS=61]="EQUALS",e[e.ZERO=48]="ZERO",e[e.NINE=57]="NINE",e[e.LOWER_A=97]="LOWER_A",e[e.LOWER_X=120]="LOWER_X"})(ft||(ft={}));var Or=32,Qa=21,Dl=2097151,Oi=2047,eo=0;function Sl(e){let t=e>>>Qa;return t===Oi?eo:t}function to(e){return e-ft.ZERO>>>0<=9}function Ol(e){return(e|Or)-ft.LOWER_A>>>0<=5}function no(e){return(e|Or)-ft.LOWER_A>>>0<=25}function Fl(e){return e===ft.EQUALS||no(e)||to(e)}var ca;(function(e){e[e.EntityStart=0]="EntityStart",e[e.NumericStart=1]="NumericStart",e[e.NumericDecimal=2]="NumericDecimal",e[e.NumericHex=3]="NumericHex",e[e.NamedEntity=4]="NamedEntity"})(ca||(ca={}));var ua;(function(e){e[e.Legacy=0]="Legacy",e[e.Strict=1]="Strict",e[e.Attribute=2]="Attribute"})(ua||(ua={}));function Tl(e,t,n,r){let i=(t&rt.BRANCH_LENGTH)>>7,a=t&rt.JUMP_TABLE;if(a){if(i===0)return r===a?n:-1;let l=r-a;if(l>>>0>=i)return-1;let c=e[n+l];return c===0?-1:n+i+c-1&65535}if(i===0)return-1;let s=i+1>>1,o=n+s+i;for(let l=0;l<i;l++){let c=e[n+(l>>1)]>>((l&1)<<3)&255;if(c===r){let h=n+s+l;return o+e[h]&65535}if(c>r)return-1}return-1}function da(e,t,n){return n===1?String.fromCharCode(e[t]&rt.VALUE_MASK):n===2?String.fromCharCode(e[t+1]):String.fromCharCode(e[t+1],e[t+2])}function Ml(e,t,n){let r=t+1,i=0,a=r;if(r<n&&(e.charCodeAt(r)|Or)===ft.LOWER_X)for(r+=1,a=r;r<n;){let o=e.charCodeAt(r);if(to(o))i=i*16+(o-ft.ZERO);else if(Ol(o))i=i*16+((o|Or)-ft.LOWER_A+10);else break;r+=1}else for(;r<n;){let o=e.charCodeAt(r)-ft.ZERO;if(o>>>0>9)break;i=i*10+o,r+=1}if(r===a)return 0;r<n&&e.charCodeAt(r)===ft.SEMI&&(r+=1),i>1114111&&(i=1114112);let s=r-t;return s>=Oi&&(eo=s,s=Oi),s<<Qa|i}function Nl(e,t,n){let r=Rl,i=e.indexOf("&");if(i<0)return e;let a=e.length,s=0,o="",l=r[0],c=l&rt.JUMP_TABLE,h=(l&rt.BRANCH_LENGTH)>>7;do{let d=i+1,m=e.charCodeAt(d),f,p;if(m===ft.NUM){let E=Ml(e,d,a);f=Sl(E),t&&f>0&&e.charCodeAt(d+f-1)!==ft.SEMI&&(f=0),p=f===0?"":Al(E&Dl)}else if(no(m)){f=0,p="";let E=m-c,_;if(E>>>0<h){let A=r[1+E];_=A===0?-1:h+A&65535}else _=-1;let v=0,x=0,w=_<0?0:r[_],D=d+1;e:for(;D<a;){for(;(w&(rt.VALUE_LENGTH|rt.FLAG13))===0&&(w&rt.JUMP_TABLE)!==0;){let y=w&rt.JUMP_TABLE,b=(w&rt.BRANCH_LENGTH)>>7;if(b===0){if(e.charCodeAt(D)!==y)break e;_+=1}else{let S=e.charCodeAt(D)-y;if(S>>>0>=b)break e;let L=r[_+1+S];if(L===0)break e;_=_+b+L&65535}if(w=r[_],D+=1,D>=a)break e}if((w&(rt.VALUE_LENGTH|rt.FLAG13))===rt.FLAG13){let y=(w&rt.BRANCH_LENGTH)>>7;if(e.charCodeAt(D)!==(w&rt.JUMP_TABLE))break;D+=1;let b=y-1,S=_+1,L=0;for(;L+1<b;L+=2){let P=r[S];if(e.charCodeAt(D)!==(P&255)||(D+=1,e.charCodeAt(D)!==(P>>8&255)))break e;D+=1,S+=1}if(L<b){if(e.charCodeAt(D)!==(r[S]&255))break;D+=1}_+=1+(y>>1),w=r[_];continue}let A=w>>>14,C=e.charCodeAt(D);if(A!==0){if(C===ft.SEMI){f=D-d+1,p=A===1?String.fromCharCode(w&rt.VALUE_MASK):da(r,_,A);break}if(!t&&(w&rt.FLAG13)===0&&(f=D-d,v=_,x=A),A===1)break}let T=Tl(r,w,_+(A||1),C);if(T<0)break;_=T,w=r[_],D+=1}if(p===""){let A=w>>>14;A!==0&&!t&&(w&rt.FLAG13)===0&&(f=D-d,v=_,x=A),f>0&&(p=da(r,v,x))}}else f=0,p="";f===0||n&&m!==ft.NUM&&e.charCodeAt(d+f-1)!==ft.SEMI&&d+f<a&&Fl(e.charCodeAt(d+f))?i=d:(s<i&&(o+=e.slice(s,i)),o+=p,i=s=d+f),e.charCodeAt(i)!==ft.AMP&&(i=e.indexOf("&",i))}while(i>=0);return o+e.slice(s)}function ro(e){return Nl(e,!0,!1)}var ha;(function(e){e[e.XML=0]="XML",e[e.HTML=1]="HTML"})(ha||(ha={}));var pa;(function(e){e[e.UTF8=0]="UTF8",e[e.ASCII=1]="ASCII",e[e.Extensive=2]="Extensive",e[e.Attribute=3]="Attribute",e[e.Text=4]="Text"})(pa||(pa={}));var Il=class{constructor(e={}){pt(this,"src_Any",Ya.source),pt(this,"src_Cc",Ga.source),pt(this,"src_Z",Va.source),pt(this,"src_P",Ti.source),pt(this,"src_ZPCc",[this.src_Z,this.src_P,this.src_Cc].join("|")),pt(this,"src_ZCc",[this.src_Z,this.src_Cc].join("|")),pt(this,"cache",{}),pt(this,"opts",{maxLength:1e4,urlAuth:!1,schema_names:[]}),this.opts={...this.opts,...e}}set(e={}){return this.opts={...this.opts,...e},this.cache={},this}escapeRE(e){return e.replace(/[.?*+^$[\]\\(){}|-]/g,"\\$&")}nestedPairRE(e,t,n=4){let r=this.escapeRE(e),i=this.escapeRE(t),a=`(?:(?!${this.src_ZCc}|${r}|${i}).)`,s=`${r}${a}{0,1000}${i}`;for(let o=2;o<=n;o++)s=`${r}(?:${a}|${s}){0,1000}${i}`;return s}get_text_separators(){var e;return(e=this.cache).text_separators??(e.text_separators=/[><\uff5c]/)}get_pseudo_letter(){var e;return(e=this.cache).src_pseudo_letter??(e.src_pseudo_letter=new RegExp(`(?:(?!${this.get_text_separators().source}|${this.src_ZPCc})${this.src_Any})`))}get_ipv4_addr(){var e;return(e=this.cache).src_ip4??(e.src_ip4=new RegExp("(?:(?:25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9][0-9]|[0-9])[.]){3}(?:25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9][0-9]|[0-9])"))}get_ipv6_addr(){var e;let t="[0-9A-Fa-f]{1,4}",n=`(?:(?:${t}:${t})|${this.get_ipv4_addr().source})`;return(e=this.cache).src_ip6_addr??(e.src_ip6_addr=new RegExp(`(?:(?:${t}:){6}${n}|::(?:${t}:){5}${n}|(?:${t})?::(?:${t}:){4}${n}|(?:(?:${t}:){0,1}${t})?::(?:${t}:){3}${n}|(?:(?:${t}:){0,2}${t})?::(?:${t}:){2}${n}|(?:(?:${t}:){0,3}${t})?::${t}:${n}|(?:(?:${t}:){0,4}${t})?::${n}|(?:(?:${t}:){0,5}${t})?::${t}|(?:(?:${t}:){0,6}${t})?::)`))}get_ipv6_url_host(){var e;return(e=this.cache).src_ip6_host??(e.src_ip6_host=new RegExp(`\\[${this.get_ipv6_addr().source}\\]`))}get_ipv6_mail_host(){var e;return(e=this.cache).src_ipv6_mail_host??(e.src_ipv6_mail_host=new RegExp(`\\[IPv6:${this.get_ipv6_addr().source}\\]`))}get_auth(){var e;return(e=this.cache).src_auth??(e.src_auth=new RegExp(`(?:(?:(?!${this.src_ZCc}|[@/\\[\\]()]).){1,50}@)?`))}get_port(){var e;return(e=this.cache).src_port??(e.src_port=new RegExp("(?::(?:6(?:[0-4]\\d{3}|5(?:[0-4]\\d{2}|5(?:[0-2]\\d|3[0-5])))|[1-5]?\\d{1,4}))?"))}get_host_terminator(){var e;return(e=this.cache).src_host_terminator??(e.src_host_terminator=new RegExp(`(?=$|${this.get_text_separators().source}|${this.src_ZPCc})(?!${this.opts["---"]?"-(?!--)|":"-|"}_|:\\d|\\.-|\\.(?!$|${this.src_ZPCc}))`))}get_path_terminator(){var e;return(e=this.cache).src_path_terminator??(e.src_path_terminator=new RegExp(`${this.src_ZPCc}|${this.get_text_separators().source}`))}get_path(){var e;return(e=this.cache).src_path??(e.src_path=new RegExp(`(?:[/?#](?:${this.nestedPairRE("[","]")}|${this.nestedPairRE("(",")")}|${this.nestedPairRE("{","}")}|\\"(?:(?!${this.src_ZCc}|["]).){1,100}\\"|\\'(?:(?!${this.src_ZCc}|[']).){1,100}\\'|\\'(?=${this.get_pseudo_letter().source}|[-])|\\.{2,20}[:]?[a-zA-Z0-9%/&]|\\.(?!${this.src_ZCc}|[.]|$)|`+(this.opts["---"]?"\\-(?!--(?:[^-]|$))(?:-{0,19})|":"\\-{1,20}|")+`,(?!${this.src_ZCc}|$)|;(?!${this.src_ZCc}|$)|\\!{1,20}(?!${this.src_ZCc}|[!]|$)|\\?(?!${this.src_ZCc}|[?]|$)|`+this.get_path_extra().source+`[\\\\/:%@#&=_~*]|(?!${this.get_path_terminator().source}).){1,${this.opts.maxLength}}|\\/)?`))}get_mail_name(){var e;return(e=this.cache).src_mail_name??(e.src_mail_name=new RegExp("[-!#$%&'*+/=?^_`{|}~a-zA-Z0-9](?:[-!#$%&'*+/=?^_`{|}~a-zA-Z0-9]|[.](?=[-!#$%&'*+/=?^_`{|}~a-zA-Z0-9])){0,63}"))}get_xn(){var e;return(e=this.cache).src_xn??(e.src_xn=new RegExp("xn--[a-z0-9\\-]{1,59}"))}get_tld(){if(this.cache.tld)return this.cache.tld;let e=[...new Set(this.opts.tlds||[])].sort().reverse().join("|");return this.cache.tld=new RegExp(`${e||"$#none#$"}|${this.get_xn().source}`),this.cache.tld}get_domain_root(){var e;return(e=this.cache).src_domain_root??(e.src_domain_root=new RegExp("(?:"+this.get_xn().source+`|${this.get_pseudo_letter().source}{1,63})`))}get_domain(){var e;return(e=this.cache).src_domain??(e.src_domain=new RegExp("(?:"+this.get_xn().source+`|(?:${this.get_pseudo_letter().source})|(?:${this.get_pseudo_letter().source}(?:-|${this.get_pseudo_letter().source}){0,61}${this.get_pseudo_letter().source}))`))}get_url_host_port(){var e;return(e=this.cache).url_host_port??(e.url_host_port=new RegExp("(?:"+this.get_ipv6_url_host().source+`|(?:(?:(?:${this.get_domain().source})\\.){0,10}${this.get_domain().source}))`+this.get_port().source+this.get_host_terminator().source))}get_fuzzy_url_host_port(){var e;return(e=this.cache).fuzzy_url_host_port??(e.fuzzy_url_host_port=new RegExp("(?:"+(this.opts.fuzzyIP?this.get_ipv4_addr().source+"|":"")+`(?:(?:(?:${this.get_domain().source})\\.){1,10}(?:${this.get_tld().source})))`+this.get_host_terminator().source))}get_mail_host(){var e;return(e=this.cache).src_mail_host??(e.src_mail_host=new RegExp("(?:"+this.get_ipv6_mail_host().source+`|(?:(?:(?:${this.get_domain().source})\\.){0,4}${this.get_domain().source}))`+this.get_host_terminator().source))}get_fuzzy_mail_host(){var e;return(e=this.cache).src_fuzzy_mail_host??(e.src_fuzzy_mail_host=new RegExp("(?:"+this.get_ipv6_mail_host().source+`|(?:(?:(?:${this.get_domain().source})[.]){1,4}${this.get_domain_root().source}))`+this.get_host_terminator().source))}get_path_extra(){var e;return(e=this.cache).src_path_extra??(e.src_path_extra=new RegExp(""))}get_fuzzy_mail_host_search(){var e;return(e=this.cache).mail_fuzzy_host_search??(e.mail_fuzzy_host_search=new RegExp(`@${this.get_fuzzy_mail_host().source}`,"ig"))}get_fuzzy_link_search(){var e;return(e=this.cache).link_fuzzy_search??(e.link_fuzzy_search=new RegExp(`(^|(?![.:/\\-_@])(?:[$+<=>^\`|\uFF5C]|${this.src_ZPCc}))(?:(?![$+<=>^\`|\uFF5C])${this.get_fuzzy_url_host_port().source}${this.get_path().source})`,"ig"))}get_http_validator(){var e;return(e=this.cache).http_validator??(e.http_validator=new RegExp("\\/\\/"+(this.opts.urlAuth?this.get_auth().source:"")+this.get_url_host_port().source+this.get_path().source,"iy"))}get_relative_proto_validator(){var e;return(e=this.cache).relative_proto_validator??(e.relative_proto_validator=new RegExp((this.opts.urlAuth?this.get_auth().source:"")+`(?:localhost|${this.get_ipv6_url_host().source}|(?:(?:${this.get_domain().source})[.]){1,10}${this.get_domain_root().source})`+this.get_port().source+this.get_host_terminator().source+this.get_path().source,"iy"))}get_mail_name_validator(){var e;return(e=this.cache).mail_name_validator??(e.mail_name_validator=new RegExp(`(?:^|${this.get_text_separators().source}|"|\\(|${this.src_ZCc})(${this.get_mail_name().source})$`))}get_mailto_validator(){var e;return(e=this.cache).mailto_validator??(e.mailto_validator=new RegExp(`${this.get_mail_name().source}@${this.get_mail_host().source}`,"iy"))}get_schema_names(){var e;return(e=this.cache).schema_names??(e.schema_names=new RegExp((this.opts.schema_names||[]).map(t=>this.escapeRE(t)).join("|")))}get_schema_search(){var e;return(e=this.cache).schema_search??(e.schema_search=new RegExp(`(^|(?!_)(?:[><\uFF5C]|${this.src_ZPCc}))(${this.get_schema_names().source})`,"ig"))}get_schema_at_start(){var e;return(e=this.cache).schema_at_start??(e.schema_at_start=new RegExp(`^${this.get_schema_search().source}`,"i"))}},ci={validate:(e,t,n)=>{let r=n.re.get_http_validator();r.lastIndex=t;let i=r.exec(e);return i?i[0].length:0},normalize:(e,t)=>t.normalize(e)},Ll={"http:":ci,"https:":ci,"ftp:":ci,"//":{validate:function(e,t,n){let r=n.re.get_relative_proto_validator();r.lastIndex=t;let i=r.exec(e);return i?t>=3&&e[t-3]===":"||t>=3&&e[t-3]==="/"?0:i[0].length:0},normalize:(e,t)=>t.normalize(e)},"mailto:":{validate:function(e,t,n){let r=n.re.get_mailto_validator();r.lastIndex=t;let i=r.exec(e);return i?i[0].length:0},normalize:(e,t)=>t.normalize(e)}},jl="a:cdefgilmnoqrstuwxz|b:abdefghijmnorstvwyz|c:acdfghiklmnoruvwxyz|d:ejkmoz|e:cegrstu|f:ijkmor|g:abdefghilmnpqrstuwy|h:kmnrtu|i:delmnoqrst|j:emop|k:eghimnprwyz|l:abcikrstuvy|m:acdeghklmnopqrstuvwxyz|n:acefgilopruz|o:m|p:aefghklmnrstwy|q:a|r:eosuw|s:abcdeghijklmnortuvxyz|t:cdfghjklmnortvwz|u:agksyz|v:aceginu|w:fs|y:et|z:amw",Bl="biz|com|edu|gov|net|org|pro|web|xxx|aero|asia|coop|info|museum|name|shop|\u0440\u0444";function zl(){let e=Bl.split("|");return jl.split("|").forEach(t=>{let n=t.indexOf(":"),r=t.slice(0,n);for(let i of t.slice(n+1))e.push(r+i)}),e}var Pl={fuzzyLink:!1,fuzzyEmail:!0,fuzzyIP:!1,"---":!1,tlds:zl(),urlAuth:!1,maxLength:1e4},fa=class{constructor(e,t,n,r){pt(this,"schema"),pt(this,"index"),pt(this,"lastIndex"),pt(this,"raw"),pt(this,"text"),pt(this,"url");let i=e.slice(n,r);this.schema=t.toLowerCase(),this.index=n,this.lastIndex=r,this.raw=i,this.text=i,this.url=i}},Ul=class{constructor(e={}){pt(this,"__opts__"),pt(this,"__schemas__"),pt(this,"re");let{rebuilder:t,...n}=e;this.__opts__={...Pl,...n},this.__schemas__={...Ll},this.re=t||new Il,this.re.set({...this.__opts__,schema_names:Object.keys(this.__schemas__)})}add(e,t=null){if(!t)delete this.__schemas__[e];else{let n={normalize:(r,i)=>i.normalize(r),...t};this.__schemas__[e]=n}return this.re.set({...this.__opts__,schema_names:Object.keys(this.__schemas__)}),this}set(e={}){return this.__opts__={...this.__opts__,...e},this.re.set({...this.__opts__,schema_names:Object.keys(this.__schemas__)}),this}test(e){if(!e.length)return!1;let t,n;for(n=this.re.get_schema_search(),n.lastIndex=0;(t=n.exec(e))!==null;)if(this.testSchemaAt(e,t[2],n.lastIndex))return!0;if(this.__opts__.fuzzyLink&&this.__schemas__["http:"]&&(n=this.re.get_fuzzy_link_search(),n.lastIndex=0,n.exec(e)!==null))return!0;if(this.__opts__.fuzzyEmail&&this.__schemas__["mailto:"]&&e.indexOf("@")>=0){let r=this.re.get_fuzzy_mail_host_search(),i=this.re.get_mail_name_validator();for(r.lastIndex=0;(t=r.exec(e))!==null;){let a=e.slice(Math.max(0,t.index-65),t.index);if(i.test(a))return!0}}return!1}testSchemaAt(e,t,n){return this.__schemas__[t.toLowerCase()]?this.__schemas__[t.toLowerCase()].validate(e.slice(0,n+this.__opts__.maxLength),n,this):0}match(e){let t=[],n=this.re.get_schema_search(),r,i,a,s,o,l,c=!1,h=!1,d=!1,m=0;if(!e.length)return null;for(n.lastIndex=0,this.__opts__.fuzzyLink&&this.__schemas__["http:"]&&(r=this.re.get_fuzzy_link_search(),r.lastIndex=0),this.__opts__.fuzzyEmail&&this.__schemas__["mailto:"]&&(i=this.re.get_fuzzy_mail_host_search(),i.lastIndex=0,a=this.re.get_mail_name_validator());;){let f=Math.max(m-1,0);if(i&&a&&!d&&(!o||o.index<m))for(i.lastIndex<f&&(i.lastIndex=f);;){let x=i.exec(e);if(!x){d=!0,o=void 0;break}let w=a.exec(e.slice(Math.max(0,x.index-65),x.index));if(w){if(o={schema:"mailto:",index:x.index-w[1].length,lastIndex:x.index+x[0].length},o.index>=m)break;i.lastIndex<f&&(i.lastIndex=f)}}if(r&&!h&&(!s||s.index<m))for(r.lastIndex<f&&(r.lastIndex=f);;){let x=r.exec(e);if(!x){h=!0,s=void 0;break}if(s={schema:"",index:x.index+x[1].length,lastIndex:x.index+x[0].length},s.index>=m)break;r.lastIndex<f&&(r.lastIndex=f)}let p=o;(!p||s&&(s.index<p.index||s.index===p.index&&s.lastIndex>p.lastIndex))&&(p=s);let E;if(!c)for(;;){if(!l){n.lastIndex<f&&(n.lastIndex=f);let D=n.exec(e);if(!D){c=!0;break}l={schema:D[2],index:D.index+D[1].length,lastIndex:D.index+D[0].length}}if(l.index<m){l=void 0;continue}if(p&&l.index>p.index)break;let x=l;l=void 0;let w=this.testSchemaAt(e,x.schema,x.lastIndex);if(w){E={schema:x.schema,index:x.index,lastIndex:x.lastIndex+w};break}}let _=E;if((!_||o&&(o.index<_.index||o.index===_.index&&o.lastIndex>_.lastIndex))&&(_=o),(!_||s&&(s.index<_.index||s.index===_.index&&s.lastIndex>_.lastIndex))&&(_=s),!_)break;_===o?o=void 0:_===s&&(s=void 0);let v=new fa(e,_.schema,_.index,_.lastIndex);v.schema?this.__schemas__[v.schema].normalize(v,this):this.normalize(v),t.push(v),m=_.lastIndex}return t.length?t:null}matchAtStart(e){if(!e.length)return null;let t=this.re.get_schema_at_start().exec(e);if(!t)return null;let n=this.testSchemaAt(e,t[2],t[0].length);if(!n)return null;let r=new fa(e,t[2],t.index+t[1].length,t.index+t[0].length+n);return this.__schemas__[r.schema].normalize(r,this),r}tlds(e,t=!1){return e=Array.isArray(e)?e:[e],t?this.__opts__.tlds=this.__opts__.tlds.concat(e):this.__opts__.tlds=e,this.re.set({...this.__opts__,schema_names:Object.keys(this.__schemas__)}),this}normalize(e){e.schema||(e.url=`http://${e.url}`),e.schema==="mailto:"&&!/^mailto:/i.test(e.url)&&(e.url=`mailto:${e.url}`)}},$l=/^xn--/,ql=/[^\0-\x7F]/,Jl=/[\x2E\u3002\uFF0E\uFF61]/g,Wl={overflow:"Overflow: input needs wider integers to process","not-basic":"Illegal input >= 0x80 (not a basic code point)","invalid-input":"Invalid input"},ui=35,Ut=Math.floor,di=String.fromCharCode;function ln(e){throw new RangeError(Wl[e])}function Zl(e,t){let n=[],r=e.length;for(;r--;)n[r]=t(e[r]);return n}function io(e,t){let n=e.split("@"),r="";n.length>1&&(r=n[0]+"@",e=n[1]),e=e.replace(Jl,".");let i=e.split("."),a=Zl(i,t).join(".");return r+a}function ao(e){let t=[],n=0,r=e.length;for(;n<r;){let i=e.charCodeAt(n++);if(i>=55296&&i<=56319&&n<r){let a=e.charCodeAt(n++);(a&64512)==56320?t.push(((i&1023)<<10)+(a&1023)+65536):(t.push(i),n--)}else t.push(i)}return t}var Kl=e=>String.fromCodePoint(...e),Hl=function(e){return e>=48&&e<58?26+(e-48):e>=65&&e<91?e-65:e>=97&&e<123?e-97:36},ma=function(e,t){return e+22+75*(e<26)-((t!=0)<<5)},oo=function(e,t,n){let r=0;for(e=n?Ut(e/700):e>>1,e+=Ut(e/t);e>ui*26>>1;r+=36)e=Ut(e/ui);return Ut(r+(ui+1)*e/(e+38))},so=function(e){let t=[],n=e.length,r=0,i=128,a=72,s=e.lastIndexOf("-");s<0&&(s=0);for(let o=0;o<s;++o)e.charCodeAt(o)>=128&&ln("not-basic"),t.push(e.charCodeAt(o));for(let o=s>0?s+1:0;o<n;){let l=r;for(let h=1,d=36;;d+=36){o>=n&&ln("invalid-input");let m=Hl(e.charCodeAt(o++));m>=36&&ln("invalid-input"),m>Ut((2147483647-r)/h)&&ln("overflow"),r+=m*h;let f=d<=a?1:d>=a+26?26:d-a;if(m<f)break;let p=36-f;h>Ut(2147483647/p)&&ln("overflow"),h*=p}let c=t.length+1;a=oo(r-l,c,l==0),Ut(r/c)>2147483647-i&&ln("overflow"),i+=Ut(r/c),r%=c,t.splice(r++,0,i)}return String.fromCodePoint(...t)},lo=function(e){let t=[];e=ao(e);let n=e.length,r=128,i=0,a=72;for(let l of e)l<128&&t.push(di(l));let s=t.length,o=s;for(s&&t.push("-");o<n;){let l=2147483647;for(let h of e)h>=r&&h<l&&(l=h);let c=o+1;l-r>Ut((2147483647-i)/c)&&ln("overflow"),i+=(l-r)*c,r=l;for(let h of e)if(h<r&&++i>2147483647&&ln("overflow"),h===r){let d=i;for(let m=36;;m+=36){let f=m<=a?1:m>=a+26?26:m-a;if(d<f)break;let p=d-f,E=36-f;t.push(di(ma(f+p%E,0))),d=Ut(p/E)}t.push(di(ma(d,0))),a=oo(i,c,o===s),i=0,++o}++i,++r}return t.join("")},Yl=function(e){return io(e,function(t){return $l.test(t)?so(t.slice(4).toLowerCase()):t})},Gl=function(e){return io(e,function(t){return ql.test(t)?"xn--"+lo(t):t})},Xl={version:"2.3.1",ucs2:{decode:ao,encode:Kl},decode:so,encode:lo,toASCII:Gl,toUnicode:Yl},ga=Xl,ba=Object.defineProperty,co=(e,t)=>{let n={};for(var r in e)ba(n,r,{get:e[r],enumerable:!0});return t||ba(n,Symbol.toStringTag,{value:"Module"}),n},Vl=co({arrayReplaceAt:()=>Ql,asciiTrim:()=>jr,callable:()=>uo,escapeHtml:()=>un,escapeRE:()=>cc,fromCodePoint:()=>sr,isMdAsciiPunct:()=>ur,isPunctChar:()=>po,isPunctCharCode:()=>cr,isSpace:()=>ze,isValidEntityCode:()=>Mi,isWhiteSpace:()=>lr,lib:()=>uc,normalizeReference:()=>Lr,unescapeAll:()=>jn,unescapeMd:()=>rc});function uo(e){let t=function(...n){return Reflect.construct(e,n,new.target&&new.target!==t?new.target:e)};return Object.defineProperty(t,"name",{value:e.name}),Object.setPrototypeOf(t,e),t.prototype=e.prototype,t}function Ql(e,t,n){return[].concat(e.slice(0,t),n,e.slice(t+1))}function Mi(e){return!(e>=55296&&e<=57343||e>=64976&&e<=65007||(e&65535)===65535||(e&65535)===65534||e>=0&&e<=8||e===11||e>=14&&e<=31||e>=127&&e<=159||e>1114111)}function sr(e){if(e>65535){e-=65536;let t=55296+(e>>10),n=56320+(e&1023);return String.fromCharCode(t,n)}return String.fromCharCode(e)}var ho=/\\([!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~])/g,ec=new RegExp(`${ho.source}|${/&([a-z#][a-z0-9]{1,31});/gi.source}`,"gi"),tc=/^#((?:x[a-f0-9]{1,8}|[0-9]{1,8}))$/i;function nc(e,t){if(t.charCodeAt(0)===35&&tc.test(t)){let r=t[1].toLowerCase()==="x"?parseInt(t.slice(2),16):parseInt(t.slice(1),10);return Mi(r)?sr(r):e}let n=ro(e);return n!==e?n:e}function rc(e){return e.indexOf("\\")<0?e:e.replace(ho,"$1")}function jn(e){return e.indexOf("\\")<0&&e.indexOf("&")<0?e:e.replace(ec,function(t,n,r){return n||nc(t,r)})}var ic=/[&<>"]/,ac=/[&<>"]/g,oc={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"};function sc(e){return oc[e]}function un(e){return ic.test(e)?e.replace(ac,sc):e}var lc=/[.?*+^$[\]\\(){}|-]/g;function cc(e){return e.replace(lc,"\\$&")}function ze(e){switch(e){case 9:case 32:return!0}return!1}function lr(e){if(e>=8192&&e<=8202)return!0;switch(e){case 9:case 10:case 11:case 12:case 13:case 32:case 160:case 5760:case 8239:case 8287:case 12288:return!0}return!1}function po(e){return Ti.test(e)||Xa.test(e)}function cr(e){return po(sr(e))}function ur(e){switch(e){case 33:case 34:case 35:case 36:case 37:case 38:case 39:case 40:case 41:case 42:case 43:case 44:case 45:case 46:case 47:case 58:case 59:case 60:case 61:case 62:case 63:case 64:case 91:case 92:case 93:case 94:case 95:case 96:case 123:case 124:case 125:case 126:return!0;default:return!1}}function Lr(e){return e=e.trim().replace(/\s+/g," "),e.toLowerCase().toUpperCase()}function ya(e){return e===32||e===9||e===10||e===13}function jr(e){let t=0;for(;t<e.length&&ya(e.charCodeAt(t));t++);let n=e.length-1;for(;n>=t&&ya(e.charCodeAt(n));n--);return e.slice(t,n+1)}var uc={mdurl:Ka,ucmicro:Ha};function dc(e,t,n){let r,i,a,s,o=e.posMax,l=e.pos;for(e.pos=t+1,r=1;e.pos<o;){if(a=e.src.charCodeAt(e.pos),a===93&&(r--,r===0)){i=!0;break}if(s=e.pos,e.md.inline.skipToken(e),a===91){if(s===e.pos-1)r++;else if(n)return e.pos=l,-1}}let c=-1;return i&&(c=e.pos),e.pos=l,c}function hc(e,t,n){let r,i=t,a={ok:!1,pos:0,str:""};if(e.charCodeAt(i)===60){for(i++;i<n;){if(r=e.charCodeAt(i),r===10||r===60)return a;if(r===62)return a.pos=i+1,a.str=jn(e.slice(t+1,i)),a.ok=!0,a;if(r===92&&i+1<n){i+=2;continue}i++}return a}let s=0;for(;i<n&&(r=e.charCodeAt(i),!(r===32||r<32||r===127));){if(r===92&&i+1<n){if(e.charCodeAt(i+1)===32){i++;continue}i+=2;continue}if(r===40&&(s++,s>32))return a;if(r===41){if(s===0)break;s--}i++}return t===i||s!==0||(a.str=jn(e.slice(t,i)),a.pos=i,a.ok=!0),a}function pc(e,t,n,r){let i,a=t,s={ok:!1,can_continue:!1,pos:0,str:"",marker:0};if(r)s.str=r.str,s.marker=r.marker;else{if(a>=n)return s;let o=e.charCodeAt(a);if(o!==34&&o!==39&&o!==40)return s;t++,a++,o===40&&(o=41),s.marker=o}for(;a<n;){if(i=e.charCodeAt(a),i===s.marker)return s.pos=a+1,s.str+=jn(e.slice(t,a)),s.ok=!0,s;if(i===40&&s.marker===41)return s;i===92&&a+1<n&&a++,a++}return s.can_continue=!0,s.str+=jn(e.slice(t,a)),s}var fc=co({parseLinkDestination:()=>hc,parseLinkLabel:()=>dc,parseLinkTitle:()=>pc});function dr(e){"@babel/helpers - typeof";return dr=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(t){return typeof t}:function(t){return t&&typeof Symbol=="function"&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},dr(e)}function mc(e,t){if(dr(e)!="object"||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t||"default");if(dr(r)!="object")return r;throw new TypeError("@@toPrimitive must return a primitive value.")}return(t==="string"?String:Number)(e)}function gc(e){var t=mc(e,"string");return dr(t)=="symbol"?t:t+""}function V(e,t,n){return(t=gc(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}var xn=class{constructor(e,t,n){V(this,"map",null),V(this,"level",0),V(this,"children",null),V(this,"content",""),V(this,"markup",""),V(this,"info",""),V(this,"block",!1),V(this,"hidden",!1),this.type=e,this.tag=t,this.attrs=null,this.nesting=n,this.meta=null}attrIndex(e){if(!this.attrs)return-1;let t=this.attrs;for(let n=0,r=t.length;n<r;n++)if(t[n][0]===e)return n;return-1}attrPush(e){this.attrs?this.attrs.push(e):this.attrs=[e]}attrSet(e,t){let n=this.attrIndex(e),r=[e,t];n<0?this.attrPush(r):this.attrs[n]=r}attrGet(e){let t=this.attrIndex(e),n=null;return t>=0&&(n=this.attrs[t][1]),n}attrJoin(e,t){let n=this.attrIndex(e);n<0?this.attrPush([e,t]):this.attrs[n][1]=`${this.attrs[n][1]} ${t}`}},hr=class{constructor(){V(this,"__rules__",[]),V(this,"__cache__",null)}__find__(e){for(let t=0;t<this.__rules__.length;t++)if(this.__rules__[t].name===e)return t;return-1}__compile__(){let e=new Set;this.__rules__.forEach(t=>{t.enabled&&t.alt.forEach(n=>{n&&e.add(n)})}),this.__cache__=Object.create(null),this.__cache__[""]=[],this.__rules__.forEach(t=>{t.enabled&&this.__cache__[""].push(t.fn)}),e.forEach(t=>{this.__cache__[t]=[],this.__rules__.forEach(n=>{n.enabled&&n.alt.indexOf(t)>=0&&this.__cache__[t].push(n.fn)})})}at(e,t,n={}){let r=this.__find__(e);if(r===-1)throw new Error(`Parser rule not found: ${e}`);this.__rules__[r].fn=t,this.__rules__[r].alt=n.alt||[],this.__cache__=null}before(e,t,n,r={}){let i=this.__find__(e);if(i===-1)throw new Error(`Parser rule not found: ${e}`);this.__rules__.splice(i,0,{name:t,enabled:!0,fn:n,alt:r.alt||[]}),this.__cache__=null}after(e,t,n,r={}){let i=this.__find__(e);if(i===-1)throw new Error(`Parser rule not found: ${e}`);this.__rules__.splice(i+1,0,{name:t,enabled:!0,fn:n,alt:r.alt||[]}),this.__cache__=null}push(e,t,n={}){this.__rules__.push({name:e,enabled:!0,fn:t,alt:n.alt||[]}),this.__cache__=null}enable(e,t=!1){Array.isArray(e)||(e=[e]);let n=[];return e.forEach(r=>{let i=this.__find__(r);if(i<0){if(t)return;throw new Error(`Rules manager: invalid rule name ${r}`)}this.__rules__[i].enabled=!0,n.push(r)}),this.__cache__=null,n}enableOnly(e,t=!1){Array.isArray(e)||(e=[e]),this.__rules__.forEach(n=>{n.enabled=!1}),this.enable(e,t)}disable(e,t=!1){Array.isArray(e)||(e=[e]);let n=[];return e.forEach(r=>{let i=this.__find__(r);if(i<0){if(t)return;throw new Error(`Rules manager: invalid rule name ${r}`)}this.__rules__[i].enabled=!1,n.push(r)}),this.__cache__=null,n}getRules(e){return this.__cache__||this.__compile__(),this.__cache__[e]||[]}},$t={};$t.code_inline=function(e,t,n,r,i){let a=e[t];return`<code${i.renderAttrs(a)}>${un(a.content)}</code>`};$t.code_block=function(e,t,n,r,i){let a=e[t];return`<pre${i.renderAttrs(a)}><code>${un(e[t].content)}</code></pre>
`};$t.fence=function(e,t,n,r,i){let a=e[t],s=a.info?jn(a.info).trim():"",o="",l="";if(s){let h=s.split(/(\s+)/g);o=h[0],l=h.slice(2).join("")}let c;if(n.highlight?c=n.highlight(a.content,o,l)||un(a.content):c=un(a.content),c.indexOf("<pre")===0)return c+`
`;if(s){let h=a.attrIndex("class"),d=a.attrs?a.attrs.slice():[];h<0?d.push(["class",`${n.langPrefix}${o}`]):(d[h]=[d[h][0],d[h][1]],d[h][1]+=` ${n.langPrefix}${o}`);let m={attrs:d};return`<pre><code${i.renderAttrs(m)}>${c}</code></pre>
`}return`<pre><code${i.renderAttrs(a)}>${c}</code></pre>
`};$t.image=function(e,t,n,r,i){let a=e[t];return a.attrs[a.attrIndex("alt")][1]=i.renderInlineAsText(a.children,n,r),i.renderToken(e,t,n)};$t.hardbreak=function(e,t,n){return n.xhtmlOut?`<br />
`:`<br>
`};$t.softbreak=function(e,t,n){return n.breaks?n.xhtmlOut?`<br />
`:`<br>
`:`
`};$t.text=function(e,t){return un(e[t].content)};$t.html_block=function(e,t){return e[t].content};$t.html_inline=function(e,t){return e[t].content};var fo=class{constructor(){V(this,"rules",Object.assign({},$t))}renderAttrs(e){let t,n,r;if(!e.attrs)return"";for(r="",t=0,n=e.attrs.length;t<n;t++)r+=` ${un(e.attrs[t][0])}="${un(String(e.attrs[t][1]))}"`;return r}renderToken(e,t,n){let r=e[t],i="";if(r.hidden)return"";let a=t-1;for(;a>=0&&e[a].hidden&&e[a].nesting===0;)a--;r.block&&r.nesting!==-1&&a>=0&&e[a].hidden&&e[a].nesting===-1&&(i+=`
`),i+=(r.nesting===-1?"</":"<")+r.tag,i+=this.renderAttrs(r),r.nesting===0&&n.xhtmlOut&&(i+=" /");let s=!1;if(r.block&&(s=!0,r.nesting===1)){let o=t+1;for(;o<e.length&&e[o].hidden&&e[o].nesting===0;)o++;if(o<e.length){let l=e[o];(l.type==="inline"||l.hidden||l.nesting===-1&&l.tag===r.tag)&&(s=!1)}}return i+=s?`>
`:">",i}renderInline(e,t,n){let r="",i=this.rules;for(let a=0,s=e.length;a<s;a++){let o=e[a].type;typeof i[o]<"u"?r+=i[o](e,a,t,n,this):r+=this.renderToken(e,a,t)}return r}renderInlineAsText(e,t,n){let r="";for(let i=0,a=e.length;i<a;i++)switch(e[i].type){case"text":case"code_inline":r+=e[i].content;break;case"image":r+=this.renderInlineAsText(e[i].children,t,n);break;case"html_inline":case"html_block":r+=e[i].content;break;case"softbreak":case"hardbreak":r+=`
`}return r}render(e,t,n){let r="",i=this.rules;for(let a=0,s=e.length;a<s;a++){let o=e[a].type;o==="inline"?r+=this.renderInline(e[a].children,t,n):typeof i[o]<"u"?r+=i[o](e,a,t,n,this):r+=this.renderToken(e,a,t)}return r}},mo=class{constructor(e,t,n){V(this,"tokens",[]),V(this,"inlineMode",!1),V(this,"Token",xn),this.src=e,this.env=n,this.md=t}},bc=/\r\n?/g,yc=/\0/g;function _c(e){let t;t=e.src.replace(bc,`
`),t=t.replace(yc,"\uFFFD"),e.src=t}function kc(e){let t;e.inlineMode?(t=new e.Token("inline","",0),t.content=e.src,t.map=[0,1],t.children=[],e.tokens.push(t)):e.md.block.parse(e.src,e.md,e.env,e.tokens)}function xc(e){let t=e.tokens,n=0;for(let r=0;r<t.length;r++)t[r].type!=="reference_definition"&&(r!==n&&(t[n]=t[r]),n++);t.length!==n&&(t.length=n)}function vc(e){let t=e.tokens;for(let n=0,r=t.length;n<r;n++){let i=t[n];i.type==="inline"&&e.md.inline.parse(i.content,e.md,e.env,i.children)}}function wc(e){return/^<a[>\s]/i.test(e)}function Ec(e){return/^<\/a\s*>/i.test(e)}function Ac(e){let t=e.tokens;if(e.md.options.linkify)for(let n=0,r=t.length;n<r;n++){if(t[n].type!=="inline"||!e.md.linkify.test(t[n].content))continue;let i=t[n].children,a=[],s=0;for(let o=i.length-1;o>=0;o--){let l=i[o];if(l.type==="link_close"){for(o--;i[o].level!==l.level&&i[o].type!=="link_open";)o--;continue}if(l.type==="html_inline"&&(wc(l.content)&&s>0&&s--,Ec(l.content)&&s++),!(s>0)&&l.type==="text"&&e.md.linkify.test(l.content)){let c=l.content,h=e.md.linkify.match(c),d=[],m=l.level,f=0;h.length>0&&h[0].index===0&&o>0&&i[o-1].type==="text_special"&&(h=h.slice(1));for(let p=0;p<h.length;p++){let E=h[p].url,_=e.md.normalizeLink(E);if(!e.md.validateLink(_))continue;let v=h[p].text;h[p].schema?h[p].schema==="mailto:"&&!/^mailto:/i.test(v)?v=e.md.normalizeLinkText(`mailto:${v}`).replace(/^mailto:/,""):v=e.md.normalizeLinkText(v):v=e.md.normalizeLinkText(`http://${v}`).replace(/^http:\/\//,"");let x=h[p].index;if(x>f){let C=new e.Token("text","",0);C.content=c.slice(f,x),C.level=m,d.push(C)}let w=new e.Token("link_open","a",1);w.attrs=[["href",_]],w.level=m++,w.markup="linkify",w.info="auto",d.push(w);let D=new e.Token("text","",0);D.content=v,D.level=m,d.push(D);let A=new e.Token("link_close","a",-1);A.level=--m,A.markup="linkify",A.info="auto",d.push(A),f=h[p].lastIndex}if(f<c.length){let p=new e.Token("text","",0);p.content=c.slice(f),p.level=m,d.push(p)}a.push({index:o,nodes:d})}}if(a.length>0){let o=i.length;for(let d of a)o+=d.nodes.length-1;let l=new Array(o),c=0,h=0;a.reverse();for(let d=0;d<i.length;d++){let m=a[c];if(m?.index===d){for(let f of m.nodes)l[h++]=f;c++}else l[h++]=i[d]}t[n].children=l}}}var go=/\+-|\.\.|\?\?\?\?|!!!!|,,|--/,Cc=/\((c|tm|r)\)/i,Rc=/\((c|tm|r)\)/gi,Dc={c:"\xA9",r:"\xAE",tm:"\u2122"};function Sc(e,t){return Dc[t.toLowerCase()]}function Oc(e){let t=0;for(let n=e.length-1;n>=0;n--){let r=e[n];r.type==="text"&&!t&&(r.content=r.content.replace(Rc,Sc)),r.type==="link_open"&&r.info==="auto"&&t--,r.type==="link_close"&&r.info==="auto"&&t++}}function Fc(e){let t=0;for(let n=e.length-1;n>=0;n--){let r=e[n];r.type==="text"&&!t&&go.test(r.content)&&(r.content=r.content.replace(/\+-/g,"\xB1").replace(/\.{2,}/g,"\u2026").replace(/([?!])…/g,"$1..").replace(/([?!]){4,}/g,"$1$1$1").replace(/,{2,}/g,",").replace(/(^|[^-])---(?=[^-]|$)/gm,"$1\u2014").replace(/(^|\s)--(?=\s|$)/gm,"$1\u2013").replace(/(^|[^-\s])--(?=[^-\s]|$)/gm,"$1\u2013")),r.type==="link_open"&&r.info==="auto"&&t--,r.type==="link_close"&&r.info==="auto"&&t++}}function Tc(e){let t;if(e.md.options.typographer)for(t=e.tokens.length-1;t>=0;t--)e.tokens[t].type==="inline"&&(Cc.test(e.tokens[t].content)&&Oc(e.tokens[t].children),go.test(e.tokens[t].content)&&Fc(e.tokens[t].children))}var Mc=/['"]/,_a=/['"]/g,ka="\u2019",Nc=1e3;function xa(e,t,n){for(;e.length>n;){let r=e.pop();r.isSingleQuote?t.single=r.prevSameQuoteIdx:t.double=r.prevSameQuoteIdx}}function Er(e,t,n,r){e[t]||(e[t]=[]),e[t].push({pos:n,ch:r})}function Ic(e,t){let n="",r=0;t.sort((i,a)=>i.pos-a.pos);for(let i=0;i<t.length;i++){let a=t[i];n+=e.slice(r,a.pos)+a.ch,r=a.pos+1}return n+e.slice(r)}function Lc(e,t){let n,r=[],i={single:-1,double:-1},a={};for(let s=0;s<e.length;s++){let o=e[s],l=e[s].level;for(n=r.length-1;n>=0&&!(r[n].level<=l);n--);if(xa(r,i,n+1),o.type!=="text")continue;let c=o.content,h=0,d=c.length;e:for(;h<d;){_a.lastIndex=h;let m=_a.exec(c);if(!m)break;let f=!0,p=!0;h=m.index+1;let E=m[0]==="'",_=32;if(m.index-1>=0)_=c.charCodeAt(m.index-1);else for(n=s-1;n>=0&&!(e[n].type==="softbreak"||e[n].type==="hardbreak");n--)if(e[n].content){_=e[n].content.charCodeAt(e[n].content.length-1);break}let v=32;if(h<d)v=c.charCodeAt(h);else for(n=s+1;n<e.length&&!(e[n].type==="softbreak"||e[n].type==="hardbreak");n++)if(e[n].content){v=e[n].content.charCodeAt(0);break}let x=ur(_)||cr(_),w=ur(v)||cr(v),D=lr(_),A=lr(v);if(A?f=!1:w&&(D||x||(f=!1)),D?p=!1:x&&(A||w||(p=!1)),v===34&&m[0]==='"'&&_>=48&&_<=57&&(p=f=!1),f&&p&&(f=x,p=w),!f&&!p){E&&Er(a,s,m.index,ka);continue}if(p&&(n=E?i.single:i.double,n>=0&&r[n].level===l)){let C=r[n],T,y;E?(T=t.md.options.quotes[2],y=t.md.options.quotes[3]):(T=t.md.options.quotes[0],y=t.md.options.quotes[1]),Er(a,s,m.index,y),Er(a,C.tokenIdx,C.contentPos,T),xa(r,i,n);continue e}if(f){if(r.length>=Nc)return;r.push({tokenIdx:s,contentPos:m.index,isSingleQuote:E,level:l,prevSameQuoteIdx:E?i.single:i.double}),E?i.single=r.length-1:i.double=r.length-1}else p&&E&&Er(a,s,m.index,ka)}}Object.keys(a).forEach(function(s){let o=Number(s);e[o].content=Ic(e[o].content,a[s])})}function jc(e){if(e.md.options.typographer)for(let t=e.tokens.length-1;t>=0;t--)e.tokens[t].type!=="inline"||!Mc.test(e.tokens[t].content)||Lc(e.tokens[t].children,e)}function Bc(e){let t,n,r=e.length;for(t=0;t<r;t++)e[t].type==="text_special"&&(e[t].type="text");for(t=n=0;t<r;t++)e[t].type==="text"&&t+1<r&&e[t+1].type==="text"?e[t+1].content=e[t].content+e[t+1].content:(t!==n&&(e[n]=e[t]),n++);t!==n&&(e.length=n)}function zc(e){let t,n,r=e.tokens,i=r.length;for(let a=0;a<i;a++){if(r[a].type!=="inline")continue;let s=r[a].children,o=s.length;for(t=0;t<o;t++)s[t].type==="text_special"&&(s[t].type="text"),s[t].children&&Bc(s[t].children);for(t=n=0;t<o;t++)s[t].type==="text"&&t+1<o&&s[t+1].type==="text"?s[t+1].content=s[t].content+s[t+1].content:(t!==n&&(s[n]=s[t]),n++);t!==n&&(s.length=n)}}var hi=[["normalize",_c],["block",kc],["strip_references",xc],["inline",vc],["linkify",Ac],["replacements",Tc],["smartquotes",jc],["text_join",zc]],bo=class{constructor(){V(this,"ruler",new hr),V(this,"State",mo);for(let e=0;e<hi.length;e++)this.ruler.push(hi[e][0],hi[e][1])}process(e){let t=this.ruler.getRules("");for(let n=0,r=t.length;n<r;n++)t[n](e)}},yo=class{constructor(e,t,n,r){V(this,"bMarks",[]),V(this,"eMarks",[]),V(this,"tShift",[]),V(this,"sCount",[]),V(this,"bsCount",[]),V(this,"blkIndent",0),V(this,"line",0),V(this,"lineMax",0),V(this,"tight",!1),V(this,"listIndent",-1),V(this,"parentType","root"),V(this,"level",0),V(this,"Token",xn),this.src=e,this.md=t,this.env=n,this.tokens=r;let i=this.src;for(let a=0,s=0,o=0,l=0,c=i.length,h=!1;s<c;s++){let d=i.charCodeAt(s);if(!h)if(ze(d)){o++,d===9?l+=4-l%4:l++;continue}else h=!0;(d===10||s===c-1)&&(d!==10&&s++,this.bMarks.push(a),this.eMarks.push(s),this.tShift.push(o),this.sCount.push(l),this.bsCount.push(0),h=!1,o=0,l=0,a=s+1)}this.bMarks.push(i.length),this.eMarks.push(i.length),this.tShift.push(0),this.sCount.push(0),this.bsCount.push(0),this.lineMax=this.bMarks.length-1}push(e,t,n){let r=new xn(e,t,n);return r.block=!0,n<0&&this.level--,r.level=this.level,n>0&&this.level++,this.tokens.push(r),r}isEmpty(e){return this.bMarks[e]+this.tShift[e]>=this.eMarks[e]}skipEmptyLines(e){for(let t=this.lineMax;e<t&&!(this.bMarks[e]+this.tShift[e]<this.eMarks[e]);e++);return e}skipSpaces(e){for(let t=this.src.length;e<t&&ze(this.src.charCodeAt(e));e++);return e}skipSpacesBack(e,t){if(e<=t)return e;for(;e>t;)if(!ze(this.src.charCodeAt(--e)))return e+1;return e}skipChars(e,t){for(let n=this.src.length;e<n&&this.src.charCodeAt(e)===t;e++);return e}skipCharsBack(e,t,n){if(e<=n)return e;for(;e>n;)if(t!==this.src.charCodeAt(--e))return e+1;return e}getLines(e,t,n,r){if(e>=t)return"";let i=new Array(t-e);for(let a=0,s=e;s<t;s++,a++){let o=0,l=this.bMarks[s],c=l,h;for(s+1<t||r?h=this.eMarks[s]+1:h=this.eMarks[s];c<h&&o<n;){let d=this.src.charCodeAt(c);if(ze(d))d===9?o+=4-(o+this.bsCount[s])%4:o++;else if(c-l<this.tShift[s])o++;else break;c++}o>n?i[a]=new Array(o-n+1).join(" ")+this.src.slice(c,h):i[a]=this.src.slice(c,h)}return i.join("")}},Pc=65536;function pi(e,t){let n=e.bMarks[t]+e.tShift[t],r=e.eMarks[t];return e.src.slice(n,r)}function va(e){let t=[],n=e.length,r=0,i=e.charCodeAt(r),a=!1,s=0,o="";for(;r<n;)i===124&&(a?(o+=e.substring(s,r-1),s=r):(t.push(o+e.substring(s,r)),o="",s=r+1)),a=i===92,r++,i=e.charCodeAt(r);return t.push(o+e.substring(s)),t}function Uc(e,t,n,r){if(t+2>n)return!1;let i=t+1;if(e.sCount[i]<e.blkIndent||e.sCount[i]-e.blkIndent>=4)return!1;let a=e.bMarks[i]+e.tShift[i];if(a>=e.eMarks[i])return!1;let s=e.src.charCodeAt(a++);if(s!==124&&s!==45&&s!==58||a>=e.eMarks[i])return!1;let o=e.src.charCodeAt(a++);if(o!==124&&o!==45&&o!==58&&!ze(o)||s===45&&ze(o))return!1;for(;a<e.eMarks[i];){let D=e.src.charCodeAt(a);if(D!==124&&D!==45&&D!==58&&!ze(D))return!1;a++}let l=pi(e,t+1),c=l.split("|"),h=[];for(let D=0;D<c.length;D++){let A=c[D].trim();if(!A){if(D===0||D===c.length-1)continue;return!1}if(!/^:?-+:?$/.test(A))return!1;A.charCodeAt(A.length-1)===58?h.push(A.charCodeAt(0)===58?"center":"right"):A.charCodeAt(0)===58?h.push("left"):h.push("")}if(l=pi(e,t).trim(),l.indexOf("|")===-1||e.sCount[t]-e.blkIndent>=4)return!1;c=va(l),c.length&&c[0]===""&&c.shift(),c.length&&c[c.length-1]===""&&c.pop();let d=c.length;if(d===0||d!==h.length)return!1;if(r)return!0;let m=e.parentType;e.parentType="table";let f=e.md.block.ruler.getRules("blockquote"),p=e.push("table_open","table",1),E=[t,0];p.map=E;let _=e.push("thead_open","thead",1);_.map=[t,t+1];let v=e.push("tr_open","tr",1);v.map=[t,t+1];for(let D=0;D<c.length;D++){let A=e.push("th_open","th",1);h[D]&&(A.attrs=[["style",`text-align:${h[D]}`]]);let C=e.push("inline","",0);C.content=c[D].trim(),C.children=[],e.push("th_close","th",-1)}e.push("tr_close","tr",-1),e.push("thead_close","thead",-1);let x,w=0;for(i=t+2;i<n&&!(e.sCount[i]<e.blkIndent);i++){let D=!1;for(let C=0,T=f.length;C<T;C++)if(f[C](e,i,n,!0)){D=!0;break}if(D||(l=pi(e,i).trim(),!l)||e.sCount[i]-e.blkIndent>=4||(c=va(l),c.length&&c[0]===""&&c.shift(),c.length&&c[c.length-1]===""&&c.pop(),w+=d-c.length,w>Pc))break;if(i===t+2){let C=e.push("tbody_open","tbody",1);C.map=x=[t+2,0]}let A=e.push("tr_open","tr",1);A.map=[i,i+1];for(let C=0;C<d;C++){let T=e.push("td_open","td",1);h[C]&&(T.attrs=[["style",`text-align:${h[C]}`]]);let y=e.push("inline","",0);y.content=c[C]?c[C].trim():"",y.children=[],e.push("td_close","td",-1)}e.push("tr_close","tr",-1)}return x&&(e.push("tbody_close","tbody",-1),x[1]=i),e.push("table_close","table",-1),E[1]=i,e.parentType=m,e.line=i,!0}function $c(e,t,n){if(e.sCount[t]-e.blkIndent<4)return!1;let r=t+1,i=r;for(;r<n;){if(e.isEmpty(r)){r++;continue}if(e.sCount[r]-e.blkIndent>=4){r++,i=r;continue}break}e.line=i;let a=e.push("code_block","code",0);return a.content=e.getLines(t,i,4+e.blkIndent,!1)+`
`,a.map=[t,e.line],!0}function qc(e,t,n,r){let i=e.bMarks[t]+e.tShift[t],a=e.eMarks[t];if(e.sCount[t]-e.blkIndent>=4||i+3>a)return!1;let s=e.src.charCodeAt(i);if(s!==126&&s!==96)return!1;let o=i;i=e.skipChars(i,s);let l=i-o;if(l<3)return!1;let c=e.src.slice(o,i),h=e.src.slice(i,a);if(s===96&&h.indexOf(String.fromCharCode(s))>=0)return!1;if(r)return!0;let d=t,m=!1;for(;d++,!(d>=n||(i=o=e.bMarks[d]+e.tShift[d],a=e.eMarks[d],i<a&&e.sCount[d]<e.blkIndent));)if(e.src.charCodeAt(i)===s&&!(e.sCount[d]-e.blkIndent>=4)&&(i=e.skipChars(i,s),!(i-o<l)&&(i=e.skipSpaces(i),!(i<a)))){m=!0;break}l=e.sCount[t],e.line=d+(m?1:0);let f=e.push("fence","code",0);return f.info=h,f.content=e.getLines(t+1,d,l,!0),f.markup=c,f.map=[t,e.line],!0}function Jc(e,t,n,r){let i=e.bMarks[t]+e.tShift[t],a=e.eMarks[t],s=e.lineMax;if(e.sCount[t]-e.blkIndent>=4||e.src.charCodeAt(i)!==62)return!1;if(r)return!0;let o=[],l=[],c=[],h=[],d=e.md.block.ruler.getRules("blockquote"),m=e.parentType;e.parentType="blockquote";let f=!1,p;for(p=t;p<n;p++){let w=e.sCount[p]<e.blkIndent;if(i=e.bMarks[p]+e.tShift[p],a=e.eMarks[p],i>=a)break;if(e.src.charCodeAt(i++)===62&&!w){let A=e.sCount[p]+1,C,T;e.src.charCodeAt(i)===32?(i++,A++,T=!1,C=!0):e.src.charCodeAt(i)===9?(C=!0,(e.bsCount[p]+A)%4===3?(i++,A++,T=!1):T=!0):C=!1;let y=A;for(o.push(e.bMarks[p]),e.bMarks[p]=i;i<a;){let b=e.src.charCodeAt(i);if(ze(b))b===9?y+=4-(y+e.bsCount[p]+(T?1:0))%4:y++;else break;i++}f=i>=a,l.push(e.bsCount[p]),e.bsCount[p]=e.sCount[p]+1+(C?1:0),c.push(e.sCount[p]),e.sCount[p]=y-A,h.push(e.tShift[p]),e.tShift[p]=i-e.bMarks[p];continue}if(f)break;let D=!1;for(let A=0,C=d.length;A<C;A++)if(d[A](e,p,n,!0)){D=!0;break}if(D){e.lineMax=p,e.blkIndent!==0&&(o.push(e.bMarks[p]),l.push(e.bsCount[p]),h.push(e.tShift[p]),c.push(e.sCount[p]),e.sCount[p]-=e.blkIndent);break}o.push(e.bMarks[p]),l.push(e.bsCount[p]),h.push(e.tShift[p]),c.push(e.sCount[p]),e.sCount[p]=-1}let E=e.blkIndent;e.blkIndent=0;let _=e.push("blockquote_open","blockquote",1);_.markup=">";let v=[t,0];_.map=v,e.md.block.tokenize(e,t,p);let x=e.push("blockquote_close","blockquote",-1);x.markup=">",e.lineMax=s,e.parentType=m,v[1]=e.line;for(let w=0;w<h.length;w++)e.bMarks[w+t]=o[w],e.tShift[w+t]=h[w],e.sCount[w+t]=c[w],e.bsCount[w+t]=l[w];return e.blkIndent=E,!0}function Wc(e,t,n,r){let i=e.eMarks[t];if(e.sCount[t]-e.blkIndent>=4)return!1;let a=e.bMarks[t]+e.tShift[t],s=e.src.charCodeAt(a++);if(s!==42&&s!==45&&s!==95)return!1;let o=1;for(;a<i;){let c=e.src.charCodeAt(a++);if(c!==s&&!ze(c))return!1;c===s&&o++}if(o<3)return!1;if(r)return!0;e.line=t+1;let l=e.push("hr","hr",0);return l.map=[t,e.line],l.markup=Array(o+1).join(String.fromCharCode(s)),!0}function wa(e,t){let n=e.eMarks[t],r=e.bMarks[t]+e.tShift[t],i=e.src.charCodeAt(r++);return i!==42&&i!==45&&i!==43||r<n&&!ze(e.src.charCodeAt(r))?-1:r}function Ea(e,t){let n=e.bMarks[t]+e.tShift[t],r=e.eMarks[t],i=n;if(i+1>=r)return-1;let a=e.src.charCodeAt(i++);if(a<48||a>57)return-1;for(;;){if(i>=r)return-1;if(a=e.src.charCodeAt(i++),a>=48&&a<=57){if(i-n>=10)return-1;continue}if(a===41||a===46)break;return-1}return i<r&&(a=e.src.charCodeAt(i),!ze(a))?-1:i}function Zc(e,t){let n=e.level+2;for(let r=t+2,i=e.tokens.length-2;r<i;r++)e.tokens[r].level===n&&e.tokens[r].type==="paragraph_open"&&(e.tokens[r+2].hidden=!0,e.tokens[r].hidden=!0,r+=2)}function Kc(e,t,n,r){let i,a,s,o,l=t,c=!0;if(e.sCount[l]-e.blkIndent>=4||e.listIndent>=0&&e.sCount[l]-e.listIndent>=4&&e.sCount[l]<e.blkIndent)return!1;let h=!1;r&&e.parentType==="paragraph"&&e.sCount[l]>=e.blkIndent&&(h=!0);let d,m,f;if((f=Ea(e,l))>=0){if(d=!0,s=e.bMarks[l]+e.tShift[l],m=Number(e.src.slice(s,f-1)),h&&m!==1)return!1}else if((f=wa(e,l))>=0)d=!1;else return!1;if(h&&e.skipSpaces(f)>=e.eMarks[l])return!1;if(r)return!0;let p=e.src.charCodeAt(f-1),E=e.tokens.length;d?(o=e.push("ordered_list_open","ol",1),m!==1&&(o.attrs=[["start",m]])):o=e.push("bullet_list_open","ul",1);let _=[l,0];o.map=_,o.markup=String.fromCharCode(p);let v=!1,x=e.md.block.ruler.getRules("list"),w=e.parentType;for(e.parentType="list";l<n;){a=f,i=e.eMarks[l];let D=e.sCount[l]+f-(e.bMarks[l]+e.tShift[l]),A=D;for(;a<i;){let De=e.src.charCodeAt(a);if(De===9)A+=4-(A+e.bsCount[l])%4;else if(De===32)A++;else break;a++}let C=a,T;C>=i?T=1:T=A-D,T>4&&(T=1);let y=D+T;o=e.push("list_item_open","li",1),o.markup=String.fromCharCode(p);let b=[l,0];o.map=b,d&&(o.info=e.src.slice(s,f-1));let S=e.tight,L=e.tShift[l],P=e.sCount[l],K=e.listIndent;if(e.listIndent=e.blkIndent,e.blkIndent=y,e.tight=!0,e.tShift[l]=C-e.bMarks[l],e.sCount[l]=A,C>=i&&e.isEmpty(l+1)?e.line=Math.min(e.line+2,n):e.md.block.tokenize(e,l,n),(!e.tight||v)&&(c=!1),v=e.line-l>1&&e.isEmpty(e.line-1),e.blkIndent=e.listIndent,e.listIndent=K,e.tShift[l]=L,e.sCount[l]=P,e.tight=S,o=e.push("list_item_close","li",-1),o.markup=String.fromCharCode(p),l=e.line,b[1]=l,l>=n||e.sCount[l]<e.blkIndent||e.sCount[l]-e.blkIndent>=4)break;let be=!1;for(let De=0,Fe=x.length;De<Fe;De++)if(x[De](e,l,n,!0)){be=!0;break}if(be)break;if(d){if(f=Ea(e,l),f<0)break;s=e.bMarks[l]+e.tShift[l]}else if(f=wa(e,l),f<0)break;if(p!==e.src.charCodeAt(f-1))break}return d?o=e.push("ordered_list_close","ol",-1):o=e.push("bullet_list_close","ul",-1),o.markup=String.fromCharCode(p),_[1]=l,e.line=l,e.parentType=w,c&&Zc(e,E),!0}var fi=999;function Hc(e){let t=e.length;for(let n=0;n<e.length-1;n++){let r=e.charCodeAt(n);if(r<55296||r>56319)continue;let i=e.charCodeAt(n+1);i>=56320&&i<=57343&&(t--,n++)}return t}function tr(e,t){return Math.min(e.eMarks[t]+1,e.src.length)}function Ar(e,t){let n=e.lineMax;if(t>=n||e.isEmpty(t))return-1;let r=!1;if(e.sCount[t]-e.blkIndent>3&&(r=!0),e.sCount[t]<0&&(r=!0),!r){let i=e.md.block.ruler.getRules("reference"),a=e.parentType;e.parentType="reference";let s=!1;for(let o=0,l=i.length;o<l;o++)if(i[o](e,t,n,!0)){s=!0;break}if(e.parentType=a,s)return-1}return e.bMarks[t]+e.tShift[t]}function Yc(e,t,n,r){let i=e.src,a=e.bMarks[t]+e.tShift[t],s=t+1;if(e.sCount[t]-e.blkIndent>=4||i.charCodeAt(a)!==91)return!1;let o=tr(e,t),l="",c=-1,h=++a;for(;a<o;){if(l.length+a-h>fi*2)return!1;let C=i.charCodeAt(a);if(C===91)return!1;if(C===93){c=a;break}if(C===92&&(C=i.charCodeAt(++a)),C===10&&a<o){let T=Ar(e,s);if(T<0)return!1;l+=i.slice(h,o),a=h=T,o=tr(e,s++);continue}a++}if(c<0||i.charCodeAt(c+1)!==58||(l+=i.slice(h,c),l.length>fi&&Hc(l)>fi))return!1;for(a=c+2;a<o;){let C=i.charCodeAt(a);if(C===10){let T=Ar(e,s);if(T<0)break;a=T,o=tr(e,s++)}else if(ze(C))a++;else break}let d=e.md.helpers.parseLinkDestination(i,a,o);if(!d.ok)return!1;let m=e.md.normalizeLink(d.str);if(!e.md.validateLink(m))return!1;a=d.pos;let f=a,p=o,E=s;for(;a<o;){let C=i.charCodeAt(a);if(C===10){let T=Ar(e,s);if(T<0)break;a=T,o=tr(e,s++)}else if(ze(C))a++;else break}let _=a,v=e.md.helpers.parseLinkTitle(i,a,o);for(;v.can_continue;){let C=Ar(e,s);if(C<0)break;a=C,o=tr(e,s++),v=e.md.helpers.parseLinkTitle(i,a,o,v)}let x;for(_!==f&&v.ok?(x=v.str,a=v.pos):(x="",a=f,o=p,s=E);a<o&&ze(i.charCodeAt(a));)a++;if(a<o&&i.charCodeAt(a)!==10&&x)for(x="",a=f,o=p,s=E;a<o&&ze(i.charCodeAt(a));)a++;if(a<o&&i.charCodeAt(a)!==10)return!1;let w=Lr(l);if(!w)return!1;if(r)return!0;typeof e.env.references>"u"&&(e.env.references={}),typeof e.env.references[w]>"u"&&(e.env.references[w]={title:x,href:m});let D=e.push("reference_definition","",0);D.map=[t,s],D.hidden=!0;let A=Object.create(null);return A.label=w,D.meta=A,e.line=s,!0}var Gc=["address","article","aside","base","basefont","blockquote","body","caption","center","col","colgroup","dd","details","dialog","dir","div","dl","dt","fieldset","figcaption","figure","footer","form","frame","frameset","h1","h2","h3","h4","h5","h6","head","header","hr","html","iframe","legend","li","link","main","menu","menuitem","nav","noframes","ol","optgroup","option","p","param","search","section","summary","table","tbody","td","tfoot","th","thead","title","tr","track","ul"],_o=`<[A-Za-z][A-Za-z0-9\\-]*(?:\\s+[a-zA-Z_:][a-zA-Z0-9:._-]*(?:\\s*=\\s*(?:[^"'=<>\`\\x00-\\x20]+|'[^']*'|"[^"]*"))?)*\\s*\\/?>`,ko="<\\/[A-Za-z][A-Za-z0-9\\-]*\\s*>";new RegExp(`^(?:${_o}|${ko}|<!---?>|<!--(?:[^-]|-[^-]|--[^>])*-->|<[?][\\s\\S]*?[?]>|<![A-Za-z][^>]*>|<!\\[CDATA\\[[\\s\\S]*?\\]\\]>)`);var xo=new RegExp(`^(?:${_o}|${ko})`),kn=[[/^<(script|pre|style|textarea)(?=(\s|>|$))/i,/<\/(script|pre|style|textarea)>/i,!0],[/^<!--/,/-->/,!0],[/^<\?/,/\?>/,!0],[/^<![A-Za-z]/,/>/,!0],[/^<!\[CDATA\[/,/\]\]>/,!0],[new RegExp(`^</?(${Gc.join("|")})(?=(\\s|/?>|$))`,"i"),/^$/,!0],[new RegExp(`${xo.source}\\s*$`),/^$/,!1]];function Xc(e,t,n,r){let i=e.bMarks[t]+e.tShift[t],a=e.eMarks[t];if(e.sCount[t]-e.blkIndent>=4||!e.md.options.html||e.src.charCodeAt(i)!==60)return!1;let s=e.src.slice(i,a),o=0;for(;o<kn.length&&!kn[o][0].test(s);o++);if(o===kn.length)return!1;if(r)return kn[o][2];let l=t+1,c=kn[o][1].test("");if(!kn[o][1].test(s)){for(;l<n&&!(e.sCount[l]<e.blkIndent&&(c||!e.isEmpty(l)));l++)if(i=e.bMarks[l]+e.tShift[l],a=e.eMarks[l],s=e.src.slice(i,a),kn[o][1].test(s)){s.length!==0&&l++;break}}e.line=l;let h=e.push("html_block","",0);return h.map=[t,l],h.content=e.getLines(t,l,e.blkIndent,!0),!0}function Vc(e,t,n,r){let i=e.bMarks[t]+e.tShift[t],a=e.eMarks[t];if(e.sCount[t]-e.blkIndent>=4)return!1;let s=e.src.charCodeAt(i);if(s!==35||i>=a)return!1;let o=1;for(s=e.src.charCodeAt(++i);s===35&&i<a&&o<=6;)o++,s=e.src.charCodeAt(++i);if(o>6||i<a&&!ze(s))return!1;if(r)return!0;a=e.skipSpacesBack(a,i);let l=e.skipCharsBack(a,35,i);l>i&&ze(e.src.charCodeAt(l-1))&&(a=l),e.line=t+1;let c=e.push("heading_open",`h${o}`,1);c.markup="########".slice(0,o),c.map=[t,e.line];let h=e.push("inline","",0);h.content=jr(e.src.slice(i,a)),h.map=[t,e.line],h.children=[];let d=e.push("heading_close",`h${o}`,-1);return d.markup="########".slice(0,o),!0}function Qc(e,t,n){let r=e.md.block.ruler.getRules("paragraph");if(e.sCount[t]-e.blkIndent>=4)return!1;let i=e.parentType;e.parentType="paragraph";let a=0,s,o=t+1;for(;o<n&&!e.isEmpty(o);o++){if(e.sCount[o]-e.blkIndent>3)continue;if(e.sCount[o]>=e.blkIndent){let f=e.bMarks[o]+e.tShift[o],p=e.eMarks[o];if(f<p&&(s=e.src.charCodeAt(f),(s===45||s===61)&&(f=e.skipChars(f,s),f=e.skipSpaces(f),f>=p))){a=s===61?1:2;break}}if(e.sCount[o]<0)continue;let m=!1;for(let f=0,p=r.length;f<p;f++)if(r[f](e,o,n,!0)){m=!0;break}if(m)break}if(!a)return e.parentType=i,!1;let l=jr(e.getLines(t,o,e.blkIndent,!1));e.line=o+1;let c=e.push("heading_open",`h${a}`,1);c.markup=String.fromCharCode(s),c.map=[t,e.line];let h=e.push("inline","",0);h.content=l,h.map=[t,e.line-1],h.children=[];let d=e.push("heading_close",`h${a}`,-1);return d.markup=String.fromCharCode(s),e.parentType=i,!0}function eu(e,t,n){let r=e.md.block.ruler.getRules("paragraph"),i=e.parentType,a=t+1;for(e.parentType="paragraph";a<n&&!e.isEmpty(a);a++){if(e.sCount[a]-e.blkIndent>3||e.sCount[a]<0)continue;let c=!1;for(let h=0,d=r.length;h<d;h++)if(r[h](e,a,n,!0)){c=!0;break}if(c)break}let s=jr(e.getLines(t,a,e.blkIndent,!1));e.line=a;let o=e.push("paragraph_open","p",1);o.map=[t,e.line];let l=e.push("inline","",0);return l.content=s,l.map=[t,e.line],l.children=[],e.push("paragraph_close","p",-1),e.parentType=i,!0}var Cr=[["table",Uc,["paragraph","reference"]],["code",$c],["fence",qc,["paragraph","reference","blockquote","list"]],["blockquote",Jc,["paragraph","reference","blockquote","list"]],["hr",Wc,["paragraph","reference","blockquote","list"]],["list",Kc,["paragraph","reference","blockquote"]],["reference",Yc],["html_block",Xc,["paragraph","reference","blockquote"]],["heading",Vc,["paragraph","reference","blockquote"]],["lheading",Qc],["paragraph",eu]],vo=class{constructor(){V(this,"ruler",new hr),V(this,"State",yo);for(let e=0;e<Cr.length;e++)this.ruler.push(Cr[e][0],Cr[e][1],{alt:(Cr[e][2]||[]).slice()})}tokenize(e,t,n){let r=this.ruler.getRules(""),i=r.length,a=e.md.options.maxNesting,s=t,o=!1;for(;s<n&&(e.line=s=e.skipEmptyLines(s),!(s>=n||e.sCount[s]<e.blkIndent));){if(e.level>=a){e.line=n;break}let l=e.line,c=!1;for(let h=0;h<i;h++)if(c=r[h](e,s,n,!1),c){if(l>=e.line)throw new Error("block rule didn't increment state.line");break}if(!c)throw new Error("none of the block rules matched");e.tight=!o,e.isEmpty(e.line-1)&&(o=!0),s=e.line,s<n&&e.isEmpty(s)&&(o=!0,s++,e.line=s)}}parse(e,t,n,r){if(!e)return;let i=new this.State(e,t,n,r);this.tokenize(i,i.line,i.lineMax)}},wo=class{constructor(e,t,n,r){V(this,"pos",0),V(this,"level",0),V(this,"pending",""),V(this,"pendingLevel",0),V(this,"cache",{}),V(this,"backticks",{}),V(this,"backticksScanned",!1),V(this,"skipHtmlSpecial",!1),V(this,"linkLevel",0),V(this,"delimiters",[]),V(this,"_prev_delimiters",[]),V(this,"Token",xn),this.src=e,this.env=n,this.md=t,this.tokens=r,this.tokens_meta=Array(r.length),this.posMax=this.src.length}pushPending(){let e=new xn("text","",0);return e.content=this.pending,e.level=this.pendingLevel,this.tokens.push(e),this.pending="",e}push(e,t,n){this.pending&&this.pushPending();let r=new xn(e,t,n),i;return n<0&&(this.level--,this.delimiters=this._prev_delimiters.pop()),r.level=this.level,n>0&&(this.level++,this._prev_delimiters.push(this.delimiters),this.delimiters=[],i={delimiters:this.delimiters}),this.pendingLevel=this.level,this.tokens.push(r),this.tokens_meta.push(i),r}scanDelims(e,t){let n=this.posMax,r=this.src.charCodeAt(e),i;if(e===0)i=32;else if(e===1)i=this.src.charCodeAt(0),(i&63488)===55296&&(i=65533);else if(i=this.src.charCodeAt(e-1),(i&64512)===56320){let p=this.src.charCodeAt(e-2);i=(p&64512)===55296?65536+(p-55296<<10)+(i-56320):65533}else(i&64512)===55296&&(i=65533);let a=e;for(;a<n&&this.src.charCodeAt(a)===r;)a++;let s=a-e,o=a<n?this.src.charCodeAt(a):32;if((o&64512)===55296){let p=this.src.charCodeAt(a+1);o=(p&64512)===56320?65536+(o-55296<<10)+(p-56320):65533}else(o&64512)===56320&&(o=65533);let l=ur(i)||cr(i),c=ur(o)||cr(o),h=lr(i),d=lr(o),m=!d&&(!c||h||l),f=!h&&(!l||d||c);return{can_open:m&&(t||!f||l),can_close:f&&(t||!m||c),length:s}}};function tu(e){switch(e){case 10:case 33:case 35:case 36:case 37:case 38:case 42:case 43:case 45:case 58:case 60:case 61:case 62:case 64:case 91:case 92:case 93:case 94:case 95:case 96:case 123:case 125:case 126:return!0;default:return!1}}function nu(e,t){let n=e.pos;for(;n<e.posMax&&!tu(e.src.charCodeAt(n));)n++;return n===e.pos?!1:(t||(e.pending+=e.src.slice(e.pos,n)),e.pos=n,!0)}function ru(e){return e>=65&&e<=90||e>=97&&e<=122}function iu(e){return e>=65&&e<=90||e>=97&&e<=122||e>=48&&e<=57||e===43||e===45||e===46}function au(e,t){if(!e.md.options.linkify||e.linkLevel>0)return!1;let n=e.pos,r=e.posMax;if(n+3>r||e.src.charCodeAt(n)!==58||e.src.charCodeAt(n+1)!==47||e.src.charCodeAt(n+2)!==47)return!1;let i=n-Math.min(10,e.pending.length,n),a=n;for(;a>i&&iu(e.src.charCodeAt(a-1));)a--;if(a===n||!ru(e.src.charCodeAt(a)))return!1;let s=n-a,o=e.md.linkify.matchAtStart(e.src.slice(a));if(!o)return!1;let l=o.url;if(l.length<=s)return!1;let c=l.length;for(;c>0&&l.charCodeAt(c-1)===42;)c--;c!==l.length&&(l=l.slice(0,c));let h=e.md.normalizeLink(l);if(!e.md.validateLink(h))return!1;if(!t){e.pending=e.pending.slice(0,-s);let d=e.push("link_open","a",1);d.attrs=[["href",h]],d.markup="linkify",d.info="auto";let m=e.push("text","",0);m.content=e.md.normalizeLinkText(l);let f=e.push("link_close","a",-1);f.markup="linkify",f.info="auto"}return e.pos+=l.length-s,!0}function ou(e,t){let n=e.pos;if(e.src.charCodeAt(n)!==10)return!1;let r=e.pending.length-1,i=e.posMax;if(!t)if(r>=0&&e.pending.charCodeAt(r)===32)if(r>=1&&e.pending.charCodeAt(r-1)===32){let a=r-1;for(;a>=1&&e.pending.charCodeAt(a-1)===32;)a--;e.pending=e.pending.slice(0,a),e.push("hardbreak","br",0)}else e.pending=e.pending.slice(0,-1),e.push("softbreak","br",0);else e.push("softbreak","br",0);for(n++;n<i&&ze(e.src.charCodeAt(n));)n++;return e.pos=n,!0}var Ni=[];for(let e=0;e<256;e++)Ni.push(0);"\\!\"#$%&'()*+,./:;<=>?@[]^_`{|}~-".split("").forEach(function(e){Ni[e.charCodeAt(0)]=1});function su(e,t){let n=e.pos,r=e.posMax;if(e.src.charCodeAt(n)!==92||(n++,n>=r))return!1;let i=e.src.charCodeAt(n);if(i===10){for(t||e.push("hardbreak","br",0),n++;n<r&&(i=e.src.charCodeAt(n),!!ze(i));)n++;return e.pos=n,!0}if(i===32){if(!t){let o=e.push("text_special","",0);o.content="\\",o.markup="\\",o.info="escape"}return e.pos=n,!0}let a=e.src[n];if(i>=55296&&i<=56319&&n+1<r){let o=e.src.charCodeAt(n+1);o>=56320&&o<=57343&&(a+=e.src[n+1],n++)}let s="\\"+a;if(!t){let o=e.push("text_special","",0);i<256&&Ni[i]!==0?o.content=a:o.content=s,o.markup=s,o.info="escape"}return e.pos=n+1,!0}function lu(e){let t={},n=0;for(;(n=e.indexOf("`",n))!==-1;){let r=n;for(;e.charCodeAt(++n)===96;);t[n-r]=r}return t}function cu(e,t){var n;let r=e.pos;if(e.src.charCodeAt(r)!==96)return!1;let i=e.posMax,a=r+1;for(;a<i&&e.src.charCodeAt(a)===96;)a++;let s=e.src.slice(r,a),o=s.length;if(e.backticksScanned||(e.backticks=lu(e.src),e.backticksScanned=!0),((n=e.backticks[o])!==null&&n!==void 0?n:-1)>=a){let l=a,c;for(;(c=e.src.indexOf("`",l))!==-1&&c<i;){for(l=c+1;e.src.charCodeAt(l)===96;)l++;if(l>i)break;if(l-c===o){if(!t){let h=e.push("code_inline","code",0);h.markup=s;let d=e.src.slice(a,c).replace(/\n/g," ");d.startsWith(" ")&&d.endsWith(" ")&&/[^ ]/.test(d)&&(d=d.slice(1,-1)),h.content=d}return e.pos=l,!0}}}return t||(e.pending+=s),e.pos=a,!0}function uu(e,t){let n=e.pos,r=e.src.charCodeAt(n);if(t||r!==126)return!1;let i=e.scanDelims(e.pos,!0),a=i.length,s=String.fromCharCode(r);if(a<2)return!1;let o;a%2&&(o=e.push("text","",0),o.content=s,a--);for(let l=0;l<a;l+=2)o=e.push("text","",0),o.content=s+s,e.delimiters.push({marker:r,length:0,token:e.tokens.length-1,end:-1,open:i.can_open,close:i.can_close});return e.pos+=i.length,!0}function Aa(e,t){let n,r=[],i=t.length;for(let a=0;a<i;a++){let s=t[a];if(s.marker!==126||s.end===-1)continue;let o=t[s.end];n=e.tokens[s.token],n.type="s_open",n.tag="s",n.nesting=1,n.markup="~~",n.content="",n=e.tokens[o.token],n.type="s_close",n.tag="s",n.nesting=-1,n.markup="~~",n.content="",e.tokens[o.token-1].type==="text"&&e.tokens[o.token-1].content==="~"&&r.push(o.token-1)}for(;r.length;){let a=r.pop(),s=a+1;for(;s<e.tokens.length&&e.tokens[s].type==="s_close";)s++;s--,a!==s&&(n=e.tokens[s],e.tokens[s]=e.tokens[a],e.tokens[a]=n)}}function du(e){let t=e.tokens_meta,n=e.tokens_meta.length;Aa(e,e.delimiters);for(let i=0;i<n;i++){var r;let a=(r=t[i])===null||r===void 0?void 0:r.delimiters;a&&Aa(e,a)}}var Eo={tokenize:uu,postProcess:du};function hu(e,t){let n=e.pos,r=e.src.charCodeAt(n);if(t||r!==95&&r!==42)return!1;let i=e.scanDelims(e.pos,r===42);for(let a=0;a<i.length;a++){let s=e.push("text","",0);s.content=String.fromCharCode(r),e.delimiters.push({marker:r,length:i.length,token:e.tokens.length-1,end:-1,open:i.can_open,close:i.can_close})}return e.pos+=i.length,!0}function Ca(e,t){let n=t.length;for(let r=n-1;r>=0;r--){let i=t[r];if(i.marker!==95&&i.marker!==42||i.end===-1)continue;let a=t[i.end],s=r>0&&t[r-1].end===i.end+1&&t[r-1].marker===i.marker&&t[r-1].token===i.token-1&&t[i.end+1].token===a.token+1,o=String.fromCharCode(i.marker),l=e.tokens[i.token];l.type=s?"strong_open":"em_open",l.tag=s?"strong":"em",l.nesting=1,l.markup=s?o+o:o,l.content="";let c=e.tokens[a.token];c.type=s?"strong_close":"em_close",c.tag=s?"strong":"em",c.nesting=-1,c.markup=s?o+o:o,c.content="",s&&(e.tokens[t[r-1].token].content="",e.tokens[t[i.end+1].token].content="",r--)}}function pu(e){let t=e.tokens_meta,n=e.tokens_meta.length;Ca(e,e.delimiters);for(let i=0;i<n;i++){var r;let a=(r=t[i])===null||r===void 0?void 0:r.delimiters;a&&Ca(e,a)}}var Ao={tokenize:hu,postProcess:pu};function fu(e,t){let n,r,i,a,s="",o="",l=e.pos,c=!0;if(e.src.charCodeAt(e.pos)!==91)return!1;let h=e.pos,d=e.posMax,m=e.pos+1,f=e.md.helpers.parseLinkLabel(e,e.pos,!0);if(f<0)return!1;let p=f+1;if(p<d&&e.src.charCodeAt(p)===40){for(c=!1,p++;p<d&&(n=e.src.charCodeAt(p),!(!ze(n)&&n!==10));p++);if(p>=d)return!1;if(l=p,i=e.md.helpers.parseLinkDestination(e.src,p,e.posMax),i.ok){for(s=e.md.normalizeLink(i.str),e.md.validateLink(s)?p=i.pos:s="",l=p;p<d&&(n=e.src.charCodeAt(p),!(!ze(n)&&n!==10));p++);if(i=e.md.helpers.parseLinkTitle(e.src,p,e.posMax),p<d&&l!==p&&i.ok)for(o=i.str,p=i.pos;p<d&&(n=e.src.charCodeAt(p),!(!ze(n)&&n!==10));p++);}(p>=d||e.src.charCodeAt(p)!==41)&&(c=!0),p++}if(c){if(typeof e.env.references>"u")return!1;if(p<d&&e.src.charCodeAt(p)===91?(l=p+1,p=e.md.helpers.parseLinkLabel(e,p),p>=0?r=e.src.slice(l,p++):p=f+1):p=f+1,r||(r=e.src.slice(m,f)),r=Lr(r),a=e.env.references[r],!a)return e.pos=h,!1;s=a.href,o=a.title}if(!t){e.pos=m,e.posMax=f;let E=e.push("link_open","a",1),_=[["href",s]];if(E.attrs=_,o&&_.push(["title",o]),r){let v=Object.create(null);v.label=r,E.meta=v}e.linkLevel++,e.md.inline.tokenize(e),e.linkLevel--,e.push("link_close","a",-1)}return e.pos=p,e.posMax=d,!0}function mu(e,t){let n,r,i,a,s,o,l,c,h="",d=e.pos,m=e.posMax;if(e.src.charCodeAt(e.pos)!==33||e.src.charCodeAt(e.pos+1)!==91)return!1;let f=e.pos+2,p=e.md.helpers.parseLinkLabel(e,e.pos+1,!1);if(p<0)return!1;if(a=p+1,a<m&&e.src.charCodeAt(a)===40){for(a++;a<m&&(n=e.src.charCodeAt(a),!(!ze(n)&&n!==10));a++);if(a>=m)return!1;for(c=a,o=e.md.helpers.parseLinkDestination(e.src,a,e.posMax),o.ok&&(h=e.md.normalizeLink(o.str),e.md.validateLink(h)?a=o.pos:h=""),c=a;a<m&&(n=e.src.charCodeAt(a),!(!ze(n)&&n!==10));a++);if(o=e.md.helpers.parseLinkTitle(e.src,a,e.posMax),a<m&&c!==a&&o.ok)for(l=o.str,a=o.pos;a<m&&(n=e.src.charCodeAt(a),!(!ze(n)&&n!==10));a++);else l="";if(a>=m||e.src.charCodeAt(a)!==41)return e.pos=d,!1;a++}else{if(typeof e.env.references>"u")return!1;if(a<m&&e.src.charCodeAt(a)===91?(c=a+1,a=e.md.helpers.parseLinkLabel(e,a),a>=0?i=e.src.slice(c,a++):a=p+1):a=p+1,i||(i=e.src.slice(f,p)),i=Lr(i),s=e.env.references[i],!s)return e.pos=d,!1;h=s.href,l=s.title}if(!t){r=e.src.slice(f,p);let E=[];e.md.inline.parse(r,e.md,e.env,E);let _=e.push("image","img",0),v=[["src",h],["alt",""]];if(_.attrs=v,_.children=E,_.content=r,l&&v.push(["title",l]),i){let x=Object.create(null);x.label=i,_.meta=x}}return e.pos=a,e.posMax=m,!0}var gu=/^([a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*)$/,bu=/^([a-zA-Z][a-zA-Z0-9+.-]{1,31}):([^<>\x00-\x20]*)$/;function yu(e,t){let n=e.pos;if(e.src.charCodeAt(n)!==60)return!1;let r=e.pos,i=e.posMax;for(;;){if(++n>=i)return!1;let s=e.src.charCodeAt(n);if(s===60)return!1;if(s===62)break}let a=e.src.slice(r+1,n);if(bu.test(a)){let s=e.md.normalizeLink(a);if(!e.md.validateLink(s))return!1;if(!t){let o=e.push("link_open","a",1);o.attrs=[["href",s]],o.markup="autolink",o.info="auto";let l=e.push("text","",0);l.content=e.md.normalizeLinkText(a);let c=e.push("link_close","a",-1);c.markup="autolink",c.info="auto"}return e.pos+=a.length+2,!0}if(gu.test(a)){let s=e.md.normalizeLink(`mailto:${a}`);if(!e.md.validateLink(s))return!1;if(!t){let o=e.push("link_open","a",1);o.attrs=[["href",s]],o.markup="autolink",o.info="auto";let l=e.push("text","",0);l.content=e.md.normalizeLinkText(a);let c=e.push("link_close","a",-1);c.markup="autolink",c.info="auto"}return e.pos+=a.length+2,!0}return!1}function _u(e){return/^<a[>\s]/i.test(e)}function ku(e){return/^<\/a\s*>/i.test(e)}function Co(e){let t=e|32;return t>=97&&t<=122}function xu(e,t){let n=e.src,r,i;if(n.startsWith("<!--",t)){if(n.startsWith(">",t+4))return t+5;if(n.startsWith("->",t+4))return t+6;r=t+4,i="-->"}else if(n.startsWith("<![CDATA[",t))r=t+9,i="]]>";else if(n.charCodeAt(t+1)===63)r=t+2,i="?>";else if(Co(n.charCodeAt(t+2)))r=t+3,i=">";else return-1;if(e.skipHtmlSpecial)return-1;let a=n.indexOf(i,r);return a<0?(e.skipHtmlSpecial=!0,-1):a+i.length}function vu(e,t){if(!e.md.options.html)return!1;let n=e.posMax,r=e.pos;if(e.src.charCodeAt(r)!==60||r+2>=n)return!1;let i,a=e.src.charCodeAt(r+1);if(a===33||a===63)i=xu(e,r);else if(a===47||Co(a)){let s=e.src.slice(r).match(xo);i=s?r+s[0].length:-1}else return!1;if(i<0)return!1;if(!t){let s=e.push("html_inline","",0);s.content=e.src.slice(r,i),_u(s.content)&&e.linkLevel++,ku(s.content)&&e.linkLevel--}return e.pos=i,!0}var wu=/^&#((?:x[a-f0-9]{1,6}|[0-9]{1,7}));/i,Eu=/^&([a-z][a-z0-9]{1,31});/i;function Au(e,t){let n=e.pos,r=e.posMax;if(e.src.charCodeAt(n)!==38||n+1>=r)return!1;if(e.src.charCodeAt(n+1)===35){let i=e.src.slice(n).match(wu);if(i){if(!t){let a=i[1][0].toLowerCase()==="x"?parseInt(i[1].slice(1),16):parseInt(i[1],10),s=e.push("text_special","",0);s.content=Mi(a)?sr(a):sr(65533),s.markup=i[0],s.info="entity"}return e.pos+=i[0].length,!0}}else{let i=e.src.slice(n).match(Eu);if(i){let a=ro(i[0]);if(a!==i[0]){if(!t){let s=e.push("text_special","",0);s.content=a,s.markup=i[0],s.info="entity"}return e.pos+=i[0].length,!0}}}return!1}function Ra(e){let t={},n=e.length;if(!n)return;let r=0,i=-2,a=[];for(let s=0;s<n;s++){let o=e[s];if(a.push(0),(e[r].marker!==o.marker||i!==o.token-1)&&(r=s),i=o.token,o.length=o.length||0,!o.close)continue;t.hasOwnProperty(o.marker)||(t[o.marker]=[-1,-1,-1,-1,-1,-1]);let l=t[o.marker][(o.open?3:0)+o.length%3],c=r-a[r]-1,h=c;for(;c>l;c-=a[c]+1){let d=e[c];if(d.marker===o.marker&&d.open&&d.end<0){let m=!1;if((d.close||o.open)&&(d.length+o.length)%3===0&&(d.length%3!==0||o.length%3!==0)&&(m=!0),!m){let f=c>0&&!e[c-1].open?a[c-1]+1:0;a[s]=s-c+f,a[c]=f,o.open=!1,d.end=s,d.close=!1,h=-1,i=-2;break}}}h!==-1&&(t[o.marker][(o.open?3:0)+(o.length||0)%3]=h)}}function Cu(e){let t=e.tokens_meta,n=e.tokens_meta.length;Ra(e.delimiters);for(let i=0;i<n;i++){var r;let a=(r=t[i])===null||r===void 0?void 0:r.delimiters;a&&Ra(a)}}function Ru(e){let t,n,r=0,i=e.tokens,a=e.tokens.length;for(t=n=0;t<a;t++)i[t].nesting<0&&r--,i[t].level=r,i[t].nesting>0&&r++,i[t].type==="text"&&t+1<a&&i[t+1].type==="text"?i[t+1].content=i[t].content+i[t+1].content:(t!==n&&(i[n]=i[t]),n++);t!==n&&(i.length=n)}var mi=[["text",nu],["linkify",au],["newline",ou],["escape",su],["backticks",cu],["strikethrough",Eo.tokenize],["emphasis",Ao.tokenize],["link",fu],["image",mu],["autolink",yu],["html_inline",vu],["entity",Au]],gi=[["balance_pairs",Cu],["strikethrough",Eo.postProcess],["emphasis",Ao.postProcess],["fragments_join",Ru]],Ro=class{constructor(){V(this,"ruler",new hr),V(this,"ruler2",new hr),V(this,"State",wo);for(let e=0;e<mi.length;e++)this.ruler.push(mi[e][0],mi[e][1]);for(let e=0;e<gi.length;e++)this.ruler2.push(gi[e][0],gi[e][1])}skipToken(e){let t=e.pos,n=this.ruler.getRules(""),r=n.length,i=e.md.options.maxNesting,a=e.cache;if(typeof a[t]<"u"){e.pos=a[t];return}let s=!1;if(e.level<i){for(let o=0;o<r;o++)if(e.level++,s=n[o](e,!0),e.level--,s){if(t>=e.pos)throw new Error("inline rule didn't increment state.pos");break}}else e.pos=e.posMax;s||e.pos++,a[t]=e.pos}tokenize(e){let t=this.ruler.getRules(""),n=t.length,r=e.posMax,i=e.md.options.maxNesting;for(;e.pos<r;){let a=e.pos,s=!1;if(e.level<i){for(let o=0;o<n;o++)if(s=t[o](e,!1),s){if(a>=e.pos)throw new Error("inline rule didn't increment state.pos");break}}if(s){if(e.pos>=r)break;continue}e.pending+=e.src[e.pos++]}e.pending&&e.pushPending()}parse(e,t,n,r){let i=new this.State(e,t,n,r);this.tokenize(i);let a=this.ruler2.getRules(""),s=a.length;for(let o=0;o<s;o++)a[o](i)}},Du={default:{options:{html:!1,xhtmlOut:!1,breaks:!1,langPrefix:"language-",linkify:!1,typographer:!1,quotes:"\u201C\u201D\u2018\u2019",highlight:null,maxNesting:100},components:{core:{},block:{},inline:{}}},zero:{options:{html:!1,xhtmlOut:!1,breaks:!1,langPrefix:"language-",linkify:!1,typographer:!1,quotes:"\u201C\u201D\u2018\u2019",highlight:null,maxNesting:20},components:{core:{rules:["normalize","block","strip_references","inline","text_join"]},block:{rules:["paragraph"]},inline:{rules:["text"],rules2:["balance_pairs","fragments_join"]}}},commonmark:{options:{html:!0,xhtmlOut:!0,breaks:!1,langPrefix:"language-",linkify:!1,typographer:!1,quotes:"\u201C\u201D\u2018\u2019",highlight:null,maxNesting:20},components:{core:{rules:["normalize","block","strip_references","inline","text_join"]},block:{rules:["blockquote","code","fence","heading","hr","html_block","lheading","list","reference","paragraph"]},inline:{rules:["autolink","backticks","emphasis","entity","escape","html_inline","image","link","newline","text"],rules2:["balance_pairs","emphasis","fragments_join"]}}}},Su=/^(vbscript|javascript|file|data):/,Ou=/^data:image\/(gif|png|jpeg|webp);/,Da=["http:","https:","mailto:"],qt=class{validateLink(e){let t=e.trim().toLowerCase();return Su.test(t)?Ou.test(t):!0}normalizeLink(e){let t=Si(e,!0);if(t.hostname&&(!t.protocol||Da.indexOf(t.protocol)>=0))try{t.hostname=ga.toASCII(t.hostname)}catch{}return t.auth&&(t.auth=In(t.auth)),t.hostname&&(t.hostname=In(t.hostname)),t.pathname&&(t.pathname=In(t.pathname)),t.search&&(t.search=In(t.search)),t.hash&&(t.hash=In(t.hash)),Di(t)}normalizeLinkText(e){let t=Si(e,!0);if(t.hostname&&(!t.protocol||Da.indexOf(t.protocol)>=0))try{t.hostname=ga.toUnicode(t.hostname)}catch{}return Ri(Di(t),Ri.defaultChars+"%")}constructor(...e){V(this,"inline",new Ro),V(this,"block",new vo),V(this,"core",new bo),V(this,"renderer",new fo),V(this,"linkify",new Ul),V(this,"utils",Vl),V(this,"helpers",Object.assign({},fc));let[t,n]=e;typeof t=="string"?(this.configure(t),n&&this.set(n)):(this.configure("default"),this.set(t||{}))}set(e){return Object.assign(this.options,e),this}configure(e){let t;if(typeof e=="string"){let i=e;if(t=Du[i],!t)throw new Error(`Wrong 'markdown-it' preset "${i}", check name`)}else t=e;if(!t)throw new Error("Wrong `markdown-it` preset, can't be empty");t.options&&(this.options={...t.options});let n=t.components;if(n){var r;["core","block","inline"].forEach(a=>{var s;let o=(s=n[a])===null||s===void 0?void 0:s.rules;o&&this[a].ruler.enableOnly(o)});let i=(r=n.inline)===null||r===void 0?void 0:r.rules2;i&&this.inline.ruler2.enableOnly(i)}return this}enable(e,t=!1){let n=[];Array.isArray(e)||(e=[e]),["core","block","inline"].forEach(i=>{n=n.concat(this[i].ruler.enable(e,!0))}),n=n.concat(this.inline.ruler2.enable(e,!0));let r=e.filter(i=>n.indexOf(i)<0);if(r.length&&!t)throw new Error(`MarkdownIt. Failed to enable unknown rule(s): ${r}`);return this}disable(e,t=!1){let n=[];Array.isArray(e)||(e=[e]),["core","block","inline"].forEach(i=>{n=n.concat(this[i].ruler.disable(e,!0))}),n=n.concat(this.inline.ruler2.disable(e,!0));let r=e.filter(i=>n.indexOf(i)<0);if(r.length&&!t)throw new Error(`MarkdownIt. Failed to disable unknown rule(s): ${r}`);return this}use(e,...t){return e.apply(e,[this,...t]),this}parse(e,t){if(typeof e!="string")throw new Error("Input data should be a String");let n=new this.core.State(e,this,t);return this.core.process(n),n.tokens}render(e,t={}){return this.renderer.render(this.parse(e,t),this.options,t)}parseInline(e,t){let n=new this.core.State(e,this,t);return n.inlineMode=!0,this.core.process(n),n.tokens}renderInline(e,t={}){return this.renderer.render(this.parseInline(e,t),this.options,t)}};V(qt,"Token",xn);V(qt,"Ruler",hr);V(qt,"Renderer",fo);V(qt,"ParserCore",bo);V(qt,"StateCore",mo);V(qt,"ParserBlock",vo);V(qt,"StateBlock",yo);V(qt,"ParserInline",Ro);V(qt,"StateInline",wo);var Fu=uo(qt);function Tu(e,t,n,r){let i=Number(e[t].meta.id+1).toString(),a="";return typeof r.docId=="string"&&(a=`-${r.docId}-`),a+i}function Mu(e,t){let n=Number(e[t].meta.id+1).toString();return e[t].meta.subId>0&&(n+=`:${e[t].meta.subId}`),`[${n}]`}function Nu(e,t,n,r,i){let a=i.rules.footnote_anchor_name(e,t,n,r,i),s=i.rules.footnote_caption(e,t,n,r,i),o=a;return e[t].meta.subId>0&&(o+=`:${e[t].meta.subId}`),`<sup class="footnote-ref"><a href="#fn${a}" id="fnref${o}">${s}</a></sup>`}function Iu(e,t,n){return(n.xhtmlOut?`<hr class="footnotes-sep" />
`:`<hr class="footnotes-sep">
`)+`<section class="footnotes">
<ol class="footnotes-list">
`}function Lu(){return`</ol>
</section>
`}function ju(e,t,n,r,i){let a=i.rules.footnote_anchor_name(e,t,n,r,i);return e[t].meta.subId>0&&(a+=`:${e[t].meta.subId}`),`<li id="fn${a}" class="footnote-item">`}function Bu(){return`</li>
`}function zu(e,t,n,r,i){let a=i.rules.footnote_anchor_name(e,t,n,r,i);return e[t].meta.subId>0&&(a+=`:${e[t].meta.subId}`),` <a href="#fnref${a}" class="footnote-backref">\u21A9\uFE0E</a>`}function Pu(e){let t=e.helpers.parseLinkLabel,n=e.utils.isSpace;e.renderer.rules.footnote_ref=Nu,e.renderer.rules.footnote_block_open=Iu,e.renderer.rules.footnote_block_close=Lu,e.renderer.rules.footnote_open=ju,e.renderer.rules.footnote_close=Bu,e.renderer.rules.footnote_anchor=zu,e.renderer.rules.footnote_caption=Mu,e.renderer.rules.footnote_anchor_name=Tu;function r(o,l,c,h){let d=o.bMarks[l]+o.tShift[l],m=o.eMarks[l];if(d+4>m||o.src.charCodeAt(d)!==91||o.src.charCodeAt(d+1)!==94)return!1;let f;for(f=d+2;f<m;f++){if(o.src.charCodeAt(f)===32)return!1;if(o.src.charCodeAt(f)===93)break}if(f===d+2||f+1>=m||o.src.charCodeAt(++f)!==58)return!1;if(h)return!0;f++,o.env.footnotes||(o.env.footnotes={}),o.env.footnotes.refs||(o.env.footnotes.refs={});let p=o.src.slice(d+2,f-2);o.env.footnotes.refs[`:${p}`]=-1;let E=new o.Token("footnote_reference_open","",1);E.meta={label:p},E.level=o.level++,o.tokens.push(E);let _=o.bMarks[l],v=o.tShift[l],x=o.sCount[l],w=o.parentType,D=f,A=o.sCount[l]+f-(o.bMarks[l]+o.tShift[l]),C=A;for(;f<m;){let y=o.src.charCodeAt(f);if(n(y))y===9?C+=4-C%4:C++;else break;f++}o.tShift[l]=f-D,o.sCount[l]=C-A,o.bMarks[l]=D,o.blkIndent+=4,o.parentType="footnote",o.sCount[l]<o.blkIndent&&(o.sCount[l]+=o.blkIndent),o.md.block.tokenize(o,l,c,!0),o.parentType=w,o.blkIndent-=4,o.tShift[l]=v,o.sCount[l]=x,o.bMarks[l]=_;let T=new o.Token("footnote_reference_close","",-1);return T.level=--o.level,o.tokens.push(T),!0}function i(o,l){let c=o.posMax,h=o.pos;if(h+2>=c||o.src.charCodeAt(h)!==94||o.src.charCodeAt(h+1)!==91)return!1;let d=h+2,m=t(o,h+1);if(m<0)return!1;if(!l){o.env.footnotes||(o.env.footnotes={}),o.env.footnotes.list||(o.env.footnotes.list=[]);let f=o.env.footnotes.list.length,p=[];o.md.inline.parse(o.src.slice(d,m),o.md,o.env,p);let E=o.push("footnote_ref","",0);E.meta={id:f},o.env.footnotes.list[f]={content:o.src.slice(d,m),tokens:p}}return o.pos=m+1,o.posMax=c,!0}function a(o,l){let c=o.posMax,h=o.pos;if(h+3>c||!o.env.footnotes||!o.env.footnotes.refs||o.src.charCodeAt(h)!==91||o.src.charCodeAt(h+1)!==94)return!1;let d;for(d=h+2;d<c;d++){if(o.src.charCodeAt(d)===32||o.src.charCodeAt(d)===10)return!1;if(o.src.charCodeAt(d)===93)break}if(d===h+2||d>=c)return!1;d++;let m=o.src.slice(h+2,d-1);if(typeof o.env.footnotes.refs[`:${m}`]>"u")return!1;if(!l){o.env.footnotes.list||(o.env.footnotes.list=[]);let f;o.env.footnotes.refs[`:${m}`]<0?(f=o.env.footnotes.list.length,o.env.footnotes.list[f]={label:m,count:0},o.env.footnotes.refs[`:${m}`]=f):f=o.env.footnotes.refs[`:${m}`];let p=o.env.footnotes.list[f].count;o.env.footnotes.list[f].count++;let E=o.push("footnote_ref","",0);E.meta={id:f,subId:p,label:m}}return o.pos=d,o.posMax=c,!0}function s(o){let l,c,h,d=!1,m={};if(!o.env.footnotes||(o.tokens=o.tokens.filter(function(p){return p.type==="footnote_reference_open"?(d=!0,c=[],h=p.meta.label,!1):p.type==="footnote_reference_close"?(d=!1,m[":"+h]=c,!1):(d&&c.push(p),!d)}),!o.env.footnotes.list))return;let f=o.env.footnotes.list;o.tokens.push(new o.Token("footnote_block_open","",1));for(let p=0,E=f.length;p<E;p++){let _=new o.Token("footnote_open","",1);if(_.meta={id:p,label:f[p].label},o.tokens.push(_),f[p].tokens){l=[];let w=new o.Token("paragraph_open","p",1);w.block=!0,l.push(w);let D=new o.Token("inline","",0);D.children=f[p].tokens,D.content=f[p].content,l.push(D);let A=new o.Token("paragraph_close","p",-1);A.block=!0,l.push(A)}else f[p].label&&(l=m[`:${f[p].label}`]);l&&(o.tokens=o.tokens.concat(l));let v;o.tokens[o.tokens.length-1].type==="paragraph_close"?v=o.tokens.pop():v=null;let x=f[p].count>0?f[p].count:1;for(let w=0;w<x;w++){let D=new o.Token("footnote_anchor","",0);D.meta={id:p,subId:w,label:f[p].label},o.tokens.push(D)}v&&o.tokens.push(v),o.tokens.push(new o.Token("footnote_close","",-1))}o.tokens.push(new o.Token("footnote_block_close","",-1))}e.block.ruler.before("reference","footnote_def",r,{alt:["paragraph","reference"]}),e.inline.ruler.after("image","footnote_inline",i),e.inline.ruler.after("footnote_inline","footnote_ref",a),e.core.ruler.after("inline","footnote_tail",s)}function Uu(e,t){this.v=e,this.k=t}function Sa(e,t){(t==null||t>e.length)&&(t=e.length);for(var n=0,r=Array(t);n<t;n++)r[n]=e[n];return r}function $u(e,t){var n=e==null?null:typeof Symbol<"u"&&e[Symbol.iterator]||e["@@iterator"];if(Array.isArray(e)&&(n==null||n===(typeof Symbol<"u"&&[][Symbol.iterator])||n===[]["@@iterator"]))return e;if(n!=null){var r,i,a,s,o=[],l=!0,c=!1;try{if(a=(n=n.call(e)).next,t===0){if(Object(n)!==n)return;l=!1}else for(;!(l=(r=a.call(n)).done)&&(o.push(r.value),o.length!==t);l=!0);}catch(h){c=!0,i=h}finally{try{if(!l&&n.return!=null&&(s=n.return(),Object(s)!==s))return}finally{if(c)throw i}}return o}}function qu(){throw new TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function Ju(e,t){return $u(e,t)||Wu(e,t)||qu()}function Wu(e,t){if(e){if(typeof e=="string")return Sa(e,t);var n={}.toString.call(e).slice(8,-1);return n==="Object"&&e.constructor&&(n=e.constructor.name),n==="Map"||n==="Set"?Array.from(e):n==="Arguments"||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)?Sa(e,t):void 0}}function Rr(e){var t,n;function r(a,s){try{var o=e[a](s),l=o.value,c=l instanceof Uu;Promise.resolve(c?l.v:l).then(function(h){if(c){var d=a==="return"&&l.k?a:"next";if(!l.k||h.done)return r(d,h);h=e[d](h).value}i(!!o.done,h)},function(h){r("throw",h)})}catch(h){i(2,h)}}function i(a,s){a===2?t.reject(s):t.resolve({value:s,done:a}),(t=t.next)?r(t.key,t.arg):n=null}this._invoke=function(a,s){return new Promise(function(o,l){var c={key:a,arg:s,resolve:o,reject:l,next:null};n?n=n.next=c:(t=n=c,r(a,s))})},typeof e.return!="function"&&(this.return=void 0)}Rr.prototype[typeof Symbol=="function"&&Symbol.asyncIterator||"@@asyncIterator"]=function(){return this},Rr.prototype.next=function(e){return this._invoke("next",e)},Rr.prototype.throw=function(e){return this._invoke("throw",e)},Rr.prototype.return=function(e){return this._invoke("return",e)};var Do=Object.entries,Zu=Object.keys,Oa=Object.setPrototypeOf,Ku=Object.isFrozen,So=Object.getPrototypeOf,Oo=Object.getOwnPropertyDescriptor,it=Object.freeze,Ye=Object.seal,cn=Object.create,Fo=typeof Reflect<"u"&&Reflect,Fr=Fo.apply,Fi=Fo.construct;it||(it=function(e){return e});Ye||(Ye=function(e){return e});Fr||(Fr=function(e,t){for(var n=arguments.length,r=new Array(n>2?n-2:0),i=2;i<n;i++)r[i-2]=arguments[i];return e.apply(t,r)});Fi||(Fi=function(e){for(var t=arguments.length,n=new Array(t>1?t-1:0),r=1;r<t;r++)n[r-1]=arguments[r];return new e(...n)});var vt=Pe(Array.prototype.forEach),Hu=Pe(Array.prototype.lastIndexOf),Fa=Pe(Array.prototype.pop),nr=Pe(Array.prototype.push),Ta=Pe(Array.prototype.slice),Yu=Pe(Array.prototype.splice),Ln=Array.isArray,bi=Ii(Set),yi=Pe(Set.prototype.add),rr=Pe(Set.prototype.has),Gu=Pe(Set.prototype.delete),Xu=Ii(Map),Ma=Pe(Map.prototype.get),Na=Pe(Map.prototype.set),Ht=Pe(String.prototype.toLowerCase),_i=Pe(String.prototype.toString),Vu=Pe(String.prototype.match),ir=Pe(String.prototype.replace),ki=Pe(String.prototype.indexOf),Qu=Pe(String.prototype.trim),ed=Pe(Number.prototype.toString),td=Pe(Boolean.prototype.toString),Ia=typeof BigInt>"u"?null:Pe(BigInt.prototype.toString),La=typeof Symbol>"u"?null:Pe(Symbol.prototype.toString),yt=Pe(Object.prototype.hasOwnProperty),ar=Pe(Object.prototype.toString),nd=RegExp.prototype.test,Qe=function(e,t){return e instanceof RegExp&&(e.lastIndex=0),Fr(nd,e,[t])},Pt=Ii(TypeError);function Pe(e){return function(t){for(var n=arguments.length,r=new Array(n>1?n-1:0),i=1;i<n;i++)r[i-1]=arguments[i];return Fr(e,t,r)}}function Ii(e){return function(){for(var t=arguments.length,n=new Array(t),r=0;r<t;r++)n[r]=arguments[r];return Fi(e,n)}}function Ee(e,t){let n=arguments.length>2&&arguments[2]!==void 0?arguments[2]:Ht;if(Oa&&Oa(e,null),!Ln(t))return e;let r=t.length;for(;r--;){let i=t[r];if(typeof i=="string"){let a=n(i);a!==i&&(Ku(t)||(t[r]=a),i=a)}e[i]=!0}return e}function rd(e){for(let t=0;t<e.length;t++)yt(e,t)||(e[t]=null);return e}function Tr(e){let t=cn(null);for(let r of Do(e)){var n=Ju(r,2);let i=n[0],a=n[1];yt(e,i)&&(Ln(a)?t[i]=rd(a):a&&typeof a=="object"&&a.constructor===Object?t[i]=Tr(a):t[i]=a)}return t}function or(e){let t=cn(null),n=Zu(e),r=n.length;for(;r--;)t[n[r]]=e[n[r]];return t}function id(e){switch(typeof e){case"string":return e;case"number":return ed(e);case"boolean":return td(e);case"bigint":return Ia?Ia(e):"0";case"symbol":return La?La(e):"Symbol()";case"undefined":return ar(e);case"function":case"object":{if(e===null)return ar(e);let t=e,n=Ot(t,"toString");if(typeof n=="function"){let r=n(t);return typeof r=="string"?r:ar(r)}return ar(e)}default:return ar(e)}}function Ot(e,t){for(;e!==null;){let r=Oo(e,t);if(r){if(r.get)return Pe(r.get);if(typeof r.value=="function")return Pe(r.value)}e=So(e)}function n(){return null}return n}function ad(e,t){for(;e!==null;){let n=Oo(e,t);if(n)return n.get?Pe(n.get):null;e=So(e)}return null}function od(e){if(!e)return!1;try{return Qe(e,""),!0}catch{return!1}}var ja=it(["a","abbr","acronym","address","area","article","aside","audio","b","bdi","bdo","big","blink","blockquote","body","br","button","canvas","caption","center","cite","code","col","colgroup","content","data","datalist","dd","decorator","del","details","dfn","dialog","dir","div","dl","dt","element","em","fieldset","figcaption","figure","font","footer","form","h1","h2","h3","h4","h5","h6","head","header","hgroup","hr","html","i","img","input","ins","kbd","label","legend","li","main","map","mark","marquee","menu","menuitem","meter","nav","nobr","ol","optgroup","option","output","p","picture","pre","progress","q","rp","rt","ruby","s","samp","search","section","select","shadow","slot","small","source","spacer","span","strike","strong","style","sub","summary","sup","table","tbody","td","template","textarea","tfoot","th","thead","time","tr","track","tt","u","ul","var","video","wbr"]),xi=it(["svg","a","altglyph","altglyphdef","altglyphitem","animatecolor","animatemotion","animatetransform","circle","clippath","defs","desc","ellipse","filter","font","g","glyph","glyphref","hkern","image","line","lineargradient","marker","mask","metadata","mpath","path","pattern","polygon","polyline","radialgradient","rect","stop","style","switch","symbol","text","textpath","title","tref","tspan","view","vkern"]),vi=it(["feBlend","feColorMatrix","feComponentTransfer","feComposite","feConvolveMatrix","feDiffuseLighting","feDisplacementMap","feDistantLight","feDropShadow","feFlood","feFuncA","feFuncB","feFuncG","feFuncR","feGaussianBlur","feImage","feMerge","feMergeNode","feMorphology","feOffset","fePointLight","feSpecularLighting","feSpotLight","feTile","feTurbulence"]),sd=it(["animate","color-profile","cursor","discard","font-face","font-face-format","font-face-name","font-face-src","font-face-uri","foreignobject","hatch","hatchpath","mesh","meshgradient","meshpatch","meshrow","missing-glyph","script","set","solidcolor","unknown","use"]),wi=it(["math","menclose","merror","mfenced","mfrac","mglyph","mi","mlabeledtr","mmultiscripts","mn","mo","mover","mpadded","mphantom","mroot","mrow","ms","mspace","msqrt","mstyle","msub","msup","msubsup","mtable","mtd","mtext","mtr","munder","munderover","mprescripts"]),ld=it(["maction","maligngroup","malignmark","mlongdiv","mscarries","mscarry","msgroup","mstack","msline","msrow","semantics","annotation","annotation-xml","mprescripts","none"]),Ba=it(["#text"]),za=it(["accept","action","align","alt","autocapitalize","autocomplete","autopictureinpicture","autoplay","background","bgcolor","border","capture","cellpadding","cellspacing","checked","cite","class","clear","color","cols","colspan","command","commandfor","controls","controlslist","coords","crossorigin","datetime","decoding","default","dir","disabled","disablepictureinpicture","disableremoteplayback","download","draggable","enctype","enterkeyhint","exportparts","face","for","headers","height","hidden","high","href","hreflang","id","inert","inputmode","integrity","ismap","kind","label","lang","list","loading","loop","low","max","maxlength","media","method","min","minlength","multiple","muted","name","nonce","noshade","novalidate","nowrap","open","optimum","part","pattern","placeholder","playsinline","popover","popovertarget","popovertargetaction","poster","preload","pubdate","radiogroup","readonly","rel","required","rev","reversed","role","rows","rowspan","spellcheck","scope","selected","shape","size","sizes","slot","span","srclang","start","src","srcset","step","style","summary","tabindex","title","translate","type","usemap","valign","value","width","wrap","xmlns"]),Ei=it(["accent-height","accumulate","additive","alignment-baseline","amplitude","ascent","attributename","attributetype","azimuth","basefrequency","baseline-shift","begin","bias","by","class","clip","clippathunits","clip-path","clip-rule","color","color-interpolation","color-interpolation-filters","color-profile","color-rendering","cx","cy","d","dx","dy","diffuseconstant","direction","display","divisor","dominant-baseline","dur","edgemode","elevation","end","exponent","fill","fill-opacity","fill-rule","filter","filterunits","flood-color","flood-opacity","font-family","font-size","font-size-adjust","font-stretch","font-style","font-variant","font-weight","fx","fy","g1","g2","glyph-name","glyphref","gradientunits","gradienttransform","height","href","id","image-rendering","in","in2","intercept","k","k1","k2","k3","k4","kerning","keypoints","keysplines","keytimes","lang","lengthadjust","letter-spacing","kernelmatrix","kernelunitlength","lighting-color","local","marker-end","marker-mid","marker-start","markerheight","markerunits","markerwidth","maskcontentunits","maskunits","max","mask","mask-type","media","method","mode","min","name","numoctaves","offset","operator","opacity","order","orient","orientation","origin","overflow","paint-order","path","pathlength","patterncontentunits","patterntransform","patternunits","pointer-events","points","preservealpha","preserveaspectratio","primitiveunits","r","rx","ry","radius","refx","refy","repeatcount","repeatdur","restart","result","rotate","scale","seed","shape-rendering","slope","specularconstant","specularexponent","spreadmethod","startoffset","stddeviation","stitchtiles","stop-color","stop-opacity","stroke-dasharray","stroke-dashoffset","stroke-linecap","stroke-linejoin","stroke-miterlimit","stroke-opacity","stroke","stroke-width","style","surfacescale","systemlanguage","tabindex","tablevalues","targetx","targety","transform","transform-origin","text-anchor","text-decoration","text-orientation","text-rendering","textlength","type","u1","u2","unicode","values","vector-effect","viewbox","visibility","version","vert-adv-y","vert-origin-x","vert-origin-y","width","word-spacing","wrap","writing-mode","xchannelselector","ychannelselector","x","x1","x2","xmlns","y","y1","y2","z","zoomandpan"]),Pa=it(["accent","accentunder","align","bevelled","close","columnalign","columnlines","columnspacing","columnspan","denomalign","depth","dir","display","displaystyle","encoding","fence","frame","height","href","id","largeop","length","linethickness","lquote","lspace","mathbackground","mathcolor","mathsize","mathvariant","maxsize","minsize","movablelimits","notation","numalign","open","rowalign","rowlines","rowspacing","rowspan","rspace","rquote","scriptlevel","scriptminsize","scriptsizemultiplier","selection","separator","separators","stretchy","subscriptshift","supscriptshift","symmetric","voffset","width","xmlns"]),Dr=it(["xlink:href","xml:id","xlink:title","xml:space","xmlns:xlink"]),cd=Ye(/{{[\w\W]*|^[\w\W]*}}/g),ud=Ye(/<%[\w\W]*|^[\w\W]*%>/g),dd=Ye(/\${[\w\W]*/g),Ua=Ye(/{{|}}|\${|<%|%>/),hd=Ye(/[^\t\n\f\r ]/),$a=Ye(/\u0000/g),pd=Ye(/^data-[\-\w.\u00B7-\uFFFF]+$/),fd=Ye(/^aria-[\-\w]+$/),qa=Ye(/^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i),md=Ye(/^(?:\w+script|data):/i),gd=Ye(/[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g),bd=Ye(/^html$/i),yd=Ye(/^[a-z][.\w]*(-[.\w]+)+$/i),Ai=Ye(/<[/\w!]/g),_d=Ye(/<[/\w]/g),kd=Ye(/<[/\w]|^-?>|--!?>|<!-$/g),xd=Ye(/<\/no(script|embed|frames)/i),Ja=Ye(/\/>/i),vd=Ye(/((--!?|])>)|<\/(style|script|title|xmp|textarea|noscript|iframe|noembed|noframes)/i),wd=Ye(/^[\r\n\t ]+/),Be={element:1,text:3,processingInstruction:7,comment:8,document:9,documentFragment:11},Ed=it(Ee({},["style","script","xmp","iframe","noembed","noframes","plaintext","noscript"])),Ad=it(Ee({},["textarea","title"])),Cd=it(Ee({},["area","base","basefont","bgsound","br","col","embed","frame","hr","img","input","keygen","link","meta","param","source","track","wbr"])),Rd=function(){return typeof window>"u"?null:window},Dd=function(e,t){if(typeof e!="object"||typeof e.createPolicy!="function")return null;let n=null,r="data-tt-policy-suffix";t&&t.hasAttribute(r)&&(n=t.getAttribute(r));let i="dompurify"+(n?"#"+n:"");try{return e.createPolicy(i,{createHTML(a){return a},createScriptURL(a){return a}})}catch{return console.warn("TrustedTypes policy "+i+" could not be created."),null}},Wa=function(){return{afterSanitizeAttributes:[],afterSanitizeElements:[],afterSanitizeShadowDOM:[],beforeSanitizeAttributes:[],beforeSanitizeElements:[],beforeSanitizeShadowDOM:[],uponSanitizeAttribute:[],uponSanitizeElement:[],uponSanitizeShadowNode:[]}},sn=function(e,t,n,r){return yt(e,t)&&Ln(e[t])?Ee(r.base?or(r.base):{},e[t],r.transform):n},Ci=function(e,t,n){let r=yt(e,t)?e[t]:void 0;return r&&typeof r=="object"?Tr(r):n};function To(){let e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:Rd(),t=u=>To(u);if(t.version="3.5.1",t.removed=[],!e||!e.document||e.document.nodeType!==Be.document||!e.Element)return t.isSupported=!1,t;let n=e.document,r=n,i=r.currentScript,a=e.HTMLTemplateElement,s=e.Node,o=e.Element,l=e.NodeFilter,c=e.DOMParser,h=e.MutationObserver,d=e.trustedTypes,m=o.prototype,f=Ot(m,"remove"),p=Ot(m,"removeChild"),E=Ot(m,"removeAttributeNode"),_=Ot(m,"nextSibling"),v=Ot(m,"childNodes"),x=Ot(m,"parentNode"),w=Ot(m,"shadowRoot"),D=Ot(m,"attributes"),A=s&&s.prototype?Ot(s.prototype,"nodeType"):null,C=s&&s.prototype?Ot(s.prototype,"nodeName"):null,T=s&&s.prototype?Ot(s.prototype,"ownerDocument"):null,y=function(u){return A?A(u):u.nodeType},b=function(u){return C?C(u):u.nodeName},S=ad(m,"namespaceURI"),L=function(u){return S?S(u):u.namespaceURI},P=function(u){return y(u)===Be.element?D(u):null};if(typeof a=="function"){let u=n.createElement("template");u.content&&u.content.ownerDocument&&(n=u.content.ownerDocument)}let K,be="",De,Fe=!1,oe=0,Ce=function(){if(oe>0)throw Pt('A configured TRUSTED_TYPES_POLICY callback (createHTML or createScriptURL) must not call DOMPurify.sanitize, as that causes infinite recursion. Do not pass a policy whose callbacks wrap DOMPurify as TRUSTED_TYPES_POLICY; see the "DOMPurify and Trusted Types" section of the README.')},Y=function(u){Ce(),oe++;try{return K.createHTML(u)}finally{oe--}},ve=function(u){return K&&fn?Y(u):u},se=function(u){Ce(),oe++;try{return K.createScriptURL(u)}finally{oe--}},de=function(){return Fe||(De=Dd(d,i),Fe=!0),De},Z=n,Ue=Z.implementation,Re=Z.createNodeIterator,Te=Z.createDocumentFragment,et=Z.getElementsByTagName,ye=r.importNode,H=Wa();t.isSupported=typeof Do=="function"&&typeof x=="function"&&Ue&&Ue.createHTMLDocument!==void 0;let Me=cd,ne=ud,xe=dd,Ge=pd,Se=fd,re=md,ue=gd,N=yd,B=qa,M=null,G=Ee({},[...ja,...xi,...vi,...wi,...Ba]),U=null,ie=Ee({},[...za,...Ei,...Pa,...Dr]),_e=null,le=null,Le=null,ge=Object.seal(cn(null,{tagCheck:{writable:!0,configurable:!1,enumerable:!0,value:null},attributeCheck:{writable:!0,configurable:!1,enumerable:!0,value:null}})),Ke=!0,Je=!0,wt=!1,Et=!0,lt=!1,tt=!0,kt=!1,Wt=!1,En=null,pn=null,Un=!1,Xt=!1,An=!1,fn=!1,$n=!0,qn=!1,mr="user-content-",Cn=!0,It=!1,g=null,I=null,q=!1,he=null,We=Ee({},["annotation-xml","audio","colgroup","desc","foreignobject","head","iframe","math","mi","mn","mo","ms","mtext","noembed","noframes","noscript","plaintext","script","selectedcontent","style","svg","template","thead","title","video","xmp"]),Ze=null,X=Ee({},["audio","video","img","source","image","track"]),J=null,ce=Ee({},["alt","class","for","id","label","name","pattern","placeholder","role","summary","title","value","style","xmlns"]),He="http://www.w3.org/1998/Math/MathML",$e="http://www.w3.org/2000/svg",ht="http://www.w3.org/1999/xhtml",Lt=ht,mn=!1,gr=null,Jn=Ee({},[He,$e,ht],_i),Kr=it(Ee({},["mi","mo","mn","ms","mtext"])),Wn=null,Hr=it(Ee({},["annotation-xml"])),Rn=null,Dn=it(cn(null)),Yr=Ee({},["title","style","font","a","script"]),Vt=null,Gr=["application/xhtml+xml","text/html"],jt="text/html",qe=null,Qt=null,Sn=null,Xr=n.createElement("form"),br=function(u){return u instanceof RegExp||u instanceof Function},Zt=function(){let u=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};(!u||typeof u!="object")&&(u={}),u=Tr(u),Vt=Gr.indexOf(u.PARSER_MEDIA_TYPE)===-1?jt:u.PARSER_MEDIA_TYPE,qe=Vt==="application/xhtml+xml"?_i:Ht,M=sn(u,"ALLOWED_TAGS",G,{transform:qe}),U=sn(u,"ALLOWED_ATTR",ie,{transform:qe}),gr=sn(u,"ALLOWED_NAMESPACES",Jn,{transform:_i}),J=sn(u,"ADD_URI_SAFE_ATTR",ce,{transform:qe,base:ce}),Ze=sn(u,"ADD_DATA_URI_TAGS",X,{transform:qe,base:X}),he=sn(u,"FORBID_CONTENTS",We,{transform:qe}),le=sn(u,"FORBID_TAGS",cn(null),{transform:qe}),Le=sn(u,"FORBID_ATTR",cn(null),{transform:qe}),q=yt(u,"USE_PROFILES")?u.USE_PROFILES&&typeof u.USE_PROFILES=="object"?Tr(u.USE_PROFILES):u.USE_PROFILES:!1,Ke=u.ALLOW_ARIA_ATTR!==!1,Je=u.ALLOW_DATA_ATTR!==!1,wt=u.ALLOW_UNKNOWN_PROTOCOLS||!1,Et=u.ALLOW_SELF_CLOSE_IN_ATTR!==!1,lt=u.SAFE_FOR_TEMPLATES||!1,tt=u.SAFE_FOR_XML!==!1,kt=u.WHOLE_DOCUMENT||!1,Xt=u.RETURN_DOM||!1,An=u.RETURN_DOM_FRAGMENT||!1,fn=u.RETURN_TRUSTED_TYPE||!1,Un=u.FORCE_BODY||!1,$n=u.SANITIZE_DOM!==!1,qn=u.SANITIZE_NAMED_PROPS||!1,Cn=u.KEEP_CONTENT!==!1,It=u.IN_PLACE||!1,B=od(u.ALLOWED_URI_REGEXP)?u.ALLOWED_URI_REGEXP:qa,Lt=typeof u.NAMESPACE=="string"?u.NAMESPACE:ht,Wn=Ci(u,"MATHML_TEXT_INTEGRATION_POINTS",Kr),Rn=Ci(u,"HTML_INTEGRATION_POINTS",Hr);let k=Ci(u,"CUSTOM_ELEMENT_HANDLING",Dn);if(_e=cn(null),yt(k,"tagNameCheck")&&br(k.tagNameCheck)&&(_e.tagNameCheck=k.tagNameCheck),yt(k,"attributeNameCheck")&&br(k.attributeNameCheck)&&(_e.attributeNameCheck=k.attributeNameCheck),yt(k,"allowCustomizedBuiltInElements")&&typeof k.allowCustomizedBuiltInElements=="boolean"&&(_e.allowCustomizedBuiltInElements=k.allowCustomizedBuiltInElements),Ye(_e),lt&&(Je=!1),An&&(Xt=!0),q&&((yt(u,"ALLOWED_TAGS")||yt(u,"ALLOWED_ATTR"))&&typeof console<"u"&&typeof console.warn=="function"&&console.warn("DOMPurify: USE_PROFILES overrides ALLOWED_TAGS and ALLOWED_ATTR. Do not use these options together."),M=Ee({},Ba),U=cn(null),q.html===!0&&(Ee(M,ja),Ee(U,za)),q.svg===!0&&(Ee(M,xi),Ee(U,Ei),Ee(U,Dr)),q.svgFilters===!0&&(Ee(M,vi),Ee(U,Ei),Ee(U,Dr)),q.mathMl===!0&&(Ee(M,wi),Ee(U,Pa),Ee(U,Dr))),ge.tagCheck=null,ge.attributeCheck=null,yt(u,"ADD_TAGS")&&(typeof u.ADD_TAGS=="function"?ge.tagCheck=u.ADD_TAGS:Ln(u.ADD_TAGS)&&(M===G&&(M=or(M)),Ee(M,u.ADD_TAGS,qe))),yt(u,"ADD_ATTR")&&(typeof u.ADD_ATTR=="function"?ge.attributeCheck=u.ADD_ATTR:Ln(u.ADD_ATTR)&&(U===ie&&(U=or(U)),Ee(U,u.ADD_ATTR,qe))),yt(u,"ADD_FORBID_CONTENTS")&&Ln(u.ADD_FORBID_CONTENTS)&&(he===We&&(he=or(he)),Ee(he,u.ADD_FORBID_CONTENTS,qe)),Cn&&(M["#text"]=!0),kt&&Ee(M,["html","head","body"]),M.table&&(M.tbody=!0,delete le.tbody),u.TRUSTED_TYPES_POLICY){if(typeof u.TRUSTED_TYPES_POLICY.createHTML!="function")throw Pt('TRUSTED_TYPES_POLICY configuration option must provide a "createHTML" hook.');if(typeof u.TRUSTED_TYPES_POLICY.createScriptURL!="function")throw Pt('TRUSTED_TYPES_POLICY configuration option must provide a "createScriptURL" hook.');let R=K;K=u.TRUSTED_TYPES_POLICY;try{be=Y("")}catch(F){throw K=R,F}}else u.TRUSTED_TYPES_POLICY===null?(K=void 0,be=""):(K===void 0&&(K=de()),K&&typeof be=="string"&&(be=Y("")));Qt=it(u)},yr=Ee({},[...xi,...vi,...sd]),z=Ee({},[...wi,...ld]),ee=function(u,k,R){return k===ht?u==="svg":k===He?u==="svg"&&(R==="annotation-xml"||Wn[R]):!!yr[u]},ke=function(u,k,R){return k===ht?u==="math":k===$e?u==="math"&&Rn[R]:!!z[u]},Ne=function(u,k,R){return k===$e&&!Rn[R]||k===He&&!Wn[R]?!1:!z[u]&&(Yr[u]||!yr[u])},Xe=function(u){let k=L(u),R=Ht(b(u)),F=x(u),W=Lt,te="template";return F&&y(F)===Be.element&&(W=L(F),te=Ht(b(F))),gr[k]?k===$e?ee(R,W,te):k===He?ke(R,W,te):k===ht?Ne(R,W,te):Vt==="application/xhtml+xml":!1},ct=function(u){nr(t.removed,{element:u}),pe(u);try{x(u).removeChild(u)}catch{if(f(u),!x(u))throw Pt("a node selected for removal could not be detached from its tree and cannot be safely returned; refusing to sanitize in place")}},Tt=function(u,k,R){try{E(u,k)}catch{try{u.removeAttribute(R)}catch{}}},On=function(u){en(u);let k=v(u);k&&vt(Ta(k),R=>{try{p(u,R)}catch{}}),y(u)===Be.element&&At(u,!1)},nt=function(u,k,R){if(!R)try{R=k.getAttributeNode(u)}catch{R=null}if(nr(t.removed,{attribute:R||null,from:k}),R)Tt(k,R,u);else try{k.removeAttribute(u)}catch{}if(u==="is")if(Xt||An)try{ct(k)}catch{}else try{k.setAttribute(u,"")}catch{}},At=function(u,k){let R=D(u);if(R)for(let F=R.length-1;F>=0;--F){let W=R[F],te=W&&W.name;typeof te=="string"&&!(k&&U[qe(te)])&&Tt(u,W,te)}},Fn=function(u,k){let R=arguments.length>2&&arguments[2]!==void 0?arguments[2]:!1,F=[u];for(;F.length>0;){let W=F.pop();if(k(W)===!1)continue;if(R&&y(W)===Be.element){let ae=w(W);gt(ae)&&F.push(ae)}let te=v(W);if(te)for(let ae=te.length-1;ae>=0;--ae)F.push(te[ae])}},en=function(u){Fn(u,k=>{y(k)===Be.element&&At(k,!0)})},Tn=function(u){let k=[];return Fn(u,R=>{k.push(R)},!0),k},Vr=function(u){let k=null;return h&&vt(u,R=>{y(R)===Be.element&&qe(b(R))==="selectedcontent"&&(k=k||new h(()=>{}),k.observe(R,{childList:!0}))}),k},Qr=function(u){vt(u.takeRecords(),k=>{vt(k.addedNodes,en),vt(k.removedNodes,en)}),u.disconnect()},ei=function(u,k){let R=bi();vt(Tn(u),F=>{y(F)===Be.element&&yi(R,F)}),vt(k,F=>{y(F)===Be.element&&!rr(R,F)&&At(F,!0)})},_r=function(u,k){let R=!1;return vt(t.removed,F=>{F.element&&(R=R||F.element===u,en(F.element))}),ei(u,k),R},tn=function(u,k){On(u),_r(u,k)},Zn=8,Ct=function(u,k){let R=g,F=null,W=()=>(F||(F=bi(),vt(k,te=>{yi(F,te)})),F);for(let te=0;;te++){let ae=Tn(u),je=[u],nn=!1;if(vt(ae,Bt=>{y(Bt)===Be.documentFragment?nr(je,Bt):!nn&&!rr(R,Bt)&&(nn=rr(W(),Bt))}),!nn)return;if(te>=Zn)throw Pt("the tree kept changing during in-place sanitization; refusing to return it");vt(je,(Bt,zt)=>{ti(Bt,zt>0,u,W())})}},ti=function(u,k,R,F){let W=Kt(u),te;for(;te=W.nextNode();)!rr(F,te)||rr(g,te)||(k&&Dt(H.uponSanitizeShadowNode,te,null),ni(te,R))},Kn=function(u){if(!g)return;yi(g,u);let k=Ma(I,u);if(k!==void 0){if(k>=Zn)throw Pt("the tree kept changing during in-place sanitization; refusing to return it");Na(I,u,k+1)}},pe=function(u){g&&(Gu(g,u),Ma(I,u)===void 0&&Na(I,u,0))},Hn=function(u,k){return tt?u==="patchsrc"?!0:u==="for"&&k!=="label"&&k!=="output":!1},at=function(u){tt&&Fn(u,k=>{let R=y(k);if(R===Be.processingInstruction||R===Be.comment&&Qe(_d,k.data)){try{f(k)}catch{}return!1}if(R===Be.element){let F=k,W=qe(b(k));try{F.hasAttribute&&F.hasAttribute("patchsrc")&&F.removeAttribute("patchsrc"),F.hasAttribute&&F.hasAttribute("for")&&Hn("for",W)&&F.removeAttribute("for")}catch{}}return!0})},Oe=function(u){let k=null,R=null;if(Un)u="<remove></remove>"+u;else{let te=Vu(u,wd);R=te&&te[0]}Vt==="application/xhtml+xml"&&Lt===ht&&(u='<html xmlns="http://www.w3.org/1999/xhtml"><head></head><body>'+u+"</body></html>");let F=K?Y(u):u;if(Lt===ht)try{k=new c().parseFromString(F,Vt)}catch{}if(!k||!k.documentElement){k=Ue.createDocument(Lt,"template",null);try{k.documentElement.innerHTML=mn?be:F}catch{}}let W=k.body||k.documentElement;return u&&R&&W.insertBefore(n.createTextNode(R),W.childNodes[0]||null),Lt===ht?et.call(k,kt?"html":"body")[0]:kt?k.documentElement:W},Kt=function(u){let k=arguments.length>1&&arguments[1]!==void 0?arguments[1]:!1,R=T?T(u):u.ownerDocument;return Re.call(R||u,u,(k?0:l.SHOW_ELEMENT)|l.SHOW_COMMENT|l.SHOW_TEXT|l.SHOW_PROCESSING_INSTRUCTION|l.SHOW_CDATA_SECTION,null)},Rt=function(u){return u=ir(u,Me," "),u=ir(u,ne," "),u=ir(u,xe," "),u},gn=function(u){var k;me(u);let R=(k=u.querySelectorAll)===null||k===void 0?void 0:k.call(u,"template");R&&vt(R,F=>{gt(F.content)&&gn(F.content)})},Yn="table,tbody,thead,tfoot,tr,colgroup",$=Ee({},["caption","colgroup","col","thead","tbody","tfoot","tr","td","th","style","script","template"]),Q=function(u){var k;if(Vt==="application/xhtml+xml")return;let R=(k=u.querySelectorAll)===null||k===void 0?void 0:k.call(u,Yn);!R||R.length===0||vt(R,F=>{vt(Ta(v(F)),W=>{let te=y(W);if(!(te===Be.text?Qe(hd,W.data):te===Be.element&&!$[Ht(b(W))]))return;let ae=F;for(;ae&&Ht(b(ae))!=="table";)ae=ae===u?null:x(ae);let je=ae&&ae!==u?x(ae):null;if(je)try{je.insertBefore(W,ae)}catch{}})})},me=function(u){Q(u),u.normalize();let k=Kt(u,!0),R=null,F=k.nextNode();for(;F;){let W=F.data;if(Qe($a,W)&&(W=ir(W,$a,""),F.data=W),Qe(Ua,W)&&(W=Rt(W),F.data=W),W&&y(F)===Be.text){if(R){let te=R.data,ae=te[te.length-1]+W[0];Qe(Ua,ae)&&(R.data=Rt(te+W[0]))}R=F}F=k.nextNode()}},we=function(u){let k=C?C(u):null;return typeof k!="string"||qe(k)!=="form"?!1:typeof u.nodeName!="string"||typeof u.textContent!="string"||typeof u.removeChild!="function"||u.attributes!==D(u)||typeof u.removeAttribute!="function"||typeof u.removeAttributeNode!="function"||typeof u.getAttributeNode!="function"||typeof u.setAttribute!="function"||typeof u.namespaceURI!="string"||typeof u.insertBefore!="function"||typeof u.hasChildNodes!="function"||u.nodeType!==A(u)||u.childNodes!==v(u)},ot=function(u){if(!A||typeof u!="object"||u===null)return null;try{let k=A(u);return typeof k=="number"?k:null}catch{return null}},gt=function(u){return ot(u)===Be.documentFragment},bn=function(u){return ot(u)!==null};function Dt(u,k,R){u.length!==0&&vt(u,F=>{F.call(t,k,R,Qt)})}let xs=function(u,k){let R=!!Cd[k],F=!!Ed[k];return!R&&!F&&!Ad[k]||L(u)!==ht?!1:R?u.hasChildNodes():bn(u.firstElementChild)?!0:F&&typeof u.textContent=="string"&&Qe(Ai,u.textContent)},vs=function(u,k,R,F){return!!(tt&&R===Be.element&&!(k==="body"&&x(u)===F)&&u.hasChildNodes()&&!bn(u.firstElementChild)&&Qe(Ai,u.textContent)&&Qe(Ai,u.innerHTML)||tt&&R===Be.element&&xs(u,k)||R===Be.processingInstruction||tt&&R===Be.comment&&Qe(kd,u.data))},kr=function(u,k){if(u instanceof RegExp)return Qe(u,k);if(u instanceof Function){for(var R=arguments.length,F=new Array(R>2?R-2:0),W=2;W<R;W++)F[W-2]=arguments[W];return!!u(k,...F)}return!1},ws=function(u,k,R){if(!le[k]&&Gi(k)&&kr(_e.tagNameCheck,k))return!1;if(Cn&&!he[k]&&!he[Ht(k)]){let F=x(u),W=v(u);if(W&&F&&u!==R){let te=W.length;for(let ae=te-1;ae>=0;--ae)F.insertBefore(W[ae],_(u))}}return ct(u),!0},Hi=function(u,k,R,F){return u.length===0?k:k===R||k===F?or(k):k},Gn=function(u,k){return u===k||x(u)!==null?!1:(It&&en(u),pe(u),!0)},Es=function(u,k){if(Kn(u),Dt(H.beforeSanitizeElements,u,null),Gn(u,k))return!0;if(we(u))return ct(u),!0;let R=qe(b(u)),F=y(u);if(M=Hi(H.uponSanitizeElement,M,G,En),Dt(H.uponSanitizeElement,u,{tagName:R,allowedTags:M}),Gn(u,k))return!0;if(vs(u,R,F,k))return ct(u),!0;if((le[R]||!(ge.tagCheck instanceof Function&&ge.tagCheck(R))&&!M[R])&&ws(u,R,k))return!0;if(F===Be.element&&!Xe(u)||(R==="noscript"||R==="noembed"||R==="noframes")&&Qe(xd,u.innerHTML))return ct(u),!0;if(lt&&F===Be.text){let W=u.textContent,te=Rt(W);W!==te&&(nr(t.removed,{element:u.cloneNode()}),u.textContent=te)}return Dt(H.afterSanitizeElements,u,null),Gn(u,k)},Yi=function(u,k,R){if(Le[k]||Hn(k,u)||$n&&(k==="id"||k==="name")&&(R in n||R in Xr))return!1;let F=U[k]||ge.attributeCheck instanceof Function&&ge.attributeCheck(k,u);if(Je&&Qe(Ge,k)||Ke&&Qe(Se,k))return!0;if(!F)return Gi(u)&&kr(_e.tagNameCheck,u)&&kr(_e.attributeNameCheck,k,u)||k==="is"&&_e.allowCustomizedBuiltInElements&&kr(_e.tagNameCheck,R);if(J[k])return!0;let W=ir(R,ue,"");return Qe(B,W)||(k==="src"||k==="xlink:href"||k==="href")&&u!=="script"&&ki(R,"data:")===0&&Ze[u]||wt&&!Qe(re,W)?!0:!R},As=Ee({},["annotation-xml","color-profile","font-face","font-face-format","font-face-name","font-face-src","font-face-uri","missing-glyph"]),Gi=function(u){return!As[Ht(u)]&&Qe(N,u)},Cs=function(u,k,R,F){if(K&&typeof d=="object"&&typeof d.getAttributeType=="function"&&!R)switch(d.getAttributeType(u,k)){case"TrustedHTML":return Y(F);case"TrustedScriptURL":return se(F)}return F},Rs=function(u,k,R,F){try{return R?u.setAttributeNS(R,k,F):u.setAttribute(k,F),we(u)?(ct(u),!1):!0}catch{return nt(k,u),!1}},Xi=function(u,k){return tt&&Qe(vd,k)?!0:Ht(u)==="attributename"&&ki(k,"href")!==-1},Ds=function(u,k){if(Dt(H.beforeSanitizeAttributes,u,null),Gn(u,k))return;let R=P(u);if(!R||we(u))return;U=Hi(H.uponSanitizeAttribute,U,ie,pn);let F={attrName:"",attrValue:"",keepAttr:!0,allowedAttributes:U,forceKeepAttr:void 0},W=R.length,te=qe(b(u));for(;W--;){let ae=R[W];if(!ae)continue;let je=ae.name,nn=ae.namespaceURI,Bt=ae.value,zt=qe(je),yn=Bt,ut=je==="value"?yn:Qu(yn),bt=!1;if(F.attrName=zt,F.attrValue=ut,F.keepAttr=!0,F.forceKeepAttr=void 0,Dt(H.uponSanitizeAttribute,u,F),ut=F.attrValue,qn&&(zt==="id"||zt==="name")&&ki(ut,mr)!==0&&(nt(je,u,ae),ut=mr+ut,bt=!0),Xi(je,ut)){nt(je,u,ae);continue}if(!F.forceKeepAttr){if(!F.keepAttr){nt(je,u,ae);continue}if(!Et&&Qe(Ja,ut)){nt(je,u,ae);continue}if(lt&&(ut=Rt(ut)),!Yi(te,zt,ut)){nt(je,u,ae);continue}ut=Cs(te,zt,nn,ut),ut!==yn&&Rs(u,je,nn,ut)&&bt&&Fa(t.removed)}}Dt(H.afterSanitizeAttributes,u,null),Gn(u,k)},ni=function(u,k){Es(u,k),Ds(u,k),gt(u.content)&&ri(u.content)},ri=function(u){let k=null,R=Kt(u);for(Dt(H.beforeSanitizeShadowDOM,u,null);k=R.nextNode();)if(Dt(H.uponSanitizeShadowNode,k,null),ni(k,u),y(k)===Be.element){let F=w(k);gt(F)&&(ii(F),ri(F))}lt&&me(u),Dt(H.afterSanitizeShadowDOM,u,null)},ii=function(u){let k=[{node:u,shadow:null}];for(;k.length>0;){let R=k.pop();if(R.shadow){ri(R.shadow);continue}let F=R.node,W=y(F)===Be.element,te=v(F);if(te)for(let ae=te.length-1;ae>=0;--ae)k.push({node:te[ae],shadow:null});if(W){let ae=C?C(F):null;if(typeof ae=="string"&&qe(ae)==="template"){let je=F.content;gt(je)&&k.push({node:je,shadow:null})}}if(W){let ae=w(F);gt(ae)&&k.push({node:null,shadow:ae},{node:ae,shadow:null})}}},Ss=function(u){let k=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},R=null,F=null,W=null,te=null;if(mn=!u,mn&&(u="<!-->"),typeof u!="string"&&!bn(u)&&(u=id(u),typeof u!="string"))throw Pt("dirty is not a string, aborting");if(!t.isSupported)return u;Wt?(M=En,U=pn):Zt(k),Sn=Qt,t.removed=[];let ae=It&&typeof u!="string"&&bn(u),je=[],nn=g,Bt=I;if(ae){at(u),je=Tn(u);let bt=b(u);if(typeof bt=="string"){let Xn=qe(bt);if(!M[Xn]||le[Xn])throw tn(u,je),Pt("root node is forbidden and cannot be sanitized in-place")}if(we(u))throw tn(u,je),Pt("root node is clobbered and cannot be sanitized in-place");g=bi(),I=Xu()}else if(bn(u)){R=Oe("<!---->");let bt=R.ownerDocument;F=bt.importNode(u,!0);let Xn=F.nodeType===Be.element&&L(F)===ht;Xn&&bt.body&&F.nodeName==="BODY"?(bt.documentElement.replaceChild(F,bt.body),R=F):Xn&&F.nodeName==="HTML"?(bt.replaceChild(F,bt.documentElement),R=F):R.appendChild(F),ii(R)}else{if(!Xt&&!lt&&!kt&&u.indexOf("<")===-1)return ve(u);if(R=Oe(u),!R)return Xt?null:fn?be:""}R&&Un&&ct(R.firstChild);let zt=ae?u:R,yn=null;try{ae&&(yn=Vr(je),ii(u));let bt=Kt(zt);for(;W=bt.nextNode();)ni(W,zt);ae&&Ct(u,je)}catch(bt){throw ae&&tn(u,je),bt}finally{yn&&Qr(yn),g=nn,I=Bt}if(ae){if(_r(u,je))throw Pt("a node selected for removal could not be safely returned; refusing to sanitize in place");return lt&&gn(u),u}if(Xt){if(lt&&gn(R),An)for(te=Te.call(R.ownerDocument);R.firstChild;)te.appendChild(R.firstChild);else te=R;return(U.shadowroot||U.shadowrootmode)&&(te=ye.call(r,te,!0)),te}lt&&me(R);let ut=kt?R.outerHTML:R.innerHTML;return kt&&M["!doctype"]&&R.ownerDocument&&R.ownerDocument.doctype&&R.ownerDocument.doctype.name&&Qe(bd,R.ownerDocument.doctype.name)&&(ut="<!DOCTYPE "+R.ownerDocument.doctype.name+`>
`+ut),ve(ut)};return t.sanitize=function(u){let k=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},R=Sn,F=M,W=U,te=t.removed;Sn=null;try{return Ss(u,k)}finally{Sn=R,R&&(Wt||Zt(R),M=F,U=W,t.removed=te)}},t.setConfig=function(){let u=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};Zt(u),Wt=!0,En=M,pn=U},t.clearConfig=function(){Qt=null,Wt=!1,En=null,pn=null,K=De,be=""},t.isValidAttribute=function(u,k,R){Qt||Zt({});let F=qe(u),W=qe(k);return typeof R=="string"&&(Xi(k,R)||!Et&&Qe(Ja,R))?!1:Yi(F,W,R)},t.addHook=function(u,k){typeof k=="function"&&yt(H,u)&&nr(H[u],k)},t.removeHook=function(u,k){if(yt(H,u)){if(k!==void 0){let R=Hu(H[u],k);return R===-1?void 0:Yu(H[u],R,1)[0]}return Fa(H[u])}},t.removeHooks=function(u){yt(H,u)&&(H[u]=[])},t.removeAllHooks=function(){H=Wa()},t}var Li=To(),Sd=ll(cl(),1),Od=class{add(e,t,n){if(typeof arguments[0]!="string")for(let r in arguments[0])this.add(r,arguments[0][r],arguments[1]);else(Array.isArray(e)?e:[e]).forEach(function(r){this[r]=this[r]||[],t&&this[r][n?"unshift":"push"](t)},this)}run(e,t){this[e]=this[e]||[],this[e].forEach(function(n){n.call(t&&t.context?t.context:t,t)})}},Fd=class{constructor(e){this.jsep=e,this.registered={}}register(...e){e.forEach(t=>{if(typeof t!="object"||!t.name||!t.init)throw new Error("Invalid JSEP plugin format");this.registered[t.name]||(t.init(this.jsep),this.registered[t.name]=t)})}},Ft=class O{static get version(){return"1.6.0"}static toString(){return"JavaScript Expression Parser (JSEP) v"+O.version}static addUnaryOp(t){return O.max_unop_len=Math.max(t.length,O.max_unop_len),O.unary_ops[t]=1,O}static addBinaryOp(t,n,r){return O.max_binop_len=Math.max(t.length,O.max_binop_len),O.binary_ops[t]=n,r?O.right_associative.add(t):O.right_associative.delete(t),O}static addIdentifierChar(t){return O.additional_identifier_chars.add(t),O}static addLiteral(t,n){return O.literals[t]=n,O}static removeUnaryOp(t){return delete O.unary_ops[t],t.length===O.max_unop_len&&(O.max_unop_len=O.getMaxKeyLen(O.unary_ops)),O}static removeAllUnaryOps(){return O.unary_ops={},O.max_unop_len=0,O}static removeIdentifierChar(t){return O.additional_identifier_chars.delete(t),O}static removeBinaryOp(t){return delete O.binary_ops[t],t.length===O.max_binop_len&&(O.max_binop_len=O.getMaxKeyLen(O.binary_ops)),O.right_associative.delete(t),O}static removeAllBinaryOps(){return O.binary_ops={},O.max_binop_len=0,O}static removeLiteral(t){return delete O.literals[t],O}static removeAllLiterals(){return O.literals={},O}get char(){return this.expr.charAt(this.index)}get code(){return this.expr.charCodeAt(this.index)}constructor(t){this.expr=t,this.index=0}static parse(t){return new O(t).parse()}static getMaxKeyLen(t){return Math.max(0,...Object.keys(t).map(n=>n.length))}static isDecimalDigit(t){return t>=48&&t<=57}static binaryPrecedence(t){return O.binary_ops[t]||0}static isIdentifierStart(t){return t>=65&&t<=90||t>=97&&t<=122||t>=128&&!O.binary_ops[String.fromCharCode(t)]||O.additional_identifier_chars.has(String.fromCharCode(t))}static isIdentifierPart(t){return O.isIdentifierStart(t)||O.isDecimalDigit(t)}throwError(t){let n=new Error(t+" at character "+this.index);throw n.index=this.index,n.description=t,n}runHook(t,n){if(O.hooks[t]){let r={context:this,node:n};return O.hooks.run(t,r),r.node}return n}searchHook(t){if(O.hooks[t]){let n={context:this};return O.hooks[t].find(function(r){return r.call(n.context,n),n.node}),n.node}}gobbleSpaces(){let t=this.code;for(;t===O.SPACE_CODE||t===O.TAB_CODE||t===O.LF_CODE||t===O.CR_CODE;)t=this.expr.charCodeAt(++this.index);this.runHook("gobble-spaces")}parse(){this.runHook("before-all");let t=this.gobbleExpressions(),n=t.length===1?t[0]:{type:O.COMPOUND,body:t};return this.runHook("after-all",n)}gobbleExpressions(t){let n=[],r,i;for(;this.index<this.expr.length;)if(r=this.code,r===O.SEMCOL_CODE||r===O.COMMA_CODE)this.index++;else if(i=this.gobbleExpression())n.push(i);else if(this.index<this.expr.length){if(r===t)break;this.throwError('Unexpected "'+this.char+'"')}return n}gobbleExpression(){let t=this.searchHook("gobble-expression")||this.gobbleBinaryExpression();return this.gobbleSpaces(),this.runHook("after-expression",t)}gobbleBinaryOp(){this.gobbleSpaces();let t=this.expr.substr(this.index,O.max_binop_len),n=t.length;for(;n>0;){if(O.binary_ops.hasOwnProperty(t)&&(!O.isIdentifierStart(this.code)||this.index+t.length<this.expr.length&&!O.isIdentifierPart(this.expr.charCodeAt(this.index+t.length))))return this.index+=n,t;t=t.substr(0,--n)}return!1}gobbleBinaryExpression(){let t,n,r,i,a,s,o,l,c;if(s=this.gobbleToken(),!s||(n=this.gobbleBinaryOp(),!n))return s;for(a={value:n,prec:O.binaryPrecedence(n),right_a:O.right_associative.has(n)},o=this.gobbleToken(),o||this.throwError("Expected expression after "+n),i=[s,a,o];n=this.gobbleBinaryOp();){if(r=O.binaryPrecedence(n),r===0){this.index-=n.length;break}a={value:n,prec:r,right_a:O.right_associative.has(n)},c=n;let h=d=>a.right_a&&d.right_a?r>d.prec:r<=d.prec;for(;i.length>2&&h(i[i.length-2]);)o=i.pop(),n=i.pop().value,s=i.pop(),t={type:O.BINARY_EXP,operator:n,left:s,right:o},i.push(t);t=this.gobbleToken(),t||this.throwError("Expected expression after "+c),i.push(a,t)}for(l=i.length-1,t=i[l];l>1;)t={type:O.BINARY_EXP,operator:i[l-1].value,left:i[l-2],right:t},l-=2;return t}gobbleToken(){let t,n,r,i;if(this.gobbleSpaces(),i=this.searchHook("gobble-token"),i)return this.runHook("after-token",i);if(t=this.code,O.isDecimalDigit(t)||t===O.PERIOD_CODE)return this.gobbleNumericLiteral();if(t===O.SQUOTE_CODE||t===O.DQUOTE_CODE)i=this.gobbleStringLiteral();else if(t===O.OBRACK_CODE)i=this.gobbleArray();else{for(n=this.expr.substr(this.index,O.max_unop_len),r=n.length;r>0;){if(O.unary_ops.hasOwnProperty(n)&&(!O.isIdentifierStart(this.code)||this.index+n.length<this.expr.length&&!O.isIdentifierPart(this.expr.charCodeAt(this.index+n.length)))){this.index+=r;let a=this.gobbleToken();return a||this.throwError("missing unaryOp argument"),this.runHook("after-token",{type:O.UNARY_EXP,operator:n,argument:a,prefix:!0})}n=n.substr(0,--r)}O.isIdentifierStart(t)?(i=this.gobbleIdentifier(),O.literals.hasOwnProperty(i.name)?i={type:O.LITERAL,value:O.literals[i.name],raw:i.name}:i.name===O.this_str&&(i={type:O.THIS_EXP})):t===O.OPAREN_CODE&&(i=this.gobbleGroup())}return i?(i=this.gobbleTokenProperty(i),this.runHook("after-token",i)):this.runHook("after-token",!1)}gobbleTokenProperty(t){this.gobbleSpaces();let n=this.code;for(;n===O.PERIOD_CODE||n===O.OBRACK_CODE||n===O.OPAREN_CODE||n===O.QUMARK_CODE;){let r;if(n===O.QUMARK_CODE){if(this.expr.charCodeAt(this.index+1)!==O.PERIOD_CODE)break;r=!0,this.index+=2,this.gobbleSpaces(),n=this.code}this.index++,n===O.OBRACK_CODE?(t={type:O.MEMBER_EXP,computed:!0,object:t,property:this.gobbleExpression()},t.property||this.throwError('Unexpected "'+this.char+'"'),this.gobbleSpaces(),n=this.code,n!==O.CBRACK_CODE&&this.throwError("Unclosed ["),this.index++):n===O.OPAREN_CODE?t={type:O.CALL_EXP,arguments:this.gobbleArguments(O.CPAREN_CODE),callee:t}:(n===O.PERIOD_CODE||r)&&(r&&this.index--,this.gobbleSpaces(),t={type:O.MEMBER_EXP,computed:!1,object:t,property:this.gobbleIdentifier()}),r&&(t.optional=!0),this.gobbleSpaces(),n=this.code}return t}gobbleNumericLiteral(){let t="",n,r;for(;O.isDecimalDigit(this.code);)t+=this.expr.charAt(this.index++);if(this.code===O.PERIOD_CODE)for(t+=this.expr.charAt(this.index++);O.isDecimalDigit(this.code);)t+=this.expr.charAt(this.index++);if(n=this.char,n==="e"||n==="E"){for(t+=this.expr.charAt(this.index++),n=this.char,(n==="+"||n==="-")&&(t+=this.expr.charAt(this.index++));O.isDecimalDigit(this.code);)t+=this.expr.charAt(this.index++);O.isDecimalDigit(this.expr.charCodeAt(this.index-1))||this.throwError("Expected exponent ("+t+this.char+")")}return r=this.code,O.isIdentifierStart(r)?this.throwError("Variable names cannot start with a number ("+t+this.char+")"):(r===O.PERIOD_CODE||t.length===1&&t.charCodeAt(0)===O.PERIOD_CODE)&&this.throwError("Unexpected period"),{type:O.LITERAL,value:parseFloat(t),raw:t}}gobbleStringLiteral(){let t="",n=this.index,r=this.expr.charAt(this.index++),i=!1;for(;this.index<this.expr.length;){let a=this.expr.charAt(this.index++);if(a===r){i=!0;break}else if(a==="\\")switch(a=this.expr.charAt(this.index++),a){case"n":t+=`
`;break;case"r":t+="\r";break;case"t":t+="	";break;case"b":t+="\b";break;case"f":t+="\f";break;case"v":t+="\v";break;default:t+=a}else t+=a}return i||this.throwError('Unclosed quote after "'+t+'"'),{type:O.LITERAL,value:t,raw:this.expr.substring(n,this.index)}}gobbleIdentifier(){let t=this.code,n=this.index;for(O.isIdentifierStart(t)?this.index++:this.throwError("Unexpected "+this.char);this.index<this.expr.length&&(t=this.code,O.isIdentifierPart(t));)this.index++;return{type:O.IDENTIFIER,name:this.expr.slice(n,this.index)}}gobbleArguments(t){let n=[],r=!1,i=0;for(;this.index<this.expr.length;){this.gobbleSpaces();let a=this.code;if(a===t){r=!0,this.index++,t===O.CPAREN_CODE&&i&&i>=n.length&&this.throwError("Unexpected token "+String.fromCharCode(t));break}else if(a===O.COMMA_CODE){if(this.index++,i++,i!==n.length){if(t===O.CPAREN_CODE)this.throwError("Unexpected token ,");else if(t===O.CBRACK_CODE)for(let s=n.length;s<i;s++)n.push(null)}}else if(n.length!==i&&i!==0)this.throwError("Expected comma");else{let s=this.gobbleExpression();(!s||s.type===O.COMPOUND)&&this.throwError("Expected comma"),n.push(s)}}return r||this.throwError("Expected "+String.fromCharCode(t)),n}gobbleGroup(){this.index++;let t=this.gobbleExpressions(O.CPAREN_CODE);if(this.code===O.CPAREN_CODE)return this.index++,t.length===1?t[0]:t.length?{type:O.SEQUENCE_EXP,expressions:t}:!1;this.throwError("Unclosed (")}gobbleArray(){return this.index++,{type:O.ARRAY_EXP,elements:this.gobbleArguments(O.CBRACK_CODE)}}},Td=new Od;Object.assign(Ft,{hooks:Td,plugins:new Fd(Ft),COMPOUND:"Compound",SEQUENCE_EXP:"SequenceExpression",IDENTIFIER:"Identifier",MEMBER_EXP:"MemberExpression",LITERAL:"Literal",THIS_EXP:"ThisExpression",CALL_EXP:"CallExpression",UNARY_EXP:"UnaryExpression",BINARY_EXP:"BinaryExpression",ARRAY_EXP:"ArrayExpression",TAB_CODE:9,LF_CODE:10,CR_CODE:13,SPACE_CODE:32,PERIOD_CODE:46,COMMA_CODE:44,SQUOTE_CODE:39,DQUOTE_CODE:34,OPAREN_CODE:40,CPAREN_CODE:41,OBRACK_CODE:91,CBRACK_CODE:93,QUMARK_CODE:63,SEMCOL_CODE:59,COLON_CODE:58,unary_ops:{"-":1,"!":1,"~":1,"+":1},binary_ops:{"||":1,"??":1,"&&":2,"|":3,"^":4,"&":5,"==":6,"!=":6,"===":6,"!==":6,"<":7,">":7,"<=":7,">=":7,"<<":8,">>":8,">>>":8,"+":9,"-":9,"*":10,"/":10,"%":10,"**":11},right_associative:new Set(["**"]),additional_identifier_chars:new Set(["$","_"]),literals:{true:!0,false:!1,null:null},this_str:"this"});Ft.max_unop_len=Ft.getMaxKeyLen(Ft.unary_ops);Ft.max_binop_len=Ft.getMaxKeyLen(Ft.binary_ops);var vn=e=>new Ft(e).parse(),Md=Object.getOwnPropertyNames(class{});Object.getOwnPropertyNames(Ft).filter(e=>!Md.includes(e)&&vn[e]===void 0).forEach(e=>{vn[e]=Ft[e]});vn.Jsep=Ft;var Nd="ConditionalExpression",Id={name:"ternary",init(e){e.hooks.add("after-expression",function(t){if(t.node&&this.code===e.QUMARK_CODE){this.index++;let n=t.node,r=this.gobbleExpression();if(r||this.throwError("Expected expression"),this.gobbleSpaces(),this.code===e.COLON_CODE){this.index++;let i=this.gobbleExpression();if(i||this.throwError("Expected expression"),t.node={type:Nd,test:n,consequent:r,alternate:i},n.operator&&e.binary_ops[n.operator]<=.9){let a=n;for(;a.right.operator&&e.binary_ops[a.right.operator]<=.9;)a=a.right;t.node.test=a.right,a.right=t.node,t.node=n}}else this.throwError("Expected :")}})}};vn.plugins.register(Id);var dn=new Fu({html:!1,breaks:!1,linkify:!1,typographer:!1,maxNesting:20}).use(Pu);dn.inline.ruler.before("escape","kmd_math",(e,t)=>{let n=e.pos;if(e.src[n]!=="$"||/\s/.test(e.src[n+1]??" "))return!1;let r=e.src[n+1]==="$",i=r?"$$":"$",a=e.src.indexOf(i,n+i.length);if(a<n+i.length+1||a-n>4096||e.src[a-1]==="\\")return!1;if(!t){let s=e.push("kmd_math","",0);s.content=e.src.slice(n+i.length,a),s.meta={display:r}}return e.pos=a+i.length,!0});dn.renderer.rules.kmd_math=(e,t)=>'<span class="ks-math-inline" data-display="'+(e[t].meta.display?"1":"0")+'">'+dn.utils.escapeHtml(e[t].content)+"</span>";function Mo(e){let t=Li.sanitize(e,{RETURN_DOM:!0,ALLOWED_TAGS:["p","br","h1","h2","h3","h4","h5","h6","strong","b","em","i","li","ol","ul","blockquote","pre","code","a","table","tr","td","th","thead","tbody","section","article"],ALLOWED_ATTR:["href"]});function n(r){if(r.nodeType===3)return r.textContent;let i=[...r.childNodes].map(n).join("");switch(r.localName){case"br":return`
`;case"p":case"section":case"article":return`

`+i+`

`;case"h1":case"h2":case"h3":case"h4":case"h5":case"h6":return`

`+"#".repeat(Number(r.localName[1]))+" "+i+`

`;case"strong":case"b":return"**"+i+"**";case"em":case"i":return"*"+i+"*";case"li":return`
`+(r.parentElement?.localName==="ol"?"1. ":"- ")+i;case"blockquote":return`
> `+i.trim().replace(/\n/g,`
> `)+`
`;case"a":return/^https?:\/\//i.test(r.getAttribute("href")??"")?"["+i+"]("+encodeURI(r.href).replace(/[()]/g,encodeURIComponent)+")":i;case"pre":{let a="~".repeat(Math.max(3,...(i.match(/~+/g)??[]).map(s=>s.length+1)));return`
`+a+`
`+i+`
`+a+`
`}case"tr":return[...r.children].map(a=>a.textContent).join(" | ")+`
`;default:return i}}return n(t).replace(/\n{3,}/g,`

`).trim()}var Br=Sd.default;var Ld=new TextEncoder,ji=e=>Ld.encode(e).byteLength,jd=new Set(["image/png","image/jpeg","image/webp","image/svg+xml"]);function No(e,t){let{exchangeAssets:n,...r}=e,i=(l,c,h="error")=>t.push({path:l,message:c,severity:h});if(ji(JSON.stringify(r))>1024*1024&&i("document","\u6587\u7AE0\u5185\u5BB9\u8D85\u8FC7 1 MiB\uFF0C\u8BF7\u62C6\u5206\u6216\u5355\u72EC\u4E0A\u4F20\u56FE\u7247"),e.minRendererVersion!==void 0&&(!Number.isInteger(e.minRendererVersion)||e.minRendererVersion<1)&&i("minRendererVersion","\u6700\u4F4E\u9605\u8BFB\u5668\u7248\u672C\u987B\u4E3A\u6B63\u6574\u6570"),e.minRendererVersion>1&&i("minRendererVersion","\u5F53\u524D\u9605\u8BFB\u5668\u5C06\u663E\u793A\u964D\u7EA7\u5185\u5BB9","warning"),n===void 0)return;if(!Array.isArray(n)||n.length>64){i("exchangeAssets","\u4EA4\u6362\u56FE\u7247\u6700\u591A 64 \u9879");return}let a=new Set(Array.isArray(e.assets)?e.assets.map(l=>typeof l=="string"?l:l?.id):[]),s=new Set,o=0;n.forEach((l,c)=>{let h="exchangeAssets["+c+"]";if(!l||typeof l!="object"){i(h,"\u56FE\u7247\u6761\u76EE\u9700\u8981\u5BF9\u8C61");return}if((typeof l.id!="string"||!/^[A-Za-z0-9_-]{1,100}$/.test(l.id)||s.has(l.id)||!a.has(l.id))&&i(h+".id","\u56FE\u7247 ID \u91CD\u590D\u3001\u65E0\u6548\u6216\u672A\u767B\u8BB0"),s.add(l.id),(typeof l.name!="string"||!l.name.trim()||l.name.length>140)&&i(h+".name","\u8BF7\u63D0\u4F9B 1\u2013140 \u5B57\u7B26\u7684\u6587\u4EF6\u540D"),jd.has(l.mime)||i(h+".mime","\u4EC5\u5141\u8BB8 PNG\u3001JPEG\u3001WebP \u548C SVG \u56FE\u7247"),typeof l.data!="string"||!l.data.length||l.data.length>3*1024*1024||l.data.length%4||!/^[A-Za-z0-9+/]+={0,2}$/.test(l.data)){i(h+".data","\u56FE\u7247\u987B\u4E3A\u6709\u6548\u7684 Base64\uFF0C\u6700\u957F 3 MiB");return}o+=l.data.length/4*3-(l.data.endsWith("==")?2:l.data.endsWith("=")?1:0)}),o>2250*1024&&i("exchangeAssets","\u56FE\u7247\u4EA4\u6362\u5305\u8D85\u8FC7 2250 KiB\uFF0C\u8BF7\u538B\u7F29\u6216\u5355\u72EC\u4E0A\u4F20")}vn.addBinaryOp("^",11,!0);var Bi={sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,atan2:Math.atan2,sqrt:Math.sqrt,abs:Math.abs,min:Math.min,max:Math.max,round:Math.round,floor:Math.floor,ceil:Math.ceil,exp:Math.exp,log:Math.log,pow:Math.pow},Io={"+":(e,t)=>e+t,"-":(e,t)=>e-t,"*":(e,t)=>e*t,"/":(e,t)=>e/t,"%":(e,t)=>e%t,"^":(e,t)=>e**t,"**":(e,t)=>e**t,"<":(e,t)=>e<t,">":(e,t)=>e>t,"<=":(e,t)=>e<=t,">=":(e,t)=>e>=t,"==":(e,t)=>e===t,"!=":(e,t)=>e!==t,"===":(e,t)=>e===t,"!==":(e,t)=>e!==t},Lo={"-":e=>-e,"+":e=>+e,"!":e=>!e};function jo(e){if(typeof e=="number"||typeof e=="boolean")return{type:"Literal",value:e};if(typeof e!="string"||e.length>512)throw Error("\u8868\u8FBE\u5F0F\u6700\u591A 512 \u5B57\u7B26");return vn(e)}function zr(e,t){let n=0;function r(i,a){if(a>24||++n>128)throw Error("\u8868\u8FBE\u5F0F\u8FC7\u4E8E\u590D\u6742");let s=o=>r(o,a+1);switch(i.type){case"Literal":if(!(typeof i.value=="string"||typeof i.value=="boolean"||Number.isFinite(i.value)))break;return()=>i.value;case"Identifier":return t?.add(i.name),o=>{if(Object.hasOwn(o,i.name))return o[i.name];if(i.name==="pi")return Math.PI;if(i.name==="e")return Math.E;throw Error("\u672A\u5B9A\u4E49\u53C2\u6570 "+i.name)};case"UnaryExpression":{if(!Object.hasOwn(Lo,i.operator))break;let o=s(i.argument);return l=>Lo[i.operator](o(l))}case"BinaryExpression":{let o=s(i.left),l=s(i.right);if(i.operator==="&&")return c=>o(c)&&l(c);if(i.operator==="||")return c=>o(c)||l(c);if(!Object.hasOwn(Io,i.operator))break;return c=>{let h=Io[i.operator](o(c),l(c));if(typeof h=="string"&&h.length>2048)throw Error("\u8868\u8FBE\u5F0F\u7ED3\u679C\u8FC7\u957F");return h}}case"ConditionalExpression":{let o=s(i.test),l=s(i.consequent),c=s(i.alternate);return h=>o(h)?l(h):c(h)}case"CallExpression":{if(i.callee.type!=="Identifier"||!Object.hasOwn(Bi,i.callee.name)||i.arguments.length>8)break;let o=i.arguments.map(s);return l=>Bi[i.callee.name](...o.map(c=>c(l)))}}throw Error("\u4E0D\u652F\u6301\u7684\u8868\u8FBE\u5F0F\u8FD0\u7B97")}return r(e,0)}function zi(e){let t=jo(e),n=new Set;return zr(t,n),{tree:t,reads:[...n].sort()}}function Bn(e){return zr(jo(e))}function Bo(e){let t=typeof e=="string"&&/^\s*Math\.([a-z][a-z0-9]*)\s*\(/.exec(e);if(t&&Object.hasOwn(Bi,t[1]))return e.replace(/Math\./,"")}var zo=new Set(["function","geometry","controls","interactive"]),Bd=/^[A-Za-z][A-Za-z0-9_]{0,31}$/,zd=new Set(["constructor","prototype","this","true","false","null"]),Pd=(e,t)=>Object.prototype.hasOwnProperty.call(e,t);function zn(e,t,n,r){let i=new Error(n);throw i.diagnostic={code:e,field:t,message:n,...r&&{repair:r}},i}function Pr(e){let t=new Map,n=e.derived??{},r=Object.keys(n).sort();function i(d,m){(typeof d!="string"||!Bd.test(d)||zd.has(d))&&zn("signal.name",m,"\u8BF7\u4F7F\u7528\u53EF\u5F15\u7528\u7684\u53C2\u6570\u540D")}for(let[d,m]of(e.controls??[]).entries()){let f=["controls",d,"key"];i(m.key,f),t.has(m.key)&&zn("signal.duplicate",f,"\u63A7\u4EF6\u53C2\u6570\u91CD\u590D\uFF1A"+m.key),t.set(m.key,m.value)}for(let[d,m]of[["clock",e.clock?.min??0],["onSelect",""]]){let f=e[d]?.key;f!==void 0&&(i(f,[d,"key"]),t.has(f)||t.set(f,m))}for(let d of r)i(d,["derived",d]),t.has(d)&&zn("signal.duplicate",["derived",d],"\u6D3E\u751F\u91CF\u4E0E\u8F93\u5165\u91CD\u540D\uFF1A"+d);let a=new Set([...t.keys(),...r,"e","pi"]);function s(d,m){let f;try{f=zi(d)}catch(E){let _=Bo(d),v;if(_!==void 0)try{zi(_).reads.every(x=>a.has(x))&&(v={before:d,after:_})}catch{}zn("signal.expression",m,E.message,v)}let p=f.reads.filter(E=>!a.has(E));return p.length&&zn("signal.undefined",m,"\u672A\u58F0\u660E\u53C2\u6570\uFF1A"+p.join("\u3001")),f}let o=new Map,l=new Map(r.map(d=>[d,[]])),c=new Map,h=[];for(let d of r){let m=s(n[d],["derived",d]),f=m.reads.filter(p=>l.has(p));o.set(d,{key:d,...m}),c.set(d,f.length),f.length||h.push(d);for(let p of f)l.get(p).push(d)}for(let d=0;d<h.length;d++)for(let m of l.get(h[d])){let f=c.get(m)-1;c.set(m,f),f||h.push(m)}if(h.length!==r.length){let d=r.find(p=>c.get(p)>0),m=new Map;for(;!m.has(d);)m.set(d,m.size),d=o.get(d).reads.find(p=>c.get(p)>0);let f=[...m.keys()].slice(m.get(d)).concat(d);zn("signal.cycle",["derived",d],"\u6D3E\u751F\u91CF\u5FAA\u73AF\u5F15\u7528\uFF1A"+f.join(" \u2192 "))}return{irVersion:1,inputs:Array.from(t,([d,m])=>({key:d,value:m})),derived:h.map(d=>o.get(d)),outputs:(e.outputs??[]).map((d,m)=>({label:d.label,...s(d.expr,["outputs",m,"expr"])}))}}function Po(e){if(e.irVersion!==1)throw Error("\u4E0D\u652F\u6301\u7684\u5B9E\u9A8C\u4E2D\u95F4\u8868\u793A\u7248\u672C");let t=s=>({...s,run:zr(s.tree)}),n=e.derived.map(t),r=e.outputs.map(t),i,a;return(s={})=>{let o=Object.assign(Object.create(null),i),l=new Set,c=[],h=[],d=a?a.slice():[];for(let{key:f,value:p}of e.inputs){let E=Pd(s,f)?s[f]:p;if(E&&typeof E=="object"&&E!==i?.[f]){let _=JSON.stringify(E);E=i&&_===JSON.stringify(i[f])?i[f]:JSON.parse(_,(v,x)=>x&&typeof x=="object"?Object.freeze(x):x)}(!i||!Object.is(E,i[f]))&&l.add(f),o[f]=E}let m=f=>!i||f.reads.some(p=>l.has(p));for(let f of n){if(!m(f))continue;let p=f.run(o);c.push(f.key),(!i||!Object.is(p,i[f.key]))&&l.add(f.key),o[f.key]=p}return r.forEach((f,p)=>{if(!m(f))return;let E=f.run(o);(!i||!Object.is(E,d[p]))&&h.push(p),d[p]=E}),i=Object.freeze(o),a=Object.freeze(d),{values:o,outputs:d,evaluated:c,changedOutputs:h}}}function Uo(e){return typeof e!="number"?String(e):Number.isFinite(e)?String(Number(e.toPrecision(7))):"\u65E0\u5B9A\u4E49"}var Wo=()=>globalThis.crypto?.randomUUID?.()??"k-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,12),Ud=e=>JSON.parse(JSON.stringify(e));function $d(){let e=new Date().toISOString();return{protocolVersion:1,id:Wo(),title:"",summary:"",cover:"",author:"",category:"",tags:[],collection:"",blocks:[],assets:[],metadata:{},references:[],releaseVersion:0,createdAt:e,updatedAt:e,minRendererVersion:1}}function pr(e="markdown"){let t=Object.hasOwn(_n,e)?_n[e]:null;return{id:Wo(),type:e,version:1,props:Ud(t?.defaults??{}),layout:{},theme:{},alt:St[e]||"",fallback:St[e]?an(e,t.defaults).join(`
`):"",assets:[]}}var qo=new Set(["markdown","svg","mermaid","math","code","sandbox"]),Yt=e=>e!==null&&typeof e=="object"&&!Array.isArray(e);function Pi(e,t,n,r){if(!e)return;let i=Array.isArray(t)?"array":t===null?"null":typeof t,a=[e.type].flat();if(e.type&&!a.includes(i)&&!(a.includes("integer")&&Number.isInteger(t))){r(n,"\u7C7B\u578B\u5E94\u4E3A "+a.join("/"));return}if(e.enum&&!e.enum.includes(t)&&r(n,"\u5141\u8BB8\u503C\uFF1A"+e.enum.join(" / ")),i==="string"&&(t.length<(e.minLength??0)||t.length>(e.maxLength??1e5)||e.pattern&&!new RegExp(e.pattern).test(t))&&r(n,"\u6587\u5B57\u957F\u5EA6\u6216\u683C\u5F0F\u4E0D\u7B26\u5408\u8981\u6C42"),i==="number"&&(!Number.isFinite(t)||t<(e.minimum??-1/0)||t>(e.maximum??1/0))&&r(n,"\u6570\u503C\u8D85\u51FA\u8303\u56F4"),i==="array"){if(t.length<(e.minItems??0)&&r(n,"\u9879\u76EE\u6570\u91CF\u4E0D\u8DB3"),t.length>(e.maxItems??2048)){r(n,"\u9879\u76EE\u6570\u91CF\u8D85\u9650");return}t.forEach((s,o)=>Pi(e.items,s,n+"["+o+"]",r))}if(i==="object"){for(let s of e.required??[])Object.hasOwn(t,s)||r(n+"."+s,"\u7F3A\u5C11\u5B57\u6BB5");for(let[s,o]of Object.entries(t)){let l=Object.hasOwn(e.properties??{},s)?e.properties[s]:e.additionalProperties;l===!1&&r(n+"."+s,"\u672A\u77E5\u5B57\u6BB5"),l&&typeof l=="object"&&Pi(l,o,n+"."+s,r)}}}function Jo(e,t){No(e,t);let n=new Set,r=0;function i(a,s,o,l){if(o>8||!Array.isArray(a)||a.length>512){t.push({path:s,message:"\u5185\u5BB9\u5757\u6DF1\u5EA6\u6216\u6570\u91CF\u8D85\u9650",severity:"error"});return}a.forEach((c,h)=>{let d=s+"["+h+"]",m=(p,E,_="error")=>t.push({path:p,message:E,severity:_,blockId:c?.id});if(++r>512){r===513&&m(d,"\u6587\u7AE0\u6700\u591A 512 \u4E2A\u5185\u5BB9\u5757");return}if(!Yt(c)||typeof c.type!="string"||!Yt(c.props)){m(d,"\u9700\u8981 type \u548C props \u5BF9\u8C61");return}if((typeof c.id!="string"||!c.id||n.has(c.id))&&m(d+".id","\u5185\u5BB9\u5757\u6807\u8BC6\u7F3A\u5931\u6216\u91CD\u590D"),n.add(c.id),!Object.hasOwn(_n,c.type)||c.version!==1){m(d,"\u5F53\u524D\u9605\u8BFB\u5668\u4F7F\u7528\u8BE5\u7EC4\u4EF6\u7684\u964D\u7EA7\u8BF4\u660E","warning");return}let f=t.length;if(Pi(_n[c.type].schema,c.props,d+".props",m),zo.has(c.type)&&f===t.length)try{Pr(c.props)}catch(p){let E=p.diagnostic;if(!E)throw p;let{field:_,...v}=E,x=_.map(w=>typeof w=="number"?"["+w+"]":"."+w).join("");t.push({...v,signalField:_,path:d+".props"+x,blockId:c.id,blockPath:[...l,h],severity:"error"})}if(St[c.type]&&f===t.length&&(!c.fallback||c.fallback===an(c.type,_n[c.type].defaults).join(`
`))&&(c.fallback=an(c.type,c.props).join(`
`).slice(0,1e4)),St[c.type]&&f===t.length){let p=c.props;if(c.type==="branching"){let v=function(x,w){if(w.has(x)||!E.has(x))return!1;if(_.has(x))return!0;let D=new Set(w);return D.add(x),E.get(x).choices.every(A=>v(A.to,D))?(_.add(x),!0):!1},E=new Map(p.nodes.map(x=>[x.id,x])),_=new Set;(!v(p.start,new Set)||E.size!==p.nodes.length||_.size!==E.size)&&m(d+".props.nodes","\u5206\u652F\u76EE\u6807\u65E0\u6548\u3001\u5FAA\u73AF\u6216\u4E0D\u53EF\u8FBE")}if(c.type==="unit-converter"&&![p.from,p.to].every(E=>Object.hasOwn(Mn[p.dimension],E))&&m(d+".props","\u5355\u4F4D\u5FC5\u987B\u5C5E\u4E8E\u540C\u4E00\u91CF\u7EB2"),c.type==="order-practice"&&new Set(p.steps).size!==p.steps.length&&m(d+".props.steps","\u6392\u5E8F\u6B65\u9AA4\u9700\u53EF\u533A\u5206"),c.type==="linear-fit"&&new Set(p.points.map(E=>E.x)).size<2&&m(d+".props.points","\u81F3\u5C11\u9700\u8981\u4E24\u4E2A\u4E0D\u540C\u7684\u6A2A\u5750\u6807"),c.type==="parameter-sweep")try{if(p.from===p.to||!/^[\da-z+*/^%().,\s-]+$/i.test(p.expression))throw Error();Bn(p.expression)({x:p.from})}catch{m(d+".props.expression","\u8BF7\u68C0\u67E5\u6570\u5B66\u8868\u8FBE\u5F0F\u3001\u81EA\u53D8\u91CF x \u4E0E\u626B\u63CF\u533A\u95F4")}}c.type==="mermaid"&&!qd(c.props.source)&&m(d+".props.source","\u4E0D\u5141\u8BB8\u56FE\u8868\u914D\u7F6E\u3001\u5916\u90E8\u94FE\u63A5\u6216\u4EA4\u4E92\u6307\u4EE4"),["tabs","comparison","collapse","columns","cards","callout"].includes(c.type)&&Array.isArray(c.props.items)&&c.props.items.forEach((p,E)=>i(p?.blocks,d+".props.items["+E+"].blocks",o+1,[...l,h,"props","items",E,"blocks"]))})}i(e.blocks,"blocks",0,["blocks"])}function qd(e){return typeof e=="string"&&e.length<=2e4&&e.split(`
`).length<=350&&!/(?:%%\s*\{|^\s*---|^\s*(?:click|classDef|style|linkStyle)\b|https?:\/\/|javascript\s*:|<\s*(?:iframe|img|script|style|a)\b|@\{\s*img\s*:)/im.test(e)}function Jd(e){let t=/^\s*(`{3,}|~{3,})([^\n]*)\n([\s\S]*?)\n\1\s*$/.exec(e);if(!t)return null;let n=t[2].trim().split(/\s+/)[0].toLowerCase();return["json","kmd","markdown","md"].includes(n)||!n&&t[3].trimStart().startsWith("{")?t[3]:null}function Zo(e,t=""){let n=String(e??"").replace(/^\uFEFF/,""),r=Jd(n)??n,i=r.trim(),a=$d(),s=[],o=(h,d=1,m="source",f="error")=>s.push({line:d,path:m,message:h,severity:f}),l=(h,d)=>{let m=pr(h);return m.props=d,St[h]&&(m.fallback=""),a.blocks.push(m),m};function c(h,d,m,f=!1){try{let p=JSON.parse(d);if(!Yt(p))throw Error("\u9700\u8981 JSON \u5BF9\u8C61");if(f){if(!Yt(p.props)||!p.type)throw Error("\u9700\u8981\u7EC4\u4EF6\u7C7B\u578B\u548C props");a.blocks.push(p)}else l(h,p)}catch(p){o(p.message+"\uFF1B\u6E90\u6587\u672C\u5DF2\u4FDD\u7559",m,h),l("code",{language:"json",source:d})}}try{if(r.length>4194304||ji(r)>4194304)throw Error("\u8F93\u5165\u6587\u4EF6\u6700\u591A 4 MiB");if(/\.json$/i.test(t)||i.startsWith("{")){let h=JSON.parse(i);if(Array.isArray(h.blocks))a={...a,...h},(!Object.hasOwn(h,"protocolVersion")||h.protocolVersion===0)&&(a.protocolVersion=1,a.blocks=h.blocks.map(d=>({...pr(d.type??"markdown"),...d,props:d.props??{source:d.source??d.text??""}})),o("\u5DF2\u5C06\u65E7\u7248\u5185\u5BB9\u8FC1\u79FB\u81F3 KMD 1",1,"protocolVersion","warning"));else if(h.type&&Yt(h.props))a.blocks.push({...pr(h.type),...h});else if(Array.isArray(h.columns)&&Array.isArray(h.rows))l("data-table",h);else if(Array.isArray(h.series))l("chart",h);else throw Error("JSON \u9700\u5305\u542B blocks\u3001\u7EC4\u4EF6 props\u3001\u56FE\u8868 series \u6216\u6570\u636E\u8868\u5217\u548C\u884C")}else if(/\.svg$/i.test(t)||/^(?:<\?xml[^>]*>\s*)?<svg\b/i.test(i))l("svg",{source:i});else if(/\.csv$/i.test(t)){let h=Br.parse(i,{skipEmptyLines:!0});h.errors.length&&o(h.errors[0].message,(h.errors[0].row??0)+1),l("data-table",{columns:h.data[0]??[],rows:h.data.slice(1)})}else if(/\.html?$/i.test(t)||/^(?:<!doctype\b|<html\b|<article\b|<p[\s>])/i.test(i))l("markdown",{source:Mo(i)});else if(/^(?:flowchart|sequenceDiagram|graph\s|stateDiagram|classDiagram|erDiagram|mindmap|gantt|architecture-beta)\b/.test(i))l("mermaid",{source:i});else{let h=r.split(/\r?\n/),d=dn.parse(r,{}),m=0,f=new Map,p=null,E=_=>{let v=h.slice(m,_).join(`
`).trim();if(v){let x=l("markdown",{source:v});f.set(x.id,m+1)}};for(let _ of d){if(_.type!=="fence"||_.level!==0)continue;let v=_.info.trim(),x=v.startsWith("kmd:")?v.slice(4):v;if(!Object.hasOwn(_n,x)&&!["kmd-document","kmd-block","kmd-header"].includes(v)&&!v.startsWith("kmd:"))continue;E(_.map[0]);let w=_.map[0]+1,D=_.content.replace(/\n$/,"");if(v==="kmd-document"){let A=JSON.parse(D);if(!Yt(A)||Object.hasOwn(A,"blocks"))throw Error("\u6587\u6863\u5934\u683C\u5F0F\u9519\u8BEF");a={...a,...A,blocks:a.blocks}}else if(v==="kmd-header")try{let A=JSON.parse(D);if(!Yt(A)||typeof A.type!="string"||!Yt(A.props))throw Error("\u7EC4\u4EF6\u5934\u9700\u542B type \u548C props");p&&o("\u7EC4\u4EF6\u5934\u7F3A\u5C11\u540E\u7EED\u5185\u5BB9",p.line,"kmd-header"),p={block:A,line:w}}catch(A){o(A.message,w+1,"kmd-header"),l("code",{language:"json",source:D})}else if(p&&v==="kmd:"+p.block.type){let A=p.block;p=null;try{let C=qo.has(x)?{...A.props,source:D}:JSON.parse(D);if(!Yt(C))throw Error("\u9700\u8981 JSON \u53C2\u6570");a.blocks.push({...A,props:C})}catch(C){o(C.message,w+1,x),l("code",{language:"json",source:D})}}else v==="kmd-block"?c(x,D,w+1,!0):qo.has(x)?l(x,{source:D}):c(x,D,w+1);a.blocks.length&&f.set(a.blocks.at(-1).id,w),m=_.map[1]}if(E(h.length),p&&o("\u7EC4\u4EF6\u5934\u7F3A\u5C11\u540E\u7EED\u5185\u5BB9",p.line,"kmd-header"),!a.title){let _=d.findIndex(v=>v.type==="heading_open"&&v.tag==="h1");_>=0&&(a.title=d[_+1].content)}return Jo(a,s),s.forEach(_=>{!_.line&&f.has(_.blockId)&&(_.line=f.get(_.blockId))}),a.protocolVersion!==1&&o("\u5F53\u524D\u9605\u8BFB\u5668\u53EA\u8BA4\u8BC6 KMD 1",1,"protocolVersion","warning"),{document:a,issues:s}}Jo(a,s),a.protocolVersion!==1&&o("\u5F53\u524D\u9605\u8BFB\u5668\u53EA\u8BA4\u8BC6 KMD 1",1,"protocolVersion","warning")}catch(h){o(h.message),!a.blocks.length&&r.length<=1048576&&l("code",{language:"text",source:r})}return{document:a,issues:s}}var Ui="http://www.w3.org/2000/svg";function j(e,t,n){let r=document.createElement(e);return t!==void 0&&(r.textContent=String(t)),n&&(r.className=n),r}function _t(e,t={}){let n=document.createElementNS(Ui,e);for(let[r,i]of Object.entries(t))i!==void 0&&n.setAttribute(r,String(i));return n}function Ae(e,t){let n=j("button",e);return n.type="button",n.addEventListener("click",t),n}var Ko=new WeakMap;function $r(e,t,n){return document.createComment("offline")}function qr(e,t,n){let r=URL.createObjectURL(e instanceof Blob?e:new Blob([e],{type:n})),i=j("a");i.href=r,i.download=t,i.click(),setTimeout(()=>URL.revokeObjectURL(r),1e3)}var Wd=e=>new XMLSerializer().serializeToString(e);function Yo(e,t){let n=t.layout||{},r=t.theme||{};["reading","full"].includes(n.width)&&(e.dataset.width=n.width),["start","center","end"].includes(n.align)&&(e.dataset.align=n.align),["compact","normal","spacious"].includes(n.spacing)&&(e.dataset.spacing=n.spacing),["text","accent","muted","danger"].includes(r.diagramInk)&&(e.dataset.ink=r.diagramInk),r.diagramBackground==="surface"&&(e.dataset.diagramBackground="surface")}var Zd=new Set("svg g defs title desc path rect circle ellipse line polyline polygon text tspan marker linearGradient radialGradient stop clipPath".split(" ")),Kd=new Set("viewBox width height x y x1 y1 x2 y2 cx cy r rx ry fx fy d points transform fill fill-opacity fill-rule stroke stroke-width stroke-opacity stroke-linecap stroke-linejoin stroke-dasharray stroke-dashoffset opacity color font-size font-family font-weight text-anchor dominant-baseline dx dy offset stop-color stop-opacity gradientUnits gradientTransform markerWidth markerHeight refX refY orient marker-start marker-end marker-mid clip-path preserveAspectRatio id".split(" ")),Hd=new Set(["fill","stroke","color","stop-color"]),Yd=new Set(["marker-start","marker-end","marker-mid","clip-path"]),Ho=/^url\(#[A-Za-z_][\w.-]{0,63}\)$/;function Gt(e,t="currentColor"){return typeof e=="string"&&/^(?:#[0-9a-f]{3,8}|[a-z]{1,24}|(?:rgb|hsl)a?\([0-9., %+-]{1,70}\))$/i.test(e)?e:t}function $i(e){if(typeof e!="string"||e.length>65536||/<!DOCTYPE|<!ENTITY/i.test(e))throw Error("SVG \u8FC7\u5927\u6216\u6587\u6863\u58F0\u660E\u4E0D\u53D7\u652F\u6301");let t=new DOMParser().parseFromString(e,"image/svg+xml").documentElement;if(t.localName!=="svg"||t.namespaceURI&&t.namespaceURI!==Ui)throw Error("SVG XML \u683C\u5F0F\u9519\u8BEF");let n=0;function r(a,s){if(++n>1e3||s>24)throw Error("SVG \u56FE\u5143\u6570\u91CF\u6216\u5D4C\u5957\u8D85\u9650");if(a.nodeType===3)return document.createTextNode(a.textContent);if(a.nodeType!==1||!Zd.has(a.localName)||a.namespaceURI&&a.namespaceURI!==Ui)return null;let o=_t(a.localName);for(let l of a.attributes){let c=l.name,h=l.value.trim();if(!(!Kd.has(c)||h.length>(c==="d"||c==="points"?12e3:256))){if(Hd.has(c)){(Gt(h,"")||Ho.test(h))&&o.setAttribute(c,h);continue}if(Yd.has(c)){Ho.test(h)&&o.setAttribute(c,h);continue}if(c==="id"){/^[A-Za-z_][\w.-]{0,63}$/.test(h)&&o.setAttribute(c,h);continue}!/^[\w .,()%+\-]*$/.test(h)||/url|expression|var\(/i.test(h)||o.setAttribute(c,h)}}for(let l of a.childNodes){let c=r(l,s+1);c&&o.append(c)}return o}let i=r(t,0);if(!i.hasAttribute("viewBox")){let a=parseFloat(i.getAttribute("width")),s=parseFloat(i.getAttribute("height"));i.setAttribute("viewBox","0 0 "+(a>0?Math.min(8192,a):640)+" "+(s>0?Math.min(8192,s):360))}return i}function Gd(e,t){let n=j("img");return n.alt=t||"\u77E5\u8BC6\u56FE\u5F62",n.loading="lazy",n.decoding="async",n.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(e),n}async function Xd(e){let t=Gd(e,"");t.loading="eager",await t.decode();let n=Math.min(2,4096/Math.max(t.naturalWidth,t.naturalHeight,1)),r=j("canvas");r.width=Math.max(1,Math.round(t.naturalWidth*n)),r.height=Math.max(1,Math.round(t.naturalHeight*n)),r.getContext("2d").drawImage(t,0,0,r.width,r.height),r.toBlob(i=>{i&&qr(i,"\u77E5\u8BC6\u56FE\u5F62.png")})}function qi(e,t,n,{sanitized:r=!1}={}){let i=r?null:$i(t),a=j("div",void 0,"ks-figure"),s=j("div",void 0,"ks-pan"),o=j("img");o.alt=n||"\u77E5\u8BC6\u56FE\u5F62",o.loading="lazy",o.decoding="async";let l;function c(){if(r)l=t;else{let p=i.cloneNode(!0),E=getComputedStyle(e),_=Gt(E.getPropertyValue("--ks-diagram-ink").trim(),Gt(E.color,"#29342f"));if(p.hasAttribute("color")||p.setAttribute("color",_),p.hasAttribute("fill")||p.setAttribute("fill","currentColor"),e.closest('[data-diagram-background="surface"]')){let v=p.getAttribute("viewBox").trim().split(/[\s,]+/).map(Number);if(v.length===4&&v.every(Number.isFinite)){let[x,w,D,A]=v;p.prepend(_t("rect",{x,y:w,width:D,height:A,fill:Gt(E.getPropertyValue("--surface").trim(),"white")}))}}l=Wd(p)}o.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(l)}r||(o.className="ks-themed-diagram",o.addEventListener("ks-theme",c)),c();let h=j("div",void 0,"ks-figure-tools"),d=1;function m(p){d=Math.max(.5,Math.min(d*p,4)),o.style.width=100*d+"%"}h.append(Ae("\u2212",()=>m(.8)),Ae("\uFF0B",()=>m(1.25)),Ae("\u5168\u5C4F",()=>{document.fullscreenElement?document.exitFullscreen():a.requestFullscreen?.().catch(()=>{})}),$r(e,"SVG",()=>qr(l,"\u77E5\u8BC6\u56FE\u5F62.svg","image/svg+xml")),$r(e,"PNG",()=>Xd(l))),h.children[0].setAttribute("aria-label","\u7F29\u5C0F\u56FE\u5F62"),h.children[1].setAttribute("aria-label","\u653E\u5927\u56FE\u5F62");let f=j("output");s.append(o),a.append(s,h,f),e.append(a)}function Ji(e){return Li.sanitize(e,{RETURN_DOM_FRAGMENT:!0,ALLOWED_TAGS:["p","h1","h2","h3","h4","h5","h6","strong","em","s","blockquote","hr","ul","ol","li","table","thead","tbody","tr","th","td","pre","code","a","sup","br","span","section","img"],ALLOWED_ATTR:["href","class","alt","title","id","data-display","start"],ADD_DATA_URI_TAGS:[],ALLOW_DATA_ATTR:!1,SANITIZE_NAMED_PROPS:!0})}async function Wi(e,t){throw Error("\u79BB\u7EBF\u73AF\u5883\u4E0D\u52A0\u8F7D\u5916\u90E8\u811A\u672C")}var Ur=new Map;function Go(){let e=[];return{closed:!1,add(t){this.closed?t():e.push(t)},close(){this.closed=!0,e.reverse().forEach(t=>{try{t()}catch{}})}}}function Xo(e,t){let n=j("div",void 0,"ks-toolbar"),r=j("input");r.type="search",r.placeholder="\u7B5B\u9009\u6570\u636E",r.setAttribute("aria-label","\u7B5B\u9009\u6570\u636E");let i=j("div",void 0,"ks-table-wrap"),a=j("table"),s=a.createTHead().insertRow(),o=a.createTBody(),l=-1,c=!0,h=[],d=0,m=t.columns.slice(0,64),f=t.rows.slice(0,2e3),p=j("div",void 0,"ks-toolbar"),E=j("output"),_=Ae("\u4E0A\u4E00\u9875",()=>{d--,x()}),v=Ae("\u4E0B\u4E00\u9875",()=>{d++,x()});p.append(_,E,v);function x(){let D=Math.max(1,Math.ceil(h.length/50));d=Math.max(0,Math.min(D-1,d)),_.disabled=!d,v.disabled=d>=D-1,E.textContent=d+1+" / "+D+" \xB7 "+h.length+" \u884C",p.hidden=D===1,o.replaceChildren();for(let A of h.slice(d*50,d*50+50)){let C=o.insertRow();for(let T=0;T<m.length;T++)C.append(j("td",A[T]??""))}}function w(){let D=r.value.trim().toLowerCase();h=f.filter(A=>A.some(C=>String(C).toLowerCase().includes(D))),l>=0&&h.sort((A,C)=>String(A[l]??"").localeCompare(String(C[l]??""),"zh",{numeric:!0})*(c?1:-1)),d=0,x()}return m.forEach((D,A)=>{let C=j("th");C.scope="col",C.append(Ae(D,()=>{c=l===A?!c:!0,l=A;for(let T of s.cells)T.removeAttribute("aria-sort");C.setAttribute("aria-sort",c?"ascending":"descending"),w()})),s.append(C)}),r.oninput=w,n.append(r,$r(e,"\u4E0B\u8F7D CSV",()=>qr("\uFEFF"+Br.unparse([m,...h],{escapeFormulae:!0}),"\u6570\u636E.csv","text/csv;charset=utf-8"))),i.append(a),e.append(n,i,p),t.source&&e.append(j("small",t.source)),w(),{setRows(D){f=D.slice(0,2e3),w()}}}var Vd=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;function Jr(e){if(typeof e=="string"&&Vd.test(e.trim())){let t=Number(e);if(t===0&&/[1-9]/.test(e.split(/e/i)[0]))return null;e=t}return Number.isFinite(e)?e||0:null}function Qd(e,t){return e.slice(0,2e3).map(n=>{if(t==="scatter"||t==="boxplot"||t==="heatmap"&&Array.isArray(n)){let i={scatter:2,boxplot:5,heatmap:3}[t];if(!Array.isArray(n)||(t==="scatter"?n.length<i:n.length!==i))return null;let a=n.map(Jr);return a.includes(null)||t==="boxplot"&&a.some((s,o)=>o&&s<a[o-1])?null:a}let r=Jr(n);return t==="pie"&&r<0?null:r})}function Vo(e,t){let n=getComputedStyle(t),r=n.color,i=n.getPropertyValue("--surface").trim()||"#fff",a=(e.labels??[]).slice(0,512).map(String),s=["#2f6b4f","#b86b3d","#4e7fa8","#8b6aa8","#c39b3a","#4a8c8c","#a95656","#6b7f45"],o=!["radar","graph","sankey","pie","heatmap"].includes(e.kind),l=document.documentElement.dataset.theme==="dark",c={animation:!1,color:s,textStyle:{color:r,fontFamily:n.fontFamily},aria:{enabled:!0},tooltip:{trigger:o?"axis":"item",renderMode:"richText",confine:!0,borderWidth:1,borderColor:l?"rgba(190,215,199,.28)":"rgba(31,100,72,.18)",backgroundColor:l?"rgba(20,30,24,.97)":"rgba(255,252,246,.97)",textStyle:{color:l?"#eef5ef":"#1c2629",fontFamily:n.fontFamily},axisPointer:{type:o?"shadow":"line",lineStyle:{color:r,opacity:.35}}},legend:{show:["radar","graph","sankey"].includes(e.kind),type:"scroll",top:0,textStyle:{color:r}},grid:{left:46,right:20,top:34,bottom:o&&a.length>12?64:38,containLabel:!0},series:[]},h={type:"category",data:a,name:e.xLabel??"",axisLabel:{color:r,hideOverlap:!0,interval:"auto",width:110,overflow:"truncate"},axisLine:{lineStyle:{color:r,opacity:.35}},axisTick:{show:!1}},d={type:"value",name:e.yLabel??"",axisLabel:{color:r},splitLine:{lineStyle:{color:r,opacity:.1}}},m=e.series.slice(0,32).map(f=>({name:String(f.name),values:Qd(f.values,e.kind)}));if(e.kind==="radar")c.radar={indicator:a.map((f,p)=>{let E=m.map(x=>x.values[p]).filter(Number.isFinite),_=Math.min(0,...E),v=Math.max(0,...E);return{name:f,min:_,max:v||(_?0:1)}}),axisName:{color:r},splitLine:{lineStyle:{color:r,opacity:.18}},splitArea:{areaStyle:{color:["transparent","rgba(47,107,79,.035)"]}}},c.series=[{type:"radar",data:m.filter(f=>a.every((p,E)=>Number.isFinite(f.values[E]))).map(f=>({name:f.name,value:f.values})),lineStyle:{width:2},areaStyle:{opacity:.12}}];else if(e.kind==="graph"||e.kind==="sankey")c.series=[{type:e.kind,layout:e.kind==="graph"?"circular":void 0,roam:e.kind==="graph",data:(e.nodes??a).map(f=>({name:String(f?.name??f)})),links:(e.links??[]).flatMap(f=>{let p=Object.hasOwn(f,"value")?Jr(f.value):1;return p===null||e.kind==="sankey"&&p<0?[]:[{source:f.source,target:f.target,value:p}]}),...e.kind==="graph"?{edgeSymbol:["none","arrow"]}:{},label:{show:!0,color:r},lineStyle:{color:"source",curveness:.12,opacity:.45},emphasis:{focus:"adjacency"}}];else if(e.kind==="pie")c.series=m.slice(0,1).map(f=>({type:"pie",name:f.name,radius:["26%","68%"],center:["50%","47%"],avoidLabelOverlap:!0,itemStyle:{borderColor:i,borderWidth:2,borderRadius:4},stillShowZeroSum:!1,data:f.values.flatMap((p,E)=>p===null?[]:[{name:a[E]??String(E+1),value:p}]),label:{color:r,formatter:`{b}
{d}%`},labelLine:{lineStyle:{color:r,opacity:.35}}}));else if(e.kind==="heatmap"){let f=m.flatMap((E,_)=>E.values.flatMap((v,x)=>v===null?[]:[Array.isArray(v)?v:[x,_,v]])),p=f.map(E=>E[2]);c.xAxis=h,c.yAxis={type:"category",data:m.map(E=>E.name),axisLabel:{color:r}},c.visualMap={min:p.length?Math.min(...p):0,max:p.length?Math.max(...p):1,calculable:!0,orient:"horizontal",bottom:0,textStyle:{color:r},inRange:{color:["#eef5ef","#9cc6a8","#2f6b4f"]}},c.series=[{type:"heatmap",data:f,itemStyle:{borderColor:i,borderWidth:2},emphasis:{itemStyle:{shadowBlur:8,shadowColor:"rgba(27,52,37,.25)"}}}]}else if(c.xAxis=e.kind==="scatter"?{...d,name:e.xLabel??""}:h,c.yAxis=d,a.length>12&&(c.dataZoom=[{type:"inside",filterMode:"none",zoomOnMouseWheel:"ctrl",moveOnMouseMove:"shift"},{type:"slider",height:14,bottom:4,borderColor:"transparent"}]),c.series=m.map((f,p)=>{let E={area:"line",histogram:"bar"}[e.kind]??e.kind,_=s[p%s.length];return{type:E,name:f.name,data:f.values,...E==="line"?{connectNulls:!1}:{},itemStyle:{color:_,borderRadius:E==="bar"?[6,6,0,0]:0},lineStyle:{width:2.5,color:_},symbol:"circle",symbolSize:7,showSymbol:a.length<=18,emphasis:{focus:"series",itemStyle:{shadowBlur:10,shadowColor:"rgba(27,52,37,.22)"}},...E==="bar"?{barMaxWidth:42,barCategoryGap:"28%"}:{},...e.kind==="area"?{areaStyle:{color:_,opacity:.12}}:{}}}),e.kind==="histogram"){let f=m.flatMap(x=>x.values).filter(Number.isFinite),p=f.length?Math.min(...f):0,E=f.length?Math.max(...f):1,_=p===E?1:Math.min(32,Math.ceil(Math.sqrt(f.length))),v=Array.from({length:_},(x,w)=>p<0&&E>0?p*(1-w/_)+E*(w/_):p+(E-p)*(w/_));h.data=v.map(String),c.series=m.map(x=>{let w=Array(_).fill(0);for(let D of x.values)if(Number.isFinite(D)){let A=v.findIndex(C=>C>D);w[A<0?_-1:A-1]++}return{name:x.name,type:"bar",data:w,barGap:"0%",barCategoryGap:"0%"}})}return c}function Qo(e){let t=j("dl",void 0,"ks-chart-metric");for(let n of e.series){let r=j("div",void 0,"ks-metric-item"),i=n.values.map(a=>Jr(a)!==null?String(a):a==null||typeof a=="string"&&!a.trim()?"\u7F3A\u5931":"\u65E0\u6548\u6570\u636E");r.append(j("dt",n.name),j("dd",i.join(" / "))),t.append(r)}return t}function Wr(e,t,n){if(!Number.isInteger(e)||e<0||e>=t.length)throw Error(n+" \u8D85\u51FA\u6559\u5B66\u8868\u683C\u7684\u5217\u8303\u56F4");return e}function es(e){if(!e?.join)return e;let t=e.join,n=Wr(t.leftColumn,e.columns,"\u5DE6\u8868\u8FDE\u63A5\u5217"),r=Wr(t.rightColumn,t.columns,"\u53F3\u8868\u8FDE\u63A5\u5217"),i=[...e.columns,...t.columns.filter((o,l)=>l!==r)];if(i.length>64)throw Error("\u8FDE\u63A5\u540E\u7684\u8868\u683C\u6700\u591A 64 \u5217");let a=new Map;for(let o of t.rows){let l=o[r];l!=null&&(a.has(l)||a.set(l,[]),a.get(l).push(t.columns.flatMap((c,h)=>h===r?[]:[o[h]??null])))}let s=[];for(let o of e.rows){let l=o[n];if(l!=null)for(let c of a.get(l)??[]){if(s.length===2e3)throw Error("\u8FDE\u63A5\u7ED3\u679C\u8D85\u8FC7 2000 \u884C\uFF0C\u8BF7\u7F29\u5C0F\u6570\u636E\u96C6");s.push([...e.columns.map((h,d)=>o[d]??null),...c])}}return{...e,columns:i,rows:s}}function ts(e,t,n){if(!t)throw Error("\u7EDF\u8BA1\u56FE\u9700\u8981\u5B9E\u9A8C\u5185\u7684\u6570\u636E\u8868");let{groupColumn:r,operation:i,valueColumn:a}=e.aggregate,s=Wr(r,t.columns,"\u5206\u7EC4\u5217");if(i!=="count"&&i!=="sum")throw Error("\u7EDF\u8BA1\u652F\u6301 count \u6216 sum");i==="sum"&&Wr(a,t.columns,"\u6C42\u548C\u5217");let o=new Map;for(let l of n){let c=l[s]??null,h=i==="count"?1:l[a]??0;if(typeof h!="number"||!Number.isFinite(h))throw Error("\u6C42\u548C\u5217\u9700\u8981\u6709\u9650\u6570\u503C");o.set(c,(o.get(c)??0)+h)}if(o.size>512)throw Error("\u7EDF\u8BA1\u5206\u7EC4\u6700\u591A 512 \u9879");return{...e,labels:[...o.keys()].map(l=>l===null?"\u7A7A\u503C":String(l)),series:[{name:e.series?.[0]?.name??(i==="count"?"\u8BA1\u6570":"\u603B\u548C"),values:[...o.values()]}]}}var fr=e=>typeof e=="string"&&/^[a-zA-Z][a-zA-Z0-9_]{0,31}$/.test(e),wn=600,Nt=320,mt=28;function ns(e,t,n,r){let i=j("div",void 0,"ks-controls");for(let a of(e.controls??[]).slice(0,24)){if(!fr(a.key))throw Error("\u63A7\u4EF6\u53C2\u6570\u540D\u65E0\u6548");if(["radio","multi","segment"].includes(a.kind)){let m=j("fieldset"),f=j("legend",a.label),p=[],E=crypto.randomUUID();m.append(f),a.kind==="segment"&&m.classList.add("ks-segment");for(let v of a.options??[]){let x=j("label"),w=j("input");w.type=a.kind==="multi"?"checkbox":"radio",w.name=E,w.value=v,p.push(w),x.append(w,document.createTextNode(v)),m.append(x)}let _=()=>p.forEach(v=>v.checked=Array.isArray(t[a.key])?t[a.key].includes(v.value):t[a.key]===v.value);m.oninput=()=>{let v=p.filter(x=>x.checked).map(x=>x.value);t[a.key]=a.kind==="multi"?v:v[0],r()},_(),n.push(_),i.append(m);continue}let s=j("label"),o=j("span",a.label);s.append(o);let l,c,h,d;if(a.kind==="button")l=Ae(a.label,()=>{t[a.key]=(Number(t[a.key])||0)+1,r()}),o.hidden=!0,h=()=>{};else if(a.kind==="select"){l=j("select");for(let m of a.options??[]){let f=j("option",m);f.value=m,l.append(f)}c=()=>l.value,h=m=>l.value=String(m)}else l=j("input"),l.type={range:"range",switch:"checkbox",number:"number",text:"text"}[a.kind]??"number",(l.type==="number"||l.type==="range")&&(l.min=Number.isFinite(a.min)?a.min:-100,l.max=Number.isFinite(a.max)?a.max:100,l.step=a.step>0?a.step:.1),l.type==="range"&&(d=j("output",void 0,"ks-value")),c=()=>l.type==="checkbox"?l.checked:l.type==="text"?l.value.slice(0,256):Number.isFinite(l.valueAsNumber)?Math.min(+l.max,Math.max(+l.min,l.valueAsNumber)):t[a.key],h=m=>{l.type==="checkbox"?l.checked=!!m:l.value=String(m),d&&(d.textContent=l.value)};h(t[a.key]),c&&(l.oninput=()=>{t[a.key]=c(),d&&(d.textContent=l.value),r()}),n.push(()=>h(t[a.key])),s.append(l),d&&s.append(d),i.append(s)}return i}function eh(e){return Array.isArray(e.outputs)&&e.outputs.length>0&&!e.svg&&!e.chart&&!e.table&&!e.clock&&!e.onSelect&&!e.curves?.length&&!e.marks?.length&&!e.bindings?.length}async function rs(e,t,n,r=!1){let i=es(t.table),a=Pr(t),s=Po(a),o=Object.create(null),l=[],c=Object.create(null),h=new Map,d=j("output",void 0,"ks-error");for(let{key:N,value:B}of a.inputs)c[N]=structuredClone(B),o[N]=structuredClone(B);let m=(N,B=o)=>(h.has(N)||h.set(N,Bn(N)),h.get(N)(B)),f=t.domain??[-5,5,-5,5],[p,E,_,v]=f;if(!(E>p&&v>_))throw Error("\u5750\u6807\u8303\u56F4\u9700\u8981\u6B63\u8DE8\u5EA6");let x=N=>mt+(Number(N)-p)/(E-p)*(wn-2*mt),w=N=>Nt-mt-(Number(N)-_)/(v-_)*(Nt-2*mt),D=j("dl",void 0,"ks-outputs"),A=a.outputs.map(N=>{let B=j("dd");return D.append(j("dt",N.label),B),B});function C(){let N=s(o);Object.assign(o,N.values);for(let B of N.changedOutputs)A[B].textContent=Uo(N.outputs[B])}if(r&&eh(t)){let N=()=>{try{C(),d.textContent=""}catch(B){d.textContent="\u5B9E\u9A8C\u53C2\u6570\uFF1A"+B.message}};e.append(ns(t,o,l,N),D,Ae("\u91CD\u7F6E",()=>{Object.assign(o,structuredClone(c)),l.forEach(B=>B()),N()}),d),N();return}let T=_t("svg",{viewBox:"0 0 "+wn+" "+Nt,role:"img","aria-label":"\u53C2\u6570\u5B9E\u9A8C\u5750\u6807\u56FE"}),y=_t("g"),b=_t("g"),S=_t("g");T.classList.add("ks-coordinate"),T.append(y,b,S);let L=j("div"),P=j("div",void 0,"ks-chart"),K="arrow-"+crypto.randomUUID(),be=_t("defs"),De=_t("marker",{id:K,viewBox:"0 0 10 10",refX:9,refY:5,markerWidth:5,markerHeight:5,orient:"auto-start-reverse"});De.append(_t("path",{d:"M 0 0 L 10 5 L 0 10 z",fill:"context-stroke"})),be.append(De),T.prepend(be);let Fe=(t.marks??[]).slice(0,128).map(N=>({m:N,node:_t({arrow:"line"}[N.kind]??N.kind)}));for(let N of Fe)N.m.kind==="arrow"&&N.node.setAttribute("marker-end","url(#"+K+")"),S.append(N.node);let oe=(t.curves??[]).slice(0,12).map(N=>({c:N,node:_t("path",{fill:"none","stroke-width":2})}));for(let N of oe)b.append(N.node);let Ce=0,Y=0,ve=null,se=null,de=null,Z=()=>{Ce||(Ce=requestAnimationFrame(()=>{Ce=0,ue()}))};if(n.add(()=>{cancelAnimationFrame(Ce),clearInterval(Y),ve?.dispose()}),typeof IntersectionObserver=="function"){let N=new IntersectionObserver(B=>{B[0].isIntersecting||H()});N.observe(e),n.add(()=>N.disconnect())}let Ue=ns(t,o,l,Z);function Re(){H(),Object.keys(o).forEach(N=>delete o[N]),Object.assign(o,structuredClone(c)),[p,E,_,v]=f,l.forEach(N=>N()),ue()}function Te(N){let B=(p+E)/2,M=(_+v)/2,G=(E-p)*N/2,U=(v-_)*N/2;G<1e-8||G>1e8||([p,E,_,v]=[B-G,B+G,M-U,M+U],ue())}let et=j("div",void 0,"ks-toolbar"),ye=Ae("\u64AD\u653E",()=>{if(Y){H();return}if(!fr(t.clock?.key))return;let N=t.clock;o[N.key]=Number(o[N.key])||N.min||0,o[N.key]>=N.max&&(o[N.key]=Number(N.min)||0),ye.textContent="\u6682\u505C",Y=setInterval(()=>{o[N.key]+=Number(N.step)||1,o[N.key]>N.max&&(H(),o[N.key]=N.max),l.forEach(B=>B()),Z()},Math.max(40,Math.min(3e3,N.ms||100)))});function H(){clearInterval(Y),Y=0,ye.textContent="\u64AD\u653E"}t.clock&&et.append(ye),et.append(Ae("\u91CD\u7F6E",Re));let Me=oe.length||Fe.length;if(Me&&et.append(Ae("\u653E\u5927\u5750\u6807\u7CFB",()=>Te(.8)),Ae("\u7F29\u5C0F\u5750\u6807\u7CFB",()=>Te(1.25))),e.append(Ue),Me&&e.append(T),oe.length){let N=j("div",void 0,"ks-toolbar");for(let[B,{c:M,node:G}]of oe.entries()){let U=Ae(M.label||M.expr,()=>{let ie=G.style.display!=="none";G.style.display=ie?"none":"",U.setAttribute("aria-pressed",String(!ie))});U.style.borderInlineStart="4px "+(B%2?"dashed":"solid")+" "+Gt(M.color,B%2?"#b15926":"#3978a4"),U.setAttribute("aria-pressed","true"),B%2&&G.setAttribute("stroke-dasharray","6 3"),N.append(U)}e.append(N)}let ne,xe=[];if(t.svg){ne=$i(t.svg),ne.hasAttribute("fill")||ne.setAttribute("fill","currentColor"),ne.classList.add("ks-bound-svg");let N=[ne,...ne.querySelectorAll("*")],B=new Map(N.filter(U=>U.id).map(U=>[U.id,U])),M="ks-svg-"+crypto.randomUUID()+"-";for(let U of N){U.id&&(U.id=M+U.id);for(let ie of[...U.attributes]){let _e=/^url\(#([\w.-]+)\)$/.exec(ie.value);_e&&(B.has(_e[1])?U.setAttribute(ie.name,"url(#"+M+_e[1]+")"):U.removeAttribute(ie.name))}}e.append(ne);let G=new Set(["x","y","x1","x2","y1","y2","cx","cy","r","width","height","opacity","fill","stroke","text"]);for(let U of t.bindings??[])B.has(U.id)&&G.has(U.attribute)&&xe.push([B.get(U.id),U.attribute,U.expr]);if(fr(t.onSelect?.key))for(let[U,ie]of B){let _e=()=>{o[t.onSelect.key]=U;for(let le of B.values())le.classList.toggle("ks-selected",le===ie);Z()};ie.setAttribute("tabindex","0"),ie.setAttribute("role","button"),ie.setAttribute("aria-label",U),ie.addEventListener("click",_e),ie.addEventListener("keydown",le=>{(le.key==="Enter"||le.key===" ")&&(le.preventDefault(),_e())})}}if(e.append(D,et,d),t.table&&e.append(L),t.chart&&e.append(P),t.chart?.kind==="metric")P.className="";else if(t.chart){if(P.style.height="280px",se=await Wi("echarts.js","echarts"),n.closed)return;ve=se.init(P,null,{renderer:"svg"});let N=new ResizeObserver(()=>{P.clientWidth&&ve.resize()});N.observe(P),n.add(()=>N.disconnect())}function Ge(){y.replaceChildren();for(let N=0;N<=4;N++){let B=p+(E-p)*N/4,M=_+(v-_)*N/4,G=_t("text",{x:x(B),y:Nt-3,"text-anchor":"middle"});G.textContent=Number(B.toPrecision(3));let U=_t("text",{x:2,y:w(M)});U.textContent=Number(M.toPrecision(3)),y.append(G,U,_t("line",{x1:x(B),x2:x(B),y1:mt,y2:Nt-mt}),_t("line",{x1:mt,x2:wn-mt,y1:w(M),y2:w(M)}))}}let Se="";T.style.touchAction="pan-y";let re=null;T.onpointerdown=N=>{if(N.target.closest("[style*='pointer'], [style*='grab']"))return;let B=new DOMPoint(N.clientX,N.clientY).matrixTransform(T.getScreenCTM().inverse());re={x:B.x,y:B.y,xmin:p,xmax:E,ymin:_,ymax:v},T.setPointerCapture(N.pointerId)},T.onpointermove=N=>{if(!re||!T.hasPointerCapture(N.pointerId))return;let B=new DOMPoint(N.clientX,N.clientY).matrixTransform(T.getScreenCTM().inverse()),M=(re.x-B.x)*(re.xmax-re.xmin)/(wn-2*mt),G=(B.y-re.y)*(re.ymax-re.ymin)/(Nt-2*mt);p=re.xmin+M,E=re.xmax+M,_=re.ymin+G,v=re.ymax+G,Z()},T.onpointerup=T.onpointercancel=()=>re=null;function ue(){try{C();let N=[p,E,_,v].join();N!==Se&&(Ge(),Se=N),oe.forEach(({c:M,node:G},U)=>{let ie="",_e=!1,le=Object.assign(Object.create(null),o),Le=M.from??p,ge=M.to??E;for(let Je=0;Je<=200;Je++){le.x=le.t=Le+(ge-Le)*Je/200;let wt=x(M.xExpr?m(M.xExpr,le):le.x),Et=w(m(M.expr,le));if(!Number.isFinite(wt)||!Number.isFinite(Et)||Et<-Nt*2||Et>Nt*3){_e=!1;continue}ie+=(_e?"L":"M")+wt.toFixed(2)+" "+Et.toFixed(2),_e=!0}M.fill&&_e&&(ie+="L"+x(ge)+" "+w(0)+" L"+x(Le)+" "+w(0)+" Z");let Ke=Gt(M.color,U%2?"#b15926":"#3978a4");G.setAttribute("stroke",Ke),G.setAttribute("fill",M.fill?Ke:"none"),G.setAttribute("fill-opacity",".2"),G.setAttribute("d",ie)});for(let{m:M,node:G}of Fe){G.style.display=M.when&&!m(M.when)?"none":"";let U=x(m(M.x??0)),ie=w(m(M.y??0)),_e=Gt(M.color,"currentColor"),le={fill:_e};M.kind==="circle"&&Object.assign(le,{cx:U,cy:ie,r:Math.abs(m(M.r??.12)*(wn-2*mt)/(E-p))}),M.kind==="rect"&&Object.assign(le,{x:U,y:ie,width:Math.abs(m(M.w??1)*(wn-2*mt)/(E-p)),height:Math.abs(m(M.h??1)*(Nt-2*mt)/(v-_))}),(M.kind==="line"||M.kind==="arrow")&&Object.assign(le,{x1:U,y1:ie,x2:x(m(M.x2??0)),y2:w(m(M.y2??0)),stroke:_e,"stroke-width":2}),M.kind==="text"&&(Object.assign(le,{x:U,y:ie}),G.textContent=M.text??""),M.kind==="polyline"&&Object.assign(le,{fill:"none",stroke:_e,points:(M.points??[]).map(([Le,ge])=>x(m(Le))+","+w(m(ge))).join(" ")});for(let[Le,ge]of Object.entries(le))G.setAttribute(Le,String(ge))}for(let[M,G,U]of xe){let ie=m(U);G==="text"?M.textContent=String(ie):["stroke","fill"].includes(G)?M.setAttribute(G,Gt(ie)):Number.isFinite(Number(ie))&&M.setAttribute(G,String(ie))}let B;if(i){let M=i;B=M.filter?M.rows.filter(G=>{let U=Object.assign(Object.create(null),o);return G.forEach((ie,_e)=>U["c"+_e]=ie),m(M.filter,U)}):M.rows,de?de.setRows(B):de=Xo(L,{...M,rows:B})}if(ve||t.chart?.kind==="metric"){let M=t.chart.aggregate?ts(t.chart,i,B):{...t.chart,series:t.chart.series.map(G=>({...G,values:G.values.map(U=>typeof U=="string"?m(U):U)}))};M.kind==="metric"?P.replaceChildren(Qo(M)):ve.setOption(Vo(M,e),!0)}d.textContent=""}catch(N){d.textContent="\u5B9E\u9A8C\u53C2\u6570\uFF1A"+N.message}}Fe.forEach(({m:N,node:B})=>{!fr(N.dragX)&&!fr(N.dragY)||(B.style.touchAction="none",B.style.cursor="grab",B.onpointerdown=M=>B.setPointerCapture(M.pointerId),B.onpointermove=M=>{if(!B.hasPointerCapture(M.pointerId))return;let G=new DOMPoint(M.clientX,M.clientY).matrixTransform(T.getScreenCTM().inverse()),U=(ie,_e)=>{let le=(t.controls??[]).find(Le=>Le.key===ie);le&&(o[ie]=Math.min(le.max??1/0,Math.max(le.min??-1/0,_e)))};U(N.dragX,p+(G.x-mt)/(wn-2*mt)*(E-p)),U(N.dragY,_+(Nt-mt-G.y)/(Nt-2*mt)*(v-_)),l.forEach(ie=>ie()),Z()})}),ue()}async function Nh(e,t,n){let r=j("pre",void 0,"ks-code"),i=j("code");r.append(i);let a=j("div",void 0,"ks-code-tools"),s=j("div",void 0,"ks-code-preview");s.hidden=!0;let o=j("pre",void 0,"ks-code-output"),l=null,c=0,h=null;function d(){clearTimeout(c),c=0,h&&window.removeEventListener("message",h),h=null,l&&l.remove(),l=null,s.hidden=!0,s.replaceChildren()}function m(v){if(d(),s.hidden=!1,v){let A=j("div",void 0,"ks-code-rendered");A.append(Ji(String(t.source??""))),s.append(A),s.dataset.kind="render";return}s.dataset.kind="run",o.textContent="\u8FD0\u884C\u4E2D\u2026",s.append(o);let x=document.createElement("iframe");x.className="ks-code-runner",x.title="JavaScript \u6267\u884C\u9884\u89C8",x.setAttribute("sandbox","allow-scripts"),x.setAttribute("aria-hidden","true"),x.src="./code-preview.html";let w=crypto.randomUUID(),D=A=>{clearTimeout(c),c=0,o.textContent=A};h=A=>{let C=A.data;if(A.source!==x.contentWindow||!C||C.source!=="ct-code-preview"||C.id!==w)return;if(C.type==="runtime-error"){D("\u8FD0\u884C\u9519\u8BEF\uFF1A"+(C.error||"\u672A\u77E5\u9519\u8BEF"));return}if(C.type!=="result")return;let T=Array.isArray(C.logs)?C.logs:[];D(C.ok?T.length?T.join(`
`):"\u6267\u884C\u5B8C\u6210\uFF08\u65E0\u8F93\u51FA\uFF09":"\u8FD0\u884C\u9519\u8BEF\uFF1A"+(C.error||"\u672A\u77E5\u9519\u8BEF")+(T.length?`
`+T.join(`
`):""))},window.addEventListener("message",h),x.addEventListener("load",()=>{x.contentWindow?.postMessage({source:"ct-code-host",type:"run",id:w,code:t.source},"*")}),c=setTimeout(()=>{D("\u6267\u884C\u8D85\u65F6\u3002\u8BF7\u68C0\u67E5\u662F\u5426\u5B58\u5728\u65E0\u9650\u5FAA\u73AF\u3002"),x.remove(),l===x&&(l=null)},2500),s.append(x),l=x}let f=Ae("\u590D\u5236\u4EE3\u7801",async v=>{try{await navigator.clipboard.writeText(t.source),v.target.textContent="\u5DF2\u590D\u5236"}catch{v.target.textContent="\u8BF7\u9009\u4E2D\u4EE3\u7801\u590D\u5236"}});a.append(f);let p=String(t.language||"").replace(/^\./,"").toLowerCase();location.protocol!=="file:"&&["js","javascript","mjs"].includes(p)?a.append(Ae("\u8FD0\u884C\u9884\u89C8",()=>m(!1),"","play")):location.protocol!=="file:"&&["html","svg"].includes(p)&&a.append(Ae("\u6E32\u67D3\u9884\u89C8",()=>m(!0),"","preview")),n.add(d),e.append(a,r,s);let{default:E}=await Promise.resolve().then(()=>(hs(),ds));if(n.closed)return;let _=typeof t.language=="string"&&E.getLanguage(t.language)?t.language:null;for(let[v,x]of String(t.source??"").split(`
`).slice(0,2048).entries()){let w=j("span",void 0,"ks-code-line");w.dataset.line=v+1,_?w.append(Ji(E.highlight(x,{language:_,ignoreIllegals:!0}).value)):w.textContent=x,i.append(w)}}dn.renderer.rules.image=(e,t)=>{let n=e[t],r=n.attrGet("src")??"",i=dn.utils.escapeHtml(n.content??"");return/^asset:[a-zA-Z0-9_-]{1,128}$/.test(r)?'<span class="ks-asset">'+r.slice(6)+"|"+i+"</span>":"<span>"+i+"\uFF08\u56FE\u7247\u9700\u5BFC\u5165\u8D44\u6E90\u5E93\uFF09</span>"};function ps(e,t){let n=0,r=j("output");e.append(r);let i=t.questions.slice(0,32);function a(){r.textContent="\u5DF2\u7B54\u5BF9 "+n+" / "+i.length}for(let[s,o]of i.entries()){let l=j("fieldset"),c=j("legend",s+1+". "+o.prompt);l.append(c),o.svg&&qi(l,o.svg,o.prompt);let h=j("output"),d=j("p"),m=j("div",void 0,"ks-choice"),f=j("div",void 0,"ks-toolbar"),p=crypto.randomUUID(),E=!1,_=0,v=[];if(o.kind==="text"){let A=j("input");A.type="text",A.setAttribute("aria-label",o.prompt),m.append(A),v.push(A)}else for(let A of o.choices??["\u6B63\u786E","\u9519\u8BEF"]){let C=j("label"),T=j("input");T.type=o.kind==="multiple"?"checkbox":"radio",T.name=p,T.value=A,v.push(T),C.append(T,document.createTextNode(A)),m.append(C)}let x=A=>String(A).trim().normalize("NFKC").toLocaleLowerCase(),w=Array.isArray(o.answer)?o.answer.map(x).sort():[x(o.kind==="boolean"&&typeof o.answer=="boolean"?o.answer?"\u6B63\u786E":"\u9519\u8BEF":o.answer)],D=()=>{let A=o.kind==="text"?[x(v[0].value)]:v.filter(T=>T.checked).map(T=>x(T.value)).sort(),C=JSON.stringify(A)===JSON.stringify(w);C!==E&&(n+=C?1:-1,E=C),h.textContent=(C?"\u7B54\u5BF9\u4E86\u3002":"\u518D\u60F3\u4E00\u60F3\u3002")+(o.explanation??""),a()};f.append(Ae("\u68C0\u67E5\u7B54\u6848",D)),o.hints?.length&&f.append(Ae("\u63D0\u793A",()=>{_=Math.min(_+1,o.hints.length),d.textContent=o.hints.slice(0,_).join(" \xB7 ")})),f.append(Ae("\u63ED\u6653\u7B54\u6848",()=>{h.textContent="\u7B54\u6848\uFF1A"+(Array.isArray(o.answer)?o.answer.join("\u3001"):o.answer)+"\u3002"+(o.explanation??"")}),Ae("\u91CD\u65B0\u4F5C\u7B54",()=>{E&&n--,E=!1,_=0;for(let A of v)A.checked=!1,A.type==="text"&&(A.value="");h.textContent=d.textContent="",a()})),h.setAttribute("aria-live","polite"),l.append(m,f,d,h),e.append(l)}a()}async function fs(e,t,n,r){if(!t.steps?.length)throw Error("\u81F3\u5C11\u9700\u8981\u4E00\u4E2A\u6F14\u793A\u6B65\u9AA4");let i=t.steps.slice(0,256),a=j("div"),s=j("div",void 0,"ks-toolbar"),o=j("select");o.setAttribute("aria-label","\u64AD\u653E\u901F\u5EA6");for(let x of[.5,1,2,4]){let w=j("option",x+"\xD7");w.value=x,w.selected=x===1,o.append(w)}let l=0,c=0,h=Ae("\u64AD\u653E",()=>c?f():p()),d=Ae("\u4E0A\u4E00\u6B65",()=>_(l-1)),m=Ae("\u4E0B\u4E00\u6B65",()=>_(l+1));function f(){clearInterval(c),c=0,h.textContent="\u64AD\u653E"}function p(){l===i.length-1&&_(0),h.textContent="\u6682\u505C",c=setInterval(()=>{l===i.length-1?f():_(l+1)},900/Number(o.value))}o.onchange=()=>{c&&(f(),p())},s.append(d,m,h,o,Ae("\u91CD\u7F6E",()=>{f(),_(0)})),e.append(s);let E=[];if(t.source){e.append(j("small",r==="code-trace"?"\u6A21\u62DF\u6267\u884C \xB7 \u6309\u4F5C\u8005\u7ED9\u5B9A\u6B65\u9AA4\u56DE\u653E":"\u793A\u610F\u4EE3\u7801"));let x=j("div");e.append(x),await Nh(x,t,n),E=[...x.querySelectorAll(".ks-code-line")]}e.append(a);function _(x){l=Math.min(i.length-1,Math.max(0,x));let w=i[l];if(a.replaceChildren(j("h4",l+1+" / "+i.length+" \xB7 "+w.title),j("p",w.text??"")),E.forEach((A,C)=>A.classList.toggle("ks-current-line",C+1===w.line)),d.disabled=l===0,m.disabled=l===i.length-1,w.variables){let A=j("dl",void 0,"ks-outputs");for(let[C,T]of Object.entries(w.variables))A.append(j("dt",C),j("dd",T));a.append(A)}let D=w.bars??w.array;if(D?.length){let A=j("ol",void 0,w.bars?"ks-bars":"ks-array"),C=Math.max(1,...D.map(T=>Number(T)||0));for(let[T,y]of D.entries()){let b=j("li",y);w.bars&&(b.style.height=Math.max(18,(Number(y)||0)/C*110)+"px"),w.active?.includes(T)&&(b.classList.add("ks-active"),b.setAttribute("aria-label","\u5F53\u524D\u5143\u7D20 "+y)),A.append(b)}a.append(A)}w.svg&&qi(a,w.svg,w.title)}let v=new IntersectionObserver(x=>{x[0].isIntersecting||f()});v.observe(e),n.add(()=>{f(),v.disconnect()}),_(0)}var Jt=e=>Number.isFinite(e)?String(Number(e.toPrecision(8))):"\u65E0\u5B9A\u4E49",hn=(e,t)=>({key:e,label:t}),Pn=(e,t,n,r)=>({key:e,label:t,value:String(n),options:r||[]});function Zi(e,t){switch(e){case"flashcards":return{at:0,flipped:!1};case"glossary":return{search:""};case"order-practice":return{order:t.steps.map((n,r)=>(r+1)%t.steps.length),checked:!1};case"branching":return{path:[t.start]};case"parameter-sweep":return{from:String(t.from),to:String(t.to)};case"linear-fit":return{excluded:[]};case"unit-converter":return{from:t.from,to:t.to,value:String(t.value)};default:return{}}}function ms(e,t,n,r,i){if(r==="reset")return Zi(e,t);if(e==="flashcards")return r==="flip"?{...n,flipped:!n.flipped}:{...n,at:(n.at+(r==="prev"?-1:1)+t.cards.length)%t.cards.length,flipped:!1};if(e==="order-practice"){if(r==="check")return{...n,checked:!0};let a=Number(r.slice(3)),s=n.order.slice();return r.startsWith("up:")&&a>0&&a<s.length&&([s[a-1],s[a]]=[s[a],s[a-1]]),{order:s,checked:!1}}if(e==="branching")return r==="back"&&n.path.length>1?{path:n.path.slice(0,-1)}:t.nodes.find(s=>s.id===n.path[n.path.length-1])?.choices.some(s=>"go:"+s.to===r)&&n.path.length<32?{path:[...n.path,r.slice(3)]}:n;if(e==="linear-fit"&&r.startsWith("point:")){let a=Number(r.slice(6));return{excluded:n.excluded.includes(a)?n.excluded.filter(s=>s!==a):[...n.excluded,a]}}return Object.prototype.hasOwnProperty.call(n,r)?{...n,[r]:i}:n}function Ih(e){if(e.length<2)return null;let t=h=>e.reduce((d,m)=>d+m[h],0)/e.length,n=t("x"),r=t("y"),i=0,a=0,s=0;for(let{x:h,y:d}of e)i+=(h-n)**2,a+=(h-n)*(d-r),s+=(d-r)**2;if(!i)return null;let o=a/i,l=r-o*n,c=e.map(h=>h.y-(r+o*(h.x-n)));return{slope:o,intercept:l,r2:s?1-c.reduce((h,d)=>h+d*d,0)/s:null,residuals:c}}function gs(e,t,n){let r={title:St[e],lines:[],actions:[],fields:[],links:[]};switch(e){case"flashcards":{let i=t.cards[n.at];r.lines=[n.at+1+" / "+t.cards.length,i.front,...n.flipped?[i.back]:[]],r.actions=[hn("prev","\u4E0A\u4E00\u5F20"),hn("flip",n.flipped?"\u6536\u8D77\u7B54\u6848":"\u67E5\u770B\u7B54\u6848"),hn("next","\u4E0B\u4E00\u5F20")];break}case"glossary":r.fields=[Pn("search","\u67E5\u627E\u672F\u8BED",n.search)],r.lines=t.entries.filter(i=>(i.term+" "+i.definition).toLowerCase().includes(n.search.trim().toLowerCase())).map(i=>i.term+" \xB7 "+i.definition),r.lines.length||(r.lines=["\u6CA1\u6709\u5339\u914D\u7684\u672F\u8BED"]);break;case"source-card":r.links=t.sources.filter(i=>/^https?:\/\//i.test(i.url)).map(i=>({label:i.title,url:i.url,detail:i.publisher+" \xB7 "+i.note}));break;case"order-practice":r.lines=[t.prompt,...n.order.map((i,a)=>a+1+". "+t.steps[i])],r.actions=[...n.order.slice(1).map((i,a)=>hn("up:"+(a+1),"\u4E0A\u79FB\u300C"+t.steps[i]+"\u300D")),hn("check","\u68C0\u67E5\u987A\u5E8F")],n.checked&&r.lines.push(n.order.every((i,a)=>i===a)?"\u987A\u5E8F\u6B63\u786E":"\u8BF7\u518D\u8C03\u6574\u987A\u5E8F");break;case"branching":{let i=t.nodes.find(a=>a.id===n.path[n.path.length-1]);if(!i){r.lines=["\u672A\u627E\u5230\u8BE5\u5206\u652F"];break}r.lines=[i.text],r.actions=i.choices.map(a=>hn("go:"+a.to,a.label)),n.path.length>1&&r.actions.push(hn("back","\u8FD4\u56DE\u4E0A\u4E00\u6B65"));break}case"parameter-sweep":{r.fields=[Pn("from","\u8D77\u70B9",n.from),Pn("to","\u7EC8\u70B9",n.to)],r.lines=[t.yLabel+" = "+t.expression,t.xLabel+" \u2192 "+t.yLabel];try{let i=Bn(t.expression),a=Number(n.from),s=Number(n.to);if(!n.from.trim()||!n.to.trim()||!Number.isFinite(a)||!Number.isFinite(s)||a===s)throw Error();for(let o=0;o<t.samples;o++){let l=a+(s-a)*o/(t.samples-1);r.lines.push(Jt(l)+" \u2192 "+Jt(i({x:l})))}}catch{r.lines.push("\u8BF7\u68C0\u67E5\u8868\u8FBE\u5F0F\u4E0E\u626B\u63CF\u533A\u95F4")}break}case"linear-fit":{let i=t.points.filter((s,o)=>!n.excluded.includes(o)),a=Ih(i);r.lines=[t.xLabel+" / "+t.yLabel],a?r.lines.push("\u659C\u7387 "+Jt(a.slope)+" \xB7 \u622A\u8DDD "+Jt(a.intercept)+" \xB7 R\xB2 "+(a.r2==null?"\u65E0\u5B9A\u4E49":Jt(a.r2)),...i.map((s,o)=>Jt(s.x)+", "+Jt(s.y)+" \xB7 \u6B8B\u5DEE "+Jt(a.residuals[o]))):r.lines.push("\u8BF7\u81F3\u5C11\u9009\u4E2D\u4E24\u4E2A\u6A2A\u5750\u6807\u4E0D\u540C\u7684\u70B9"),r.actions=t.points.map((s,o)=>hn("point:"+o,(n.excluded.includes(o)?"\u52A0\u5165":"\u6392\u9664")+"\u70B9 "+(o+1)));break}case"unit-converter":{let i=Mn[t.dimension],a=Object.keys(i);r.fields=[Pn("value","\u6570\u503C",n.value),Pn("from","\u6E90\u5355\u4F4D",n.from,a),Pn("to","\u76EE\u6807\u5355\u4F4D",n.to,a)];let s=i[n.from],o=i[n.to],l=Number(n.value);r.lines=[s&&o&&n.value.trim()&&Number.isFinite(l)?Jt(l)+" "+n.from+" = "+Jt((l*s[0]+s[1]-o[1])/o[0])+" "+n.to:"\u8BF7\u8F93\u5165\u6709\u6548\u6570\u503C\u5E76\u9009\u62E9\u540C\u91CF\u7EB2\u5355\u4F4D"];break}case"lab-notebook":r.lines=an(e,t);break}return r}function bs(e,t,n,r){let{type:i,props:a}=t,s=Zi(i,a),o=j("div",void 0,"ks-learning"),l=j("h3"),c=j("div",void 0,"ks-learning-fields"),h=j("div"),d=j("div",void 0,"ks-toolbar");h.setAttribute("aria-live","polite"),o.append(l,c,h,d),e.append(o);function m(C,T){s=ms(i,a,s,C,T),f()}function f(){let C=gs(i,a,s);l.textContent=C.title;let T=n.staticLearning&&["flashcards","branching","order-practice"].includes(i)?an(i,a):C.lines;h.replaceChildren(...T.map(b=>j("p",b)));for(let b of C.links){let S=j("a",b.label);S.href=b.url,S.target="_blank",S.rel="noopener noreferrer",h.append(S,j("p",b.detail+(n.staticLearning?" "+b.url:"")))}if(n.staticLearning)return;if(!c.childElementCount)for(let b of C.fields){let S=j("label",b.label),L=j(b.options.length?"select":"input");if(b.options.length)for(let P of b.options)L.append(j("option",P));L.value=b.value,L.addEventListener(b.options.length?"change":"input",()=>m(b.key,L.value)),S.append(L),c.append(S)}let y=d.contains(document.activeElement)&&document.activeElement.dataset.key;d.replaceChildren(...C.actions.map(b=>{let S=Ae(b.label,()=>m(b.key));return S.dataset.key=b.key,S})),y&&[...d.children].find(b=>b.dataset.key===y)?.focus({preventScroll:!0})}if(f(),i!=="lab-notebook"||n.staticLearning||!n.notes)return;let p=n.notes(t.id),E=j("textarea"),_=j("output");E.rows=5,E.maxLength=12e3,E.setAttribute("aria-label","\u6211\u7684\u5B9E\u9A8C\u8BB0\u5F55"),_.setAttribute("role","status");let v=0,x=!1,w=j("pre"),D=Ae("\u8F7D\u5165\u5176\u4ED6\u8BBE\u5907\u7684\u7248\u672C",async()=>{try{let C=await p.get();if(r.closed)return;v=C.revision,E.disabled?(E.value=C.text,E.disabled=A.disabled=!1,_.textContent=""):(w.textContent=C.text,_.textContent="\u5DF2\u8F7D\u5165\u53E6\u4E00\u7248\u672C\uFF0C\u53EF\u5BF9\u7167\u5408\u5E76\u540E\u4FDD\u5B58\u3002"),D.hidden=!0}catch(C){_.textContent=C.message}});D.hidden=!0;let A=Ae("\u4FDD\u5B58\u6211\u7684\u8BB0\u5F55",async()=>{if(!x){x=!0;try{let C=await p.save(E.value,v);if(r.closed)return;v=C.revision,_.textContent="\u5DF2\u4FDD\u5B58",w.textContent="",D.hidden=!0}catch(C){_.textContent=C.message,D.hidden=C.status!==409}finally{x=!1}}});E.disabled=A.disabled=!0,o.append(E,A,_,w,D),p.get().then(C=>{r.closed||(v=C.revision,E.value=C.text,E.disabled=A.disabled=!1)}).catch(C=>{r.closed||(_.textContent=C.message,D.hidden=!1)})}var ys=new Set(["function","geometry","controls","interactive"]),_s=new Set(["steps","code-trace","animation"]),Zr=new WeakMap;function ks(e){return!e||e.version!==1||!e.props||typeof e.props!="object"?!1:ys.has(e.type)&&!e.props.chart||_s.has(e.type)||e.type==="quiz"||Object.hasOwn(St,e.type)&&e.type!=="lab-notebook"}function Ki(e){Zr.get(e)?.close(),Zr.delete(e)}async function Lh(e,t){if(!(e instanceof Element)||!ks(t))return!1;let n;try{let r={...pr(t.type),...t},i=JSON.stringify(r);if(i.length>1048576||Zo(i,"block.json").issues.some(o=>o.severity==="error"))return!1;Ki(e),n=Go(),Zr.set(e,n);let s=j("section",void 0,"ks-reader ks-block");return s.dataset.type=t.type,Yo(s,t),s.setAttribute("aria-label",t.alt||"\u79BB\u7EBF\u77E5\u8BC6\u5B9E\u9A8C"),ys.has(t.type)?await rs(s,t.props,n):_s.has(t.type)?await fs(s,t.props,n,t.type):Object.hasOwn(St,t.type)?bs(s,t,{},n):ps(s,t.props),n.closed?!1:(e.replaceChildren(s),!0)}catch{return Zr.get(e)===n&&Ki(e),!1}}return Is(jh);})();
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
