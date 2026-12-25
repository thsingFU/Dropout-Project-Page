import numpy as np, zipfile, json,sys
archive=zipfile.ZipFile(sys.argv[1])
def read(ext):
    a=np.loadtxt(archive.open('optdigits.'+ext),delimiter=',')
    return a[:,:64]/16,a[:,64].astype(int)
X,Y=read('tra')
T,U=read('tes')
predictions=[]
def fit(seed,p,n=300):
    rng=np.random.default_rng(seed)
    mask=np.random.default_rng(100+seed)
    ids=np.concatenate([rng.choice(np.where(Y==i)[0],n//10,False) for i in range(10)])
    w=rng.normal(size=(64,128))*(2/64)**.5
    v=rng.normal(size=(128,10))/8
    b=np.zeros(128)
    c=np.zeros(10)
    history=[]
    for epoch in range(1,30000//n+1):
        for i in rng.permutation(ids).reshape(-1,30):
            x=X[i]
            h=np.maximum(x@w+b,0)
            m=(mask.random(h.shape)>=p)/(1-p)
            z=(h*m)@v+c
            a=np.exp(z-z.max(1,keepdims=True))
            g=(a/a.sum(1,keepdims=True)-np.eye(10)[Y[i]])/30
            d=(g@v.T)*m*(h>0)
            v-=.1*((h*m).T@g)
            w-=.1*(x.T@d)
            b-=.1*d.sum(0)
            c-=.1*g.sum(0)
        if (epoch*n)%3000==0:
            def acc(x,y):
                return round(100*((np.maximum(x@w+b,0)@v+c).argmax(1)==y).mean(),3)
            history.append([acc(X[ids],Y[ids]),acc(T,U)])
    if n==300: predictions.append((np.maximum(T@w+b,0)@v+c).argmax(1))
    return history
results=[[fit(s,p) for s in range(5)] for p in [0,.2,.5,.8]]
open('results.js','w').write('const runs='+json.dumps(results))
a=np.array(results)[:,:,-1]
print(a.mean(1),a.std(1,ddof=1))
# Compact test gallery: one decimal digit per model, ordered by rate then seed.
gallery = [[int(label), ''.join(format(int(x*16),'x') if x<1 else 'g' for x in image),
            ''.join(map(str,pred))] for label,image,pred in zip(U,T,np.array(predictions).T)]
with open('gallery.js','w') as f:
    f.write('const samples='+json.dumps(gallery,separators=(',',':')))

# 30,000 examples per run / batch size 30 = 1,000 SGD updates.
study={}
for n in (150,300,1200,3000):
    block=results if n==300 else [[fit(s,p,n) for s in range(5)] for p in [0,.2,.5,.8]]
    final=np.array(block)[:,:,-1,:]
    study[n]=final.tolist()
    print(n, final.mean(1).round(3),final[:,:,1].std(1,ddof=1).round(3))
with open('sizes.js','w') as f:
    f.write('const sizes='+json.dumps(study))
