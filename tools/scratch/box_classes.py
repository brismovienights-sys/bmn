# Static count of box-styled component classes (own border-radius plus a fill, border or shadow), not buttons/chips/badges/fields.
# Usage: python3 box_classes.py /home/user/bmn/site
import re,glob,sys,os,collections
root=sys.argv[1] if len(sys.argv)>1 else '.'
SKIP=r'btn|chip|badge|pill|input|field|check|dot|tick|ico|num|skip|toggle|burger|menu__|nav|select|textarea|lightbox|__box|__cap|__count|blurnote|__play|__tag'
def rules(css):
    css=re.sub(r'/\*.*?\*/','',css,flags=re.S)
    return [(m.group(1).strip(),m.group(2)) for m in re.finditer(r'([^{}]+)\{([^{}]*)\}',css) if not m.group(1).strip().startswith('@')]
def boxclasses(css):
    out={}
    for sel,body in rules(css):
        if 'border-radius' in body and re.search(r'(?<![-\w])(background|background-color|border|box-shadow)\s*:',body):
            rad=re.search(r'border-radius\s*:\s*([^;]+)',body).group(1).strip()
            if '999' in rad or '50%' in rad or 'pill' in rad: continue
            for s in sel.split(','):
                names=re.findall(r'\.([A-Za-z][\w-]*)',s)
                if names and not re.search(SKIP,names[-1]): out[names[-1]]=rad
    return out
shared=boxclasses(open(os.path.join(root,'design-system.css')).read())
alln=dict(shared); rad=collections.Counter(shared.values())
print('shared (design-system.css):',len(shared))
for f in sorted(glob.glob(os.path.join(root,'*.html'))):
    h=open(f).read()
    local=boxclasses('\n'.join(re.findall(r'<style[^>]*>(.*?)</style>',h,flags=re.S)))
    used=set()
    for cl in re.findall(r'class="([^"]*)"',h):
        for c in cl.split():
            if c in shared or c in local: used.add(c)
    for k,v in local.items():
        if k not in alln: alln[k]=v; rad[v]+=1
    print(f"{os.path.basename(f):32s} page-local {len(local):2d}  in use on the page {len(used):2d}")
print('TOTAL box-styled classes:',len(alln),' page-local:',len(alln)-len(shared))
print('radius values:',rad.most_common())
