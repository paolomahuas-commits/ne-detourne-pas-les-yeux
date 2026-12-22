"""Outils de sculpture : champs de distance (SDF) -> maillages Blender -> GLB."""
import numpy as np, bpy, bmesh
from scipy.ndimage import map_coordinates
from skimage.measure import marching_cubes
rng=np.random.default_rng(24)
_L=rng.random((32,32,32))*2-1
def noise(p,f=1.0,seed=0.0):
    c=(p*f+seed*7.31).T
    return map_coordinates(_L,c,order=1,mode='grid-wrap') if False else _smooth(c)
def _smooth(c):
    i=np.floor(c); fr=c-i; fr=fr*fr*(3-2*fr); return map_coordinates(_L,i+fr,order=1,mode='grid-wrap')
def fbm(p,f=1.0,o=4,seed=0.0):
    a=1.0;s=0;t=0
    for k in range(o): s=s+a*noise(p,f,seed+k*1.7);t+=a;a*=.5;f*=2.03
    return s/t
def sph(p,c,r): return np.linalg.norm(p-np.array(c),axis=1)-r
def ell(p,c,r):
    r=np.array(r,float);q=(p-np.array(c))/r;k0=np.linalg.norm(q,axis=1);k1=np.linalg.norm(q/r,axis=1)+1e-9
    return k0*(k0-1)/k1
def cap(p,a,b,ra,rb=None):
    rb=ra if rb is None else rb
    a=np.array(a,float);b=np.array(b,float);pa=p-a;ba=b-a
    h=np.clip(pa@ba/(ba@ba+1e-12),0,1);return np.linalg.norm(pa-h[:,None]*ba,axis=1)-(ra+(rb-ra)*h)
def box(p,c,b,r=0.0):
    q=np.abs(p-np.array(c))-np.array(b)+r
    return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-r
def torus(p,c,R,r,sy=1.0):
    q=p-np.array(c);l=np.hypot(q[:,0],q[:,2])-R;return np.hypot(l,q[:,1]/sy)-r
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def rotx(p,c,a):
    c=np.array(c);q=p-c;s,k=np.sin(a),np.cos(a);return np.stack([q[:,0],k*q[:,1]-s*q[:,2],s*q[:,1]+k*q[:,2]],1)+c
def roty(p,c,a):
    c=np.array(c);q=p-c;s,k=np.sin(a),np.cos(a);return np.stack([k*q[:,0]+s*q[:,2],q[:,1],-s*q[:,0]+k*q[:,2]],1)+c
def rotz(p,c,a):
    c=np.array(c);q=p-c;s,k=np.sin(a),np.cos(a);return np.stack([k*q[:,0]-s*q[:,1],s*q[:,0]+k*q[:,1],q[:,2]],1)+c
def evalf(f,P,ch=400000): return np.concatenate([f(P[i:i+ch]) for i in range(0,len(P),ch)])
def mesh(f,lo,hi,res):
    lo=np.array(lo,float);hi=np.array(hi,float);n=np.ceil((hi-lo)/res).astype(int)+1
    ax=[lo[i]+np.arange(n[i])*res for i in range(3)]
    G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3)
    V=evalf(f,G).reshape(n);v,t,_,_=marching_cubes(V,0.0,spacing=(res,)*3);return v+lo,t[:,::-1]
def grad(f,v,e=.004):
    g=np.stack([evalf(f,v+d)-evalf(f,v-d) for d in np.eye(3)*e],1);return g/(np.linalg.norm(g,axis=1,keepdims=True)+1e-9)
def ao(f,v,ds=(.02,.05,.11,.2),pw=1.0):
    n=grad(f,v);s=0;w=0
    for i,d in enumerate(ds):
        k=.75**i;s=s+k*np.clip(evalf(f,v+n*d)/d,0,1);w+=k
    return (s/w)**pw
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def obj(name,v,t,col,mat,ratio=1.0,smooth=True,uvs=1.0):
    """v en repere Y haut ; converti en Z haut pour Blender (l'export glTF retablit Y haut)."""
    m=bpy.data.meshes.new(name);vv=np.stack([v[:,0],-v[:,2],v[:,1]],1)
    m.from_pydata(vv.tolist(),[],t.tolist());m.update()
    a=m.color_attributes.new('Col','FLOAT_COLOR','POINT');c=np.ones((len(v),4));c[:,:3]=np.clip(col,0,1);a.data.foreach_set('color',c.ravel())
    o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o)
    if ratio<1:
        d=o.modifiers.new('d','DECIMATE');d.ratio=ratio
        bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.modifier_apply(modifier='d');o.select_set(False)
    m=o.data;bm=bmesh.new();bm.from_mesh(m);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(m);bm.free()
    if smooth: m.shade_smooth()
    if mat not in bpy.data.materials:
        M=bpy.data.materials.new(mat);M.use_nodes=True;nt=M.node_tree
        va=nt.nodes.new('ShaderNodeVertexColor');va.layer_name='Col';nt.links.new(va.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
    m.materials.append(bpy.data.materials[mat]);return o
def tube(pts,rads,seg=6,cap_end=True):
    pts=np.array(pts,float);V=[];T=[];up=np.array([.31,.9,.2])
    for i,p in enumerate(pts):
        d=pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)];d/=np.linalg.norm(d)+1e-9
        a=np.cross(d,up);a/=np.linalg.norm(a)+1e-9;b=np.cross(d,a)
        for s in range(seg):
            w=2*np.pi*s/seg;V.append(p+rads[i]*(np.cos(w)*a+np.sin(w)*b))
    for i in range(len(pts)-1):
        for s in range(seg):
            q=(s+1)%seg;a,b,c,d=i*seg+s,i*seg+q,(i+1)*seg+s,(i+1)*seg+q;T+=[[a,c,b],[b,c,d]]
    if cap_end:
        V.append(pts[-1]);e=len(V)-1;o=(len(pts)-1)*seg
        for s in range(seg):T.append([o+s,e,o+(s+1)%seg])
    return np.array(V),np.array(T)
def join(parts):
    V=[];T=[];C=[];o=0
    for v,t,c in parts:
        V.append(v);T.append(np.array(t)+o);C.append(np.broadcast_to(c,(len(v),3)));o+=len(v)
    return np.concatenate(V),np.concatenate(T),np.concatenate(C)
def export(path,**k):
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_yup=True,export_apply=False,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_texcoords=False,**k)
