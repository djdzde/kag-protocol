# Встроенный шрифт IBM Plex Sans (OFL): кириллица и латиница, 400/500/600 — как раньше грузилось с Google.
# python3 dev/mkfont.py <папка с woff2 из @fontsource/ibm-plex-sans/files> > src/css/fonts.css
import base64,sys,os
D=sys.argv[1]
R={'cyrillic':'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116','latin':'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'}
print('/* IBM Plex Sans встроен в файл (лицензия SIL OFL 1.1): один и тот же шрифт везде — дома, в больничной сети без интернета, в проверках. */')
for w in (400,500,600):
  for sub in ('cyrillic','latin'):
    b=base64.b64encode(open(os.path.join(D,f'ibm-plex-sans-{sub}-{w}-normal.woff2'),'rb').read()).decode()
    print('@font-face{font-family:"IBM Plex Sans";font-style:normal;font-weight:%d;font-display:block;src:url(data:font/woff2;base64,%s) format("woff2");unicode-range:%s}'%(w,b,R[sub]))
