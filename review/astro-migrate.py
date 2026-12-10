from pathlib import Path
r=Path('asceluem')
d=r/'dist'
html=(d/'index.html').read_text(encoding='utf8')
parts={
 'components/TourDialogs.astro': html[html.index('<dialog'):html.index('</body>')].strip(),
 'pages/index.astro': '---\nimport TourDialogs from "../components/TourDialogs.astro";\nimport "../styles/tour.css";\n---\n'+html[:html.index('<dialog')].replace('  <link rel="modulepreload" href="flight.js">\n','').replace('  <link rel="stylesheet" href="tour.css">\n','').replace('  <script src="tour.js" defer></script>','  <script src="../scripts/tour.js"></script>')+'<TourDialogs />\n</body>\n</html>',
}
for name,value in parts.items():
 f=r/'src'/name
 f.parent.mkdir(parents=True,exist_ok=True)
 f.write_text(value+'\n',encoding='utf8')
p=r/'public'
p.mkdir(exist_ok=True)
for f in list(d.iterdir()):
 if f.name not in ['index.html','tour.css','tour.js','model.js','flight.js']:
    f.rename(p/f.name)
styles=r/'src/styles'
styles.mkdir(exist_ok=True)
css=(d/'tour.css').read_text(encoding='utf8').replace('url(media/','url(/media/')
for font in ('serif','italic','sans'):
 css=css.replace('url('+font+'.woff2)','url(/'+font+'.woff2)')
(styles/'tour.css').write_text(css,encoding='utf8')
scripts=r/'src/scripts'
scripts.mkdir(exist_ok=True)
for name in ('tour.js','flight.js','model.js'):
 code=(d/name).read_text(encoding='utf8')
 if name=='flight.js':
    code=code.replace("new Worker('model.js')","new Worker(new URL('./model.js', import.meta.url), {type:'module'})")
 (scripts/name).write_text(code,encoding='utf8')
(r/'.gitignore').write_text('node_modules/\n.astro/\ndist/\n',encoding='utf8')
