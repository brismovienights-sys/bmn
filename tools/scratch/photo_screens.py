# From phone frames (.loop/shots/<label>/390/<page>--NN.png): which screens show a photograph, the first screen's
# photo share and the longest picture-free run. An estimate: a 30x30 block counts as photographic when it holds more
# than 60 distinct 15-bit colours; flat UI, gradients and the YouTube title cards do not. Region: between the header
# and the sticky bar (y 70..770 of an 844 px frame).
# Usage: python3 photo_screens.py /home/user/bmn/.loop/shots/scan10/390
import glob,re,sys,os,collections
import numpy as np
from PIL import Image
d=sys.argv[1]
pages=collections.defaultdict(list)
for f in sorted(glob.glob(os.path.join(d,'*--[0-9][0-9].png'))):
    pages[re.match(r'(.+)--(\d\d)\.png',os.path.basename(f)).group(1)].append(f)
def share(f):
    im=np.asarray(Image.open(f).convert('RGB'))[70:770]
    q=(im>>3).astype(np.int32); key=(q[...,0]<<10)|(q[...,1]<<5)|q[...,2]
    h,w=key.shape; c=t=0
    for y in range(0,h-29,30):
        for x in range(0,w-29,30):
            t+=1; c+=len(np.unique(key[y:y+30,x:x+30]))>60
    return c/t
tot=ph=0
for p,fs in pages.items():
    sh=[share(f) for f in fs]; run=best=0
    for s in sh:
        run=run+1 if s<0.08 else 0; best=max(best,run)
    n=sum(s>=0.08 for s in sh); tot+=len(fs); ph+=n
    print(f"{p:28s} {len(fs):2d} screens  {''.join('#' if s>=0.12 else '+' if s>=0.08 else '.' for s in sh):26s} photo screens {n:2d}  longest picture-free run {best:2d}  first screen {sh[0]*100:3.0f}%")
print(f"ALL: {ph} of {tot} screens show a photograph ({ph/tot*100:.0f}%)")
