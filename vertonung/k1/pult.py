from studio import *
voices,rows=load()
template=read('vorlage.txt')
data=json.dumps([voices,rows],ensure_ascii=False).replace('</','<\\/')
P('Hoerprobe.html').write_text(template.replace('DATEN_HIER',data),encoding='utf-8')
