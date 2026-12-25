"""Kat-Attack • lokale Aufnahme für Kapitel 2. Python 3.12."""
import argparse, csv, json, os, re, hashlib, wave, shutil
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
P=Path
def read(p): return P(p).read_text(encoding="utf-8-sig")
def save(p,obj):
    tmp=P(str(p)+".tmp")
    tmp.write_text(json.dumps(obj,ensure_ascii=False,indent=2),encoding="utf-8")
    tmp.replace(p)
def check(test,msg):
    if not test: raise SystemExit(msg)
def digest(b): return hashlib.sha256(b).hexdigest()
def load():
    voices=json.loads(read("rollen.json"))
    with open("sprechbuch.csv",encoding="utf-8-sig",newline="") as f: rows=list(csv.DictReader(f,delimiter=";"))
    ids=set()
    for r in rows:
        k=r['id']
        check(re.fullmatch('[a-z0-9-]+',k) and k not in ids and r['datei']==k+'.wav','ID oder Dateiname prüfen: '+k)
        ids.add(k)
        check(r['rolle'] in voices and re.fullmatch('[a-z]+',r['rolle']),'Rolle prüfen: '+k)
        check(r['sprechtext'].strip() and not re.search(r'[{}<>$]',r['sprechtext']),'Sprechtext prüfen: '+k)
    check(set(json.loads(read("verweise.json")).values())<=ids,'Verweise prüfen')
    return voices,rows
def info(p):
    with wave.open(str(p),'rb') as w:
        check(w.getnchannels()==1 and w.getsampwidth()==2 and w.getnframes()>0,str(p)+' ist kein gültiges Mono-PCM16-WAV')
        return round(1000*w.getnframes()/w.getframerate())
def model(design):
    import torch
    check(torch.cuda.is_available(),"CUDA fehlt. Treiber und PyTorch prüfen.")
    print(torch.cuda.get_device_name(0))
    from qwen_tts import Qwen3TTSModel
    return Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-'+('VoiceDesign' if design else 'Base'),device_map="cuda:0",dtype=torch.bfloat16,attn_implementation="eager")
def record(m,p,text,seed,direction=None,prompt=None):
    import torch,numpy as np
    from transformers import set_seed
    set_seed(seed)
    with torch.inference_mode():
        if direction is not None: data,hz=m.generate_voice_design(text=text,language="German",instruct=direction)
        else: data,hz=m.generate_voice_clone(text=text,language="German",voice_clone_prompt=prompt)
    a=np.asarray(data[0]).squeeze()
    check(a.ndim==1 and len(a)>0 and np.isfinite(a).all() and np.max(np.abs(a))>.0005,'Ausgabe leer oder ungültig: '+str(p))
    a=a/max(1.0,float(np.max(np.abs(a)))/.96)
    p.parent.mkdir(parents=True,exist_ok=True)
    tmp=p.with_suffix(".tmp")
    with wave.open(str(tmp),"wb") as w:
        w.setparams((1,2,int(hz),0,"NONE","not compressed"))
        w.writeframes((a*32767).astype('<i2').tobytes())
    tmp.replace(p)
    print(p,info(p),'ms',flush=True)
def main():
    voices,rows=load()
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("aktion",choices=['check','casting','wahl','probe','kern','spiel','optional','alle','einzeln','regie','bericht'])
    ap.add_argument('--rolle',choices=list(voices))
    ap.add_argument('--id')
    ap.add_argument('--take',type=int,default=1)
    ap.add_argument('--auswahl',nargs='+',metavar='rolle=1')
    ap.add_argument('--neu',action='store_true',help='Bestehende Dateien der Auswahl ersetzen')
    a=ap.parse_args(); action=a.aktion
    check(1<=a.take<=99,"Take 1 bis 99")
    check(not a.id or action in ['einzeln','regie'],'Für einzelne Aufnahmen einzeln oder regie benutzen.')
    if action=='check':
        print(len(rows),'Clips. Stimmen:',', '.join(voices))
        for r in sorted((r for r in rows if r['probe']),key=lambda r:int(r['probe'])):print(r['probe'],r['id'],r['rolle'],r['sprechtext'])
        return
    if action=='casting':
        m=None
        for j,(role,v) in enumerate(voices.items()):
            if (a.rolle and role!=a.rolle) or (not a.rolle and role=='katze'):continue
            for n in range(1,4):
                p=P('casting')/(role+'-'+str(n)+'.wav')
                if p.exists() and not a.neu:continue
                if m is None:m=model(True)
                record(m,p,v['vorlage'],10000*a.take+100*j+n,direction=v['anweisung'])
                save(p.with_suffix('.json'),dict(text=v['vorlage'],rolle=role,sha=digest(p.read_bytes()),regie=v['anweisung']))
        return
    if action=='wahl':
        check(a.auswahl,'Beispiel: wahl --auswahl mira=2 baron=1')
        pairs=[]
        for entry in a.auswahl:
            role,_,n=entry.partition('=')
            check(role in voices and n in ['1','2','3'],'Ungültig: '+entry)
            p=P('casting')/(role+'-'+n+'.wav')
            check(p.exists() and p.with_suffix('.json').exists(),'Erst casting ausführen: '+role)
            info(p)
            check(json.loads(read(p.with_suffix('.json')))['sha']==digest(p.read_bytes()),'Casting-Datei verändert')
            pairs.append((p,P('stimmen')/(role+'.wav')))
        P('stimmen').mkdir(exist_ok=True)
        for p,q in pairs:
            shutil.copyfile(p,q);shutil.copyfile(p.with_suffix('.json'),q.with_suffix('.json'));print(q)
        return
    if action=='bericht':
        result=[]
        for r in rows:
            p=P('wav')/r['datei']; role=r['rolle']
            if p.exists():
                meta=p.with_suffix('.json')
                v=P('stimmen')/(role+'.wav')
                ok=meta.exists() and v.exists() and json.loads(read(meta))['key']==digest(v.read_bytes()+r['sprechtext'].encode())
                result.append(dict(id=r['id'],rolle=role,datei=p.as_posix(),dauer_ms=info(p),text=r['anzeige'],stand='aktuell' if ok else 'erneut prüfen'))
        save('manifest.json',result)
        print(len(result),'von',len(rows),'Clips vorhanden. Siehe manifest.json.')
        return
    if action in ('einzeln','regie'):check(a.id,'--id fehlt')
    chosen=[r for r in rows if (not a.rolle or a.rolle==r['rolle']) and (action=='alle' or (action=='probe' and r['probe']) or r['paket'].lower()==action or r['id']==a.id)]
    check(chosen,'Keine passenden Zeilen')
    if action=='probe':chosen.sort(key=lambda r:int(r['probe']))
    if action=='regie':
        r=chosen[0]; p=P('varianten')/(r['id']+'-'+str(a.take)+'.wav')
        check(not p.exists() or a.neu,'Variante vorhanden. Anderen --take wählen.')
        record(model(True),p,r['sprechtext'],20300+a.take,direction=voices[r['rolle']]['anweisung']+' '+r['regie'])
        return
    jobs=[]; m=None;cache={}
    for r in chosen:
        role=r['rolle']; p=P('wav')/r['datei']; v=P('stimmen')/(role+'.wav')
        check(v.exists() and v.with_suffix('.json').exists(),'Erst casting und wahl für '+role+' ausführen.')
        ref=json.loads(read(v.with_suffix('.json')))
        check(ref['rolle']==role and ref['sha']==digest(v.read_bytes()),'Stimmreferenz prüfen: '+role)
        key=digest(v.read_bytes()+r['sprechtext'].encode())
        if p.exists() and not a.neu:
            info(p)
            if not p.with_suffix('.json').exists() or json.loads(read(p.with_suffix('.json')))['key']!=key:
                print('Veraltete Aufnahme, bitte einzeln mit --neu erneuern:',r['id'])
            continue
        jobs.append((r,p,v,ref,key))
    for r,p,v,ref,key in jobs:
        if m is None:m=model(False)
        role=r['rolle']
        if role not in cache:cache[role]=m.create_voice_clone_prompt(ref_audio=str(v),ref_text=ref['text'])
        seed=(int(digest(r['id'].encode())[:7],16)+a.take)
        record(m,p,r['sprechtext'],seed,prompt=cache[role])
        save(p.with_suffix('.json'),dict(key=key,seed=seed,rolle=role,text=r['sprechtext'],dauer_ms=info(p)))
    print('Neu erzeugt:',len(jobs),'von',len(chosen),'. Vorhandene WAVs bleiben ohne --neu erhalten.')
if __name__=='__main__':main()
