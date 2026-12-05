const fs=require('fs');const D=__dirname+'/node_modules/@fontsource/ibm-plex-sans/files/';
module.exports=async p=>{await p.route(/^https?:/,async r=>{const u=r.request().url();
 if(u.includes('fonts.googleapis.com')){let css='';for(const sub of ['cyrillic','latin'])for(const w of [400,500,600,700])css+=`@font-face{font-family:"IBM Plex Sans";font-style:normal;font-weight:${w};font-display:block;src:url(https://fonts.local/ibm-plex-sans-${sub}-${w}-normal.woff2) format("woff2");unicode-range:${sub=='cyrillic'?'U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116':'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'}}`;return r.fulfill({contentType:'text/css',body:css})}
 if(u.startsWith('https://fonts.local/')){return r.fulfill({contentType:'font/woff2',body:fs.readFileSync(D+u.split('/').pop())})}
 return r.abort()})};
module.exports.ready=async p=>{await p.waitForTimeout(400);await p.evaluate(async()=>{await document.fonts.ready;const ok=document.fonts.check('14px "IBM Plex Sans"','ПСД');return ok})};
